import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BAG_CATALOG,
  BEE_CATALOG,
  BOOTS_CATALOG,
  JUMPER_CATALOG,
  COLOR_BEAR_QUEST_COUNT,
  COLOR_BEE_QUESTS,
  HIGHLAND_QUEST_FIELDS,
  HIGHLAND_QUEST_TARGET,
  HIVE_COLOR_CATALOG,
  HiveColorId,
  MASK_CATALOG,
  MAX_BEE_LEVEL,
  MAX_HIVE_UPGRADE_LEVEL,
  MAX_TOTAL_SLOTS,
  OwnedBee,
  QUEST_LINE,
  SaveState,
  TOOL_CATALOG,
  getColorBearQuest,
  getColorBeeStepForColor,
  getQuestAt,
  isColorBeeColorDone,
} from '../game/types';
import { LoggedUser, isAdminAccount } from './GameMenuSystem';
import { Crown, KeyRound, Lock, ShieldCheck, Unlock, X } from 'lucide-react';

type AdminTab = 'resources' | 'bees' | 'gear' | 'quests';

interface AdminPanelModalProps {
  isOpen: boolean;
  loggedUser: LoggedUser | null;
  save: SaveState;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onClose: () => void;
  onUpdateSave: React.Dispatch<React.SetStateAction<SaveState>>;
  showToast: (msg: string) => void;
}

export function AdminPanelModal({
  isOpen,
  loggedUser,
  save,
  adminToken,
  onSetAdminToken,
  onClose,
  onUpdateSave,
  showToast,
}: AdminPanelModalProps) {
  const isDgoaAdmin = isAdminAccount(loggedUser?.username) && Boolean(loggedUser?.isAdmin);

  const [tab, setTab] = useState<AdminTab>('resources');
  const [configured, setConfigured] = useState<boolean | null>(true);
  const [statusLoading, setStatusLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [honeyInput, setHoneyInput] = useState('1000000000');
  const [spawnSpeciesId, setSpawnSpeciesId] = useState('tv');
  const [spawnGifted, setSpawnGifted] = useState(true);

  const adminTokenRef = useRef(adminToken);
  adminTokenRef.current = adminToken;
  const onSetAdminTokenRef = useRef(onSetAdminToken);
  onSetAdminTokenRef.current = onSetAdminToken;

  const beeOptions = useMemo(() => {
    const order = { Rainbow: 0, Super: 1, Mythic: 2, Legendary: 3, Epic: 4, Rare: 5, Basic: 6 };
    return Object.values(BEE_CATALOG).sort((a, b) => order[a.rarity] - order[b.rarity]);
  }, []);

  const loggedUsername = loggedUser?.username ?? '';

  useEffect(() => {
    if (!isOpen || !isDgoaAdmin || !loggedUsername) return;
    let active = true;
    setAuthError(null);

    const checkStatus = async () => {
      const currentToken = adminTokenRef.current;
      if (!currentToken) setStatusLoading(true);
      try {
        const res = await fetch(
          `/api/admin/status?username=${encodeURIComponent(loggedUsername)}`,
          {
            method: 'GET',
            cache: 'no-store',
            headers: currentToken ? { Authorization: `Bearer ${currentToken}` } : {},
          },
        );
        const data = (await res.json().catch(() => ({}))) as {
          configured?: boolean;
          unlocked?: boolean;
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          onSetAdminTokenRef.current(null);
          setAuthError(data.error ?? 'Yetki doğrulanamadı.');
          setConfigured(true);
          return;
        }
        setConfigured(data.configured !== false);
        if (currentToken && !data.unlocked) {
          onSetAdminTokenRef.current(null);
        }
      } catch {
        if (active && !adminTokenRef.current) {
          setConfigured(true);
        }
      } finally {
        if (active) setStatusLoading(false);
      }
    };

    checkStatus();
    return () => {
      active = false;
    };
  }, [isOpen, isDgoaAdmin, loggedUsername]);

  if (!isOpen || !isDgoaAdmin || !loggedUser) {
    return null;
  }

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcodeInput.trim()) {
      setAuthError('Lütfen bir şifre girin.');
      return;
    }
    if (passcodeInput.trim() !== confirmInput.trim()) {
      setAuthError('Şifreler birbiriyle eşleşmiyor.');
      return;
    }
    setSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loggedUser.username,
          passcode: passcodeInput.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        if (res.status === 409) {
          setConfigured(true);
        }
        setAuthError(data.error ?? 'Kurulum başarısız.');
        return;
      }
      setPasscodeInput('');
      setConfirmInput('');
      setConfigured(true);
      onSetAdminToken(data.token);
      showToast('Admin şifresi tanımlandı ve panel açıldı!');
    } catch {
      setAuthError('Sunucuya bağlanılamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcodeInput.trim()) {
      setAuthError('Lütfen admin şifresini girin.');
      return;
    }
    setSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loggedUser.username,
          passcode: passcodeInput.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setAuthError(data.error ?? 'Hatalı şifre!');
        return;
      }
      setPasscodeInput('');
      onSetAdminToken(data.token);
      showToast('Admin Paneli açıldı!');
    } catch {
      setAuthError('Sunucuya bağlanılamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLockPanel = async () => {
    const tokenToLock = adminToken;
    onSetAdminToken(null);
    setPasscodeInput('');
    setConfirmInput('');
    setAuthError(null);
    if (tokenToLock) {
      try {
        await fetch('/api/admin/lock', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenToLock}` },
        });
      } catch {
        // Ignore network errors on lock
      }
    }
    showToast('Admin Paneli kilitlendi.');
  };

  const runMutation = (fn: (prev: SaveState) => SaveState, msg: string) => {
    if (!isDgoaAdmin || !adminToken) return;
    onUpdateSave((prev) => fn(prev));
    showToast(msg);
  };

  const addHoney = (amount: number, mode: 'add' | 'set' = 'add') => {
    const safeAmt = Math.max(0, Math.floor(amount));
    runMutation(
      (prev) => ({
        ...prev,
        honey: mode === 'set' ? safeAmt : prev.honey + safeAmt,
        totalHoneyEarned:
          mode === 'set'
            ? Math.max(prev.totalHoneyEarned, safeAmt)
            : prev.totalHoneyEarned + safeAmt,
      }),
      mode === 'set'
        ? `Bal ${safeAmt.toLocaleString('en-US')} olarak ayarlandı.`
        : `+${safeAmt.toLocaleString('en-US')} Bal eklendi!`,
    );
  };

  const addInventory = (
    patch: Partial<SaveState['inventory']>,
    msg: string,
  ) => {
    runMutation((prev) => {
      const nextInv = { ...prev.inventory };
      (Object.keys(patch) as Array<keyof SaveState['inventory']>).forEach((k) => {
        nextInv[k] = Math.max(0, (nextInv[k] ?? 0) + (patch[k] ?? 0));
      });
      return { ...prev, inventory: nextInv };
    }, msg);
  };

  const handleSpawnBee = () => {
    const sp = BEE_CATALOG[spawnSpeciesId];
    if (!sp) return;
    runMutation((prev) => {
      const usedSlots = new Set(prev.bees.map((b) => b.slotIndex));
      let freeSlot = -1;
      for (let i = 0; i < prev.unlockedSlots; i++) {
        if (!usedSlots.has(i)) {
          freeSlot = i;
          break;
        }
      }

      if (freeSlot === -1 && prev.unlockedSlots < MAX_TOTAL_SLOTS) {
        freeSlot = prev.unlockedSlots;
        const newBee: OwnedBee = {
          uid: `bee_admin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          slotIndex: freeSlot,
          speciesId: spawnSpeciesId,
          level: 1,
          xp: 0,
          gifted: spawnGifted,
        };
        return {
          ...prev,
          unlockedSlots: prev.unlockedSlots + 1,
          bees: [...prev.bees, newBee],
        };
      }

      if (freeSlot === -1) {
        const lastBee = prev.bees[prev.bees.length - 1];
        const nextBees = prev.bees.map((b) =>
          b.uid === lastBee?.uid
            ? { ...b, speciesId: spawnSpeciesId, gifted: spawnGifted }
            : b,
        );
        return { ...prev, bees: nextBees };
      }

      const newBee: OwnedBee = {
        uid: `bee_admin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        slotIndex: freeSlot,
        speciesId: spawnSpeciesId,
        level: 1,
        xp: 0,
        gifted: spawnGifted,
      };
      return { ...prev, bees: [...prev.bees, newBee] };
    }, `${sp.name}${spawnGifted ? ' ★' : ''} kovana eklendi!`);
  };

  const activeQuest = getQuestAt(save.questIndex);
  const activeColorBeeChoice = save.colorBeeChosenColor ?? 'blue';
  const activeColorBeeStepIdx = getColorBeeStepForColor(save, activeColorBeeChoice);
  const currentColorStep = COLOR_BEE_QUESTS[activeColorBeeStepIdx];

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/75 p-2.5 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-[4px] border-[#14100c] bss-wood-frame"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Admin Header */}
        <div className="bss-gloss flex items-center justify-between gap-2 border-b-[3.5px] border-[#14100c] bg-gradient-to-b from-[#fde047] via-[#f59e0b] to-[#b45309] px-4 sm:px-5 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[2.5px] border-[#14100c] bg-[#2b1603] text-[#fde047] shadow-[0_2px_0_#14100c]">
              <Crown className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-base sm:text-lg font-bold text-white bss-cartoon-stroke-sm leading-tight">
                Admin Paneli · {loggedUser.username}
              </h2>
              <p className="text-[11px] font-extrabold text-[#3d1e04]">
                {adminToken ? 'Yetkili Oturum Açık' : 'Şifre Korumalı Yönetim'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {adminToken && (
              <button
                type="button"
                onClick={handleLockPanel}
                title="Paneli Kilitle"
                className="bss-gloss flex items-center gap-1 rounded-xl border-[2.5px] border-b-[4px] border-[#14100c] bg-gradient-to-b from-amber-800 to-stone-900 px-2.5 py-1.5 font-display text-xs font-bold text-[#fde047] hover:brightness-110 active:translate-y-0.5 active:border-b-[2px] transition"
              >
                <Lock className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Kilitle</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="bss-gloss flex h-8 w-8 items-center justify-center rounded-xl border-[2.5px] border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#fb7185] to-[#e11d48] text-white hover:brightness-110 active:translate-y-0.5 active:border-b-[2px] transition"
            >
              <X className="h-4 w-4 stroke-[3]" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-5">
          {!adminToken ? (
            <div className="mx-auto max-w-md py-3">
              {statusLoading ? (
                <div className="py-10 text-center font-display text-sm font-bold text-[#ffe259]">
                  Admin durumu kontrol ediliyor...
                </div>
              ) : configured === false ? (
                <form onSubmit={handleSetupSubmit} className="space-y-4">
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-4 text-center space-y-1.5">
                    <ShieldCheck className="mx-auto h-8 w-8 text-[#fde047]" />
                    <div className="font-display text-sm font-bold text-[#ffe259]">
                      İlk Kurulum: Admin Şifresi Belirle
                    </div>
                    <p className="text-xs font-semibold text-amber-100/80">
                      Bu şifre sunucuda hashlenerek saklanır ve sonraki girişlerde istenir.
                    </p>
                  </div>

                  {authError && (
                    <div className="rounded-xl border-2 border-[#14100c] bg-rose-950/90 px-3 py-2 text-xs font-bold text-rose-200">
                      {authError}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block font-display text-xs font-bold text-[#ffe259]">
                      Yeni Admin Şifresi
                    </label>
                    <input
                      type="password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      autoFocus
                      placeholder="Şifre girin (4-64 karakter)"
                      className="w-full rounded-xl border-[3px] border-[#14100c] bg-[#fff5dc] px-3.5 py-2.5 text-sm font-extrabold text-[#2b1603] placeholder:text-[#8c6b43] focus:border-[#fbbf24] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-display text-xs font-bold text-[#ffe259]">
                      Şifre Tekrar
                    </label>
                    <input
                      type="password"
                      value={confirmInput}
                      onChange={(e) => setConfirmInput(e.target.value)}
                      placeholder="Şifreyi tekrar girin"
                      className="w-full rounded-xl border-[3px] border-[#14100c] bg-[#fff5dc] px-3.5 py-2.5 text-sm font-extrabold text-[#2b1603] placeholder:text-[#8c6b43] focus:border-[#fbbf24] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="bss-gloss flex w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-b-[6px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2.5 font-display text-sm font-bold text-white bss-cartoon-stroke-sm hover:brightness-105 active:translate-y-0.5 active:border-b-[3px] transition disabled:opacity-50"
                  >
                    <Unlock className="h-4 w-4" />
                    <span>{submitting ? 'Kaydediliyor...' : 'Şifreyi Kaydet & Paneli Aç'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleUnlockSubmit} className="space-y-4">
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-4 text-center space-y-1.5">
                    <KeyRound className="mx-auto h-8 w-8 text-[#fde047]" />
                    <div className="font-display text-sm font-bold text-[#ffe259]">
                      Admin Doğrulaması Gerekli
                    </div>
                    <p className="text-xs font-semibold text-amber-100/80">
                      Admin araçlarına erişmek için admin şifresini girin.
                    </p>
                  </div>

                  {authError && (
                    <div className="rounded-xl border-2 border-[#14100c] bg-rose-950/90 px-3 py-2 text-xs font-bold text-rose-200">
                      {authError}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block font-display text-xs font-bold text-[#ffe259]">
                      Admin Şifresi
                    </label>
                    <input
                      type="password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      autoFocus
                      placeholder="Admin şifresini girin"
                      className="w-full rounded-xl border-[3px] border-[#14100c] bg-[#fff5dc] px-3.5 py-2.5 text-sm font-extrabold text-[#2b1603] placeholder:text-[#8c6b43] focus:border-[#fbbf24] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="bss-gloss flex w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-b-[6px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] py-2.5 font-display text-sm font-bold text-[#2b1603] hover:brightness-105 active:translate-y-0.5 active:border-b-[3px] transition disabled:opacity-50"
                  >
                    <Unlock className="h-4 w-4" />
                    <span>{submitting ? 'Doğrulanıyor...' : 'Kilidi Aç'}</span>
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Admin Section Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-1.5">
                {(
                  [
                    { id: 'resources', label: '🍯 Kaynaklar' },
                    { id: 'bees', label: '🐝 Arılar' },
                    { id: 'gear', label: '🎒 Ekipman' },
                    { id: 'quests', label: '📜 Görevler' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`rounded-xl border-2 py-2 px-2 font-display text-xs font-bold transition ${
                      tab === item.id
                        ? 'bss-gloss border-[#14100c] border-b-[4px] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] text-[#2b1603]'
                        : 'border-transparent text-amber-200/80 hover:text-white hover:bg-[#2a1d14]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {tab === 'resources' && (
                <div className="space-y-4">
                  {/* Honey Control */}
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-xs sm:text-sm font-bold text-[#ffe259]">
                        🍯 Bal Yönetimi
                      </span>
                      <span className="font-mono-num text-xs font-extrabold text-amber-100">
                        Mevcut: {Math.floor(save.honey).toLocaleString('en-US')}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {[
                        { label: '+1M Bal', val: 1_000_000 },
                        { label: '+1B Bal', val: 1_000_000_000 },
                        { label: '+100B Bal', val: 100_000_000_000 },
                        { label: '+1T Bal', val: 1_000_000_000_000 },
                      ].map((btn) => (
                        <button
                          key={btn.label}
                          type="button"
                          onClick={() => addHoney(btn.val, 'add')}
                          className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] py-1.5 font-display text-xs font-bold text-[#2b1603] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <input
                        type="number"
                        min={0}
                        value={honeyInput}
                        onChange={(e) => setHoneyInput(e.target.value)}
                        className="min-w-[140px] flex-1 rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-3 py-1.5 font-mono-num text-xs font-extrabold text-[#2b1603]"
                      />
                      <button
                        type="button"
                        onClick={() => addHoney(Number(honeyInput) || 0, 'add')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-3 py-1.5 font-display text-xs font-bold text-white"
                      >
                        Ekle
                      </button>
                      <button
                        type="button"
                        onClick={() => addHoney(Number(honeyInput) || 0, 'set')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-sky-400 to-blue-600 px-3 py-1.5 font-display text-xs font-bold text-white"
                      >
                        Ayarla
                      </button>
                    </div>
                  </div>

                  {/* Tickets, Treats, Jelly */}
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 space-y-2.5">
                    <div className="font-display text-xs sm:text-sm font-bold text-[#ffe259]">
                      🎟️ Bilet, Treat &amp; Eşyalar
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => addInventory({ tickets: 1000 }, '+1.000 Ticket eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#fde047] to-[#eab308] py-2 px-2 font-display font-bold text-[#2b1603]"
                      >
                        +1.000 Ticket
                      </button>
                      <button
                        type="button"
                        onClick={() => addInventory({ treats: 1_000_000 }, '+1M Treat eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-amber-400 to-orange-600 py-2 px-2 font-display font-bold text-white"
                      >
                        +1M Treat
                      </button>
                      <button
                        type="button"
                        onClick={() => addInventory({ treats: 100_000_000 }, '+100M Treat eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-orange-500 to-red-700 py-2 px-2 font-display font-bold text-white"
                      >
                        +100M Treat
                      </button>
                      <button
                        type="button"
                        onClick={() => addInventory({ royalJellies: 10_000 }, '+10K Royal Jelly eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-cyan-400 to-blue-600 py-2 px-2 font-display font-bold text-white"
                      >
                        +10K Royal Jelly
                      </button>
                      <button
                        type="button"
                        onClick={() => addInventory({ royalJellies: 1_000_000 }, '+1M Royal Jelly eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-indigo-400 to-violet-700 py-2 px-2 font-display font-bold text-white"
                      >
                        +1M Royal Jelly
                      </button>
                      <button
                        type="button"
                        onClick={() => addInventory({ starTreats: 10 }, '+10 Star Treat eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-yellow-300 to-amber-500 py-2 px-2 font-display font-bold text-[#2b1603]"
                      >
                        +10 Star Treat
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addInventory(
                            {
                              redberries: 5000,
                              blueberries: 5000,
                              blackberries: 5000,
                              whiteberries: 5000,
                              greenberries: 5000,
                            },
                            'Tüm 5 Berry türünden +5.000 eklendi!',
                          )
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-500 to-purple-700 py-2 px-2 font-display font-bold text-white"
                      >
                        +5.000 Tüm Berryler
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addInventory(
                            {
                              redPotions: 10,
                              bluePotions: 10,
                              blackPotions: 10,
                              whitePotions: 10,
                              greenPotions: 10,
                              superPotions: 10,
                            },
                            'Tüm İksirlerden +10 eklendi!',
                          )
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-fuchsia-500 to-purple-800 py-2 px-2 font-display font-bold text-white"
                      >
                        +10 Tüm İksirler
                      </button>
                      <button
                        type="button"
                        onClick={() => addInventory({ instantConverters: 25 }, '+25 Instant Converter eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-emerald-400 to-teal-700 py-2 px-2 font-display font-bold text-white"
                      >
                        +25 Instant Conv.
                      </button>
                    </div>
                  </div>

                  {/* Eggs */}
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 space-y-2.5">
                    <div className="font-display text-xs sm:text-sm font-bold text-[#ffe259]">
                      🥚 Yumurtalar
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => addInventory({ basicEggs: 5 }, '+5 Basic Egg eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-stone-100 to-stone-300 py-2 px-2 font-display font-bold text-[#2b1603]"
                      >
                        +5 Basic
                      </button>
                      <button
                        type="button"
                        onClick={() => addInventory({ silverEggs: 5 }, '+5 Silver Egg eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-slate-200 to-slate-400 py-2 px-2 font-display font-bold text-slate-950"
                      >
                        +5 Silver
                      </button>
                      <button
                        type="button"
                        onClick={() => addInventory({ goldEggs: 5 }, '+5 Gold Egg eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-yellow-300 to-amber-500 py-2 px-2 font-display font-bold text-[#2b1603]"
                      >
                        +5 Gold
                      </button>
                      <button
                        type="button"
                        onClick={() => addInventory({ diamondEggs: 5 }, '+5 Diamond Egg eklendi!')}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-cyan-300 to-sky-600 py-2 px-2 font-display font-bold text-white"
                      >
                        +5 Diamond
                      </button>
                      <button
                        type="button"
                        onClick={() => addInventory({ superEggs: 5 }, '+5 Super Egg eklendi!')}
                        className="bss-gloss col-span-2 sm:col-span-1 rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-fuchsia-400 via-purple-600 to-indigo-700 py-2 px-2 font-display font-bold text-white"
                      >
                        +5 Super Egg
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'bees' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-xs sm:text-sm font-bold text-[#ffe259]">
                        🐝 Arı Oluştur / Kovana Ekle
                      </span>
                      <span className="font-mono-num text-xs font-extrabold text-amber-100">
                        Arı: {save.bees.length}/{save.unlockedSlots}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={spawnSpeciesId}
                        onChange={(e) => setSpawnSpeciesId(e.target.value)}
                        className="min-w-[190px] flex-1 rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-3 py-2 text-xs font-extrabold text-[#2b1603]"
                      >
                        {beeOptions.map((sp) => (
                          <option key={sp.id} value={sp.id}>
                            [{sp.rarity}] {sp.name}
                          </option>
                        ))}
                      </select>

                      <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#14100c] bg-[#2a1d14] px-3 py-2 text-xs font-extrabold text-[#ffe259]">
                        <input
                          type="checkbox"
                          checked={spawnGifted}
                          onChange={(e) => setSpawnGifted(e.target.checked)}
                          className="accent-amber-400"
                        />
                        <span>★ Gifted</span>
                      </label>

                      <button
                        type="button"
                        onClick={handleSpawnBee}
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-4 py-2 font-display text-xs font-bold text-white"
                      >
                        Kovana Ekle
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 space-y-2.5">
                    <div className="font-display text-xs sm:text-sm font-bold text-[#ffe259]">
                      ⚡ Toplu Kovan Güçlendirmeleri
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          runMutation(
                            (prev) => ({ ...prev, unlockedSlots: MAX_TOTAL_SLOTS }),
                            `Tüm ${MAX_TOTAL_SLOTS} petek slotu açıldı!`,
                          )
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] py-2 px-3 font-display font-bold text-[#2b1603]"
                      >
                        Tüm Slotları Aç ({MAX_TOTAL_SLOTS})
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          runMutation(
                            (prev) => ({
                              ...prev,
                              bees: prev.bees.map((b) => ({ ...b, gifted: true })),
                            }),
                            'Kovandaki tüm arılar ★ Gifted yapıldı!',
                          )
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-yellow-300 to-amber-500 py-2 px-3 font-display font-bold text-[#2b1603]"
                      >
                        Tüm Arıları ★ Gifted Yap
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          runMutation(
                            (prev) => ({
                              ...prev,
                              bees: prev.bees.map((b) => ({
                                ...b,
                                level: MAX_BEE_LEVEL,
                                xp: 0,
                              })),
                            }),
                            `Tüm arılar Lv.${MAX_BEE_LEVEL} yapıldı!`,
                          )
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-sky-400 to-blue-700 py-2 px-3 font-display font-bold text-white"
                      >
                        Tüm Arıları Max Lv.{MAX_BEE_LEVEL} Yap
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          runMutation(
                            (prev) => ({ ...prev, hiveUpgradeLevel: MAX_HIVE_UPGRADE_LEVEL }),
                            `Kovan yükseltmesi Lv.${MAX_HIVE_UPGRADE_LEVEL} yapıldı!`,
                          )
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-emerald-400 to-emerald-700 py-2 px-3 font-display font-bold text-white"
                      >
                        Kovan Seviyesini Maxla (Lv.{MAX_HIVE_UPGRADE_LEVEL})
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'gear' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        runMutation(
                          (prev) => ({
                            ...prev,
                            ownedTools: TOOL_CATALOG.map((t) => t.id),
                            ownedBags: BAG_CATALOG.map((b) => b.id),
                            ownedBoots: BOOTS_CATALOG.map((b) => b.id),
                            ownedJumpers: JUMPER_CATALOG.map((j) => j.id),
                            ownedMasks: MASK_CATALOG.map((m) => m.id),
                            hasFrontPouch: true,
                          }),
                          'Tüm araç, çanta, bot, jumper, maske ve Ön Çanta açıldı!',
                        )
                      }
                      className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2.5 px-3 font-display font-bold text-white"
                    >
                      Tüm Ekipmanları Aç
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        runMutation(
                          (prev) => ({
                            ...prev,
                            toolId: 'peak_shovel',
                            bagId: 'peak_bag',
                            bootsId: 'shiny_boots',
                            jumperId: 'peak_jumper',
                            maskId: 'cloud_mask',
                            hasFrontPouch: true,
                            peakShovelLevel: 20,
                            peakShovelXp: 0,
                            ownedTools: Array.from(new Set([...prev.ownedTools, 'peak_shovel'])),
                            ownedBags: Array.from(new Set([...prev.ownedBags, 'peak_bag'])),
                            ownedBoots: Array.from(new Set([...prev.ownedBoots, 'shiny_boots'])),
                            ownedJumpers: Array.from(new Set([...prev.ownedJumpers, 'peak_jumper'])),
                            ownedMasks: Array.from(new Set([...prev.ownedMasks, 'cloud_mask'])),
                          }),
                          'Peak Seti (Peak Shovel Lv.20 + Peak Jumper + Shiny Boots) kuşanıldı!',
                        )
                      }
                      className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-fuchsia-500 to-purple-800 py-2.5 px-3 font-display font-bold text-white"
                    >
                      Peak Setini Kuşan
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        runMutation(
                          (prev) => ({
                            ...prev,
                            toolId: 'rainbow_shovel',
                            bagId: 'rainbow_bag',
                            bootsId: 'rainbow_boots',
                            jumperId: 'rainbow_jumper',
                            maskId: 'rainbow_mask',
                            rainbowShovelLevel: 100,
                            rainbowShovelXp: 0,
                            rainbowTreeActivated: true,
                            hasFrontPouch: true,
                            ownedTools: Array.from(new Set([...prev.ownedTools, 'rainbow_shovel'])),
                            ownedBags: Array.from(new Set([...prev.ownedBags, 'rainbow_bag'])),
                            ownedBoots: Array.from(new Set([...prev.ownedBoots, 'rainbow_boots'])),
                            ownedJumpers: Array.from(new Set([...prev.ownedJumpers, 'rainbow_jumper'])),
                            ownedMasks: Array.from(new Set([...prev.ownedMasks, 'rainbow_mask'])),
                          }),
                          'Rainbow Endgame Seti (Shovel Lv.100 + Bag + Boots + Jumper + Mask) kuşanıldı!',
                        )
                      }
                      className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-pink-500 via-amber-400 to-sky-500 py-2.5 px-3 font-display font-bold text-white shadow-lg"
                    >
                      🌈 Rainbow Setini Kuşan
                    </button>
                  </div>

                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="mb-1 block font-display font-bold text-[#ffe259]">
                        ⛏️ Araç (Tool)
                      </label>
                      <select
                        value={save.toolId}
                        onChange={(e) => {
                          const id = e.target.value;
                          const name = TOOL_CATALOG.find((t) => t.id === id)?.name ?? id;
                          runMutation(
                            (prev) => ({
                              ...prev,
                              toolId: id,
                              ownedTools: Array.from(new Set([...prev.ownedTools, id])),
                            }),
                            `${name} kuşanıldı!`,
                          );
                        }}
                        className="w-full rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-2.5 py-2 font-extrabold text-[#2b1603]"
                      >
                        {TOOL_CATALOG.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block font-display font-bold text-[#ffe259]">
                        🎒 Çanta (Bag)
                      </label>
                      <select
                        value={save.bagId}
                        onChange={(e) => {
                          const id = e.target.value;
                          const name = BAG_CATALOG.find((b) => b.id === id)?.name ?? id;
                          runMutation(
                            (prev) => ({
                              ...prev,
                              bagId: id,
                              ownedBags: Array.from(new Set([...prev.ownedBags, id])),
                            }),
                            `${name} kuşanıldı!`,
                          );
                        }}
                        className="w-full rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-2.5 py-2 font-extrabold text-[#2b1603]"
                      >
                        {BAG_CATALOG.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block font-display font-bold text-[#ffe259]">
                        🥾 Bot (Boots)
                      </label>
                      <select
                        value={save.bootsId ?? ''}
                        onChange={(e) => {
                          const id = e.target.value || null;
                          const name = id ? (BOOTS_CATALOG.find((b) => b.id === id)?.name ?? id) : 'Yok';
                          runMutation(
                            (prev) => ({
                              ...prev,
                              bootsId: id,
                              ownedBoots: id ? Array.from(new Set([...prev.ownedBoots, id])) : prev.ownedBoots,
                            }),
                            id ? `${name} kuşanıldı!` : 'Bot çıkarıldı.',
                          );
                        }}
                        className="w-full rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-2.5 py-2 font-extrabold text-[#2b1603]"
                      >
                        <option value="">Bot Yok</option>
                        {BOOTS_CATALOG.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block font-display font-bold text-[#ffe259]">
                        🪂 Jumper (Zıplayıcı)
                      </label>
                      <select
                        value={save.jumperId ?? ''}
                        onChange={(e) => {
                          const id = e.target.value || null;
                          const name = id ? (JUMPER_CATALOG.find((j) => j.id === id)?.name ?? id) : 'Yok';
                          runMutation(
                            (prev) => ({
                              ...prev,
                              jumperId: id,
                              ownedJumpers: id ? Array.from(new Set([...prev.ownedJumpers, id])) : prev.ownedJumpers,
                            }),
                            id ? `${name} kuşanıldı!` : 'Jumper çıkarıldı.',
                          );
                        }}
                        className="w-full rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-2.5 py-2 font-extrabold text-[#2b1603]"
                      >
                        <option value="">Jumper Yok</option>
                        {JUMPER_CATALOG.map((j) => (
                          <option key={j.id} value={j.id}>
                            {j.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block font-display font-bold text-[#ffe259]">
                        🎭 Maske (Mask)
                      </label>
                      <select
                        value={save.maskId ?? ''}
                        onChange={(e) => {
                          const id = e.target.value || null;
                          const name = id ? (MASK_CATALOG.find((m) => m.id === id)?.name ?? id) : 'Yok';
                          runMutation(
                            (prev) => ({
                              ...prev,
                              maskId: id,
                              ownedMasks: id ? Array.from(new Set([...prev.ownedMasks, id])) : prev.ownedMasks,
                            }),
                            id ? `${name} kuşanıldı!` : 'Maske çıkarıldı.',
                          );
                        }}
                        className="w-full rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-2.5 py-2 font-extrabold text-[#2b1603]"
                      >
                        <option value="">Maske Yok</option>
                        {MASK_CATALOG.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-display font-bold text-[#ffe259]">
                        🎨 Kovan Rengi
                      </label>
                      <select
                        value={save.hiveColor ?? ''}
                        onChange={(e) => {
                          const val = (e.target.value || null) as HiveColorId | null;
                          runMutation(
                            (prev) => ({ ...prev, hiveColor: val }),
                            val ? `Kovan rengi ${val.toUpperCase()} yapıldı!` : 'Kovan rengi sıfırlandı.',
                          );
                        }}
                        className="w-full rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-2.5 py-2 font-extrabold text-[#2b1603]"
                      >
                        <option value="">Varsayılan Kovan</option>
                        {HIVE_COLOR_CATALOG.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.bonusLabel})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'quests' && (
                <div className="space-y-3 text-xs">
                  {/* Black Bear */}
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#ffe259]">
                        🐻 Black Bear Görevleri
                      </span>
                      <span className="font-mono-num font-bold text-amber-100">
                        {activeQuest
                          ? `#${save.questIndex + 1}/${QUEST_LINE.length}: ${activeQuest.title}`
                          : 'Tümü Tamamlandı!'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={!activeQuest}
                        onClick={() =>
                          runMutation((prev) => {
                            const q = getQuestAt(prev.questIndex);
                            if (!q) return prev;
                            const nextProg: Record<string, number> = { ...prev.questProgress };
                            q.objectives.forEach((o) => {
                              nextProg[o.id] = o.required;
                            });
                            return {
                              ...prev,
                              questAccepted: true,
                              questProgress: nextProg,
                            };
                          }, 'Aktif Black Bear görevinin tüm hedefleri dolduruldu!')
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-3 font-display font-bold text-white disabled:opacity-40"
                      >
                        Aktif Görev Hedeflerini Doldur
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          runMutation(
                            (prev) => ({
                              ...prev,
                              questIndex: QUEST_LINE.length,
                              questAccepted: false,
                              questProgress: {},
                              completedQuestIds: QUEST_LINE.map((q) => q.id),
                            }),
                            'Tüm Black Bear görevleri tamamlandı!',
                          )
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] py-2 px-3 font-display font-bold text-[#2b1603]"
                      >
                        Tüm Black Bear Görevlerini Bitir
                      </button>
                    </div>
                  </div>

                  {/* Highland NPC */}
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#ffe259]">
                        ⛰️ Highland Görevi
                      </span>
                      <span className="font-bold text-amber-100">
                        {save.highlandQuestCompleted ? 'Tamamlandı' : 'Devam Ediyor'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        runMutation((prev) => {
                          const fullProg: Record<string, number> = {};
                          HIGHLAND_QUEST_FIELDS.forEach((f) => {
                            fullProg[f.id] = HIGHLAND_QUEST_TARGET;
                          });
                          return {
                            ...prev,
                            highlandQuestAccepted: true,
                            highlandQuestProgress: fullProg,
                          };
                        }, 'Highland görevinin tüm tarla hedefleri dolduruldu!')
                      }
                      className="bss-gloss w-full rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-sky-400 to-blue-600 py-2 px-3 font-display font-bold text-white"
                    >
                      Highland Hedeflerini Doldur
                    </button>
                  </div>

                  {/* Color Bee */}
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#ffe259]">
                        🌈 Color Bee Görevleri
                      </span>
                      <span className="font-mono-num font-bold text-amber-100">
                        {save.colorBeeChosenColor
                          ? isColorBeeColorDone(save, save.colorBeeChosenColor)
                            ? `${save.colorBeeChosenColor.toUpperCase()} 10/10 ✓ (${HIVE_COLOR_CATALOG.filter((c) => isColorBeeColorDone(save, c.id)).length}/5 Renk)`
                            : `${save.colorBeeChosenColor.toUpperCase()} · ${activeColorBeeStepIdx}/${COLOR_BEE_QUESTS.length}`
                          : 'Renk Seçilmedi'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={!currentColorStep || Boolean(save.colorBeeChosenColor && isColorBeeColorDone(save, save.colorBeeChosenColor))}
                        onClick={() =>
                          runMutation((prev) => {
                            const c = prev.colorBeeChosenColor ?? 'blue';
                            const stepIdx = getColorBeeStepForColor(prev, c);
                            const stepDef = COLOR_BEE_QUESTS[stepIdx];
                            if (!stepDef) return prev;
                            return {
                              ...prev,
                              colorBeeChosenColor: c,
                              colorBeeProgress: stepDef.targetPollen,
                              colorBeeProgressByColor: {
                                ...(prev.colorBeeProgressByColor ?? {}),
                                [c]: stepDef.targetPollen,
                              },
                            };
                          }, 'Aktif Color Bee adımı dolduruldu!')
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-purple-400 to-violet-700 py-2 px-3 font-display font-bold text-white disabled:opacity-40"
                      >
                        Aktif Adımı Doldur
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          runMutation((prev) => {
                            const c = prev.colorBeeChosenColor ?? 'blue';
                            const doneSet = Array.from(new Set([...(prev.colorBeeCompletedColors ?? []), c]));
                            return {
                              ...prev,
                              colorBeeChosenColor: c,
                              colorBeeQuestStep: COLOR_BEE_QUESTS.length,
                              colorBeeCompleted: true,
                              colorBeeProgress: 0,
                              colorBeeStepsByColor: {
                                ...(prev.colorBeeStepsByColor ?? {}),
                                [c]: COLOR_BEE_QUESTS.length,
                              },
                              colorBeeProgressByColor: {
                                ...(prev.colorBeeProgressByColor ?? {}),
                                [c]: 0,
                              },
                              colorBeeCompletedColors: doneSet,
                            };
                          }, 'Seçili Color Bee rengi 10/10 tamamlandı!')
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-amber-300 to-amber-600 py-2 px-3 font-display font-bold text-[#2b1603]"
                      >
                        Seçili Rengi Bitir
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          runMutation((prev) => {
                            const allSteps: Partial<Record<HiveColorId, number>> = {};
                            const allProg: Partial<Record<HiveColorId, number>> = {};
                            const allColors: HiveColorId[] = HIVE_COLOR_CATALOG.map((c) => c.id);
                            for (const c of allColors) {
                              allSteps[c] = COLOR_BEE_QUESTS.length;
                              allProg[c] = 0;
                            }
                            return {
                              ...prev,
                              colorBeeChosenColor: prev.colorBeeChosenColor ?? 'blue',
                              colorBeeQuestStep: COLOR_BEE_QUESTS.length,
                              colorBeeCompleted: true,
                              colorBeeProgress: 0,
                              colorBeeStepsByColor: allSteps,
                              colorBeeProgressByColor: allProg,
                              colorBeeCompletedColors: allColors,
                            };
                          }, 'Color Bee tüm 5 renk (50/50) tamamlandı!')
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-pink-400 to-rose-700 py-2 px-3 font-display font-bold text-white"
                      >
                        5/5 Rengi Bitir
                      </button>
                    </div>
                  </div>

                  {/* Color Bear */}
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#ffe259]">
                        🎨 Color Bear (30 Arı · 44 Görev/Renk)
                      </span>
                      <span className="font-mono-num font-bold text-amber-100">
                        {save.colorBearActiveColor
                          ? `${save.colorBearActiveColor.toUpperCase()} · ${(save.colorBearSteps?.[save.colorBearActiveColor] ?? 0)}/${COLOR_BEAR_QUEST_COUNT} (${(save.colorBearCompletedColors ?? []).length}/5)`
                          : `Renk Seçilmedi (${(save.colorBearCompletedColors ?? []).length}/5)`}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          runMutation((prev) => {
                            const c = prev.colorBearActiveColor ?? 'red';
                            const step = Math.max(0, Math.floor(prev.colorBearSteps?.[c] ?? 0));
                            const q = getColorBearQuest(c, step);
                            if (!q) return prev;
                            const filled: Record<string, number> = {};
                            for (const obj of q.objectives) filled[obj.id] = obj.required;
                            return {
                              ...prev,
                              colorBeeCompleted: true,
                              colorBearActiveColor: c,
                              colorBearProgressByColor: {
                                ...(prev.colorBearProgressByColor ?? {}),
                                [c]: filled,
                              },
                            };
                          }, 'Aktif Color Bear görevinin hedefleri dolduruldu!')
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-orange-400 to-rose-600 py-2 px-3 font-display font-bold text-white"
                      >
                        Aktif Adımı Doldur
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          runMutation((prev) => {
                            const c = prev.colorBearActiveColor ?? 'red';
                            const curDone = prev.colorBearCompletedColors ?? [];
                            return {
                              ...prev,
                              colorBeeCompleted: true,
                              colorBearActiveColor: c,
                              colorBearSteps: {
                                ...(prev.colorBearSteps ?? {}),
                                [c]: COLOR_BEAR_QUEST_COUNT,
                              },
                              colorBearProgressByColor: {
                                ...(prev.colorBearProgressByColor ?? {}),
                                [c]: {},
                              },
                              colorBearCompletedColors: curDone.includes(c) ? curDone : [...curDone, c],
                            };
                          }, 'Seçili Color Bear renginin 44/44 görevi bitirildi!')
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-emerald-400 to-green-700 py-2 px-3 font-display font-bold text-white"
                      >
                        Seçili Rengi (44/44) Bitir
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          runMutation((prev) => {
                            const allSteps: Partial<Record<HiveColorId, number>> = {};
                            const allProg: Partial<Record<HiveColorId, Record<string, number>>> = {};
                            const allColors: HiveColorId[] = HIVE_COLOR_CATALOG.map((c) => c.id);
                            for (const c of allColors) {
                              allSteps[c] = COLOR_BEAR_QUEST_COUNT;
                              allProg[c] = {};
                            }
                            return {
                              ...prev,
                              colorBeeCompleted: true,
                              colorBearActiveColor: prev.colorBearActiveColor ?? 'red',
                              colorBearSteps: allSteps,
                              colorBearProgressByColor: allProg,
                              colorBearCompletedColors: allColors,
                            };
                          }, 'Color Bear tüm 5 renk (5x44) bitirildi!')
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-cyan-400 to-sky-700 py-2 px-3 font-display font-bold text-white"
                      >
                        5/5 Rengi (44/44) Bitir
                      </button>
                    </div>
                  </div>

                  {/* Rainbow Tree */}
                  <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#1a120c] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#ffe259]">
                        🌈 Gökkuşağı Ağacı (30 Arı Bölgesi)
                      </span>
                      <span className="font-mono-num font-bold text-amber-100">
                        {save.rainbowTreeActivated ? 'Aktif ✓' : 'Kilitli'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          runMutation(
                            (prev) => ({ ...prev, rainbowTreeActivated: !prev.rainbowTreeActivated }),
                            save.rainbowTreeActivated
                              ? 'Gökkuşağı Ağacı kapatıldı.'
                              : 'Gökkuşağı Ağacı aktif edildi!',
                          )
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-500 py-2 px-3 font-display font-bold text-white"
                      >
                        {save.rainbowTreeActivated ? 'Ağacı Kapat' : '🌈 Gökkuşağı Ağacını Aç'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          runMutation((prev) => {
                            const allColors: HiveColorId[] = HIVE_COLOR_CATALOG.map((c) => c.id);
                            const cbSteps: Partial<Record<HiveColorId, number>> = {};
                            const cbProg: Partial<Record<HiveColorId, number>> = {};
                            const bearSteps: Partial<Record<HiveColorId, number>> = {};
                            const bearProg: Partial<Record<HiveColorId, Record<string, number>>> = {};
                            for (const c of allColors) {
                              cbSteps[c] = COLOR_BEE_QUESTS.length;
                              cbProg[c] = 0;
                              bearSteps[c] = COLOR_BEAR_QUEST_COUNT;
                              bearProg[c] = {};
                            }
                            return {
                              ...prev,
                              rainbowTreeActivated: true,
                              colorBeeChosenColor: prev.colorBeeChosenColor ?? 'blue',
                              colorBeeQuestStep: COLOR_BEE_QUESTS.length,
                              colorBeeCompleted: true,
                              colorBeeProgress: 0,
                              colorBeeStepsByColor: cbSteps,
                              colorBeeProgressByColor: cbProg,
                              colorBeeCompletedColors: allColors,
                              colorBearActiveColor: prev.colorBearActiveColor ?? 'red',
                              colorBearSteps: bearSteps,
                              colorBearProgressByColor: bearProg,
                              colorBearCompletedColors: allColors,
                            };
                          }, 'Gökkuşağı Ağacı + Color Bee (5/5) + Color Bear (5/5) hazır!')
                        }
                        className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-fuchsia-400 to-purple-800 py-2 px-3 font-display font-bold text-white"
                      >
                        🌟 Rainbow Bee Şartlarını Tamamla
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
