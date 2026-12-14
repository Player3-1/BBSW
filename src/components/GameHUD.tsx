import React, { useEffect, useRef, useState } from 'react';
import {
  ActiveBuff,
  BugStatus,
  COLOR_BEAR_QUEST_COUNT,
  COLOR_BEE_QUESTS,
  computeGlobalBonuses,
  FieldDef,
  FloatingPopup,
  getColorBearQuest,
  getColorBeeProgressForColor,
  getColorBeeStepForColor,
  getEffectiveBagCapacity,
  getHiveUpgradePrice,
  getMaxHiveUpgradeAffordable,
  getPeakShovelXpNeeded,
  getQuestAt,
  HIGHLAND_QUEST_FIELDS,
  HIGHLAND_QUEST_TARGET,
  HIVE_COLOR_CATALOG,
  isAutoJellyActive,
  isColorBearQuestReady,
  isColorBeeColorDone,
  LootLogEntry,
  MAX_HIVE_UPGRADE_LEVEL,
  MAX_PEAK_SHOVEL_LEVEL,
  NearbyInteractable,
  SaveState,
} from '../game/types';

export type MenuModalType =
  | 'hive'
  | 'items'
  | 'quests'
  | 'badges'
  | 'settings'
  | 'shop'
  | 'bear'
  | 'highland_npc'
  | 'color_bee'
  | 'color_bear'
  | 'rainbow_tree';

interface GameHUDProps {
  save: SaveState;
  currentField: FieldDef | null;
  nearby: NearbyInteractable | null;
  converting: boolean;
  buffs: ActiveBuff[];
  bugStatus: BugStatus | null;
  playerHp: number;
  playerMaxHp: number;
  popups: FloatingPopup[];
  lootLogs: LootLogEntry[];
  autoDig: boolean;
  muted: boolean;
  questReadyToClaim: boolean;
  activeModal: MenuModalType | null;
  onToggleAutoDig: () => void;
  onSwingNow: () => void;
  onResetCharacter: () => void;
  onResetSave: () => void;
  onInteract: () => void;
  onOpenModal: (modal: MenuModalType | null) => void;
  onToggleMute: () => void;
  onTouchMove: (x: number, z: number) => void;
  onTouchSwing: (active: boolean) => void;
  onTouchJump: () => void;
  onZoomDelta: (delta: number) => void;
  onUpgradeHive: () => void;
  onUpgradeHiveMax?: () => void;
  onOpenMenu: () => void;
  canAccessAdmin?: boolean;
  onOpenAdminPanel?: () => void;
}

function fmtNum(n: number): string {
  return Math.floor(n).toLocaleString('en-US');
}

function getBuffDurationMs(id: string): number {
  if (id === 'super_potion') return 20 * 60 * 1000;
  if (id === 'dwarf_boost') return 15 * 60 * 1000;
  if (id.endsWith('_potion')) return 10 * 60 * 1000;
  if (id === 'dino_love') return 30000;
  if (id === 'melody') return 30000;
  if (id === 'focus') return 25000;
  if (id === 'attack_boost') return 20000;
  if (id === 'eye') return 15000;
  if (id === 'ice_token') return 15000;
  if (id === 'dark_token') return 12000;
  if (id === 'hallucination') return 25000;
  if (id === 'demon_token') return 18000;
  if (id === 'flower_token') return 11000;
  if (id === 'rainbow_token') return 15000;
  if (id === 'cloud_instant') return 11000;
  if (id === 'rainbow_crit') return 4000;
  return 10000;
}

function getBuffSymbol(id: string): string {
  if (
    id === 'red_boost' ||
    id === 'blue_boost' ||
    id === 'white_boost' ||
    id === 'black_boost' ||
    id === 'green_boost'
  ) {
    return '▲';
  }
  if (id === 'super_potion') return '⚗️';
  if (id.endsWith('_potion')) return '🧪';
  if (id === 'dino_love') return '🦖';
  if (id === 'ice_token') return '❄️';
  if (id === 'dark_token') return '🌑';
  if (id === 'attack_boost') return '⚔';
  if (id === 'focus') return '◎';
  if (id === 'melody') return '♫';
  if (id === 'eye') return '◉';
  if (id === 'hallucination') return '◈';
  if (id === 'demon_token') return '🔥';
  if (id === 'flower_token') return '✿';
  if (id === 'rainbow_token') return '🌈';
  if (id === 'cloud_instant') return '☁️';
  if (id === 'rainbow_crit') return '💥';
  if (id === 'dwarf_boost') return '🧝';
  return '★';
}

function getBuffEffectText(b: ActiveBuff, blackBoostBase = 1.16): { effect: string; perStack: string } {
  switch (b.id) {
    case 'dino_love':
      return {
        effect: '+%25 Yeşil Polen · +%10 Tüm Polen',
        perStack: '30 saniyelik stacklenemez Dino Love güçlendirmesi',
      };
    case 'ice_token':
      return {
        effect: '+%33 Mavi & Beyaz Polen · -%30 Mob Hasar & Hız',
        perStack: '15 saniyelik buz kalkanı ve polen artışı',
      };
    case 'dark_token':
      return {
        effect: '+%50 Siyah Polen · +%12 Anında Dönüşüm',
        perStack: '12 saniyelik karanlık enerji artışı',
      };
    case 'red_potion':
      return {
        effect: 'x1.20 Kırmızı Polen',
        perStack: '10 dakikalık Kırmızı İksir güçlendirmesi',
      };
    case 'blue_potion':
      return {
        effect: 'x1.20 Mavi Polen',
        perStack: '10 dakikalık Mavi İksir güçlendirmesi',
      };
    case 'black_potion':
      return {
        effect: 'x1.20 Siyah Polen',
        perStack: '10 dakikalık Siyah İksir güçlendirmesi',
      };
    case 'white_potion':
      return {
        effect: 'x1.20 Beyaz Polen',
        perStack: '10 dakikalık Beyaz İksir güçlendirmesi',
      };
    case 'green_potion':
      return {
        effect: 'x1.20 Yeşil Polen',
        perStack: '10 dakikalık Yeşil İksir güçlendirmesi',
      };
    case 'super_potion':
      return {
        effect: 'x1.65 Tüm Polen · x1.75 Depolama Kapasitesi',
        perStack: '20 dakikalık Super Potion güçlendirmesi',
      };
    case 'red_boost':
      return {
        effect: `x${Math.pow(1.16, b.stacks).toFixed(2)} Kırmızı Polen`,
        perStack: 'Yük başına 1.16x Kırmızı Polen',
      };
    case 'blue_boost':
      return {
        effect: `x${Math.pow(1.16, b.stacks).toFixed(2)} Mavi Polen`,
        perStack: 'Yük başına 1.16x Mavi Polen',
      };
    case 'white_boost':
      return {
        effect: `x${Math.pow(1.16, b.stacks).toFixed(2)} Beyaz Polen`,
        perStack: 'Yük başına 1.16x Beyaz Polen',
      };
    case 'black_boost':
      return {
        effect: `x${Math.pow(blackBoostBase, b.stacks).toFixed(2)} Siyah Polen`,
        perStack: `Yük başına ${blackBoostBase.toFixed(2)}x Siyah Polen`,
      };
    case 'green_boost':
      return {
        effect: `x${Math.pow(1.16, b.stacks).toFixed(2)} Yeşil Polen`,
        perStack: 'Yük başına 1.16x Yeşil Polen',
      };
    case 'attack_boost':
      return {
        effect: `x${Math.pow(1.1, b.stacks).toFixed(2)} Arı Hasarı`,
        perStack: 'Yük başına 1.10x Arı Hasarı',
      };
    case 'focus':
      return {
        effect: `+%${b.stacks * 5} Kritik Şansı (Toplam %${Math.min(100, 1 + b.stacks * 5)})`,
        perStack: 'Yük başına +%5 Kritik Şansı',
      };
    case 'melody':
      return {
        effect: 'x2.00 Kritik Hasarı (4x Vuruş)',
        perStack: 'Kritik vuruş çarpanını ikiye katlar',
      };
    case 'eye':
      return {
        effect: `x${Math.pow(1.3, b.stacks).toFixed(2)} Tüm Polen Türleri`,
        perStack: 'Yük başına 1.30x Tüm Polenler',
      };
    case 'dwarf_boost':
      return {
        effect: '+%25 Yeşil Polen · +%20 Tüm Polen',
        perStack: '15 dakikalık Forest Dwarf güçlendirmesi',
      };
    case 'hallucination':
      return {
        effect: '+%50 Anında Bal · +%50 Polen · Token Süresi 2x Yavaş',
        perStack: 'TV Bee halüsinasyon güçlendirmesi (14sn / ★25sn)',
      };
    case 'demon_token':
      return {
        effect: 'Vurulan Moblara Yanma (%5 Mevcut Can/sn, Can <%25 iken %10)',
        perStack: '18 saniyelik Demon Bee yanma aurası',
      };
    case 'flower_token':
      return {
        effect: 'Çiçekten +%50 (+%75 ★) Polen · Item 2x (3x ★) Polen',
        perStack: '11 saniyelik Flower Bee çiçek ve item güçlendirmesi',
      };
    case 'rainbow_token':
      return {
        effect: '+%100 Anında Dönüşüm · +%100 Tüm Polen',
        perStack: '15 saniyelik stacklenemez Rainbow Bee güçlendirmesi',
      };
    case 'cloud_instant':
      return {
        effect: '%100 Anında Dönüşüm (Bulut Alanı)',
        perStack: 'Bulutun içinde durduğun sürece aktif (11sn)',
      };
    case 'rainbow_crit':
      return {
        effect: '%100 Kritik Şansı (Tüm vuruşlar kritik olur)',
        perStack: 'Rainbow Boots pasifi · Her 37sn bir 4sn sürer',
      };
    default:
      return {
        effect: b.label,
        perStack: `${b.stacks}/${b.maxStacks} yük aktif`,
      };
  }
}

function fmtCountdown(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  }
  return `${s}sn`;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  save,
  nearby,
  converting,
  buffs,
  playerHp,
  playerMaxHp,
  popups,
  lootLogs,
  autoDig,
  muted,
  questReadyToClaim,
  activeModal,
  onToggleAutoDig,
  onSwingNow,
  onResetCharacter,
  onResetSave,
  onInteract,
  onOpenModal,
  onToggleMute,
  onTouchMove,
  onTouchSwing,
  onTouchJump,
  onZoomDelta,
  onUpgradeHive,
  onUpgradeHiveMax,
  onOpenMenu,
  canAccessAdmin = false,
  onOpenAdminPanel,
}) => {
  const [showHelp, setShowHelp] = useState(false);
  const [showBearCard, setShowBearCard] = useState(true);
  const [showHighlandCard, setShowHighlandCard] = useState(true);
  const [showColorBeeCard, setShowColorBeeCard] = useState(true);
  const [showColorBearCard, setShowColorBearCard] = useState(true);
  const [showResetMenu, setShowResetMenu] = useState(false);
  const [confirmSaveWipe, setConfirmSaveWipe] = useState(false);
  const [hoveredBuffId, setHoveredBuffId] = useState<string | null>(null);
  const [showTouchControls, setShowTouchControls] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia?.('(pointer: coarse)').matches === true
    );
  });
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [touchSwinging, setTouchSwinging] = useState(false);
  const joyRef = useRef<HTMLDivElement | null>(null);
  const joyPointerIdRef = useRef<number | null>(null);
  const swingPointerIdRef = useRef<number | null>(null);
  const onTouchMoveRef = useRef(onTouchMove);
  const onTouchSwingRef = useRef(onTouchSwing);
  onTouchMoveRef.current = onTouchMove;
  onTouchSwingRef.current = onTouchSwing;

  useEffect(() => {
    if (!showTouchControls || activeModal !== null) {
      joyPointerIdRef.current = null;
      swingPointerIdRef.current = null;
      setJoyKnob({ x: 0, y: 0 });
      setTouchSwinging(false);
      onTouchMoveRef.current(0, 0);
      onTouchSwingRef.current(false);
    }
  }, [showTouchControls, activeModal]);

  useEffect(() => {
    const clearTouch = () => {
      joyPointerIdRef.current = null;
      swingPointerIdRef.current = null;
      setJoyKnob({ x: 0, y: 0 });
      setTouchSwinging(false);
      onTouchMoveRef.current(0, 0);
      onTouchSwingRef.current(false);
    };
    window.addEventListener('blur', clearTouch);
    return () => window.removeEventListener('blur', clearTouch);
  }, []);

  const updateJoystick = (clientX: number, clientY: number) => {
    const el = joyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(maxR, dist);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 2 ? Math.cos(angle) * (clamped / maxR) : 0;
    const ky = dist > 2 ? Math.sin(angle) * (clamped / maxR) : 0;
    setJoyKnob({ x: kx, y: ky });
    onTouchMove(kx, ky);
  };

  const resetJoystick = () => {
    joyPointerIdRef.current = null;
    setJoyKnob({ x: 0, y: 0 });
    onTouchMove(0, 0);
  };

  const superPotionActive = buffs.some((b) => b.id === 'super_potion');
  const capacity = Math.max(1, getEffectiveBagCapacity(save) * (superPotionActive ? 2 : 1));
  const totalPollen =
    save.pollen.white +
    save.pollen.red +
    save.pollen.blue +
    (save.pollen.black ?? 0) +
    (save.pollen.green ?? 0);
  const pollenPct = Math.min(100, (totalPollen / capacity) * 100);
  const isFull = totalPollen >= capacity;
  const activeQuest = getQuestAt(save.questIndex);
  const allBlackBearDone = !activeQuest;
  const questAccepted = Boolean(save.questAccepted) && Boolean(activeQuest);

  const highlandProg = save.highlandQuestProgress ?? {};
  const hasHighlandCard = Boolean(save.highlandQuestAccepted && !save.highlandQuestCompleted);
  const highlandReady =
    hasHighlandCard &&
    HIGHLAND_QUEST_FIELDS.every(
      (f) => Math.floor(highlandProg[f.id] ?? 0) >= HIGHLAND_QUEST_TARGET,
    );

  const chosenColorBee = save.colorBeeChosenColor ?? null;
  const colorStepIdx = chosenColorBee ? getColorBeeStepForColor(save, chosenColorBee) : 0;
  const activeColorQuest =
    chosenColorBee && !isColorBeeColorDone(save, chosenColorBee)
      ? COLOR_BEE_QUESTS[Math.min(COLOR_BEE_QUESTS.length - 1, colorStepIdx)]
      : undefined;
  const hasColorBeeCard = Boolean(chosenColorBee && activeColorQuest);
  const colorBeeProgressCur = chosenColorBee ? getColorBeeProgressForColor(save, chosenColorBee) : 0;
  const colorBeeReady =
    hasColorBeeCard &&
    Math.floor(colorBeeProgressCur) >= (activeColorQuest?.targetPollen ?? Infinity);

  const cbColor = save.colorBearActiveColor ?? null;
  const cbStepIdx = cbColor ? Math.max(0, Math.floor(save.colorBearSteps?.[cbColor] ?? 0)) : 0;
  const colorBeeUnlockedAny = Boolean(save.colorBeeCompleted || (save.colorBeeCompletedColors?.length ?? 0) > 0);
  const activeColorBearQuest =
    colorBeeUnlockedAny && cbColor ? getColorBearQuest(cbColor, cbStepIdx) : null;
  const hasColorBearCard = Boolean(activeColorBearQuest);
  const colorBearReady = isColorBearQuestReady(save);

  const anyQuestCardOpen =
    showBearCard ||
    (hasHighlandCard && showHighlandCard) ||
    (hasColorBeeCard && showColorBeeCard) ||
    (hasColorBearCard && showColorBearCard);
  const anyQuestCardClosed =
    !showBearCard ||
    (hasHighlandCard && !showHighlandCard) ||
    (hasColorBeeCard && !showColorBeeCard) ||
    (hasColorBearCard && !showColorBearCard);
  const anyQuestReady = questReadyToClaim || highlandReady || colorBeeReady || colorBearReady;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {/* Floating World Popups */}
      {popups.map((p) => (
        <div
          key={p.id}
          className="animate-float-popup pointer-events-none absolute font-display text-xs sm:text-base font-bold bss-cartoon-stroke-sm"
          style={{ left: p.x, top: p.y, color: p.color }}
        >
          {p.text}
        </div>
      ))}

      {/* Top BSS-Authentic Cartoon HUD Header */}
      <header className="pointer-events-none relative flex flex-wrap items-start justify-between gap-1 sm:gap-2 px-1.5 sm:px-2.5 pt-[max(0.4rem,env(safe-area-inset-top))] sm:pt-2.5">
        {/* Top-Left: Chunky Cartoon Wood Dock */}
        <nav
          aria-label="Oyun Menüsü"
          className="pointer-events-auto relative z-20 mx-auto sm:mx-0 flex w-full max-w-[420px] sm:w-auto sm:max-w-none flex-nowrap sm:flex-wrap items-center justify-between sm:justify-start gap-[2px] sm:gap-1 rounded-xl sm:rounded-2xl border-2 sm:border-[3px] border-[#14100c] bss-wood-frame px-1.5 py-1 sm:p-1.5"
        >
          <button
            type="button"
            onClick={onOpenMenu}
            title="Ana Menü [ESC]"
            aria-label="Ana Menü"
            className="bss-gloss flex h-7 sm:h-9 items-center gap-1 rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#6b543c] to-[#433323] px-2 sm:px-2.5 font-display text-xs font-bold text-[#ffe259] bss-cartoon-stroke-sm hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition-all shrink-0"
          >
            <span className="text-sm sm:text-base leading-none">🏠</span>
            <span className="hidden sm:inline">Menü</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(activeModal === 'hive' ? null : 'hive')}
            title={`Arılarım (Sürüm Listesi) [K] (${save.bees.length}/${save.unlockedSlots})`}
            aria-label="Arılarım"
            className={`bss-gloss relative flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] text-sm sm:text-lg leading-none transition-all active:translate-y-0.5 active:border-b-2 shrink-0 ${
              activeModal === 'hive'
                ? 'bg-gradient-to-b from-[#ffe259] to-[#f59e0b]'
                : 'bg-gradient-to-b from-[#54412f] to-[#36281c] hover:brightness-110'
            }`}
          >
            <span>🐝</span>
            <span className="absolute -bottom-1 -right-1 rounded border border-[#14100c] bg-[#fff5dc] px-0.5 sm:px-1 font-mono-num text-[8px] sm:text-[9px] font-extrabold text-[#2b1603] leading-tight shadow">
              {save.bees.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(activeModal === 'items' ? null : 'items')}
            title="Eşyalar & Envanter"
            aria-label="Eşyalar"
            className={`bss-gloss flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] text-sm sm:text-lg leading-none transition-all active:translate-y-0.5 active:border-b-2 shrink-0 ${
              activeModal === 'items'
                ? 'bg-gradient-to-b from-[#ffe259] to-[#f59e0b]'
                : 'bg-gradient-to-b from-[#54412f] to-[#36281c] hover:brightness-110'
            }`}
          >
            <span>📦</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(activeModal === 'quests' ? null : 'quests')}
            title="Görev Defteri [G]"
            aria-label="Görevler"
            className={`bss-gloss relative flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] text-sm sm:text-lg leading-none transition-all active:translate-y-0.5 active:border-b-2 shrink-0 ${
              activeModal === 'quests'
                ? 'bg-gradient-to-b from-[#ffe259] to-[#f59e0b]'
                : questReadyToClaim
                  ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a]'
                  : !allBlackBearDone && !questAccepted
                    ? 'bg-gradient-to-b from-[#fde047] to-[#f59e0b]'
                    : 'bg-gradient-to-b from-[#54412f] to-[#36281c] hover:brightness-110'
            }`}
          >
            <span>📜</span>
            {(questReadyToClaim || (!allBlackBearDone && !questAccepted)) && (
              <span
                className={`absolute -top-1 -right-1 flex h-3.5 w-3.5 sm:h-4 sm:w-4 items-center justify-center rounded-full border-[1.5px] border-[#14100c] text-[9px] sm:text-[10px] font-extrabold leading-none shadow ${
                  questReadyToClaim ? 'bg-emerald-300 text-[#052e16]' : 'bg-[#ffe259] text-[#2b1603]'
                }`}
              >
                {questReadyToClaim ? '?' : '!'}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(activeModal === 'badges' ? null : 'badges')}
            title="Arıcı Rozetleri"
            aria-label="Rozetler"
            className={`bss-gloss flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] text-sm sm:text-lg leading-none transition-all active:translate-y-0.5 active:border-b-2 shrink-0 ${
              activeModal === 'badges'
                ? 'bg-gradient-to-b from-[#ffe259] to-[#f59e0b]'
                : 'bg-gradient-to-b from-[#54412f] to-[#36281c] hover:brightness-110'
            }`}
          >
            <span>🏅</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(activeModal === 'settings' ? null : 'settings')}
            title="Ayarlar & Otomasyon"
            aria-label="Ayarlar"
            className={`bss-gloss relative flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] text-sm sm:text-lg leading-none transition-all active:translate-y-0.5 active:border-b-2 shrink-0 ${
              activeModal === 'settings'
                ? 'bg-gradient-to-b from-[#ffe259] to-[#f59e0b]'
                : 'bg-gradient-to-b from-[#54412f] to-[#36281c] hover:brightness-110'
            }`}
          >
            <span>⚙️</span>
            {save.autoConverter && (
              <span className="absolute -top-1 -right-1 h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full border border-[#14100c] bg-cyan-400" />
            )}
            {isAutoJellyActive(save.autoJelly) && (
              <span className="absolute -bottom-1 -right-1 h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full border border-[#14100c] bg-purple-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleAutoDig}
            title={autoDig ? 'Oto-Kaz: Açık' : 'Oto-Kaz: Kapalı'}
            aria-label="Oto-Kaz"
            className={`bss-gloss relative flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] text-sm sm:text-lg leading-none transition-all active:translate-y-0.5 active:border-b-2 shrink-0 ${
              autoDig
                ? 'bg-gradient-to-b from-[#ffe259] to-[#f59e0b]'
                : 'bg-gradient-to-b from-[#54412f] to-[#36281c] hover:brightness-110'
            }`}
          >
            <span>⛏️</span>
            {autoDig && (
              <span className="absolute -bottom-1 -right-1 h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full border border-[#14100c] bg-emerald-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowResetMenu((v) => !v);
              setConfirmSaveWipe(false);
              setShowHelp(false);
            }}
            title="Sıfırla / Kovana Dön"
            aria-label="Sıfırla"
            className={`bss-gloss flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] text-sm sm:text-lg leading-none transition-all active:translate-y-0.5 active:border-b-2 shrink-0 ${
              showResetMenu
                ? 'bg-gradient-to-b from-sky-300 to-sky-500'
                : 'bg-gradient-to-b from-[#54412f] to-[#36281c] hover:brightness-110'
            }`}
          >
            <span>🔄</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? 'Sesi Aç' : 'Sesi Kapat'}
            aria-label={muted ? 'Sesi Aç' : 'Sesi Kapat'}
            className="bss-gloss flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#54412f] to-[#36281c] text-xs sm:text-base leading-none hover:brightness-110 active:translate-y-0.5 active:border-b-2 shrink-0"
          >
            <span>{muted ? '🔇' : '🔊'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTouchControls((v) => !v)}
            title={showTouchControls ? 'Dokunmatik Kontrolleri Gizle' : 'Dokunmatik Kontrolleri Göster'}
            aria-label="Dokunmatik Kontroller"
            className={`bss-gloss flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] text-xs sm:text-base leading-none transition-all active:translate-y-0.5 active:border-b-2 shrink-0 ${
              showTouchControls
                ? 'bg-gradient-to-b from-[#ffe259] to-[#f59e0b]'
                : 'bg-gradient-to-b from-[#54412f] to-[#36281c] hover:brightness-110'
            }`}
          >
            <span>🎮</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowHelp((h) => !h);
              setShowResetMenu(false);
            }}
            title="Kontroller"
            aria-label="Kontroller"
            className="bss-gloss flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#54412f] to-[#36281c] text-xs sm:text-base leading-none hover:brightness-110 active:translate-y-0.5 active:border-b-2 shrink-0"
          >
            <span>❓</span>
          </button>

          {canAccessAdmin && onOpenAdminPanel && (
            <button
              type="button"
              onClick={onOpenAdminPanel}
              title="Admin Paneli"
              aria-label="Admin Paneli"
              className="bss-gloss flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 border-b-[3px] sm:border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#fde047] via-[#f59e0b] to-[#b45309] text-xs sm:text-base leading-none hover:brightness-110 active:translate-y-0.5 active:border-b-2 shrink-0"
            >
              <span>👑</span>
            </button>
          )}

          {/* Reset Dropdown Popover */}
          {showResetMenu && (
            <div className="absolute left-0 top-full z-30 mt-2 w-64 rounded-2xl border-[3px] border-[#14100c] bss-wood-frame p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#ffe259] border-b border-[#54412f] pb-1.5">
                <span className="font-display">Sıfırlama Seçenekleri</span>
                <button
                  type="button"
                  onClick={() => {
                    setShowResetMenu(false);
                    setConfirmSaveWipe(false);
                  }}
                  className="text-amber-200/80 hover:text-white"
                >
                  Kapat
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onResetCharacter();
                  setShowResetMenu(false);
                }}
                className="bss-gloss w-full rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-3 py-2 text-left text-xs font-extrabold text-[#2b1603] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
              >
                <div>Karakteri Kovana Döndür</div>
                <div className="text-[11px] font-bold text-[#542b06]">
                  İlerlemeyi koruyarak başlangıca ışınlar
                </div>
              </button>

              {!confirmSaveWipe ? (
                <button
                  type="button"
                  onClick={() => setConfirmSaveWipe(true)}
                  className="bss-gloss w-full rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-600 to-rose-800 px-3 py-2 text-left text-xs font-extrabold text-white hover:brightness-110 transition-colors"
                >
                  <div>Oyunu Baştan Sıfırla</div>
                  <div className="text-[11px] font-normal text-rose-100/90">
                    Tüm kayıtlı ilerlemeyi siler
                  </div>
                </button>
              ) : (
                <div className="rounded-xl border-2 border-[#14100c] bg-rose-950/90 p-2.5 space-y-2">
                  <div className="text-[11px] font-bold text-rose-100">
                    Tüm bal, arılar ve ekipman silinsin mi?
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmSaveWipe(false);
                        setShowResetMenu(false);
                        onResetSave();
                      }}
                      className="flex-1 rounded-lg border-2 border-[#14100c] bg-rose-500 py-1.5 text-xs font-extrabold text-white hover:bg-rose-400"
                    >
                      Evet, Sıfırla
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmSaveWipe(false)}
                      className="flex-1 rounded-lg border-2 border-[#14100c] bg-[#2c2118] py-1.5 text-xs font-bold text-amber-100 hover:text-white"
                    >
                      Vazgeç
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Top-Center: Glossy BSS Bal (Honey), Çanta (Bag) & Can (HP) Meters */}
        <div className="pointer-events-auto order-last w-full flex flex-col items-center gap-1 2xl:order-none 2xl:w-auto 2xl:absolute 2xl:left-1/2 2xl:-translate-x-1/2 2xl:top-2.5">
          <div className="grid w-full max-w-[330px] grid-cols-2 items-center gap-1 sm:flex sm:w-auto sm:max-w-none sm:flex-nowrap sm:justify-center sm:gap-2">
            {/* Honey Counter Plaque */}
            <div className="bss-gloss flex h-7 sm:h-auto items-center justify-center gap-1 sm:gap-2 rounded-xl sm:rounded-2xl border-2 sm:border-[3px] border-[#14100c] bg-gradient-to-b from-[#ffe259] via-[#fbbf24] to-[#d97706] px-2 sm:px-4 py-0.5 sm:py-1.5 shadow-[0_3px_0_#14100c] sm:shadow-[0_4px_0_#14100c]">
              <span className="text-xs sm:text-lg leading-none drop-shadow-[0_1px_0_rgba(0,0,0,0.35)]" aria-hidden="true">
                🍯
              </span>
              <div className="flex items-baseline justify-center gap-0.5 sm:gap-1 whitespace-nowrap text-center">
                <span className="font-display text-[10px] sm:text-xs font-bold text-[#3d1e04]">Bal:</span>
                <span className="font-mono-num text-[11px] sm:text-[15px] font-extrabold text-white bss-cartoon-stroke-sm">
                  {fmtNum(save.honey)}
                </span>
              </div>
            </div>

            {/* Player Health Bar (Top-right on portrait phones, 3rd on tablet/desktop) */}
            <div className="flex h-7 sm:h-auto sm:order-3 sm:min-w-[152px] items-center gap-1 rounded-xl sm:rounded-2xl border-2 sm:border-[3px] border-[#14100c] bss-wood-frame p-0.5 sm:p-1">
              <span className="ml-0.5 sm:ml-1 text-[11px] sm:text-sm leading-none shrink-0" aria-hidden="true">
                ❤️
              </span>
              <div className="relative h-full sm:h-6 flex-1 overflow-hidden rounded-lg sm:rounded-xl border border-[#14100c] sm:border-2 bg-[#160f0a] shadow-inner">
                <div
                  className={`bss-gloss h-full transition-all duration-150 ${
                    playerHp <= playerMaxHp * 0.3
                      ? 'bg-gradient-to-b from-rose-400 to-red-700'
                      : 'bg-gradient-to-b from-[#4ade80] to-[#16a34a]'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, (playerHp / Math.max(1, playerMaxHp)) * 100))}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center gap-0.5 sm:gap-1 px-1 sm:px-2 text-center text-[10px] sm:text-[11px] font-extrabold text-white bss-cartoon-stroke-sm whitespace-nowrap">
                  <span>Can</span>
                  <span className="opacity-75">·</span>
                  <span className="font-mono-num">
                    {playerHp}/{playerMaxHp}
                  </span>
                </div>
              </div>
            </div>

            {/* Bag / Pollen Capacity Bar & Peak Shovel Badge */}
            <div className="col-span-2 sm:col-span-1 sm:order-2 relative flex flex-col items-center">
              <div className="flex w-full h-7 sm:h-auto sm:min-w-[245px] items-center gap-1 sm:gap-2 rounded-xl sm:rounded-2xl border-2 sm:border-[3px] border-[#14100c] bss-wood-frame p-0.5 sm:p-1">
                <span className="ml-1 text-xs sm:text-base leading-none shrink-0" aria-hidden="true">
                  🎒
                </span>
                <div className="relative h-full sm:h-6 flex-1 overflow-hidden rounded-lg sm:rounded-xl border border-[#14100c] sm:border-2 bg-[#160f0a] shadow-inner">
                  <div
                    className={`bss-gloss h-full transition-all duration-150 ${
                      isFull
                        ? 'bg-gradient-to-b from-[#f87171] to-[#dc2626]'
                        : converting
                          ? 'bg-gradient-to-b from-[#fde047] to-[#ea580c]'
                          : 'bg-gradient-to-b from-[#fbbf24] to-[#ea580c]'
                    }`}
                    style={{ width: `${pollenPct}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center gap-1 sm:gap-1.5 px-2 text-center text-[10.5px] sm:text-[11px] font-extrabold text-white bss-cartoon-stroke-sm whitespace-nowrap">
                    <span>{isFull ? 'DOLU!' : converting ? 'Bal...' : 'Çanta'}</span>
                    <span className="opacity-75">·</span>
                    <span className="font-mono-num">
                      {fmtNum(totalPollen)} / {fmtNum(capacity)}
                    </span>
                  </div>
                </div>
              </div>

              {save.toolId === 'peak_shovel' && (() => {
                const pLvl = Math.min(MAX_PEAK_SHOVEL_LEVEL, Math.max(0, Math.floor(save.peakShovelLevel ?? 0)));
                const pXp = Math.max(0, Math.floor(save.peakShovelXp ?? 0));
                const pNeed = getPeakShovelXpNeeded(pLvl);
                return (
                  <div className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1 sm:gap-1.5 rounded-lg border border-[#14100c] bg-[#1a120c]/95 px-2 py-0.5 text-[9.5px] sm:text-[10px] font-mono-num font-extrabold text-yellow-200 shadow whitespace-nowrap">
                    <span>⛏️ Peak Shovel Sv.{pLvl}/{MAX_PEAK_SHOVEL_LEVEL}</span>
                    <span className="text-emerald-300">(+%{pLvl * 4})</span>
                    <span className="text-amber-100/80">
                      {pLvl >= MAX_PEAK_SHOVEL_LEVEL ? 'MAX' : `${pXp}/${pNeed} XP`}
                    </span>
                  </div>
                );
              })()}
              {save.toolId === 'rainbow_shovel' && (() => {
                const rLvl = Math.min(100, Math.max(0, Math.floor(save.rainbowShovelLevel ?? 0)));
                const rXp = Math.max(0, Math.floor(save.rainbowShovelXp ?? 0));
                const rNeed = rLvl === 99 ? 7777 : 100;
                const hasRbBee = save.bees.some((b) => b.speciesId === 'rainbow');
                return (
                  <div className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1 sm:gap-1.5 rounded-lg border border-[#14100c] bg-[#1a120c]/95 px-2 py-0.5 text-[9.5px] sm:text-[10px] font-mono-num font-extrabold text-pink-200 shadow whitespace-nowrap">
                    <span className="rainbow-gradient-text font-bold">🌈 Rainbow Shovel Sv.{rLvl}/100</span>
                    <span className="text-emerald-300">
                      ({rLvl >= 100 ? '+%500 Polen & +%175 Depo' : `+%${rLvl * 3}`})
                    </span>
                    <span className="text-amber-100/80">
                      {rLvl >= 100
                        ? 'MAX'
                        : rLvl === 99 && !hasRbBee
                          ? '🐝 Gerekli'
                          : `${rXp}/${rNeed} XP`}
                    </span>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Top-Right: Compact 5-Color Pollen Strip */}
        <div className="pointer-events-auto hidden 2xl:flex items-center gap-2.5 rounded-2xl border-[3px] border-[#14100c] bss-wood-frame px-3 py-2 text-[11px] font-mono-num font-extrabold">
          <span className="text-slate-100" title="Beyaz">B:{fmtNum(save.pollen.white)}</span>
          <span className="text-rose-400" title="Kırmızı">K:{fmtNum(save.pollen.red)}</span>
          <span className="text-sky-400" title="Mavi">M:{fmtNum(save.pollen.blue)}</span>
          <span className="text-emerald-400" title="Yeşil">Y:{fmtNum(save.pollen.green ?? 0)}</span>
          <span className="text-purple-300" title="Siyah">S:{fmtNum(save.pollen.black ?? 0)}</span>
        </div>
      </header>

      {/* BSS-Style Square Glossy Buff Tiles */}
      {buffs.length > 0 && (() => {
        const blackBoostBase = computeGlobalBonuses(save).blackBoost15x ? 1.28 : 1.16;
        const hoveredBuff = hoveredBuffId ? buffs.find((b) => b.id === hoveredBuffId) ?? null : null;
        const hoveredInfo = hoveredBuff ? getBuffEffectText(hoveredBuff, blackBoostBase) : null;
        const hoveredSec = hoveredBuff
          ? Math.max(1, Math.ceil(Math.max(0, hoveredBuff.expiresAt - performance.now()) / 1000))
          : 0;
        return (
          <div className="pointer-events-auto relative mt-1 ml-1.5 sm:mt-2 sm:ml-2.5 inline-flex flex-col items-start gap-1 sm:gap-1.5 max-w-[210px] sm:max-w-[360px]">
            <div className="flex flex-wrap gap-1 sm:gap-1.5">
              {buffs.map((b) => {
                const totalMs = getBuffDurationMs(b.id);
                const msLeft = Math.max(0, b.expiresAt - performance.now());
                const secLeft = Math.max(1, Math.ceil(msLeft / 1000));
                const timeLabel = secLeft >= 60 ? `${Math.ceil(secLeft / 60)}dk` : `${secLeft}s`;
                const pct = Math.max(4, Math.min(100, (msLeft / totalMs) * 100));
                const info = getBuffEffectText(b, blackBoostBase);
                return (
                  <div
                    key={b.id}
                    onMouseEnter={() => setHoveredBuffId(b.id)}
                    onMouseLeave={() => setHoveredBuffId((cur) => (cur === b.id ? null : cur))}
                    title={`${b.label} (x${b.stacks}/${b.maxStacks}) — ${info.effect}`}
                    className={`bss-gloss relative h-8 w-8 sm:h-11 sm:w-11 cursor-help overflow-hidden rounded-lg sm:rounded-xl border-2 sm:border-[3px] bss-card-wood transition ${
                      hoveredBuffId === b.id ? 'border-[#ffe259] scale-105' : 'border-[#14100c]'
                    }`}
                  >
                    <div
                      className="absolute inset-x-0 bottom-0 opacity-40 transition-all duration-150"
                      style={{ height: `${pct}%`, backgroundColor: b.color }}
                    />
                    <div
                      className="relative z-10 flex h-full w-full flex-col items-center justify-center leading-none"
                      style={{ color: b.color }}
                    >
                      <span className="text-[11px] sm:text-base font-extrabold bss-cartoon-stroke-sm">
                        {getBuffSymbol(b.id)}
                      </span>
                      <span className="mt-0.5 text-[7.5px] sm:text-[9px] font-extrabold text-white bss-cartoon-stroke-sm">
                        {timeLabel}
                      </span>
                    </div>
                    <span className="absolute right-0.5 sm:right-1 top-0 z-10 font-mono-num text-[7.5px] sm:text-[10px] font-extrabold text-[#ffe259] bss-cartoon-stroke-sm">
                      x{b.stacks}
                    </span>
                  </div>
                );
              })}
            </div>

            {hoveredBuff && hoveredInfo && (
              <div className="pointer-events-none z-30 min-w-[205px] max-w-[270px] sm:min-w-[225px] sm:max-w-[300px] rounded-2xl border-[3px] border-[#14100c] bss-wood-frame px-3 py-2 sm:px-3.5 sm:py-2.5 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold bss-cartoon-stroke-sm" style={{ color: hoveredBuff.color }}>
                    {hoveredBuff.label}
                  </span>
                  <span className="font-mono-num text-[10px] font-extrabold text-[#ffe259]">
                    x{hoveredBuff.stacks}/{hoveredBuff.maxStacks} · {fmtCountdown(hoveredSec)}
                  </span>
                </div>
                <div className="mt-1 text-xs font-extrabold text-white">
                  {hoveredInfo.effect}
                </div>
                <div className="mt-0.5 text-[10px] font-semibold text-amber-100/80">
                  {hoveredInfo.perStack}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Right-Side Authentic BSS Parchment Quest Card(s) */}
      {!anyQuestCardOpen ? (
        <div className="pointer-events-auto fixed right-3 top-24 2xl:top-16 hidden lg:flex">
          <button
            type="button"
            onClick={() => {
              setShowBearCard(true);
              setShowHighlandCard(true);
              setShowColorBeeCard(true);
            }}
            title="Sağdaki görev panelini aç"
            className="bss-gloss flex items-center gap-1.5 rounded-2xl border-[3px] border-b-[5px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-3.5 py-1.5 font-display text-xs font-bold text-[#2b1603] shadow-[0_4px_0_#14100c] hover:brightness-105 active:translate-y-0.5 active:border-b-[3px] transition"
          >
            <span>📜</span>
            <span>Görevler</span>
            {anyQuestReady && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[#14100c] bg-emerald-400 text-[10px] font-extrabold text-[#052e16]">
                ?
              </span>
            )}
          </button>
        </div>
      ) : (
      <div className="pointer-events-auto fixed right-3 top-24 2xl:top-16 hidden w-72 flex-col gap-2.5 lg:flex">
        {anyQuestCardClosed && (
          <div className="flex flex-wrap justify-end gap-1.5">
            {!showBearCard && (
              <button
                type="button"
                onClick={() => setShowBearCard(true)}
                title="Siyah Ayı görev kartını aç"
                className="bss-gloss flex items-center gap-1 rounded-xl border-2 border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-2.5 py-1 font-display text-[11px] font-bold text-[#2b1603] shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 transition"
              >
                <span>🐻</span>
                <span>Siyah Ayı</span>
                {questReadyToClaim && (
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#14100c] bg-emerald-400 text-[9px] font-extrabold text-[#052e16]">
                    ?
                  </span>
                )}
              </button>
            )}
            {hasHighlandCard && !showHighlandCard && (
              <button
                type="button"
                onClick={() => setShowHighlandCard(true)}
                title="Gezgin Arıcı görev kartını aç"
                className="bss-gloss flex items-center gap-1 rounded-xl border-2 border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#34d399] to-[#059669] px-2.5 py-1 font-display text-[11px] font-bold text-white bss-cartoon-stroke-sm shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 transition"
              >
                <span>🎒</span>
                <span>Gezgin</span>
                {highlandReady && (
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#14100c] bg-emerald-300 text-[9px] font-extrabold text-[#052e16]">
                    ?
                  </span>
                )}
              </button>
            )}
            {hasColorBeeCard && !showColorBeeCard && (
              <button
                type="button"
                onClick={() => setShowColorBeeCard(true)}
                title="Color Bee görev kartını aç"
                className="bss-gloss flex items-center gap-1 rounded-xl border-2 border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#f472b6] to-[#be185d] px-2.5 py-1 font-display text-[11px] font-bold text-white bss-cartoon-stroke-sm shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 transition"
              >
                <span>🌈</span>
                <span>Color Bee</span>
                {colorBeeReady && (
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#14100c] bg-emerald-300 text-[9px] font-extrabold text-[#052e16]">
                    ?
                  </span>
                )}
              </button>
            )}
            {hasColorBearCard && !showColorBearCard && (
              <button
                type="button"
                onClick={() => setShowColorBearCard(true)}
                title="Color Bear görev kartını aç"
                className="bss-gloss flex items-center gap-1 rounded-xl border-2 border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#fb923c] to-[#c2410c] px-2.5 py-1 font-display text-[11px] font-bold text-white bss-cartoon-stroke-sm shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 transition"
              >
                <span>🎨</span>
                <span>Color Bear</span>
                {colorBearReady && (
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#14100c] bg-emerald-300 text-[9px] font-extrabold text-[#052e16]">
                    ?
                  </span>
                )}
              </button>
            )}
          </div>
        )}

        {showBearCard && (
        <div className="overflow-hidden rounded-2xl border-[3px] border-[#14100c] bss-parchment text-[#2b1908]">
          <div className="bss-gloss flex items-center justify-between gap-1.5 border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-3 py-1.5">
            <span className="font-display text-xs font-bold text-[#2b1603] truncate">
              {activeQuest ? `${activeQuest.giver} · Görev #${save.questIndex + 1}` : 'Siyah Ayı · 60/60'}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onOpenModal('quests')}
                className="rounded-lg border-2 border-[#14100c] bg-[#2b1603] px-2 py-0.5 text-[10px] font-extrabold text-[#ffe259] hover:brightness-125 whitespace-nowrap"
              >
                Defter
              </button>
              <button
                type="button"
                onClick={() => setShowBearCard(false)}
                title="Görev kartını kapat"
                aria-label="Siyah Ayı görev kartını kapat"
                className="flex h-5 w-5 items-center justify-center rounded-lg border-2 border-[#14100c] bg-rose-600 text-[10px] font-extrabold text-white hover:bg-rose-500"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="p-2.5">
            {!activeQuest ? (
              <div className="space-y-1.5">
                <div className="font-display text-xs font-bold text-emerald-800">
                  🏆 Tüm Görevler Tamamlandı!
                </div>
                <p className="text-[11px] font-bold leading-snug text-[#4a2e12]">
                  Siyah Ayı’nın 50 ana görevini ve 10 Ustalık görevini (60/60) bitirdin!
                </p>
              </div>
            ) : !questAccepted ? (
              <div className="space-y-2">
                <div className="font-display text-xs font-bold text-[#2b1603]">
                  {activeQuest.title}
                </div>
                <p className="text-[11px] font-bold leading-snug text-[#4a2e12]">
                  Yeni görevi başlatmak için <strong>Siyah Ayı</strong> ile konuş!
                </p>
                <button
                  type="button"
                  onClick={() => onOpenModal(nearby?.type === 'bear' ? 'bear' : 'quests')}
                  className="bss-gloss w-full rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-2.5 py-1.5 font-display text-[11px] font-bold text-[#2b1603] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                >
                  {nearby?.type === 'bear' ? 'Siyah Ayı ile Konuş [E]' : 'Siyah Ayı’ya Git ve [E] Bas'}
                </button>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="font-display text-xs font-bold text-[#2b1603] truncate">
                  {activeQuest.title}
                </div>
                <div className="space-y-1.5">
                  {activeQuest.objectives.map((obj) => {
                    const cur =
                      obj.type === 'own_bees'
                        ? save.bees.length
                        : Math.floor(save.questProgress[obj.id] ?? 0);
                    const pct = Math.min(100, (cur / obj.required) * 100);
                    const done = cur >= obj.required;
                    return (
                      <div
                        key={obj.id}
                        className="relative h-5 w-full overflow-hidden rounded-lg border-2 border-[#14100c] bg-[#3a2818]"
                      >
                        <div
                          className={`bss-gloss h-full transition-all ${
                            done
                              ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a]'
                              : 'bg-gradient-to-b from-[#fde047] to-[#eab308]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                        <div className="absolute inset-0 flex items-center justify-between gap-2 px-2 text-[10px] font-extrabold text-white bss-cartoon-stroke-sm">
                          <span className="truncate">{obj.label}</span>
                          <span className="font-mono-num shrink-0">
                            {fmtNum(Math.min(cur, obj.required))}/{fmtNum(obj.required)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {questReadyToClaim && (
                  <div className="bss-gloss rounded-xl border-2 border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-2.5 py-1 text-center font-display text-[11px] font-bold text-white bss-cartoon-stroke-sm">
                    Tamamlandı! Siyah Ayı’ya Dön [E]
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}

        {hasHighlandCard && showHighlandCard && (() => {
          const doneCount = HIGHLAND_QUEST_FIELDS.filter(
            (f) => Math.floor(highlandProg[f.id] ?? 0) >= HIGHLAND_QUEST_TARGET,
          ).length;
          return (
            <div className="overflow-hidden rounded-2xl border-[3px] border-[#14100c] bg-[#e6f6f0] text-[#052e16] shadow-[0_5px_0_#14100c]">
              <div className="bss-gloss flex items-center justify-between gap-1.5 border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#34d399] to-[#059669] px-3 py-1.5">
                <span className="font-display text-xs font-bold text-white bss-cartoon-stroke-sm truncate">
                  🎒 Gezgin Arıcı (15 Arı)
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="rounded-lg border-2 border-[#14100c] bg-[#052e16] px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold text-[#a7f3d0]">
                    {doneCount}/{HIGHLAND_QUEST_FIELDS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowHighlandCard(false)}
                    title="Görev kartını kapat"
                    aria-label="Gezgin Arıcı görev kartını kapat"
                    className="flex h-5 w-5 items-center justify-center rounded-lg border-2 border-[#14100c] bg-rose-600 text-[10px] font-extrabold text-white hover:bg-rose-500"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div className="p-2 space-y-1">
                <div className="grid grid-cols-2 gap-1">
                  {HIGHLAND_QUEST_FIELDS.map((f) => {
                    const cur = Math.min(HIGHLAND_QUEST_TARGET, Math.floor(highlandProg[f.id] ?? 0));
                    const pct = Math.min(100, (cur / HIGHLAND_QUEST_TARGET) * 100);
                    const done = cur >= HIGHLAND_QUEST_TARGET;
                    return (
                      <div
                        key={f.id}
                        className="relative h-4 overflow-hidden rounded-md border border-[#14100c] bg-[#1e293b]"
                      >
                        <div
                          className={`h-full transition-all ${
                            done ? 'bg-emerald-500' : 'bg-sky-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                        <div className="absolute inset-0 flex items-center justify-between px-1 text-[8.5px] font-extrabold text-white bss-cartoon-stroke-sm">
                          <span className="truncate">{f.name.replace(' Field', '')}</span>
                          <span className="font-mono-num shrink-0">{Math.floor(pct)}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {highlandReady && (
                  <button
                    type="button"
                    onClick={() => onOpenModal(nearby?.type === 'highland_npc' ? 'highland_npc' : 'quests')}
                    className="bss-gloss w-full rounded-xl border-2 border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-2 py-1 text-center font-display text-[10.5px] font-bold text-white bss-cartoon-stroke-sm"
                  >
                    Tamamlandı! Gezgin Arıcı’ya Dön [E]
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {hasColorBeeCard && showColorBeeCard && activeColorQuest && (() => {
          const colorDef = HIVE_COLOR_CATALOG.find((c) => c.id === save.colorBeeChosenColor);
          const cur = Math.min(activeColorQuest.targetPollen, Math.floor(colorBeeProgressCur));
          const pct = Math.min(100, (cur / activeColorQuest.targetPollen) * 100);
          return (
            <div className="overflow-hidden rounded-2xl border-[3px] border-[#14100c] bg-[#231936] text-white shadow-[0_5px_0_#14100c]">
              <div className="bss-gloss flex items-center justify-between gap-1.5 border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#f472b6] to-[#be185d] px-3 py-1.5">
                <span className="font-display text-xs font-bold text-white bss-cartoon-stroke-sm truncate">
                  🌈 Color Bee ({colorDef?.name ?? save.colorBeeChosenColor})
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="rounded-lg border-2 border-[#14100c] bg-[#140d1d] px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold text-[#fde047]">
                    {activeColorQuest.step}/10
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowColorBeeCard(false)}
                    title="Görev kartını kapat"
                    aria-label="Color Bee görev kartını kapat"
                    className="flex h-5 w-5 items-center justify-center rounded-lg border-2 border-[#14100c] bg-rose-600 text-[10px] font-extrabold text-white hover:bg-rose-500"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div className="p-2 space-y-1">
                <div className="text-[10px] font-extrabold text-amber-100 truncate">{activeColorQuest.title}</div>
                <div className="relative h-4 overflow-hidden rounded-md border-2 border-[#14100c] bg-[#0f172a]">
                  <div
                    className={`bss-gloss h-full transition-all ${colorBeeReady ? 'bg-emerald-500' : 'bg-pink-500'}`}
                    style={{ width: `${pct}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-between px-1.5 text-[9px] font-extrabold text-white bss-cartoon-stroke-sm">
                    <span>{colorDef?.label ?? save.colorBeeChosenColor} Polen</span>
                    <span className="font-mono-num">
                      {fmtNum(cur)} / {fmtNum(activeColorQuest.targetPollen)}
                    </span>
                  </div>
                </div>
                {colorBeeReady && (
                  <button
                    type="button"
                    onClick={() => onOpenModal(nearby?.type === 'color_bee' ? 'color_bee' : 'quests')}
                    className="bss-gloss w-full rounded-xl border-2 border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-2 py-1 text-center font-display text-[10.5px] font-bold text-white bss-cartoon-stroke-sm"
                  >
                    Tamamlandı! Color Bee’ye Dön [E]
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {hasColorBearCard && showColorBearCard && activeColorBearQuest && cbColor && (() => {
          const colorDef = HIVE_COLOR_CATALOG.find((c) => c.id === cbColor);
          const prog = save.colorBearProgressByColor?.[cbColor] ?? {};
          return (
            <div className="overflow-hidden rounded-2xl border-[3px] border-[#14100c] bg-[#1e1829] text-white shadow-[0_5px_0_#14100c]">
              <div className="bss-gloss flex items-center justify-between gap-1.5 border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#fb923c] to-[#be185d] px-3 py-1.5">
                <span className="font-display text-xs font-bold text-white bss-cartoon-stroke-sm truncate">
                  🎨 Color Bear ({colorDef?.label ?? cbColor})
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="rounded-lg border-2 border-[#14100c] bg-[#140d1d] px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold text-[#fde047]">
                    {activeColorBearQuest.step}/{COLOR_BEAR_QUEST_COUNT}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowColorBearCard(false)}
                    title="Görev kartını kapat"
                    aria-label="Color Bear görev kartını kapat"
                    className="flex h-5 w-5 items-center justify-center rounded-lg border-2 border-[#14100c] bg-rose-600 text-[10px] font-extrabold text-white hover:bg-rose-500"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div className="p-2 space-y-1">
                <div className="text-[10px] font-extrabold text-amber-100 truncate">
                  {activeColorBearQuest.title}
                </div>
                {activeColorBearQuest.objectives.map((obj) => {
                  const cur = Math.min(obj.required, Math.floor(prog[obj.id] ?? 0));
                  const pct = Math.min(100, (cur / obj.required) * 100);
                  const done = cur >= obj.required;
                  return (
                    <div
                      key={obj.id}
                      className="relative h-4 overflow-hidden rounded-md border-2 border-[#14100c] bg-[#0f172a]"
                    >
                      <div
                        className={`bss-gloss h-full transition-all ${done ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                      <div className="absolute inset-0 flex items-center justify-between gap-1 px-1.5 text-[8.5px] font-extrabold text-white bss-cartoon-stroke-sm">
                        <span className="truncate">{obj.label.replace(/ \(.*\)/, '')}</span>
                        <span className="font-mono-num shrink-0">{Math.floor(pct)}%</span>
                      </div>
                    </div>
                  );
                })}
                {colorBearReady && (
                  <button
                    type="button"
                    onClick={() => onOpenModal(nearby?.type === 'color_bear' ? 'color_bear' : 'quests')}
                    className="bss-gloss w-full rounded-xl border-2 border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-2 py-1 text-center font-display text-[10.5px] font-bold text-white bss-cartoon-stroke-sm"
                  >
                    Tamamlandı! Color Bear’a Dön [E]
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </div>
      )}

      {/* Controls Help Popover */}
      {showHelp && (
        <div className="pointer-events-auto fixed left-3 top-16 z-30 w-[330px] max-w-[92vw] rounded-2xl border-[3px] border-[#14100c] bss-wood-frame p-4 text-xs text-amber-100">
          <div className="flex items-center justify-between border-b border-[#54412f] pb-2 mb-2.5">
            <span className="font-display text-sm font-bold text-[#ffe259] bss-cartoon-stroke-sm">Kontroller</span>
            <button type="button" onClick={() => setShowHelp(false)} className="text-amber-200/80 hover:text-white font-extrabold">
              Kapat
            </button>
          </div>
          <ul className="space-y-1.5 text-amber-100/90 font-semibold">
            <li><strong className="text-[#ffe259]">WASD / Oklar:</strong> Yürü</li>
            <li><strong className="text-[#ffe259]">Boşluk (Space):</strong> Atıl / Zıpla</li>
            <li><strong className="text-[#ffe259]">Sol Tık / F:</strong> Polen Topla (veya Oto-Kaz)</li>
            <li><strong className="text-[#ffe259]">Fare Tekerleği:</strong> Yakınlaştır / Uzaklaştır</li>
            <li><strong className="text-[#ffe259]">E:</strong> Bal Dönüştür / Siyah Ayı / Dükkanlar</li>
            <li><strong className="text-[#ffe259]">Sürükle-Bırak:</strong> Kovan yanında Eşyalardan peteğe Jöle / Yumurta / Bisküvi bırak</li>
            <li><strong className="text-[#ffe259]">K / G:</strong> Arılarım / Görev Defteri</li>
            <li><strong className="text-[#ffe259]">U / Y:</strong> Kovanı Yükselt (Dönüşüm Hızı +%15)</li>
            <li><strong className="text-[#ffe259]">R:</strong> Kovana Hızlı Dönüş</li>
          </ul>
        </div>
      )}

      {/* BSS-Style Contextual Interact Button */}
      {nearby && (
        <div
          className={`pointer-events-auto fixed left-1/2 -translate-x-1/2 flex flex-wrap items-center justify-center gap-1.5 max-w-[92vw] ${
            showTouchControls ? 'bottom-34 sm:bottom-40 md:bottom-6' : 'bottom-5'
          }`}
        >
          <button
            type="button"
            onClick={onInteract}
            className="bss-gloss flex items-center gap-2 sm:gap-3 rounded-xl sm:rounded-2xl border-2 sm:border-[3px] border-b-[4px] sm:border-b-[6px] border-[#14100c] bss-wood-frame px-2.5 sm:px-4 py-1.5 sm:py-2 text-left hover:brightness-110 active:translate-y-0.5 active:border-b-[3px] transition"
          >
            <span className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-lg sm:rounded-xl border-2 border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] font-display text-xs sm:text-sm font-bold text-[#2b1603] shrink-0 shadow">
              E
            </span>
            <div className="flex flex-col">
              <span className="font-display text-[11px] sm:text-sm font-bold text-[#ffe259] whitespace-nowrap bss-cartoon-stroke-sm">
                {nearby.label.replace('[E] ', '')}
              </span>
              {nearby.sublabel && (
                <span className="text-[9.5px] sm:text-[11px] font-bold text-amber-100/90 line-clamp-1">{nearby.sublabel}</span>
              )}
            </div>
          </button>

          {nearby.type === 'hive' && (() => {
            const hiveLvl = Math.max(0, Math.floor(save.hiveUpgradeLevel ?? 0));
            const maxed = hiveLvl >= MAX_HIVE_UPGRADE_LEVEL;
            const cost = maxed ? 0 : getHiveUpgradePrice(hiveLvl);
            const canAfford = !maxed && save.honey >= cost;
            const affordable = getMaxHiveUpgradeAffordable(hiveLvl, save.honey, MAX_HIVE_UPGRADE_LEVEL);
            return (
              <>
                <button
                  type="button"
                  onClick={onUpgradeHive}
                  disabled={maxed || !canAfford}
                  title={
                    maxed
                      ? `Kovan maksimum seviyede (+%${(MAX_HIVE_UPGRADE_LEVEL * 15).toLocaleString('tr-TR')} Dönüşüm)`
                      : `Kovanı Yükselt (Sv.${hiveLvl}/${MAX_HIVE_UPGRADE_LEVEL.toLocaleString('tr-TR')}) · ${cost.toLocaleString('tr-TR')} Bal (+%15 Dönüşüm Hızı) [Kısayol: U]`
                  }
                  className={`bss-gloss flex items-center gap-2 rounded-2xl border-[3px] border-b-[6px] border-[#14100c] px-3 sm:px-3.5 py-2 font-display text-xs font-bold shadow-[0_5px_0_#14100c] transition whitespace-nowrap active:translate-y-0.5 active:border-b-[3px] ${
                    maxed
                      ? 'bg-[#2a1d14] text-amber-200/50 cursor-not-allowed'
                      : canAfford
                        ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white bss-cartoon-stroke-sm hover:brightness-110'
                        : 'bg-[#2a1d14] text-amber-200/50 hover:bg-[#36271c]'
                  }`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl border-2 border-[#14100c] bg-white/25 text-xs shrink-0">
                    ⬆
                  </span>
                  <div className="flex flex-col text-left leading-none">
                    <span className="text-[11px] font-bold">
                      {maxed ? `Kovan Max (Sv.${MAX_HIVE_UPGRADE_LEVEL.toLocaleString('tr-TR')})` : 'Kovanı Yükselt [U]'}
                    </span>
                    <span className="mt-0.5 text-[9.5px] font-mono-num font-extrabold opacity-95">
                      {maxed
                        ? `+%${(MAX_HIVE_UPGRADE_LEVEL * 15).toLocaleString('tr-TR')} Dönüşüm`
                        : `Sv.${hiveLvl}/${MAX_HIVE_UPGRADE_LEVEL.toLocaleString('tr-TR')} · ${fmtNum(cost)} Bal`}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onUpgradeHiveMax}
                  disabled={maxed || affordable.count <= 0}
                  title={
                    maxed
                      ? 'Kovan maksimum seviyede'
                      : `Mevcut balınla alabildiğin kadar al (+${affordable.count.toLocaleString('tr-TR')} Seviye · ${affordable.totalCost.toLocaleString('tr-TR')} Bal) [Kısayol: M]`
                  }
                  className={`bss-gloss flex items-center gap-2 rounded-2xl border-[3px] border-b-[6px] border-[#14100c] px-3 sm:px-3.5 py-2 font-display text-xs font-bold shadow-[0_5px_0_#14100c] transition whitespace-nowrap active:translate-y-0.5 active:border-b-[3px] ${
                    maxed || affordable.count <= 0
                      ? 'bg-[#2a1d14] text-amber-200/50 cursor-not-allowed'
                      : 'bg-gradient-to-b from-[#f59e0b] to-[#b45309] text-white bss-cartoon-stroke-sm hover:brightness-110'
                  }`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl border-2 border-[#14100c] bg-white/25 text-xs shrink-0">
                    ⚡
                  </span>
                  <div className="flex flex-col text-left leading-none">
                    <span className="text-[11px] font-bold">
                      {maxed ? 'Kovan Max' : 'Hepsini Al [M]'}
                    </span>
                    <span className="mt-0.5 text-[9.5px] font-mono-num font-extrabold opacity-95">
                      {maxed
                        ? 'Max Seviye'
                        : affordable.count > 0
                          ? `+${affordable.count.toLocaleString('tr-TR')} Sv. (${fmtNum(affordable.totalCost)})`
                          : 'Yetersiz Bal'}
                    </span>
                  </div>
                </button>
              </>
            );
          })()}

          {nearby.type === 'hive' && (
            <button
              type="button"
              onClick={() => onOpenModal('items')}
              className="bss-gloss rounded-2xl border-[3px] border-b-[6px] border-[#14100c] bg-gradient-to-b from-[#6b543c] to-[#433323] px-3 sm:px-3.5 py-2.5 sm:py-3 font-display text-xs font-bold text-[#ffe259] bss-cartoon-stroke-sm shadow-[0_5px_0_#14100c] hover:brightness-110 active:translate-y-0.5 active:border-b-[3px] transition whitespace-nowrap"
            >
              📦 Eşyalar
            </button>
          )}
        </div>
      )}

      {/* BSS-Style Bottom-Left Incoming Loot Feed */}
      {lootLogs.length > 0 && (
        <div
          aria-live="polite"
          className={`pointer-events-none fixed left-[max(0.5rem,env(safe-area-inset-left))] sm:left-[max(0.75rem,env(safe-area-inset-left))] z-20 flex max-w-[190px] sm:max-w-[290px] flex-col items-start gap-1 sm:gap-1.5 ${
            showTouchControls ? 'bottom-32 sm:bottom-40 md:bottom-44' : 'bottom-4'
          }`}
        >
          {lootLogs.map((entry) => (
            <div
              key={entry.id}
              className="animate-loot-log flex items-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl border-2 border-[#14100c] bg-[#2a1d14]/92 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10.5px] sm:text-xs font-extrabold shadow-[0_3px_0_#14100c]"
            >
              <span className="text-xs sm:text-sm leading-none shrink-0" aria-hidden="true">
                {entry.icon}
              </span>
              <span
                className="bss-cartoon-stroke-sm truncate"
                style={{ color: entry.color }}
              >
                {entry.text}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Multi-Device Touch Controls (Phones Portrait/Landscape, Tablets & Touch Laptops) */}
      {showTouchControls && (
        <>
          {/* Left 360° Virtual Joystick */}
          <div
            ref={joyRef}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              joyPointerIdRef.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateJoystick(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (joyPointerIdRef.current !== e.pointerId) return;
              e.stopPropagation();
              updateJoystick(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (joyPointerIdRef.current !== e.pointerId) return;
              e.stopPropagation();
              resetJoystick();
            }}
            onPointerCancel={(e) => {
              if (joyPointerIdRef.current !== e.pointerId) return;
              e.stopPropagation();
              resetJoystick();
            }}
            onLostPointerCapture={(e) => {
              if (joyPointerIdRef.current !== e.pointerId) return;
              resetJoystick();
            }}
            className="pointer-events-auto fixed bottom-[max(0.65rem,env(safe-area-inset-bottom))] left-[max(0.65rem,env(safe-area-inset-left))] z-20 flex h-26 w-26 sm:h-32 sm:w-32 md:h-36 md:w-36 touch-none select-none items-center justify-center rounded-full border-[3px] sm:border-[3.5px] border-[#14100c] bg-[#2a1d14]/80 shadow-[0_5px_0_#14100c,inset_0_2px_10px_rgba(0,0,0,0.65)]"
            aria-label="Hareket Kumandası"
          >
            <span className="pointer-events-none absolute top-1 text-[8px] sm:text-[10px] font-extrabold text-amber-200/45">▲</span>
            <span className="pointer-events-none absolute bottom-1 text-[8px] sm:text-[10px] font-extrabold text-amber-200/45">▼</span>
            <span className="pointer-events-none absolute left-1.5 text-[8px] sm:text-[10px] font-extrabold text-amber-200/45">◀</span>
            <span className="pointer-events-none absolute right-1.5 text-[8px] sm:text-[10px] font-extrabold text-amber-200/45">▶</span>
            <div className="pointer-events-none h-12 w-12 sm:h-15 sm:w-15 md:h-16 md:w-16 rounded-full border-2 border-dashed border-amber-300/30 bg-black/20" />
            <div
              className={`bss-gloss pointer-events-none absolute h-11 w-11 sm:h-13 sm:w-13 md:h-14 md:w-14 rounded-full border-[3px] border-[#14100c] shadow-[0_3px_0_#14100c] transition-transform duration-75 ${
                joyKnob.x !== 0 || joyKnob.y !== 0
                  ? 'bg-gradient-to-b from-[#fff07c] to-[#f59e0b]'
                  : 'bg-gradient-to-b from-[#ffe259] to-[#d97706]'
              }`}
              style={{
                transform: `translate(${joyKnob.x * 32}px, ${joyKnob.y * 32}px)`,
              }}
            />
          </div>

          {/* Right Action Pad: Quick Auto-Dig, Zoom -/+, Jump & Hold-to-Collect */}
          <div className="pointer-events-auto fixed bottom-[max(0.65rem,env(safe-area-inset-bottom))] right-[max(0.65rem,env(safe-area-inset-right))] z-20 flex flex-col items-end gap-1 sm:gap-1.5 touch-none select-none">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleAutoDig();
                }}
                aria-label="Oto-Kaz Aç/Kapat"
                className={`bss-gloss flex h-7 sm:h-9 items-center gap-1 rounded-lg sm:rounded-xl border-2 sm:border-[2.5px] border-b-[3px] sm:border-b-[4px] border-[#14100c] px-2 sm:px-2.5 font-display text-[10px] sm:text-[11px] font-bold shadow active:translate-y-0.5 active:border-b-2 transition ${
                  autoDig
                    ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white bss-cartoon-stroke-sm'
                    : 'bg-[#3a2a1d] text-amber-100'
                }`}
              >
                <span>⚡</span>
                <span>Oto</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onZoomDelta(-0.15);
                }}
                aria-label="Uzaklaştır"
                className="bss-gloss flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 sm:border-[2.5px] border-b-[3px] sm:border-b-[4px] border-[#14100c] bg-[#3a2a1d] font-display text-xs sm:text-base font-bold text-[#ffe259] shadow active:translate-y-0.5 active:border-b-2"
              >
                −
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onZoomDelta(0.15);
                }}
                aria-label="Yakınlaştır"
                className="bss-gloss flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border-2 sm:border-[2.5px] border-b-[3px] sm:border-b-[4px] border-[#14100c] bg-[#3a2a1d] font-display text-xs sm:text-base font-bold text-[#ffe259] shadow active:translate-y-0.5 active:border-b-2"
              >
                +
              </button>
            </div>

            <div className="flex items-end gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onTouchJump();
                }}
                aria-label="Zıpla"
                className="bss-gloss flex h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 flex-col items-center justify-center rounded-full border-[2.5px] sm:border-[3px] border-b-[4px] sm:border-b-[5px] border-[#14100c] bg-gradient-to-b from-sky-400 to-sky-600 font-display text-white bss-cartoon-stroke-sm shadow-[0_4px_0_#14100c] active:translate-y-0.5 active:border-b-[3px] leading-none"
              >
                <span className="text-sm sm:text-base md:text-lg">🦘</span>
                <span className="mt-0.5 text-[9px] sm:text-[10px] font-bold">Zıpla</span>
              </button>

              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  swingPointerIdRef.current = e.pointerId;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setTouchSwinging(true);
                  onTouchSwing(true);
                  onSwingNow();
                }}
                onPointerUp={(e) => {
                  if (swingPointerIdRef.current !== e.pointerId) return;
                  e.stopPropagation();
                  swingPointerIdRef.current = null;
                  setTouchSwinging(false);
                  onTouchSwing(false);
                }}
                onPointerCancel={(e) => {
                  if (swingPointerIdRef.current !== e.pointerId) return;
                  e.stopPropagation();
                  swingPointerIdRef.current = null;
                  setTouchSwinging(false);
                  onTouchSwing(false);
                }}
                onLostPointerCapture={(e) => {
                  if (swingPointerIdRef.current !== e.pointerId) return;
                  swingPointerIdRef.current = null;
                  setTouchSwinging(false);
                  onTouchSwing(false);
                }}
                aria-label="Polen Topla (Basılı Tut)"
                className={`bss-gloss flex h-15 w-15 sm:h-18 sm:w-18 md:h-20 md:w-20 flex-col items-center justify-center rounded-full border-[3px] sm:border-[3.5px] border-[#14100c] font-display text-[#2b1603] leading-none transition-all ${
                  touchSwinging
                    ? 'translate-y-0.5 border-b-[3px] bg-gradient-to-b from-[#fff07c] to-[#ea580c] shadow-[0_2px_0_#14100c] brightness-110'
                    : 'border-b-[5px] sm:border-b-[6px] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] shadow-[0_4px_0_#14100c] sm:shadow-[0_5px_0_#14100c]'
                }`}
              >
                <span className="text-base sm:text-xl md:text-2xl">⛏️</span>
                <span className="mt-0.5 text-[9.5px] sm:text-[11px] md:text-xs font-bold">Topla</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
