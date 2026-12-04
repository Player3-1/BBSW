import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

const ADMIN_ACCOUNT_NAME = 'dgoa';
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;

interface ClaimedHash {
  salt: string;
  hash: string;
}

interface AdminSession {
  username: string;
  expiresAt: number;
}

interface RateLimitState {
  failures: number;
  lockedUntil: number;
}

let claimedPasscodeHash: ClaimedHash | null = null;
const activeSessions = new Map<string, AdminSession>();
const attemptTracker = new Map<string, RateLimitState>();

function normalizeUsername(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PANEL_PASSCODE ?? '').trim();
}

function isPasscodeConfigured(): boolean {
  return getEnvPasscode().length > 0 || claimedPasscodeHash !== null;
}

function hashPasscode(passcode: string, salt: string): Buffer {
  return crypto.scryptSync(passcode, salt, 64);
}

function verifyPasscode(passcode: string): boolean {
  const envPasscode = getEnvPasscode();
  if (envPasscode.length > 0) {
    const a = crypto.createHash('sha256').update(passcode).digest();
    const b = crypto.createHash('sha256').update(envPasscode).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (!claimedPasscodeHash) return false;
  const expected = Buffer.from(claimedPasscodeHash.hash, 'hex');
  const actual = hashPasscode(passcode, claimedPasscodeHash.salt);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function issueSessionToken(username: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, {
    username,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

function readBearerToken(req: express.Request): string {
  const authHeader = req.header('authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) return '';
  return authHeader.slice('Bearer '.length).trim();
}

function validateSession(token: string, expectedUser: string): boolean {
  if (!token || expectedUser !== ADMIN_ACCOUNT_NAME) return false;
  const sess = activeSessions.get(token);
  if (!sess) return false;
  if (Date.now() > sess.expiresAt || sess.username !== expectedUser) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function getClientKey(req: express.Request): string {
  const fwd = req.header('x-forwarded-for')?.split(',')[0]?.trim();
  return fwd || req.ip || 'unknown';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/admin/status', (req, res) => {
    const username = normalizeUsername(req.query.username);
    if (username !== ADMIN_ACCOUNT_NAME) {
      res.status(403).json({ error: 'Admin paneli sadece yetkili hesap için erişilebilir.' });
      return;
    }
    const token = readBearerToken(req);
    const unlocked = validateSession(token, username);
    res.json({
      configured: isPasscodeConfigured(),
      unlocked,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const username = normalizeUsername(req.body?.username);
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';

    if (username !== ADMIN_ACCOUNT_NAME) {
      res.status(403).json({ error: 'Admin paneli sadece dgoa hesabı için etkinleştirilebilir.' });
      return;
    }
    if (isPasscodeConfigured()) {
      res.status(409).json({ error: 'Admin şifresi zaten tanımlı.' });
      return;
    }
    if (passcode.length < 4 || passcode.length > 64) {
      res.status(400).json({ error: 'Şifre 4 ile 64 karakter arasında olmalıdır.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const derived = hashPasscode(passcode, salt).toString('hex');
    claimedPasscodeHash = { salt, hash: derived };

    const token = issueSessionToken(username);
    res.json({ ok: true, token });
  });

  app.post('/api/admin/unlock', (req, res) => {
    const username = normalizeUsername(req.body?.username);
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';

    if (username !== ADMIN_ACCOUNT_NAME) {
      res.status(403).json({ error: 'Bu hesap admin yetkisine sahip değil.' });
      return;
    }
    if (!isPasscodeConfigured()) {
      res.status(409).json({ error: 'Admin şifresi henüz tanımlanmamış.' });
      return;
    }

    const clientKey = getClientKey(req);
    const rate = attemptTracker.get(clientKey);
    if (rate && rate.lockedUntil > Date.now()) {
      const waitSec = Math.ceil((rate.lockedUntil - Date.now()) / 1000);
      res.status(429).json({ error: `Çok fazla hatalı deneme. ${waitSec}sn sonra tekrar deneyin.` });
      return;
    }

    if (!passcode || !verifyPasscode(passcode)) {
      const nextFailures = (rate?.failures ?? 0) + 1;
      const lockedUntil = nextFailures >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
      attemptTracker.set(clientKey, {
        failures: nextFailures >= MAX_FAILED_ATTEMPTS ? 0 : nextFailures,
        lockedUntil,
      });
      res.status(401).json({ error: 'Hatalı admin şifresi!' });
      return;
    }

    attemptTracker.delete(clientKey);
    const token = issueSessionToken(username);
    res.json({ ok: true, token });
  });

  app.post('/api/admin/verify', (req, res) => {
    const username = normalizeUsername(req.body?.username);
    const token = readBearerToken(req);
    if (!validateSession(token, username)) {
      res.status(401).json({ error: 'Admin oturumu geçersiz veya kilitli.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/lock', (req, res) => {
    const token = readBearerToken(req);
    if (token) {
      activeSessions.delete(token);
    }
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
