import React, { useEffect, useRef, useState } from 'react';
import { db, handleFirestoreError, OperationType, sanitizeFirestoreData } from '../firebase';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import {
  BAG_CATALOG,
  HIVE_COLOR_CATALOG,
  INITIAL_SAVE_STATE,
  SaveState,
  TOOL_CATALOG,
  normalizeSaveState,
} from '../game/types';
import { HivePreviewBoard } from './HivePreviewBoard';
import { ArrowLeft, Crown, Eye, LogOut, Play, Save, Trash2, Trophy } from 'lucide-react';

export interface LoggedUser {
  userId: string;
  username: string;
  role?: 'player' | 'admin';
  isAdmin?: boolean;
}

export function normalizeAccountName(username: string): string {
  if (typeof username !== 'string') return '';
  return username.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
}

export function isAdminAccount(username: string | null | undefined): boolean {
  if (!username) return false;
  return normalizeAccountName(username) === 'dgoa';
}

interface GameMenuSystemProps {
  inMenu: boolean;
  activeSlotId: string | null;
  currentSave: SaveState | null;
  onSelectSave: (slotId: string, save: SaveState) => void;
  onResumeGame: () => void;
  onAuthChange: (user: LoggedUser | null) => void;
  showToast: (msg: string) => void;
}

export function GameMenuSystem({
  inMenu,
  activeSlotId,
  currentSave,
  onSelectSave,
  onResumeGame,
  onAuthChange,
  showToast,
}: GameMenuSystemProps) {
  const [currentUser, setCurrentUser] = useState<LoggedUser | null>(() => {
    try {
      const raw = localStorage.getItem('bss_logged_user');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as LoggedUser;
      const admin = isAdminAccount(parsed.username);
      return {
        userId: parsed.userId,
        username: parsed.username,
        role: admin ? 'admin' : 'player',
        isAdmin: admin,
      };
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loading, setLoading] = useState(false);

  const [menuView, setMenuView] = useState<'slots' | 'leaderboard'>('slots');
  const [saveSlots, setSaveSlots] = useState<Record<string, { save: SaveState; updatedAt: string }>>({});
  const [inspectTarget, setInspectTarget] = useState<{ username: string; save: SaveState; rank?: number } | null>(null);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<string | null>(null);

  const [leaderboardList, setLeaderboardList] = useState<
    Array<{ userId: string; username: string; totalHoneyEarned: number; beesCount: number; save: SaveState }>
  >([]);

  const onAuthChangeRef = useRef(onAuthChange);
  onAuthChangeRef.current = onAuthChange;

  // Verify restored session against Firestore and auto-sync dgoa admin role
  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    const cleanUser = normalizeAccountName(currentUser.username);
    const expectedAdmin = cleanUser === 'dgoa';

    const syncAccountRole = async () => {
      try {
        const accRef = doc(db, 'accounts', cleanUser);
        const snap = await getDoc(accRef);
        if (!active || !snap.exists()) return;
        const data = snap.data();
        if (data.userId !== currentUser.userId) return;

        const verifiedAdmin = expectedAdmin;
        if (verifiedAdmin && (!data.isAdmin || data.role !== 'admin')) {
          await setDoc(accRef, { role: 'admin', isAdmin: true }, { merge: true });
          await setDoc(
            doc(db, 'users', currentUser.userId),
            { username: data.username ?? currentUser.username, role: 'admin', isAdmin: true },
            { merge: true },
          );
        }

        const nextSession: LoggedUser = {
          userId: currentUser.userId,
          username: data.username ?? currentUser.username,
          role: verifiedAdmin ? 'admin' : 'player',
          isAdmin: verifiedAdmin,
        };
        if (
          currentUser.isAdmin !== nextSession.isAdmin ||
          currentUser.role !== nextSession.role ||
          currentUser.username !== nextSession.username
        ) {
          localStorage.setItem('bss_logged_user', JSON.stringify(nextSession));
          if (active) {
            setCurrentUser(nextSession);
            onAuthChangeRef.current(nextSession);
          }
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.GET, `accounts/${cleanUser}`);
        } catch {
          // Structured error logged in handleFirestoreError
        }
      }
    };

    syncAccountRole();
    return () => {
      active = false;
    };
  }, [currentUser?.userId, currentUser?.username]);

  // Fetch 3 cloud save slots whenever menu opens or user changes
  useEffect(() => {
    if (!currentUser || !inMenu) return;
    let active = true;
    const fetchSlots = async () => {
      try {
        const slotsMap: Record<string, { save: SaveState; updatedAt: string }> = {};
        for (const slotId of ['slot1', 'slot2', 'slot3']) {
          const docRef = doc(db, 'users', currentUser.userId, 'saves', slotId);
          const snap = await getDoc(docRef);
          if (snap.exists()) {
            const d = snap.data();
            if (d.save) {
              slotsMap[slotId] = {
                save: normalizeSaveState(d.save),
                updatedAt: d.updatedAt ?? '',
              };
            }
          }
        }
        if (active) setSaveSlots(slotsMap);
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.GET, `users/${currentUser.userId}/saves`);
        } catch {
          // Structured error logged in handleFirestoreError
        }
      }
    };
    fetchSlots();
    return () => {
      active = false;
    };
  }, [currentUser?.userId, inMenu]);

  // Subscribe to world leaderboard
  useEffect(() => {
    if (!currentUser || !inMenu) return;
    const q = query(collection(db, 'leaderboard'), orderBy('totalHoneyEarned', 'desc'), limit(50));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: Array<{ userId: string; username: string; totalHoneyEarned: number; beesCount: number; save: SaveState }> = [];
        snapshot.forEach((d) => {
          const dat = d.data();
          if (dat.userId && dat.username) {
            list.push({
              userId: dat.userId,
              username: dat.username,
              totalHoneyEarned: Number(dat.totalHoneyEarned) || 0,
              beesCount: Number(dat.beesCount) || 1,
              save: normalizeSaveState(dat.save),
            });
          }
        });
        setLeaderboardList(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'leaderboard');
        } catch {
          // Structured error logged in handleFirestoreError
        }
      },
    );
    return () => unsub();
  }, [currentUser?.userId, inMenu]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput || !passwordInput) {
      showToast('Lütfen kullanıcı adı ve şifre girin!');
      return;
    }
    const cleanUser = usernameInput.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    if (!cleanUser || cleanUser.length < 2) {
      showToast('Kullanıcı adı en az 2 alfasayısal karakter olmalıdır!');
      return;
    }
    if (passwordInput.length < 4) {
      showToast('Şifre en az 4 karakter olmalıdır!');
      return;
    }
    setLoading(true);
    try {
      const accRef = doc(db, 'accounts', cleanUser);
      const accSnap = await getDoc(accRef);

      const isDgoa = cleanUser === 'dgoa';
      if (authMode === 'register') {
        if (accSnap.exists()) {
          showToast('Bu kullanıcı adı zaten alınmış!');
          setLoading(false);
          return;
        }
        const userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        const trimmedName = usernameInput.trim();
        await setDoc(accRef, {
          userId,
          username: trimmedName,
          password: passwordInput,
          role: isDgoa ? 'admin' : 'player',
          isAdmin: isDgoa,
          createdAt: new Date().toISOString(),
        });
        await setDoc(doc(db, 'users', userId), {
          username: trimmedName,
          role: isDgoa ? 'admin' : 'player',
          isAdmin: isDgoa,
        });

        const session: LoggedUser = {
          userId,
          username: trimmedName,
          role: isDgoa ? 'admin' : 'player',
          isAdmin: isDgoa,
        };
        localStorage.setItem('bss_logged_user', JSON.stringify(session));
        setCurrentUser(session);
        onAuthChange(session);
        showToast(isDgoa ? 'Admin hesabı oluşturuldu ve giriş yapıldı!' : 'Hesap oluşturuldu ve giriş yapıldı!');
      } else {
        if (!accSnap.exists()) {
          showToast('Böyle bir kullanıcı bulunamadı!');
          setLoading(false);
          return;
        }
        const data = accSnap.data();
        if (data.password !== passwordInput) {
          showToast('Hatalı şifre!');
          setLoading(false);
          return;
        }
        if (isDgoa && (!data.isAdmin || data.role !== 'admin')) {
          await setDoc(accRef, { role: 'admin', isAdmin: true }, { merge: true });
          await setDoc(
            doc(db, 'users', data.userId),
            { username: data.username, role: 'admin', isAdmin: true },
            { merge: true },
          );
        }
        const session: LoggedUser = {
          userId: data.userId,
          username: data.username,
          role: isDgoa ? 'admin' : 'player',
          isAdmin: isDgoa,
        };
        localStorage.setItem('bss_logged_user', JSON.stringify(session));
        setCurrentUser(session);
        onAuthChange(session);
        showToast(isDgoa ? 'Admin hesabına giriş yapıldı!' : 'Başarıyla giriş yapıldı!');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'İşlem başarısız';
      try {
        handleFirestoreError(err, OperationType.WRITE, `accounts/${cleanUser}`);
      } catch {
        // Structured error logged in handleFirestoreError
      }
      showToast(`Hata: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('bss_logged_user');
    setCurrentUser(null);
    onAuthChange(null);
    setSaveSlots({});
    setInspectTarget(null);
    showToast('Çıkış yapıldı.');
  };

  const handleSelectSlot = async (slotId: string) => {
    if (!currentUser) return;
    // If resuming the currently active slot, just close menu cleanly without overwriting live progress
    if (activeSlotId === slotId && currentSave) {
      onResumeGame();
      return;
    }

    const existing = saveSlots[slotId];
    let saveToUse: SaveState;
    if (existing && existing.save) {
      saveToUse = normalizeSaveState(existing.save);
    } else {
      saveToUse = {
        ...INITIAL_SAVE_STATE,
        bees: [
          {
            uid: `bee_${slotId}_1_${Date.now()}`,
            slotIndex: 0,
            speciesId: 'basic',
            level: 1,
            xp: 0,
            gifted: false,
          },
        ],
      };
      try {
        const safeSave = sanitizeFirestoreData(saveToUse);
        await setDoc(doc(db, 'users', currentUser.userId, 'saves', slotId), {
          slotId,
          userId: currentUser.userId,
          username: currentUser.username,
          honey: safeSave.honey,
          totalHoneyEarned: safeSave.totalHoneyEarned,
          unlockedSlots: safeSave.unlockedSlots,
          bagId: safeSave.bagId,
          toolId: safeSave.toolId,
          save: safeSave,
          updatedAt: new Date().toISOString(),
        });
        await setDoc(doc(db, 'leaderboard', currentUser.userId), {
          userId: currentUser.userId,
          username: currentUser.username,
          totalHoneyEarned: safeSave.totalHoneyEarned,
          beesCount: safeSave.bees.length,
          save: safeSave,
          updatedAt: new Date().toISOString(),
        });
        setSaveSlots((prev) => ({
          ...prev,
          [slotId]: { save: saveToUse, updatedAt: new Date().toISOString() },
        }));
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.userId}/saves/${slotId}`);
        } catch {
          // Structured error logged in handleFirestoreError
        }
      }
    }
    onSelectSave(slotId, saveToUse);
  };

  const handleDeleteSlot = async (slotId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) return;
    if (confirmDeleteSlot !== slotId) {
      setConfirmDeleteSlot(slotId);
      return;
    }
    setConfirmDeleteSlot(null);
    try {
      await deleteDoc(doc(db, 'users', currentUser.userId, 'saves', slotId));
      setSaveSlots((prev) => {
        const next = { ...prev };
        delete next[slotId];
        return next;
      });
      showToast('Kayıt dosyası silindi.');
    } catch {
      showToast('Kayıt silinemedi.');
    }
  };

  if (!inMenu) {
    return null;
  }

  if (!currentUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bss-honeycomb-bg p-3 sm:p-4 overflow-y-auto custom-scroll">
        <div className="my-auto w-full max-w-md overflow-hidden rounded-3xl border-[4px] border-[#14100c] bss-wood-frame">
          {/* Top Glossy Honey Ribbon */}
          <div className="bss-gloss border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#ffe259] via-[#fbbf24] to-[#d97706] px-6 py-4 text-center">
            <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-2xl border-[3px] border-[#14100c] bg-[#fff5dc] text-4xl shadow-[0_4px_0_#14100c]">
              🐝
            </div>
            <h1 className="font-display text-2xl sm:text-[26px] font-bold text-white bss-cartoon-stroke tracking-wide">
              Arı Sürüsü Simülatörü
            </h1>
            <p className="mt-1 text-xs font-extrabold text-[#3d1e04]">
              Bulut kayıtların ve sıralama için hesabına giriş yap!
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex gap-1.5 rounded-2xl border-[3px] border-[#14100c] bg-[#1a120b] p-1.5 shadow-inner">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`flex-1 rounded-xl border-2 py-2 font-display text-xs sm:text-sm font-bold transition ${
                  authMode === 'login'
                    ? 'bss-gloss border-[#14100c] border-b-[4px] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] text-[#2b1603] shadow'
                    : 'border-transparent text-amber-200/80 hover:text-white'
                }`}
              >
                Giriş Yap
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`flex-1 rounded-xl border-2 py-2 font-display text-xs sm:text-sm font-bold transition ${
                  authMode === 'register'
                    ? 'bss-gloss border-[#14100c] border-b-[4px] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] text-[#2b1603] shadow'
                    : 'border-transparent text-amber-200/80 hover:text-white'
                }`}
              >
                Kayıt Ol
              </button>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block font-display text-xs font-bold text-[#ffe259] bss-cartoon-stroke-sm">
                  Kullanıcı Adı
                </label>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="Örn: AriciUsta"
                  className="w-full rounded-xl border-[3px] border-[#14100c] bg-[#fff5dc] px-3.5 py-2.5 text-sm font-extrabold text-[#2b1603] placeholder:text-[#8c6b43] shadow-inner focus:border-[#fbbf24] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-display text-xs font-bold text-[#ffe259] bss-cartoon-stroke-sm">
                  Şifre
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="En az 4 karakter"
                  className="w-full rounded-xl border-[3px] border-[#14100c] bg-[#fff5dc] px-3.5 py-2.5 text-sm font-extrabold text-[#2b1603] placeholder:text-[#8c6b43] shadow-inner focus:border-[#fbbf24] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bss-gloss w-full rounded-2xl border-[3px] border-b-[6px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-3 font-display text-sm sm:text-base font-bold text-white bss-cartoon-stroke-sm shadow-lg hover:brightness-105 active:translate-y-0.5 active:border-b-[3px] transition disabled:opacity-50"
              >
                {loading ? 'Bağlanıyor...' : authMode === 'login' ? 'Giriş Yap!' : 'Hesap Oluştur!'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bss-honeycomb-bg p-3 sm:p-5 lg:p-6 overflow-y-auto custom-scroll">
      {/* Top Cartoon Wooden Header Signboard */}
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border-[3.5px] border-[#14100c] bss-wood-frame px-4 sm:px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] text-2xl shadow-[0_3px_0_#14100c]">
            🐝
          </div>
          <div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-[#ffe259] bss-cartoon-stroke leading-tight">
              Arı Sürüsü Simülatörü
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-100/90 mt-0.5">
              <span>
                Oyuncu: <strong className="text-[#ffe259]">{currentUser.username}</strong>
              </span>
              {isAdminAccount(currentUser.username) && currentUser.isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-lg border-2 border-[#14100c] bg-gradient-to-b from-[#fde047] to-[#f59e0b] px-2 py-0.5 font-display text-[10px] font-extrabold text-[#2b1603] shadow-[0_2px_0_#14100c]">
                  <Crown className="h-3 w-3" />
                  ADMIN
                </span>
              )}
              {activeSlotId && (
                <span className="rounded-lg border-2 border-[#14100c] bg-emerald-500 px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-[#052e16] shadow-[0_2px_0_#14100c]">
                  Aktif: {activeSlotId.toUpperCase()}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeSlotId && currentSave && (
            <button
              type="button"
              onClick={onResumeGame}
              className="bss-gloss flex items-center gap-1.5 rounded-xl border-[3px] border-b-[5px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-4 py-2 font-display text-xs sm:text-sm font-bold text-white bss-cartoon-stroke-sm hover:brightness-105 active:translate-y-0.5 active:border-b-[3px] transition whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Oyuna Dön (ESC)</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="bss-gloss flex items-center gap-1.5 rounded-xl border-[3px] border-b-[5px] border-[#14100c] bg-gradient-to-b from-[#fb7185] to-[#e11d48] px-3.5 py-2 font-display text-xs sm:text-sm font-bold text-white bss-cartoon-stroke-sm hover:brightness-105 active:translate-y-0.5 active:border-b-[3px] transition whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Çıkış</span>
          </button>
        </div>
      </header>

      {/* Main Navigation Tabs */}
      <nav className="mx-auto mt-4 flex w-full max-w-6xl gap-2 rounded-2xl border-[3px] border-[#14100c] bg-[#1b120c] p-1.5 shadow-[0_4px_0_#14100c] overflow-x-auto">
        <button
          type="button"
          onClick={() => {
            setMenuView('slots');
            setInspectTarget(null);
          }}
          className={`flex-1 min-w-[160px] flex items-center justify-center gap-2 rounded-xl border-2 py-2.5 px-3 font-display text-xs sm:text-sm font-bold transition whitespace-nowrap ${
            menuView === 'slots' && !inspectTarget
              ? 'bss-gloss border-[#14100c] border-b-[4px] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] text-[#2b1603] shadow'
              : 'border-transparent text-amber-200/80 hover:text-white hover:bg-[#2a1d14]'
          }`}
        >
          <Save className="h-4 w-4" />
          <span>Kayıt Slotları (3 Slot)</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMenuView('leaderboard');
            setInspectTarget(null);
          }}
          className={`flex-1 min-w-[170px] flex items-center justify-center gap-2 rounded-xl border-2 py-2.5 px-3 font-display text-xs sm:text-sm font-bold transition whitespace-nowrap ${
            menuView === 'leaderboard' || inspectTarget
              ? 'bss-gloss border-[#14100c] border-b-[4px] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] text-[#2b1603] shadow'
              : 'border-transparent text-amber-200/80 hover:text-white hover:bg-[#2a1d14]'
          }`}
        >
          <Trophy className="h-4 w-4" />
          <span>Dünya Sıralaması</span>
        </button>
      </nav>

      {/* Main Content Area */}
      <div className="mx-auto mt-4 w-full max-w-6xl flex-1 pb-6">
        {inspectTarget ? (
          <div className="overflow-hidden rounded-3xl border-[4px] border-[#14100c] bss-wood-frame">
            <div className="bss-gloss flex flex-wrap items-center justify-between gap-3 border-b-[3.5px] border-[#14100c] bg-gradient-to-b from-[#ffe259] via-[#fbbf24] to-[#d97706] px-5 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setInspectTarget(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border-[2.5px] border-b-[4px] border-[#14100c] bg-[#fff5dc] text-[#2b1603] hover:brightness-105 active:translate-y-0.5 active:border-b-[2px] transition"
                >
                  <ArrowLeft className="h-4 w-4 stroke-[3]" />
                </button>
                <div>
                  <h2 className="font-display text-lg font-bold text-white bss-cartoon-stroke-sm leading-tight">
                    {inspectTarget.username} — Kovan İncelemesi
                  </h2>
                  <p className="text-xs font-extrabold text-[#3d1e04]">
                    {inspectTarget.rank !== undefined ? `Dünya Sıralaması #${inspectTarget.rank} · ` : ''}
                    Oyundaki gerçek petek dizilimi ve ekipmanlar
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5">
              <HivePreviewBoard username={inspectTarget.username} save={inspectTarget.save} />
            </div>
          </div>
        ) : menuView === 'slots' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {['slot1', 'slot2', 'slot3'].map((slotId, idx) => {
              const entry = saveSlots[slotId];
              const slotSave = activeSlotId === slotId && currentSave ? currentSave : entry?.save;
              const isCurrent = activeSlotId === slotId;
              const hiveTheme = slotSave?.hiveColor
                ? HIVE_COLOR_CATALOG.find((c) => c.id === slotSave.hiveColor)
                : undefined;
              const tool = slotSave ? TOOL_CATALOG.find((t) => t.id === slotSave.toolId) : undefined;
              const bag = slotSave ? BAG_CATALOG.find((b) => b.id === slotSave.bagId) : undefined;

              return (
                <div
                  key={slotId}
                  onClick={() => handleSelectSlot(slotId)}
                  className={`group flex flex-col justify-between overflow-hidden rounded-3xl border-[4px] cursor-pointer transition-transform hover:-translate-y-0.5 ${
                    isCurrent
                      ? 'border-[#14100c] ring-4 ring-emerald-400/70 bss-wood-frame'
                      : 'border-[#14100c] bss-wood-frame hover:ring-4 hover:ring-amber-400/60'
                  }`}
                >
                  {/* Slot Ribbon */}
                  <div
                    className={`bss-gloss flex items-center justify-between gap-2 border-b-[3px] border-[#14100c] px-4 py-2.5 ${
                      isCurrent
                        ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a]'
                        : 'bg-gradient-to-b from-[#ffe259] to-[#f59e0b]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-4 w-4 rounded-md border-2 border-[#14100c] shadow-sm"
                        style={{ backgroundColor: hiveTheme?.roofCap ?? '#f59e0b' }}
                      />
                      <span className="font-display text-base font-bold text-white bss-cartoon-stroke-sm">
                        Slot {idx + 1}
                      </span>
                      {isCurrent && (
                        <span className="rounded-lg border-2 border-[#14100c] bg-[#fff5dc] px-2 py-0.5 text-[10px] font-extrabold text-[#052e16]">
                          AÇIK
                        </span>
                      )}
                    </div>

                    {slotSave && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSlot(slotId, e)}
                        className={`flex items-center gap-1 rounded-lg border-2 border-[#14100c] px-2.5 py-1 text-[10px] font-extrabold transition shadow-[0_2px_0_#14100c] ${
                          confirmDeleteSlot === slotId
                            ? 'bg-rose-600 text-white'
                            : 'bg-[#fff5dc] text-rose-700 hover:bg-rose-600 hover:text-white'
                        }`}
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>{confirmDeleteSlot === slotId ? 'Emin misin?' : 'Sil'}</span>
                      </button>
                    )}
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    {slotSave ? (
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between items-center rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-3 py-2 text-[#2b1603] shadow-[0_2px_0_#14100c]">
                          <span className="font-extrabold">🍯 Mevcut Bal</span>
                          <span className="font-mono-num font-extrabold text-[#b45309]">
                            {Math.floor(slotSave.honey).toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="flex justify-between items-center rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-3 py-2">
                          <span className="font-bold text-amber-200/85">Toplam Bal</span>
                          <span className="font-mono-num font-extrabold text-emerald-400">
                            {Math.floor(slotSave.totalHoneyEarned).toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="flex justify-between items-center rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-3 py-2">
                          <span className="font-bold text-amber-200/85">🐝 Arı / Petek</span>
                          <span className="font-mono-num font-extrabold text-white">
                            {slotSave.bees.length} / {slotSave.unlockedSlots}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-bold">
                          <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-2.5 py-1.5 truncate text-amber-100">
                            ⛏️ {tool?.name ?? 'Starter Shovel'}
                          </div>
                          <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-2.5 py-1.5 truncate text-amber-100">
                            🎒 {bag?.name ?? 'Starter Bag'}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-9 text-center space-y-2">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-[#14100c] bg-[#fff5dc] text-3xl shadow-[0_4px_0_#14100c]">
                          🍯
                        </div>
                        <div className="font-display text-sm font-bold text-[#ffe259] bss-cartoon-stroke-sm">
                          Boş Kayıt Slotu
                        </div>
                        <div className="text-xs font-semibold text-amber-100/75">
                          Yeni bir kovan macerası başlat!
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      className={`bss-gloss mt-5 w-full rounded-2xl border-[3px] border-b-[6px] border-[#14100c] py-2.5 font-display text-xs sm:text-sm font-bold text-white bss-cartoon-stroke-sm transition group-hover:brightness-105 active:translate-y-0.5 active:border-b-[3px] ${
                        isCurrent
                          ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a]'
                          : 'bg-gradient-to-b from-[#ffe259] to-[#f59e0b]'
                      }`}
                    >
                      {isCurrent
                        ? 'Oyuna Devam Et!'
                        : slotSave
                          ? 'Slotu Yükle & Oyna!'
                          : 'Yeni Oyun Başlat!'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border-[4px] border-[#14100c] bss-wood-frame">
            <div className="bss-gloss flex flex-wrap items-center justify-between gap-2 border-b-[3.5px] border-[#14100c] bg-gradient-to-b from-[#ffe259] via-[#fbbf24] to-[#d97706] px-5 py-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white bss-cartoon-stroke-sm">
                  🏆 Dünya Sıralaması &amp; Oyuncu Kovanları
                </h2>
                <p className="text-xs font-extrabold text-[#3d1e04]">
                  Oyuncuların kovanlarını oyundaki gerçek altıgen petek görünümüyle incele!
                </p>
              </div>
              <span className="rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-3 py-1 font-mono-num text-xs font-extrabold text-[#2b1603] shadow-[0_2px_0_#14100c]">
                İlk {leaderboardList.length} Oyuncu
              </span>
            </div>

            <div className="p-4 sm:p-5">
              {leaderboardList.length === 0 ? (
                <div className="py-16 text-center text-xs font-bold text-amber-200/75">
                  Henüz sıralamada kayıtlı oyuncu bulunmuyor.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[540px] overflow-y-auto custom-scroll pr-1">
                  {leaderboardList.map((entry, rank) => {
                    const hiveTheme = entry.save.hiveColor
                      ? HIVE_COLOR_CATALOG.find((c) => c.id === entry.save.hiveColor)
                      : undefined;
                    const giftedCount = entry.save.bees.filter((b) => b.gifted).length;
                    const isMe = entry.userId === currentUser.userId;

                    return (
                      <div
                        key={entry.userId}
                        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[3px] border-[#14100c] p-3.5 shadow-[0_4px_0_#14100c] transition ${
                          isMe
                            ? 'bg-gradient-to-b from-[#453118] to-[#2c1f10] ring-2 ring-[#ffe259]'
                            : 'bss-card-wood hover:brightness-110'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`bss-gloss flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[2.5px] border-[#14100c] font-display text-sm font-bold shadow-[0_2px_0_#14100c] ${
                              rank === 0
                                ? 'bg-gradient-to-b from-[#fde047] to-[#eab308] text-[#2b1603]'
                                : rank === 1
                                  ? 'bg-gradient-to-b from-slate-100 to-slate-400 text-slate-950'
                                  : rank === 2
                                    ? 'bg-gradient-to-b from-amber-500 to-amber-800 text-white'
                                    : 'bg-[#1a120c] text-amber-200'
                            }`}
                          >
                            #{rank + 1}
                          </span>

                          <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[2.5px] border-[#14100c] text-base shadow-[0_2px_0_#14100c]"
                            style={{
                              backgroundColor: hiveTheme?.chassisInner ?? '#78350f',
                              borderColor: hiveTheme?.roofCap ?? '#f59e0b',
                            }}
                          >
                            🐝
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate font-display text-sm sm:text-base font-bold text-white bss-cartoon-stroke-sm">
                                {entry.username}
                              </span>
                              {isMe && (
                                <span className="rounded-lg border-2 border-[#14100c] bg-[#ffe259] px-2 py-0.5 text-[10px] font-extrabold text-[#2b1603]">
                                  Sen
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-bold text-amber-100/85 font-mono-num">
                              Toplam Bal:{' '}
                              <strong className="text-[#ffe259]">
                                {Math.floor(entry.totalHoneyEarned).toLocaleString('en-US')}
                              </strong>
                              {' · '}Arı: {entry.save.bees.length}/{entry.save.unlockedSlots}
                              {giftedCount > 0 ? ` · ${giftedCount} ★` : ''}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setInspectTarget({ username: entry.username, save: entry.save, rank: rank + 1 })
                          }
                          className="bss-gloss flex items-center gap-1.5 rounded-xl border-[2.5px] border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-3.5 py-2 font-display text-xs font-bold text-[#2b1603] hover:brightness-105 active:translate-y-0.5 active:border-b-[2px] transition shrink-0 whitespace-nowrap"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Kovanı Gör</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
