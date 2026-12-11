import React, { useEffect, useState } from 'react';
import {
  Award,
  Backpack,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  MessageSquare,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { ToolVisualIcon, BagVisualIcon, MaskVisualIcon, BootVisualIcon, JumperVisualIcon } from './ItemIcons';
import {
  areAllColorBearColorsCompleted,
  areAnyColorBearColorsCompleted,
  areAllColorBeeColorsCompleted,
  AutoJellySettings,
  BADGES,
  BAG_CATALOG,
  BEE_CATALOG,
  BeeRarity,
  BerryInventoryKey,
  BLACK_BEAR_STORY_QUEST_COUNT,
  BOOTS_CATALOG,
  BootMaterialKey,
  COLOR_BEAR_MAJORITY_FIELDS,
  COLOR_BEAR_QUEST_COUNT,
  COLOR_BEE_QUESTS,
  computeGlobalBonuses,
  DEFAULT_AUTO_JELLY_SETTINGS,
  EXTRA_SLOT_PRICES,
  formatAutoJellySummary,
  getBadgeStat,
  getBatchJellyPrice,
  getBatchTreatPrice,
  getColorBearQuest,
  getColorBeeProgressForColor,
  getColorBeeStepForColor,
  getEffectiveBagCapacity,
  getEggPrice,
  getHiveUpgradePrice,
  getInstantConverterBatchCost,
  getInstantConverterSingleCost,
  getMaxHiveUpgradeAffordable,
  getMaxInstantConvertersAffordable,
  getMaxJellyAffordable,
  getMaxTreatsAffordable,
  getJellyPrice,
  getPeakShovelXpNeeded,
  getSingleTreatPrice,
  getQuestAt,
  getSlotPrice,
  getXpForNextLevel,
  HIGHLAND_QUEST_FIELDS,
  HIGHLAND_QUEST_TARGET,
  HIVE_COLOR_CATALOG,
  HIVE_COLOR_CHANGE_TICKETS,
  HiveColorId,
  HiveDraggableItem,
  INSTANT_CONVERTER_CAP_COUNT,
  INSTANT_CONVERTER_CAP_JELLY,
  INSTANT_CONVERTER_CAP_TREATS,
  isAutoJellyActive,
  isColorBeeColorDone,
  JELLY_PRICE_CAP,
  JUMPER_CATALOG,
  MASK_CATALOG,
  MAX_BEE_LEVEL,
  MAX_HIVE_UPGRADE_LEVEL,
  MAX_PEAK_SHOVEL_LEVEL,
  MAX_TOTAL_SLOTS,
  POTION_CATALOG,
  PotionDef,
  QUEST_LINE,
  RAINBOW_BEE_COST_HONEY,
  RAINBOW_TREE_ACTIVATION_HONEY,
  RAINBOW_TREE_REQ_BEES,
  RAINBOW_TREE_REQ_STAR_BEES,
  ROYAL_JELLY_BEE_IDS,
  SaveState,
  SHOP_TIERS,
  ShopTabId,
  TOKEN_DETAILS,
  TOOL_CATALOG,
  TREAT_PRICE_CAP,
  WORLD_SHOPS,
} from '../game/types';
import { MenuModalType } from './GameHUD';

interface ModalsProps {
  activeModal: MenuModalType | null;
  initialShopTab?: ShopTabId;
  nearBear: boolean;
  nearHive: boolean;
  save: SaveState;
  onClose: () => void;
  onSwitchModal: (modal: MenuModalType) => void;
  onDragHoverHive: (item: HiveDraggableItem | null, clientX: number, clientY: number) => void;
  onDropItemOnHive: (
    item: HiveDraggableItem,
    clientX: number,
    clientY: number,
    treatBatch: number | 'level',
  ) => void;
  onBuyTool: (toolId: string) => void;
  onEquipTool: (toolId: string) => void;
  onBuyBag: (bagId: string) => void;
  onEquipBag: (bagId: string) => void;
  onBuyBoots: (bootsId: string) => void;
  onEquipBoots: (bootsId: string) => void;
  onBuyJumper: (jumperId: string) => void;
  onEquipJumper: (jumperId: string) => void;
  onBuyMask: (maskId: string) => void;
  onEquipMask: (maskId: string) => void;
  onCraftPotion: (potionId: PotionDef['id'], qty?: number) => void;
  onUsePotion: (potionId: PotionDef['id']) => void;
  onCraftInstantConverter: (qty?: number) => void;
  onUseInstantConverter: () => void;
  onSelectHiveColor: (colorId: HiveColorId) => void;
  onDeleteBee: (beeUid: string) => void;
  onBuyItem: (
    item:
      | 'basicEgg'
      | 'silverEgg'
      | 'goldEgg'
      | 'diamondEgg'
      | 'superEgg'
      | 'royalJelly'
      | 'royalJelly5'
      | 'royalJelly10'
      | 'royalJelly100'
      | 'royalJellyCustom'
      | 'treats10'
      | 'treats100'
      | 'treats1000'
      | 'treatsCustom'
      | 'starTreat'
      | 'slot',
    currency?: 'honey' | 'tickets',
    customQty?: number,
  ) => void;
  onAcceptQuest: () => void;
  onClaimQuest: () => void;
  onUpgradeHive: () => void;
  onUpgradeHiveMax?: () => void;
  onAcceptHighlandQuest: () => void;
  onClaimHighlandQuest: () => void;
  onChooseColorBee: (colorId: HiveColorId) => void;
  onClaimColorBeeQuest: () => void;
  onSelectColorBearColor: (colorId: HiveColorId) => void;
  onClaimColorBearQuest: () => void;
  onUpdateAutoJelly: (next: AutoJellySettings) => void;
  onToggleAutoConverter: () => void;
  onConvertBerries: (fromKey: BerryInventoryKey, toKey: BerryInventoryKey, amount: number) => void;
  onActivateRainbowTree: () => void;
  onBuyRainbowBee: (replaceSlotIndex?: number) => void;
}

function getRarityStyle(rarity: BeeRarity): { badge: string; hexRing: string; label: string } {
  switch (rarity) {
    case 'Basic':
      return {
        badge: 'border-[#78532a] bg-[#3a2612] text-amber-200',
        hexRing: 'bg-[#8d6131]',
        label: 'Basic',
      };
    case 'Rare':
      return {
        badge: 'border-sky-500/70 bg-sky-950/80 text-sky-200',
        hexRing: 'bg-sky-500/80',
        label: 'Rare',
      };
    case 'Epic':
      return {
        badge: 'border-purple-400/80 bg-purple-950/85 text-purple-200',
        hexRing: 'bg-purple-500/85',
        label: 'Epic',
      };
    case 'Legendary':
      return {
        badge: 'border-cyan-300/85 bg-cyan-950/85 text-cyan-200',
        hexRing: 'bg-cyan-400',
        label: 'Legendary',
      };
    case 'Mythic':
      return {
        badge: 'border-amber-300 bg-gradient-to-r from-amber-900/90 to-purple-900/90 text-amber-200',
        hexRing: 'bg-gradient-to-b from-amber-300 via-orange-400 to-purple-500',
        label: 'Mythic',
      };
    case 'Super':
      return {
        badge: 'border-rose-400 bg-gradient-to-r from-rose-900/90 via-amber-900/80 to-fuchsia-900/90 text-rose-100',
        hexRing: 'bg-gradient-to-b from-rose-400 via-amber-300 to-fuchsia-500',
        label: 'Super',
      };
    case 'Rainbow':
      return {
        badge: 'border-cyan-300 bg-gradient-to-r from-rose-600/90 via-amber-500/90 to-sky-500/90 text-white',
        hexRing: 'bg-gradient-to-b from-rose-400 via-yellow-300 via-emerald-400 to-sky-400',
        label: 'Rainbow',
      };
  }
}

type BssItemIconId =
  | 'basicEgg'
  | 'silverEgg'
  | 'goldEgg'
  | 'diamondEgg'
  | 'superEgg'
  | 'royalJelly'
  | 'treat'
  | 'starTreat'
  | 'ticket'
  | 'blueberry'
  | 'blackberry'
  | 'whiteberry'
  | 'greenberry'
  | 'redberry'
  | 'redPotion'
  | 'bluePotion'
  | 'blackPotion'
  | 'whitePotion'
  | 'greenPotion'
  | 'superPotion'
  | 'instantConverter';

const BssItemArt: React.FC<{ id: BssItemIconId }> = ({ id }) => {
  if (
    id === 'basicEgg' ||
    id === 'silverEgg' ||
    id === 'goldEgg' ||
    id === 'diamondEgg' ||
    id === 'superEgg'
  ) {
    const colors =
      id === 'basicEgg'
        ? { main: '#fef3c7', shade: '#f59e0b', spot: '#d97706' }
        : id === 'silverEgg'
          ? { main: '#f1f5f9', shade: '#94a3b8', spot: '#cbd5e1' }
          : id === 'goldEgg'
            ? { main: '#fef08a', shade: '#eab308', spot: '#ca8a04' }
            : id === 'diamondEgg'
              ? { main: '#bae6fd', shade: '#0284c7', spot: '#38bdf8' }
              : { main: '#fda4af', shade: '#e11d48', spot: '#fde047' };
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
        <ellipse cx="24" cy="26" rx="13" ry="17" fill={colors.main} stroke="#14100c" strokeWidth="2.5" />
        <path d="M24 9c7 0 12 8 12 17 0 9-5 16-12 16" fill={colors.shade} opacity="0.45" />
        <circle cx="19" cy="21" r="2.5" fill={colors.spot} opacity="0.75" />
        <circle cx="28" cy="29" r="3" fill={colors.spot} opacity="0.65" />
        <ellipse cx="19" cy="17" rx="2.5" ry="4" transform="rotate(-20 19 17)" fill="#ffffff" opacity="0.7" />
      </svg>
    );
  }

  if (id === 'royalJelly') {
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
        <rect x="14" y="8" width="20" height="7" rx="2" fill="#facc15" stroke="#14100c" strokeWidth="2.2" />
        <rect x="11" y="15" width="26" height="24" rx="6" fill="#9333ea" stroke="#14100c" strokeWidth="2.5" />
        <rect x="14" y="19" width="20" height="16" rx="4" fill="#c084fc" opacity="0.5" />
        <path d="M18 28l3-6 3 4 3-4 3 6z" fill="#fef08a" stroke="#14100c" strokeWidth="1.2" />
      </svg>
    );
  }

  if (id === 'treat' || id === 'starTreat') {
    const isStar = id === 'starTreat';
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
        <path
          d="M14 18c-3-4 2-9 6-6 2-3 6-3 8 0 4-3 9 2 6 6v12c3 4-2 9-6 6-2 3-6 3-8 0-4 3-9-2-6-6z"
          fill={isStar ? '#fde047' : '#d97706'}
          stroke="#14100c"
          strokeWidth="2.4"
        />
        {isStar ? (
          <path
            d="M24 15l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"
            fill="#ffffff"
            stroke="#854d0e"
            strokeWidth="1.3"
          />
        ) : (
          <>
            <circle cx="20" cy="21" r="2" fill="#78350f" />
            <circle cx="27" cy="24" r="2" fill="#78350f" />
            <circle cx="22" cy="29" r="2" fill="#78350f" />
          </>
        )}
      </svg>
    );
  }

  if (id === 'ticket') {
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
        <rect
          x="7"
          y="14"
          width="34"
          height="20"
          rx="4"
          fill="#fbbf24"
          stroke="#14100c"
          strokeWidth="2.5"
        />
        <rect x="11" y="18" width="26" height="12" rx="2" fill="#fef08a" stroke="#b45309" strokeWidth="1.4" />
        <path d="M24 19l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#d97706" />
      </svg>
    );
  }

  if (
    id === 'redPotion' ||
    id === 'bluePotion' ||
    id === 'blackPotion' ||
    id === 'whitePotion' ||
    id === 'greenPotion' ||
    id === 'superPotion'
  ) {
    const potionColors =
      id === 'redPotion'
        ? { liquid: '#e11d48', glow: '#fda4af' }
        : id === 'bluePotion'
          ? { liquid: '#2563eb', glow: '#93c5fd' }
          : id === 'blackPotion'
            ? { liquid: '#6d28d9', glow: '#d8b4fe' }
            : id === 'whitePotion'
              ? { liquid: '#e2e8f0', glow: '#ffffff' }
              : id === 'superPotion'
                ? { liquid: '#ec4899', glow: '#fde047' }
                : { liquid: '#16a34a', glow: '#86efac' };
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
        <rect x="19" y="6" width="10" height="5" rx="1.5" fill={id === 'superPotion' ? '#fde047' : '#b45309'} stroke="#14100c" strokeWidth="2" />
        <rect x="18" y="11" width="12" height="6" rx="1.5" fill="#cbd5e1" stroke="#14100c" strokeWidth="2" />
        <path
          d="M19 17 L29 17 L37 31 C38.5 34.5 36.2 40 31.5 40 L16.5 40 C11.8 40 9.5 34.5 11 31 Z"
          fill="#1e293b"
          stroke={id === 'superPotion' ? '#fde047' : '#14100c'}
          strokeWidth="2.5"
        />
        <path
          d="M14.2 26.5 L33.8 26.5 L35.5 30.8 C36.7 33.8 34.8 38 31 38 L17 38 C13.2 38 11.3 33.8 12.5 30.8 Z"
          fill={potionColors.liquid}
        />
        {id === 'superPotion' && (
          <path d="M24 23l1.6 3.5 3.8.6-2.7 2.6.6 3.8-3.3-1.8-3.3 1.8.6-3.8-2.7-2.6 3.8-.6z" fill="#fde047" />
        )}
        <circle cx="20" cy="31" r="2.2" fill={potionColors.glow} opacity="0.85" />
        <circle cx="27.5" cy="34" r="1.5" fill={potionColors.glow} opacity="0.7" />
        <path d="M16 24 L20 18.5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      </svg>
    );
  }

  if (id === 'instantConverter') {
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
        <circle cx="24" cy="24" r="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
        <circle cx="24" cy="24" r="11" fill="#0284c7" opacity="0.35" />
        <path
          d="M26 11L17 25h7l-2 12 9-14h-7z"
          fill="#fde047"
          stroke="#14100c"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Berries
  const berryPalette =
    id === 'blueberry'
      ? { body: '#2563eb', hi: '#93c5fd', leaf: '#22c55e' }
      : id === 'blackberry'
        ? { body: '#4c1d95', hi: '#c084fc', leaf: '#22c55e' }
        : id === 'whiteberry'
          ? { body: '#f8fafc', hi: '#cbd5e1', leaf: '#4ade80' }
          : id === 'redberry'
            ? { body: '#dc2626', hi: '#fca5a5', leaf: '#22c55e' }
            : { body: '#16a34a', hi: '#86efac', leaf: '#bbf7d0' };

  return (
    <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
      <ellipse cx="19" cy="13" rx="6" ry="3.2" transform="rotate(-25 19 13)" fill={berryPalette.leaf} stroke="#14100c" strokeWidth="1.8" />
      <ellipse cx="29" cy="13" rx="6" ry="3.2" transform="rotate(25 29 13)" fill={berryPalette.leaf} stroke="#14100c" strokeWidth="1.8" />
      <circle cx="24" cy="27" r="12.5" fill={berryPalette.body} stroke="#14100c" strokeWidth="2.5" />
      <circle cx="19.5" cy="22.5" r="3.2" fill={berryPalette.hi} opacity="0.85" />
    </svg>
  );
};

const BlackBearPortrait: React.FC<{ mood: 'idle' | 'happy' | 'wait' }> = ({ mood }) => (
  <svg
    viewBox="0 0 88 88"
    className="h-16 w-16 shrink-0 rounded-xl border-[3px] border-[#14100c] bg-[#2a1d11] shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]"
    aria-hidden="true"
  >
    <circle cx="24" cy="24" r="11" fill="#09090b" stroke="#3f3f46" strokeWidth="2" />
    <circle cx="64" cy="24" r="11" fill="#09090b" stroke="#3f3f46" strokeWidth="2" />
    <circle cx="24" cy="24" r="5" fill="#52525b" />
    <circle cx="64" cy="24" r="5" fill="#52525b" />
    <circle cx="44" cy="48" r="26" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
    <rect x="24" y="68" width="40" height="10" rx="5" fill="#dc2626" />
    <ellipse cx="44" cy="54" rx="13" ry="10" fill="#d6b08c" />
    <ellipse cx="44" cy="51" rx="5" ry="3.5" fill="#09090b" />
    {mood === 'happy' ? (
      <path d="M38 57 Q44 63 50 57" fill="none" stroke="#18181b" strokeWidth="2.2" strokeLinecap="round" />
    ) : (
      <path d="M40 58 Q44 60 48 58" fill="none" stroke="#18181b" strokeWidth="2" strokeLinecap="round" />
    )}
    <circle cx="34" cy="41" r="3.4" fill="#ffffff" />
    <circle cx="54" cy="41" r="3.4" fill="#ffffff" />
    <circle cx="34" cy="41.5" r="1.8" fill="#09090b" />
    <circle cx="54" cy="41.5" r="1.8" fill="#09090b" />
    {mood === 'happy' && (
      <text x="72" y="20" fontSize="14" fontWeight="bold" fill="#4ade80" textAnchor="middle">
        ?
      </text>
    )}
    {mood === 'wait' && (
      <text x="72" y="20" fontSize="14" fontWeight="bold" fill="#facc15" textAnchor="middle">
        !
      </text>
    )}
  </svg>
);

const HighlandNpcPortrait: React.FC<{ mood: 'idle' | 'happy' | 'wait' | 'done' }> = ({ mood }) => (
  <svg
    viewBox="0 0 88 88"
    className="h-16 w-16 shrink-0 rounded-xl border-[3px] border-[#14100c] bg-[#064e3b] shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]"
    aria-hidden="true"
  >
    {/* Explorer Hat */}
    <ellipse cx="44" cy="27" rx="30" ry="9" fill="#92400e" stroke="#451a03" strokeWidth="2.5" />
    <path d="M24 27 Q26 10 44 10 Q62 10 64 27 Z" fill="#b45309" stroke="#451a03" strokeWidth="2.5" />
    <rect x="25" y="23" width="38" height="4" rx="2" fill="#fde047" />
    {/* Face */}
    <circle cx="44" cy="45" r="18" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
    {/* Eyes & Smile */}
    <circle cx="37" cy="43" r="2.7" fill="#0f172a" />
    <circle cx="51" cy="43" r="2.7" fill="#0f172a" />
    <path
      d={mood === 'happy' || mood === 'done' ? 'M37 51 Q44 57 51 51' : 'M39 52 Q44 54 49 52'}
      fill="none"
      stroke="#78350f"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Emerald Vest + Front Pouch */}
    <path d="M18 82 Q22 61 44 61 Q66 61 70 82 Z" fill="#047857" stroke="#022c22" strokeWidth="2.5" />
    <rect x="30" y="65" width="28" height="16" rx="4" fill="#0284c7" stroke="#fde047" strokeWidth="2" />
    <rect x="39" y="68" width="10" height="4" rx="1.5" fill="#fde047" />
    {(mood === 'happy' || mood === 'done') && (
      <text x="74" y="20" fontSize="14" fontWeight="bold" fill="#4ade80" textAnchor="middle">
        {mood === 'done' ? '✓' : '?'}
      </text>
    )}
    {mood === 'wait' && (
      <text x="74" y="20" fontSize="14" fontWeight="bold" fill="#facc15" textAnchor="middle">
        !
      </text>
    )}
  </svg>
);

export const Modals: React.FC<ModalsProps> = ({
  activeModal,
  initialShopTab = 'noob',
  nearBear,
  nearHive,
  save,
  onClose,
  onSwitchModal,
  onDragHoverHive,
  onDropItemOnHive,
  onBuyTool,
  onEquipTool,
  onBuyBag,
  onEquipBag,
  onBuyBoots,
  onEquipBoots,
  onBuyJumper,
  onEquipJumper,
  onBuyMask,
  onEquipMask,
  onCraftPotion,
  onUsePotion,
  onCraftInstantConverter,
  onUseInstantConverter,
  onSelectHiveColor,
  onDeleteBee,
  onBuyItem,
  onAcceptQuest,
  onClaimQuest,
  onUpgradeHive,
  onUpgradeHiveMax,
  onAcceptHighlandQuest,
  onClaimHighlandQuest,
  onChooseColorBee,
  onClaimColorBeeQuest,
  onSelectColorBearColor,
  onClaimColorBearQuest,
  onUpdateAutoJelly,
  onToggleAutoConverter,
  onConvertBerries,
  onActivateRainbowTree,
  onBuyRainbowBee,
}) => {
  const shopTab: ShopTabId = initialShopTab;
  const [dialogueStep, setDialogueStep] = useState(0);
  const [treatBatch, setTreatBatch] = useState<1 | 10 | 50 | 'level'>(10);
  const [customJellyQty, setCustomJellyQty] = useState<string>('50');
  const [customTreatQty, setCustomTreatQty] = useState<string>('5000');
  const [customConverterQty, setCustomConverterQty] = useState<string>('1');
  const [berryFromKey, setBerryFromKey] = useState<BerryInventoryKey>('redberries');
  const [berryToKey, setBerryToKey] = useState<BerryInventoryKey>('blueberries');
  const [berryQty, setBerryQty] = useState<string>('100');
  const [potionQtys, setPotionQtys] = useState<Record<string, string>>({});
  const [beeListView, setBeeListView] = useState<'swarm' | 'catalog'>('swarm');
  const [hiveCodeCopied, setHiveCodeCopied] = useState(false);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [selectedReplaceSlot, setSelectedReplaceSlot] = useState<number>(0);
  const [dragState, setDragState] = useState<{
    item: HiveDraggableItem;
    label: string;
    startX: number;
    startY: number;
    x: number;
    y: number;
    active: boolean;
  } | null>(null);

  useEffect(() => {
    setConfirmDeleteUid(null);
    if (activeModal === 'quests' || activeModal === 'bear') {
      setDialogueStep(0);
    }
  }, [activeModal, save.questIndex, save.questAccepted]);

  useEffect(() => {
    if (!dragState) return;
    const onPointerMove = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
      const active = dragState.active || dist > 6;
      if (active) {
        onDragHoverHive(dragState.item, e.clientX, e.clientY);
      }
      setDragState((prev) =>
        prev ? { ...prev, x: e.clientX, y: e.clientY, active } : null,
      );
    };
    const onPointerUp = (e: PointerEvent) => {
      if (dragState.active) {
        onDropItemOnHive(dragState.item, e.clientX, e.clientY, treatBatch);
      }
      onDragHoverHive(null, 0, 0);
      setDragState(null);
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [dragState, treatBatch, onDragHoverHive, onDropItemOnHive]);

  if (!activeModal) return null;

  const isDrawer =
    activeModal !== 'shop' &&
    activeModal !== 'bear' &&
    activeModal !== 'highland_npc' &&
    activeModal !== 'color_bee' &&
    activeModal !== 'color_bear' &&
    activeModal !== 'rainbow_tree';

  const activeQuest = getQuestAt(save.questIndex);
  const questAccepted = Boolean(save.questAccepted) && Boolean(activeQuest);
  const questComplete =
    Boolean(activeQuest) &&
    questAccepted &&
    activeQuest!.objectives.every((obj) => {
      const cur =
        obj.type === 'own_bees' ? save.bees.length : Math.floor(save.questProgress[obj.id] ?? 0);
      return cur >= obj.required;
    });

  const basicEggPrice = getEggPrice(save.eggsBoughtCount);
  const slotPrice = getSlotPrice(save.unlockedSlots);
  const bonuses = computeGlobalBonuses(save);

  const curTool = TOOL_CATALOG.find((t) => t.id === save.toolId) ?? TOOL_CATALOG[0];
  const curBag = BAG_CATALOG.find((b) => b.id === save.bagId) ?? BAG_CATALOG[0];
  const curBoots = save.bootsId ? BOOTS_CATALOG.find((b) => b.id === save.bootsId) ?? null : null;
  const curJumper = save.jumperId ? JUMPER_CATALOG.find((j) => j.id === save.jumperId) ?? null : null;
  const curMask = save.maskId ? MASK_CATALOG.find((m) => m.id === save.maskId) ?? null : null;
  const effCap = getEffectiveBagCapacity(save);

  const autoJelly = save.autoJelly ?? DEFAULT_AUTO_JELLY_SETTINGS;
  const autoJellySummary = formatAutoJellySummary(autoJelly);

  const bssNavItems: Array<{ id: MenuModalType; label: string; emoji: string }> = [
    { id: 'hive', label: 'Arılarım & Kovan', emoji: '🐝' },
    { id: 'items', label: 'Eşyalar & Envanter', emoji: '📦' },
    { id: 'quests', label: 'Görev Defteri', emoji: '📜' },
    { id: 'badges', label: 'Rozetler', emoji: '🏅' },
    { id: 'settings', label: 'Ayarlar', emoji: '⚙️' },
  ];

  const introLines = activeQuest ? (activeQuest.introLines ?? [activeQuest.dialogue]) : [];
  const completionLines = activeQuest ? (activeQuest.completionLines ?? [activeQuest.completionText]) : [];

  const inventoryItems: Array<{
    id: BssItemIconId;
    dragItem?: HiveDraggableItem;
    name: string;
    count: number;
    desc: string;
    action?: { label: string; onClick: () => void };
  }> = [
    {
      id: 'basicEgg',
      dragItem: 'basicEgg',
      name: 'Temel Yumurta',
      count: save.inventory.basicEggs,
      desc: 'Boş veya arılı peteğe sürükle: Sadece Basic Bee çıkarır (arı varsa yerine geçer).',
    },
    {
      id: 'silverEgg',
      dragItem: 'silverEgg',
      name: 'Gümüş Yumurta',
      count: save.inventory.silverEggs,
      desc: 'Boş veya arılı peteğe sürükle: %90 Epic · %10 Legendary arı çıkarır.',
    },
    {
      id: 'goldEgg',
      dragItem: 'goldEgg',
      name: 'Altın Yumurta',
      count: save.inventory.goldEggs,
      desc: 'Boş veya arılı peteğe sürükle: %99.6 Legendary · %0.4 Mythic arı çıkarır.',
    },
    {
      id: 'diamondEgg',
      dragItem: 'diamondEgg',
      name: 'Elmas Yumurta',
      count: save.inventory.diamondEggs,
      desc: 'Boş veya arılı peteğe sürükle: %50 Legendary · %50 Mythic arı çıkarır.',
    },
    {
      id: 'superEgg',
      dragItem: 'superEgg',
      name: 'Super Yumurta',
      count: save.inventory.superEggs ?? 0,
      desc: 'Boş veya arılı peteğe sürükle: %100 Super arı çıkarır!',
    },
    {
      id: 'royalJelly',
      dragItem: 'royalJelly',
      name: 'Kraliyet Jölesi',
      count: save.inventory.royalJellies,
      desc: 'Kovandaki bir arının üstüne sürükleyip türünü değiştir (%88 Rare · %9.45 Epic · %2.5 Leg · %0.048 Mythic · %0.002 Super · %1 ★).',
    },
    {
      id: 'treat',
      dragItem: 'treat',
      name: 'Ödül Bisküvisi',
      count: save.inventory.treats,
      desc: 'Arının üstüne sürükle: Bisküvi başına +10 TP verir. ★ Normal Arı’ya (Basic Bee) yedirildiğinde %0,016 şans ile Yıldızlı Arı (Star Bee) yapar!',
    },
    {
      id: 'starTreat',
      dragItem: 'starTreat',
      name: 'Yıldız Bisküvisi',
      count: save.inventory.starTreats,
      desc: 'Arının üstüne sürükle: Kalıcı ★ Yıldızlı yapar.',
    },
    {
      id: 'ticket',
      name: 'Bilet (Ticket)',
      count: save.inventory.tickets,
      desc: 'Jöle & Bilet Çadırından nadir yumurta ve Yıldız Bisküvisi alır.',
    },
    {
      id: 'blueberry',
      name: 'Blueberry',
      count: save.inventory.blueberries,
      dragItem: 'blueberry',
      desc: 'Arıya sürükle: +20/+35 TP & ★ şansı. Maske Dükkanında da kullanılır.',
    },
    {
      id: 'blackberry',
      name: 'Blackberry',
      count: save.inventory.blackberries,
      dragItem: 'blackberry',
      desc: 'Arıya sürükle: +20/+35 TP & ★ şansı. Maske Dükkanında da kullanılır.',
    },
    {
      id: 'whiteberry',
      name: 'Whiteberry',
      count: save.inventory.whiteberries,
      dragItem: 'whiteberry',
      desc: 'Arıya sürükle: +20/+35 TP & ★ şansı. Maske Dükkanında da kullanılır.',
    },
    {
      id: 'greenberry',
      name: 'Greenberry',
      count: save.inventory.greenberries,
      dragItem: 'greenberry',
      desc: 'Arıya sürükle: +20/+35 TP & ★ şansı. Maske Dükkanında da kullanılır.',
    },
    {
      id: 'redberry',
      name: 'Redberry',
      count: save.inventory.redberries,
      dragItem: 'redberry',
      desc: 'Arıya sürükle: +20/+35 TP & ★ Yıldızlı şansı (Kırmızı arıların favorisi).',
    },
    ...POTION_CATALOG.map((p) => {
      const iconId: BssItemIconId =
        p.id === 'red_potion'
          ? 'redPotion'
          : p.id === 'blue_potion'
            ? 'bluePotion'
            : p.id === 'black_potion'
              ? 'blackPotion'
              : p.id === 'white_potion'
                ? 'whitePotion'
                : p.id === 'super_potion'
                  ? 'superPotion'
                  : 'greenPotion';
      return {
        id: iconId,
        name: p.name,
        count: save.inventory[p.invKey] ?? 0,
        desc: p.description,
        action: {
          label: 'Kullan',
          onClick: () => onUsePotion(p.id),
        },
      };
    }),
    {
      id: 'instantConverter',
      name: 'Instant Converter',
      count: save.inventory.instantConverters ?? 0,
      desc: 'Kullanıldığında çantandaki tüm poleni anında 1:1 bala çevirir!',
      action: {
        label: 'Kullan',
        onClick: onUseInstantConverter,
      },
    },
  ];
  const visibleInventoryItems = inventoryItems.filter((item) => item.count > 0);

  // BLACK BEAR WORLD DIALOGUE OVERLAY (Triggered on [E] near Black Bear)
  if (activeModal === 'bear') {
    if (!activeQuest) {
      return (
        <div className="pointer-events-none fixed inset-x-0 bottom-3 sm:bottom-5 z-30 flex justify-center px-2.5 sm:px-3">
          <div className="pointer-events-auto max-h-[82dvh] w-full max-w-xl overflow-y-auto custom-scroll rounded-3xl border-[4px] border-[#14100c] bss-wood-frame text-amber-50">
            <div className="bss-gloss flex items-center justify-between border-b-[3.5px] border-[#14100c] bg-gradient-to-b from-[#ffe259] via-[#fbbf24] to-[#d97706] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm sm:text-base font-bold text-white bss-cartoon-stroke-sm">
                  Siyah Ayı
                </span>
                <span className="rounded-lg border-2 border-[#14100c] bg-emerald-400 px-2 py-0.5 text-[10px] font-extrabold text-[#052e16] shadow-[0_2px_0_#14100c]">
                  {QUEST_LINE.length}/{QUEST_LINE.length} Tamamlandı!
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Kapat"
                className="bss-gloss flex h-7 w-7 items-center justify-center rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
              >
                <X className="h-3.5 w-3.5 stroke-[3]" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-start gap-3.5">
                <BlackBearPortrait mood="happy" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="font-display text-xs sm:text-sm font-bold text-[#ffe259] bss-cartoon-stroke-sm">
                    🏆 Siyah Ayı Büyük Efsanesi ({QUEST_LINE.length}/{QUEST_LINE.length})
                  </div>
                  <div className="rounded-2xl border-[3px] border-[#14100c] bss-parchment px-3.5 py-2.5 text-xs sm:text-sm font-bold leading-relaxed text-[#2b1603]">
                    “Harikasın arıcı! 50 ana görevimi ve 10 Ustalık görevimi eksiksiz bitirip tüm 60 siparişimi tamamladın. Artık benden başka görev yok — çayırın tadını çıkar!”
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-5 py-2 text-xs font-extrabold text-[#052e16] shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                >
                  Tamam
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const mood: 'idle' | 'happy' | 'wait' = questComplete
      ? 'happy'
      : !questAccepted
        ? 'wait'
        : 'idle';
    const currentLine = !questAccepted
      ? introLines[Math.min(dialogueStep, introLines.length - 1)]
      : questComplete
        ? completionLines[Math.min(dialogueStep, completionLines.length - 1)]
        : activeQuest.dialogue;

    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-3 sm:bottom-5 z-30 flex justify-center px-2.5 sm:px-3">
        <div className="pointer-events-auto max-h-[82dvh] w-full max-w-xl overflow-y-auto custom-scroll rounded-3xl border-[4px] border-[#14100c] bss-wood-frame text-amber-50">
          <div className="bss-gloss flex items-center justify-between border-b-[3.5px] border-[#14100c] bg-gradient-to-b from-[#ffe259] via-[#fbbf24] to-[#d97706] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm sm:text-base font-bold text-white bss-cartoon-stroke-sm">
                {activeQuest.giver}
              </span>
              <span
                className={`rounded-lg border-2 border-[#14100c] px-2 py-0.5 text-[10px] font-extrabold shadow-[0_2px_0_#14100c] ${
                  questComplete
                    ? 'bg-emerald-400 text-[#052e16]'
                    : questAccepted
                      ? 'bg-[#2b1603] text-[#ffe259]'
                      : 'bg-[#fff5dc] text-[#2b1603]'
                }`}
              >
                {questComplete
                  ? 'Görev Tamamlandı!'
                  : questAccepted
                    ? `Aktif Görev #${save.questIndex + 1}`
                    : `Yeni Görev #${save.questIndex + 1}`}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="bss-gloss flex h-7 w-7 items-center justify-center rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
            >
              <X className="h-3.5 w-3.5 stroke-[3]" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <div className="flex items-start gap-3.5">
              <BlackBearPortrait mood={mood} />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="font-display text-xs sm:text-sm font-bold text-[#ffe259] bss-cartoon-stroke-sm">
                  {activeQuest.title}
                </div>
                <div className="rounded-2xl border-[3px] border-[#14100c] bss-parchment px-3.5 py-2.5 text-xs sm:text-sm font-bold leading-relaxed text-[#2b1603]">
                  “{currentLine}”
                </div>
              </div>
            </div>

            {!questAccepted && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-bold text-amber-200/80">
                  {introLines.length > 1
                    ? `Mesaj ${Math.min(dialogueStep + 1, introLines.length)} / ${introLines.length}`
                    : 'Teklif'}
                </span>
                {dialogueStep < introLines.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setDialogueStep((s) => s + 1)}
                    className="bss-gloss inline-flex items-center gap-1.5 rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#ffa719] px-4 py-2 text-xs font-extrabold text-[#2b1603] shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Devam Et</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onAcceptQuest();
                      onClose();
                    }}
                    className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-5 py-2 text-xs font-extrabold text-[#052e16] shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                  >
                    Görevi Kabul Et
                  </button>
                )}
              </div>
            )}

            {questAccepted && questComplete && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-bold text-emerald-300">
                  {completionLines.length > 1
                    ? `Mesaj ${Math.min(dialogueStep + 1, completionLines.length)} / ${completionLines.length}`
                    : 'Ödül Hazır'}
                </span>
                {dialogueStep < completionLines.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setDialogueStep((s) => s + 1)}
                    className="bss-gloss inline-flex items-center gap-1.5 rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-4 py-2 text-xs font-extrabold text-[#052e16] shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Devam Et</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClaimQuest();
                      setDialogueStep(0);
                    }}
                    className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-5 py-2 text-xs font-extrabold text-[#052e16] shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                  >
                    Ödülü Al ve Görevi Teslim Et
                  </button>
                )}
              </div>
            )}

            {questAccepted && !questComplete && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-bold text-amber-200/80">
                  Hedeflerini tamamladığında tekrar yanıma gel!
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border-2 border-b-4 border-[#14100c] bg-gradient-to-b from-[#443a2e] to-[#2e261d] px-4 py-1.5 text-xs font-extrabold text-amber-100 hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
                >
                  Tamam
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 15-BEE ZONE EXPLORER NPC DIALOGUE OVERLAY (Triggered on [E] near Gezgin Arıcı)
  if (activeModal === 'highland_npc') {
    const hAccepted = Boolean(save.highlandQuestAccepted);
    const hCompleted = Boolean(save.highlandQuestCompleted);
    const hProg = save.highlandQuestProgress ?? {};
    const hReady =
      hAccepted &&
      !hCompleted &&
      HIGHLAND_QUEST_FIELDS.every(
        (f) => Math.floor(hProg[f.id] ?? 0) >= HIGHLAND_QUEST_TARGET,
      );
    const hDoneCount = HIGHLAND_QUEST_FIELDS.filter(
      (f) => Math.floor(hProg[f.id] ?? 0) >= HIGHLAND_QUEST_TARGET,
    ).length;
    const hMood: 'idle' | 'happy' | 'wait' | 'done' = hCompleted
      ? 'done'
      : hReady
        ? 'happy'
        : !hAccepted
          ? 'wait'
          : 'idle';

    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-3 sm:bottom-5 z-30 flex justify-center px-2.5 sm:px-3">
        <div className="pointer-events-auto max-h-[82dvh] w-full max-w-xl overflow-y-auto custom-scroll rounded-3xl border-[4px] border-[#14100c] bg-[#182620] text-emerald-50 shadow-[0_6px_0_#14100c,0_20px_54px_rgba(0,0,0,0.9)]">
          <div className="bss-gloss flex items-center justify-between border-b-[3.5px] border-[#14100c] bg-gradient-to-b from-[#34d399] via-[#10b981] to-[#059669] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm sm:text-base font-bold text-white bss-cartoon-stroke-sm">
                Gezgin Arıcı (15 Arı Bölgesi)
              </span>
              <span
                className={`rounded-lg border-2 border-[#14100c] px-2 py-0.5 text-[10px] font-extrabold shadow-[0_2px_0_#14100c] ${
                  hCompleted
                    ? 'bg-amber-300 text-[#2b1603]'
                    : hReady
                      ? 'bg-emerald-200 text-[#052e16]'
                      : hAccepted
                        ? 'bg-[#022c22] text-[#a7f3d0]'
                        : 'bg-[#fff5dc] text-[#022c22]'
                }`}
              >
                {hCompleted
                  ? 'Tamamlandı · Ön Çanta Alındı'
                  : hReady
                    ? 'Ödül Hazır!'
                    : hAccepted
                      ? `${hDoneCount}/${HIGHLAND_QUEST_FIELDS.length} Tarla`
                      : 'Özel Ekipman Görevi'}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="bss-gloss flex h-7 w-7 items-center justify-center rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
            >
              <X className="h-3.5 w-3.5 stroke-[3]" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <div className="flex items-start gap-3.5">
              <HighlandNpcPortrait mood={hMood} />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-xs sm:text-sm font-bold text-[#6ee7b7] bss-cartoon-stroke-sm">
                    15 Arı Bölgesi Ustalığı · Ödül: 🎒 Öne Takılan Çanta (1.5x Kapasite)
                  </span>
                </div>
                <div className="rounded-2xl border-[3px] border-[#14100c] bg-[#e6f6f0] px-3.5 py-2.5 text-xs sm:text-sm font-bold leading-relaxed text-[#052e16] shadow-[0_3px_0_#14100c]">
                  {hCompleted ? (
                    <>
                      “Harika iş çıkardın! 15 Arı Bölgesine kadar tüm 8 tarlayı fethettin.
                      Göğsündeki <strong>Öne Takılan Çanta</strong> sayesinde envanter kapasiten artık kalıcı olarak{' '}
                      <strong className="text-sky-700">1.5x</strong> kat daha geniş!”
                    </>
                  ) : !hAccepted ? (
                    <>
                      “15 Arı Bölgesine hoş geldin! Kendini kanıtlamak istiyorsan buraya kadar olan her bölgedeki tarladan (8 tarlanın tamamından){' '}
                      <strong className="text-amber-700">2.500.000 polen</strong> topla. Görevi bitirip bana getirdiğinde sana{' '}
                      <strong className="text-sky-700">Öne Takılan Çanta</strong> vereceğim — envanter kapasiten{' '}
                      <strong className="text-emerald-700">1.5x</strong> artacak!”
                    </>
                  ) : hReady ? (
                    <>
                      “İnanılmaz! 8 tarlanın her birinden 2.500.000 polen toplamayı başardın. Söz verdiğim{' '}
                      <strong className="text-sky-700">Öne Takılan Çanta (1.5x Kapasite)</strong> artık senin!”
                    </>
                  ) : (
                    <>
                      “15 Arı Bölgesine kadar olan her bölgeden 2.500.000 polen toplamaya devam et. Tüm barlar dolduğunda çantanı teslim almaya gel!”
                    </>
                  )}
                </div>
              </div>
            </div>

            {(hAccepted || hCompleted) && (
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border-2 border-[#234237] bg-[#0f1714] p-2.5">
                {HIGHLAND_QUEST_FIELDS.map((f) => {
                  const cur = hCompleted
                    ? HIGHLAND_QUEST_TARGET
                    : Math.min(HIGHLAND_QUEST_TARGET, Math.floor(hProg[f.id] ?? 0));
                  const pct = Math.min(100, (cur / HIGHLAND_QUEST_TARGET) * 100);
                  const done = cur >= HIGHLAND_QUEST_TARGET;
                  return (
                    <div
                      key={f.id}
                      className="relative h-6 overflow-hidden rounded-md border border-[#14100c] bg-[#1e293b]"
                    >
                      <div
                        className={`h-full transition-all ${
                          done ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a]' : 'bg-gradient-to-b from-[#38bdf8] to-[#0284c7]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                      <div className="absolute inset-0 flex items-center justify-between gap-1 px-2 text-[10px] font-extrabold text-white drop-shadow-[0_1px_0_#000]">
                        <span className="truncate">{f.name}</span>
                        <span className="font-mono-num shrink-0">
                          {done ? '2.5M ✓' : `${Math.floor(cur / 1000).toLocaleString('tr-TR')}K/2.5M`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-bold text-emerald-200/80">
                Ödül: 🎒 Öne Takılan Çanta (+1.5x Envanter Kapasitesi)
              </span>
              {!hAccepted ? (
                <button
                  type="button"
                  onClick={() => {
                    onAcceptHighlandQuest();
                    onClose();
                  }}
                  className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-5 py-2 text-xs font-extrabold text-[#052e16] shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                >
                  Görevi Kabul Et
                </button>
              ) : hReady ? (
                <button
                  type="button"
                  onClick={() => {
                    onClaimHighlandQuest();
                  }}
                  className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-sky-300 to-sky-500 px-5 py-2 text-xs font-extrabold text-slate-950 shadow-[0_2px_0_#14100c] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                >
                  Öne Takılan Çantayı Al (1.5x Kapasite)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="bss-gloss rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#334155] to-[#1e293b] px-4 py-1.5 text-xs font-extrabold text-emerald-100 shadow-[0_2px_0_#14100c] hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
                >
                  Tamam
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // RAINBOW TREE SHOP MODAL (30-Bee Zone - BSS Style Shop for Activation, Rainbow Bee & Rainbow Mask)
  if (activeModal === 'rainbow_tree') {
    const starBeeCount = save.bees.filter((b) => b.gifted).length;
    const treeActivated = Boolean(save.rainbowTreeActivated);
    const hasEnoughBees = save.bees.length >= RAINBOW_TREE_REQ_BEES;
    const hasEnoughStars = starBeeCount >= RAINBOW_TREE_REQ_STAR_BEES;
    const hasActivationHoney = save.honey >= RAINBOW_TREE_ACTIVATION_HONEY;
    const canActivate = !treeActivated && hasEnoughBees && hasEnoughStars && hasActivationHoney;

    const colorBeeDoneCount = HIVE_COLOR_CATALOG.filter((c) => isColorBeeColorDone(save, c.id)).length;
    const colorBearDoneCount = HIVE_COLOR_CATALOG.filter(
      (c) =>
        (save.colorBearCompletedColors ?? []).includes(c.id) ||
        (save.colorBearSteps?.[c.id] ?? 0) >= COLOR_BEAR_QUEST_COUNT,
    ).length;
    const allColorBeeDone = areAllColorBeeColorsCompleted(save);
    const anyColorBearDone = areAnyColorBearColorsCompleted(save);
    const hasRainbowBee = save.bees.some((b) => b.speciesId === 'rainbow');
    const hasRainbowHoney = save.honey >= RAINBOW_BEE_COST_HONEY;
    const hiveHasOpenSlot = save.bees.length < save.unlockedSlots;
    const safeReplaceIdx = Math.min(Math.max(0, selectedReplaceSlot), Math.max(0, save.bees.length - 1));
    const canBuyRainbowBee =
      treeActivated && !hasRainbowBee && allColorBeeDone && anyColorBearDone && hasRainbowHoney;

    const rainbowSp = BEE_CATALOG.rainbow;
    const rainbowTools = TOOL_CATALOG.filter((t) => t.shopTab === 'rainbow_tree');
    const rainbowBags = BAG_CATALOG.filter((b) => b.shopTab === 'rainbow_tree');
    const rainbowBoots = BOOTS_CATALOG.filter((b) => b.shopTab === 'rainbow_tree');
    const rainbowJumpers = JUMPER_CATALOG.filter((j) => j.shopTab === 'rainbow_tree');
    const rainbowMasks = MASK_CATALOG.filter((m) => m.shopTab === 'rainbow_tree');
    const hasRainbowGear =
      rainbowTools.length +
        rainbowBags.length +
        rainbowBoots.length +
        rainbowJumpers.length +
        rainbowMasks.length >
      0;
    const berryLabelNames: Record<BerryInventoryKey, string> = {
      redberries: 'Redberry',
      blueberries: 'Blueberry',
      blackberries: 'Blackberry',
      whiteberries: 'Whiteberry',
      greenberries: 'Greenberry',
    };

    return (
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-2 sm:p-3 backdrop-blur-[1.5px]"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative flex max-h-[90dvh] sm:max-h-[84dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-[4px] border-[#14100c] bss-wood-frame text-amber-50"
        >
          {/* BSS Honey Gold Shop Header */}
          <div className="bss-gloss shrink-0 flex items-center justify-between gap-2.5 border-b-[3.5px] border-[#14100c] bg-gradient-to-b from-[#ffe259] via-[#fbbf24] to-[#d97706] px-3 sm:px-4 py-2.5 sm:py-3">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border-[2.5px] border-[#14100c] bg-[#fff5dc] text-base shadow-[0_2px_0_#14100c]">
                🌈
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-sm sm:text-lg font-bold text-white bss-cartoon-stroke-sm leading-tight truncate">
                    Gökkuşağı Ağacı Dükkanı
                  </h2>
                  <span
                    className={`rounded-lg border-2 border-[#14100c] px-2 py-0.5 text-[10px] font-extrabold shrink-0 ${
                      treeActivated
                        ? 'bg-[#14532d] text-emerald-200'
                        : 'bg-[#2b1603] text-[#ffe259]'
                    }`}
                  >
                    {treeActivated ? 'Aktif ✓' : 'Kilitli'}
                  </span>
                </div>
                <p className="text-[10.5px] sm:text-[11px] font-extrabold text-[#3d1e04] leading-tight line-clamp-2">
                  30 Arı Bölgesi · Ağaç Aktivasyonu, Rainbow Bee &amp; Tüm Rainbow Ekipmanlar
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative z-10">
              <span
                title={`${Math.floor(save.honey).toLocaleString('en-US')} Bal`}
                className="max-w-[125px] sm:max-w-[220px] truncate rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-2 sm:px-2.5 py-1 font-mono-num text-[11px] sm:text-xs font-extrabold text-[#b45309] shadow-[0_2px_0_#14100c]"
              >
                {Math.floor(save.honey).toLocaleString('en-US')} Bal
              </span>
              <span className="hidden sm:inline-block shrink-0 rounded-xl border-2 border-[#14100c] bg-[#2b1603] px-2 sm:px-2.5 py-1 font-mono-num text-[11px] sm:text-xs font-extrabold text-[#ffe259] shadow-[0_2px_0_#14100c]">
                {save.inventory.tickets} 🎫
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Kapat"
                className="bss-gloss flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
              >
                <X className="h-4 w-4 stroke-[3]" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 custom-scroll">
            {/* Inventory & Shop Summary Bar (Matches Peak Shop / Mask Shop) */}
            <div className="rounded-xl border-2 border-[#14100c] bg-[#17120e] px-4 py-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-display text-sm font-extrabold text-[#ffe259]">
                    Rainbow Tree Shop
                  </div>
                  <div className="text-xs text-amber-100/80">
                    Kadim Gökkuşağı Ağacı’nı uyandır; Rainbow Bee, Rainbow Shovel, Bag, Boots, Jumper ve Mask ürünlerini buradan al.
                  </div>
                </div>
                <span
                  className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold ${
                    treeActivated
                      ? 'border-emerald-700 bg-emerald-950/70 text-emerald-300'
                      : 'border-amber-700 bg-amber-950/60 text-amber-200'
                  }`}
                >
                  {treeActivated ? 'Ağaç Uyandırıldı ✓' : `Arı: ${save.bees.length}/${RAINBOW_TREE_REQ_BEES} · ★ ${starBeeCount}/${RAINBOW_TREE_REQ_STAR_BEES}`}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono-num text-[11px] font-extrabold pt-2 border-t border-[#2e261d]">
                <span className="text-orange-300">Treat: {save.inventory.treats.toLocaleString('tr-TR')}</span>
                <span className="text-purple-300">Royal Jelly: {save.inventory.royalJellies.toLocaleString('tr-TR')}</span>
                <span className="text-yellow-300">Star Treat: {(save.inventory.starTreats ?? 0).toLocaleString('tr-TR')}</span>
                <span className="text-rose-400">Redberry: {save.inventory.redberries.toLocaleString('tr-TR')}</span>
                <span className="text-sky-400">Blueberry: {save.inventory.blueberries.toLocaleString('tr-TR')}</span>
                <span className="text-purple-300">Blackberry: {save.inventory.blackberries.toLocaleString('tr-TR')}</span>
                <span className="text-slate-100">Whiteberry: {save.inventory.whiteberries.toLocaleString('tr-TR')}</span>
                <span className="text-emerald-400">Greenberry: {save.inventory.greenberries.toLocaleString('tr-TR')}</span>
                <span className="text-fuchsia-300">Super Egg: {(save.inventory.superEggs ?? 0).toLocaleString('tr-TR')}</span>
                <span className="text-cyan-300">Diamond Egg: {(save.inventory.diamondEggs ?? 0).toLocaleString('tr-TR')}</span>
                <span className="text-amber-300">Golden Egg: {(save.inventory.goldEggs ?? 0).toLocaleString('tr-TR')}</span>
              </div>
            </div>

            {/* SECTION 1: RAINBOW TREE ACTIVATION */}
            <section className="space-y-2.5">
              <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-amber-300">
                1. Kadim Gökkuşağı Ağacı Aktivasyonu
              </h3>
              {!treeActivated ? (
                <div className="bss-card-wood p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#fbbf24] bg-[#18130e] text-2xl">
                      🌳
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-display text-base font-extrabold text-white">
                        Gökkuşağı Ağacını Çalıştır
                      </h4>
                      <p className="text-[11px] font-semibold leading-snug text-amber-100/85">
                        Ağacı çalıştırdığında Color Bee ve Color Bear’daki tek renk kilidi kalkar ve tüm 5 rengin görev serilerini yapabilirsin.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-extrabold">
                    <span
                      className={`rounded-md border px-2 py-0.5 ${
                        hasEnoughBees
                          ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                          : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                      }`}
                    >
                      🐝 {Math.min(save.bees.length, RAINBOW_TREE_REQ_BEES)}/{RAINBOW_TREE_REQ_BEES} Arı {hasEnoughBees ? '✓' : ''}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 ${
                        hasEnoughStars
                          ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                          : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                      }`}
                    >
                      ★ {Math.min(starBeeCount, RAINBOW_TREE_REQ_STAR_BEES)}/{RAINBOW_TREE_REQ_STAR_BEES} Star Bee {hasEnoughStars ? '✓' : ''}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 ${
                        hasActivationHoney
                          ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]'
                          : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                      }`}
                    >
                      🍯 {RAINBOW_TREE_ACTIVATION_HONEY.toLocaleString('tr-TR')} Bal {hasActivationHoney ? '✓' : ''}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!canActivate}
                    onClick={onActivateRainbowTree}
                    className="bss-gloss w-full rounded-xl border-2 border-b-[4px] border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-3 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                  >
                    🌈 Gökkuşağı Ağacını Çalıştır ({RAINBOW_TREE_ACTIVATION_HONEY.toLocaleString('tr-TR')} Bal)
                  </button>
                </div>
              ) : (
                <div className="bss-card-wood flex items-center justify-between gap-3 px-4 py-3 border border-emerald-700/60">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    <div className="text-xs font-extrabold text-emerald-200">
                      Gökkuşağı Ağacı Aktif! Color Bee ve Color Bear’da tüm 5 rengin görevleri açık.
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg border border-emerald-600/70 bg-emerald-950/70 px-2.5 py-1 text-[11px] font-extrabold text-emerald-300">
                    Açık ✓
                  </span>
                </div>
              )}
            </section>

            {/* SECTION 2: RAINBOW BEE */}
            <section className="space-y-2.5">
              <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-cyan-300">
                2. Özel Arı (Rainbow Bee)
              </h3>
              <div className="bss-card-wood p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 p-1 text-2xl"
                      style={{ backgroundColor: '#18130e', borderColor: '#38bdf8' }}
                    >
                      🐝
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-display text-base font-extrabold text-white">
                          {rainbowSp.name}
                        </h4>
                        <span className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${getRarityStyle('Rainbow').badge}`}>
                          Rainbow
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold leading-snug text-amber-100/85">
                        {rainbowSp.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono-num text-[11px] font-extrabold">
                  <div className="rounded-lg border border-[#14100c] bg-[#17120e] px-2.5 py-1.5 text-amber-300">
                    🍯 {rainbowSp.convertAmount.toLocaleString('tr-TR')} bal/sn
                  </div>
                  <div className="rounded-lg border border-[#14100c] bg-[#17120e] px-2.5 py-1.5 text-rose-300">
                    ⚔ {rainbowSp.attack} Hasar
                  </div>
                  <div className="rounded-lg border border-[#14100c] bg-[#17120e] px-2.5 py-1.5 text-emerald-300">
                    🌸 {rainbowSp.gatherAmount} Polen
                  </div>
                  <div className="rounded-lg border border-[#14100c] bg-[#17120e] px-2.5 py-1.5 text-cyan-300">
                    ⚡ {rainbowSp.speed} Hız
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10.5px]">
                  <div className="rounded-lg border border-[#14100c] bg-[#17120e] p-2">
                    <div className="font-extrabold text-pink-300">🌈 Rainbow Token (35sn)</div>
                    <div className="text-amber-100/80">Stacklenemez. 15sn boyunca +%100 Anında Bal &amp; +%100 Tüm Polen verir.</div>
                  </div>
                  <div className="rounded-lg border border-[#14100c] bg-[#17120e] p-2">
                    <div className="font-extrabold text-amber-300">💣 Rainbow Bomb (20sn)</div>
                    <div className="text-amber-100/80">Gökyüzünden 3 gökkuşağı bombası düşer, her biri 4×4 alandaki tüm polenleri toplar.</div>
                  </div>
                  <div className="rounded-lg border border-[#14100c] bg-[#17120e] p-2">
                    <div className="font-extrabold text-sky-300">☁️ Cloud Token (35sn)</div>
                    <div className="text-amber-100/80">11sn duran bir bulut oluşturur. Bulutun içinde durursan %100 anında dönüşüm verir.</div>
                  </div>
                  <div className="rounded-lg border border-[#14100c] bg-[#17120e] p-2">
                    <div className="font-extrabold text-cyan-300">🌊 Tsunami Token (25sn)</div>
                    <div className="text-amber-100/80">Peş peşe 3 tsunami dalgası gönderip tüm çiçekleri en yüksek haline büyütür.</div>
                  </div>
                </div>

                <div className="rounded-lg border border-yellow-600/50 bg-[#17120e] px-2.5 py-1.5 text-[11px] font-bold text-yellow-200">
                  ★ Yıldızlı Bonus: {rainbowSp.giftedBonusLabel}
                </div>

                <div className="flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-extrabold">
                  <span
                    className={`rounded-md border px-2 py-0.5 ${
                      hasRainbowHoney
                        ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]'
                        : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                    }`}
                  >
                    {RAINBOW_BEE_COST_HONEY.toLocaleString('tr-TR')} Bal
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 ${
                      treeActivated
                        ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                        : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                    }`}
                  >
                    {treeActivated ? '🌳 Ağaç Aktif ✓' : '🌳 Ağaç Kilitli'}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 ${
                      allColorBeeDone
                        ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                        : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                    }`}
                  >
                    🌈 Color Bee {colorBeeDoneCount}/5 {allColorBeeDone ? '✓' : ''}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 ${
                      anyColorBearDone
                        ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                        : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                    }`}
                  >
                    🎨 Color Bear (1 Renk: {Math.min(1, colorBearDoneCount)}/1) {anyColorBearDone ? '✓' : ''}
                  </span>
                </div>

                {hasRainbowBee ? (
                  <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                    <Check className="h-4 w-4" />
                    <span>Rainbow Bee Kovanında</span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {!hiveHasOpenSlot && save.bees.length > 0 && (
                      <div className="rounded-xl border-2 border-[#14100c] bg-[#17120e] p-2.5 space-y-2">
                        <div className="text-[11px] font-extrabold text-amber-200">
                          Kovanın dolu ({save.bees.length}/{save.unlockedSlots}). Rainbow Bee ile değiştirmek istediğin peteği seç:
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-36 overflow-y-auto custom-scroll pr-1">
                          {save.bees.map((bee, idx) => {
                            const sp = BEE_CATALOG[bee.speciesId];
                            const selected = safeReplaceIdx === idx;
                            return (
                              <button
                                key={bee.uid}
                                type="button"
                                onClick={() => setSelectedReplaceSlot(idx)}
                                className={`rounded-lg border px-2 py-1 text-left text-[10px] font-bold transition ${
                                  selected
                                    ? 'border-cyan-300 bg-cyan-950/70 text-white'
                                    : 'border-[#2e261d] bg-[#241b13] text-amber-100/80 hover:border-amber-400/50'
                                }`}
                              >
                                <div className="truncate font-extrabold">
                                  #{idx + 1} {bee.gifted ? '★ ' : ''}{sp?.name ?? bee.speciesId}
                                </div>
                                <div className="text-[9px] text-amber-200/70">Lv.{bee.level}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!canBuyRainbowBee}
                      onClick={() => onBuyRainbowBee(hiveHasOpenSlot ? undefined : safeReplaceIdx)}
                      className="bss-gloss w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-3 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                    >
                      {hiveHasOpenSlot
                        ? `Satın Al (${RAINBOW_BEE_COST_HONEY.toLocaleString('tr-TR')} Bal)`
                        : `Petek #${safeReplaceIdx + 1} Yerine Satın Al (${RAINBOW_BEE_COST_HONEY.toLocaleString('tr-TR')} Bal)`}
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* SECTION 3: RAINBOW TREE TOOLS, BAGS, BOOTS, JUMPERS & MASKS */}
            {hasRainbowGear && (
              <section className="space-y-2.5">
                <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-fuchsia-300">
                  3. Gökkuşağı Ekipmanları (Rainbow Gear)
                </h3>
                <div className="grid grid-cols-1 gap-3.5">
                  {rainbowTools.map((tool) => {
                    const owned = save.ownedTools.includes(tool.id);
                    const equipped = save.toolId === tool.id;
                    const hasHoney = save.honey >= tool.price;
                    const matEntries = Object.entries(tool.materials ?? {}) as Array<[BootMaterialKey, number]>;
                    const matNames: Record<BootMaterialKey, string> = {
                      treats: 'Treat',
                      royalJellies: 'Royal Jelly',
                      redberries: 'Redberry',
                      blueberries: 'Blueberry',
                      blackberries: 'Blackberry',
                      whiteberries: 'Whiteberry',
                      greenberries: 'Greenberry',
                    };
                    const hasMaterials = matEntries.every(([k, req]) => (save.inventory[k] ?? 0) >= req);
                    const reqSuper = tool.eggs?.superEggs ?? 0;
                    const reqDiamond = tool.eggs?.diamondEggs ?? 0;
                    const reqGold = tool.eggs?.goldEggs ?? 0;
                    const reqStarTreat = tool.eggs?.starTreats ?? 0;
                    const hasEggs =
                      (save.inventory.superEggs ?? 0) >= reqSuper &&
                      (save.inventory.diamondEggs ?? 0) >= reqDiamond &&
                      (save.inventory.goldEggs ?? 0) >= reqGold &&
                      (save.inventory.starTreats ?? 0) >= reqStarTreat;
                    const canBuy = hasHoney && hasMaterials && hasEggs;
                    const rLvl = Math.min(100, Math.max(0, Math.floor(save.rainbowShovelLevel ?? 0)));
                    const rXp = Math.max(0, Math.floor(save.rainbowShovelXp ?? 0));
                    const rNeed = rLvl === 99 ? 7777 : 100;
                    return (
                      <div key={tool.id} className="bss-card-wood flex flex-col justify-between p-4 ring-1 ring-pink-400/50">
                        <div>
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 p-1"
                              style={{ backgroundColor: '#18130e', borderColor: tool.accentColor }}
                            >
                              <ToolVisualIcon toolId={tool.id} primaryColor={tool.primaryColor} accentColor={tool.accentColor} className="h-9 w-9" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-display text-base font-extrabold text-pink-300">{tool.name}</h4>
                                <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">
                                  ★ Her 2. Vuruş Özel (36×999)
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold leading-snug text-amber-100/90">{tool.description}</p>
                              <div className="mt-1 font-mono-num text-[11px] font-bold text-[#ffe259]">
                                Normal: 47×347 Polen · Özel: 36×999 Polen · 0.65sn · +%347 All Pollen
                              </div>
                              {owned && (
                                <div className="mt-1 font-mono-num text-[10.5px] font-extrabold text-emerald-300">
                                  Seviye {rLvl}/100 ({rLvl >= 100 ? '+%500 Polen & +%175 Depolama' : `+%${rLvl * 3} Polen`}) ·{' '}
                                  {rLvl >= 100
                                    ? 'MAX'
                                    : rLvl === 99 && !hasRainbowBee
                                      ? `Lv.100 için Rainbow Bee Gerekli`
                                      : `${rXp.toLocaleString('tr-TR')}/${rNeed.toLocaleString('tr-TR')} XP`}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-extrabold">
                            <span className={`rounded-md border px-2 py-0.5 ${hasHoney ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                              {tool.price.toLocaleString('tr-TR')} Bal
                            </span>
                            {matEntries.map(([k, req]) => {
                              const cur = save.inventory[k] ?? 0;
                              const ok = cur >= req;
                              return (
                                <span key={k} className={`rounded-md border px-2 py-0.5 ${ok ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                                  {cur.toLocaleString('tr-TR')}/{req.toLocaleString('tr-TR')} {matNames[k]}
                                </span>
                              );
                            })}
                            {reqStarTreat > 0 && (
                              <span className={`rounded-md border px-2 py-0.5 ${(save.inventory.starTreats ?? 0) >= reqStarTreat ? 'border-yellow-500/60 bg-[#17120e] text-yellow-200' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                                {save.inventory.starTreats ?? 0}/{reqStarTreat} Star Treat
                              </span>
                            )}
                            {reqDiamond > 0 && (
                              <span className={`rounded-md border px-2 py-0.5 ${(save.inventory.diamondEggs ?? 0) >= reqDiamond ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                                {save.inventory.diamondEggs ?? 0}/{reqDiamond} Diamond Egg
                              </span>
                            )}
                            {reqSuper > 0 && (
                              <span className={`rounded-md border px-2 py-0.5 ${(save.inventory.superEggs ?? 0) >= reqSuper ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                                {save.inventory.superEggs ?? 0}/{reqSuper} Super Egg
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-3.5">
                          {equipped ? (
                            <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                              <Check className="h-4 w-4" />
                              <span>Kuşanıldı</span>
                            </div>
                          ) : owned ? (
                            <button
                              type="button"
                              onClick={() => onEquipTool(tool.id)}
                              className="w-full rounded-lg border-2 border-b-4 border-sky-900 bg-gradient-to-b from-sky-400 to-sky-600 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Kuşan
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => onBuyTool(tool.id)}
                              className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Satın Al ({tool.price.toLocaleString('tr-TR')} Bal)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {rainbowBags.map((bag) => {
                    const owned = save.ownedBags.includes(bag.id);
                    const equipped = save.bagId === bag.id;
                    const hasHoney = save.honey >= bag.price;
                    const matEntries = Object.entries(bag.materials ?? {}) as Array<[BootMaterialKey, number]>;
                    const matNames: Record<BootMaterialKey, string> = {
                      treats: 'Treat',
                      royalJellies: 'Royal Jelly',
                      redberries: 'Redberry',
                      blueberries: 'Blueberry',
                      blackberries: 'Blackberry',
                      whiteberries: 'Whiteberry',
                      greenberries: 'Greenberry',
                    };
                    const hasMaterials = matEntries.every(([k, req]) => (save.inventory[k] ?? 0) >= req);
                    const canBuy = hasHoney && hasMaterials;
                    return (
                      <div key={bag.id} className="bss-card-wood flex flex-col justify-between p-4 ring-1 ring-purple-400/50">
                        <div>
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 p-1"
                              style={{ backgroundColor: '#18130e', borderColor: bag.accentColor }}
                            >
                              <BagVisualIcon bagId={bag.id} primaryColor={bag.primaryColor} accentColor={bag.accentColor} className="h-9 w-9" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="font-display text-base font-extrabold text-purple-300">{bag.name}</h4>
                              <p className="text-[11px] font-semibold leading-snug text-amber-100/90">{bag.description}</p>
                              <div className="mt-1 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-bold">
                                <span className="text-sky-300">Kapasite: {bag.capacity.toLocaleString('tr-TR')}</span>
                                <span className="text-emerald-300">· +%44 Depolama</span>
                                <span className="text-amber-300">· +%4 Kritik Şansı</span>
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-extrabold">
                            <span className={`rounded-md border px-2 py-0.5 ${hasHoney ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                              {bag.price.toLocaleString('tr-TR')} Bal
                            </span>
                            {matEntries.map(([k, req]) => {
                              const cur = save.inventory[k] ?? 0;
                              const ok = cur >= req;
                              return (
                                <span key={k} className={`rounded-md border px-2 py-0.5 ${ok ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                                  {cur.toLocaleString('tr-TR')}/{req.toLocaleString('tr-TR')} {matNames[k]}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-3.5">
                          {equipped ? (
                            <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                              <Check className="h-4 w-4" />
                              <span>Kuşanıldı</span>
                            </div>
                          ) : owned ? (
                            <button
                              type="button"
                              onClick={() => onEquipBag(bag.id)}
                              className="w-full rounded-lg border-2 border-b-4 border-sky-900 bg-gradient-to-b from-sky-400 to-sky-600 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Kuşan
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => onBuyBag(bag.id)}
                              className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Satın Al ({bag.price.toLocaleString('tr-TR')} Bal)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {rainbowBoots.map((boot) => {
                    const owned = save.ownedBoots.includes(boot.id);
                    const equipped = save.bootsId === boot.id;
                    const hasHoney = save.honey >= boot.price;
                    const matEntries = Object.entries(boot.materials ?? {}) as Array<[BootMaterialKey, number]>;
                    const matNames: Record<BootMaterialKey, string> = {
                      treats: 'Treat',
                      royalJellies: 'Royal Jelly',
                      redberries: 'Redberry',
                      blueberries: 'Blueberry',
                      blackberries: 'Blackberry',
                      whiteberries: 'Whiteberry',
                      greenberries: 'Greenberry',
                    };
                    const hasMaterials = matEntries.every(([k, req]) => (save.inventory[k] ?? 0) >= req);
                    const canBuy = hasHoney && hasMaterials;
                    return (
                      <div key={boot.id} className="bss-card-wood flex flex-col justify-between p-4 ring-1 ring-amber-400/50">
                        <div>
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 p-1"
                              style={{ backgroundColor: '#18130e', borderColor: boot.color }}
                            >
                              <BootVisualIcon bootId={boot.id} color={boot.color} className="h-9 w-9" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-display text-base font-extrabold text-amber-300">{boot.name}</h4>
                                <span className="rounded border border-emerald-600/60 bg-[#17120e] px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-emerald-300">
                                  +{boot.speedBonus} Hız
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold leading-snug text-amber-100/90">{boot.description}</p>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-extrabold">
                            <span className={`rounded-md border px-2 py-0.5 ${hasHoney ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                              {boot.price.toLocaleString('tr-TR')} Bal
                            </span>
                            {matEntries.map(([k, req]) => {
                              const cur = save.inventory[k] ?? 0;
                              const ok = cur >= req;
                              return (
                                <span key={k} className={`rounded-md border px-2 py-0.5 ${ok ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                                  {cur.toLocaleString('tr-TR')}/{req.toLocaleString('tr-TR')} {matNames[k]}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-3.5">
                          {equipped ? (
                            <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                              <Check className="h-4 w-4" />
                              <span>Giyildi</span>
                            </div>
                          ) : owned ? (
                            <button
                              type="button"
                              onClick={() => onEquipBoots(boot.id)}
                              className="w-full rounded-lg border-2 border-b-4 border-sky-900 bg-gradient-to-b from-sky-400 to-sky-600 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Giy
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => onBuyBoots(boot.id)}
                              className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Satın Al ({boot.price.toLocaleString('tr-TR')} Bal)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {rainbowJumpers.map((jumper) => {
                    const owned = save.ownedJumpers.includes(jumper.id);
                    const equipped = save.jumperId === jumper.id;
                    const hasHoney = save.honey >= jumper.price;
                    const matEntries = Object.entries(jumper.materials ?? {}) as Array<[BootMaterialKey, number]>;
                    const matNames: Record<BootMaterialKey, string> = {
                      treats: 'Treat',
                      royalJellies: 'Royal Jelly',
                      redberries: 'Redberry',
                      blueberries: 'Blueberry',
                      blackberries: 'Blackberry',
                      whiteberries: 'Whiteberry',
                      greenberries: 'Greenberry',
                    };
                    const hasMaterials = matEntries.every(([k, req]) => (save.inventory[k] ?? 0) >= req);
                    const canBuy = hasHoney && hasMaterials;
                    return (
                      <div key={jumper.id} className="bss-card-wood flex flex-col justify-between p-4 ring-1 ring-cyan-400/50">
                        <div>
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 p-1"
                              style={{ backgroundColor: '#18130e', borderColor: jumper.color }}
                            >
                              <JumperVisualIcon jumperId={jumper.id} color={jumper.color} className="h-9 w-9" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-display text-base font-extrabold text-cyan-300">{jumper.name}</h4>
                                <span className="rounded border border-cyan-600/60 bg-[#17120e] px-2 py-0.5 text-[10px] font-extrabold text-cyan-200">
                                  Zıplayıcı (Jumper) · Ayrı Ekipman
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold leading-snug text-amber-100/90">{jumper.description}</p>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-extrabold">
                            <span className={`rounded-md border px-2 py-0.5 ${hasHoney ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                              {jumper.price.toLocaleString('tr-TR')} Bal
                            </span>
                            {matEntries.map(([k, req]) => {
                              const cur = save.inventory[k] ?? 0;
                              const ok = cur >= req;
                              return (
                                <span key={k} className={`rounded-md border px-2 py-0.5 ${ok ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300' : 'border-rose-700/60 bg-[#17120e] text-rose-300'}`}>
                                  {cur.toLocaleString('tr-TR')}/{req.toLocaleString('tr-TR')} {matNames[k]}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-3.5">
                          {equipped ? (
                            <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                              <Check className="h-4 w-4" />
                              <span>Kuşanıldı</span>
                            </div>
                          ) : owned ? (
                            <button
                              type="button"
                              onClick={() => onEquipJumper(jumper.id)}
                              className="w-full rounded-lg border-2 border-b-4 border-sky-900 bg-gradient-to-b from-sky-400 to-sky-600 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Kuşan
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => onBuyJumper(jumper.id)}
                              className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Satın Al ({jumper.price.toLocaleString('tr-TR')} Bal)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {rainbowMasks.map((mask) => {
                    const owned = save.ownedMasks.includes(mask.id);
                    const equipped = save.maskId === mask.id;
                    const hasHoney = save.honey >= mask.priceHoney;
                    const berryEntries = Object.entries(mask.berries) as Array<
                      [BerryInventoryKey, number]
                    >;
                    const hasBerries = berryEntries.every(
                      ([k, req]) => (save.inventory[k] ?? 0) >= (req ?? 0),
                    );
                    const reqTreats = mask.treats ?? 0;
                    const hasTreats = save.inventory.treats >= reqTreats;
                    const reqJellies = mask.royalJellies ?? 0;
                    const hasJellies = save.inventory.royalJellies >= reqJellies;
                    const reqSuper = mask.eggs?.superEggs ?? 0;
                    const reqDiamond = mask.eggs?.diamondEggs ?? 0;
                    const reqGold = mask.eggs?.goldEggs ?? 0;
                    const hasEggs =
                      (save.inventory.superEggs ?? 0) >= reqSuper &&
                      (save.inventory.diamondEggs ?? 0) >= reqDiamond &&
                      (save.inventory.goldEggs ?? 0) >= reqGold;
                    const hasReqRainbowBee =
                      !mask.requireRainbowBee ||
                      save.bees.some((b) => b.speciesId === 'rainbow');
                    const canBuy =
                      hasHoney &&
                      hasBerries &&
                      hasTreats &&
                      hasJellies &&
                      hasEggs &&
                      hasReqRainbowBee;

                    return (
                      <div
                        key={mask.id}
                        className="bss-card-wood flex flex-col justify-between p-4 ring-2 ring-fuchsia-400/70"
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 p-1"
                              style={{
                                backgroundColor: '#18130e',
                                borderColor: mask.accentColor,
                              }}
                            >
                              <MaskVisualIcon
                                maskId={mask.id}
                                primaryColor={mask.primaryColor}
                                accentColor={mask.accentColor}
                                className="h-9 w-9"
                              />
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-display text-base font-extrabold text-fuchsia-300">
                                {mask.name}
                              </h4>
                              <p className="text-[11px] font-semibold leading-snug text-amber-100/90">
                                {mask.description}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-extrabold">
                            <span
                              className={`rounded-md border px-2 py-0.5 ${
                                hasHoney
                                  ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]'
                                  : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                              }`}
                            >
                              {mask.priceHoney.toLocaleString('tr-TR')} Bal
                            </span>
                            {berryEntries.map(([k, req]) => {
                              const cur = save.inventory[k] ?? 0;
                              const ok = cur >= req;
                              return (
                                <span
                                  key={k}
                                  className={`rounded-md border px-2 py-0.5 ${
                                    ok
                                      ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                      : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                  }`}
                                >
                                  {cur.toLocaleString('tr-TR')}/{req.toLocaleString('tr-TR')}{' '}
                                  {berryLabelNames[k]}
                                </span>
                              );
                            })}
                            {reqTreats > 0 && (
                              <span
                                className={`rounded-md border px-2 py-0.5 ${
                                  hasTreats
                                    ? 'border-orange-500/60 bg-[#17120e] text-orange-300'
                                    : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                }`}
                              >
                                {save.inventory.treats.toLocaleString('tr-TR')}/
                                {reqTreats.toLocaleString('tr-TR')} Treat
                              </span>
                            )}
                            {reqJellies > 0 && (
                              <span
                                className={`rounded-md border px-2 py-0.5 ${
                                  hasJellies
                                    ? 'border-purple-500/60 bg-[#17120e] text-purple-300'
                                    : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                }`}
                              >
                                {save.inventory.royalJellies.toLocaleString('tr-TR')}/
                                {reqJellies.toLocaleString('tr-TR')} Royal Jelly
                              </span>
                            )}
                            {reqSuper > 0 && (
                              <span
                                className={`rounded-md border px-2 py-0.5 ${
                                  (save.inventory.superEggs ?? 0) >= reqSuper
                                    ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                    : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                }`}
                              >
                                {save.inventory.superEggs ?? 0}/{reqSuper} Super Egg
                              </span>
                            )}
                            {reqDiamond > 0 && (
                              <span
                                className={`rounded-md border px-2 py-0.5 ${
                                  (save.inventory.diamondEggs ?? 0) >= reqDiamond
                                    ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                    : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                }`}
                              >
                                {save.inventory.diamondEggs ?? 0}/{reqDiamond} Diamond Egg
                              </span>
                            )}
                            {reqGold > 0 && (
                              <span
                                className={`rounded-md border px-2 py-0.5 ${
                                  (save.inventory.goldEggs ?? 0) >= reqGold
                                    ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                    : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                }`}
                              >
                                {save.inventory.goldEggs ?? 0}/{reqGold} Golden Egg
                              </span>
                            )}
                            {mask.requireRainbowBee && (
                              <span
                                className={`rounded-md border px-2 py-0.5 ${
                                  hasReqRainbowBee
                                    ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                    : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                }`}
                              >
                                {hasReqRainbowBee ? '🌈 Rainbow Bee ✓' : '🌈 Rainbow Bee Gerekli'}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-3.5">
                          {equipped ? (
                            <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                              <Check className="h-4 w-4" />
                              <span>Takıldı</span>
                            </div>
                          ) : owned ? (
                            <button
                              type="button"
                              onClick={() => onEquipMask(mask.id)}
                              className="w-full rounded-lg border-2 border-b-4 border-sky-900 bg-gradient-to-b from-sky-400 to-sky-600 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Tak
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => onBuyMask(mask.id)}
                              className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Satın Al ({mask.priceHoney.toLocaleString('tr-TR')} Bal)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // COLOR BEE DIALOGUE OVERLAY (25-Bee Zone NPC - Permanent until Rainbow Tree, then all 5 colors unlock)
  if (activeModal === 'color_bee') {
    const needsBees = save.bees.length < 25;
    const needsBlackBear = save.questIndex < BLACK_BEAR_STORY_QUEST_COUNT;
    const treeActivated = Boolean(save.rainbowTreeActivated);
    const chosenColor = save.colorBeeChosenColor ?? null;
    const locked = !chosenColor && (needsBees || needsBlackBear);
    const colorDef = chosenColor ? HIVE_COLOR_CATALOG.find((c) => c.id === chosenColor) : null;
    const stepRaw = chosenColor ? getColorBeeStepForColor(save, chosenColor) : 0;
    const stepIdx = Math.max(0, Math.min(COLOR_BEE_QUESTS.length - 1, stepRaw));
    const currentQuest = COLOR_BEE_QUESTS[stepIdx];
    const progress = chosenColor ? Math.floor(getColorBeeProgressForColor(save, chosenColor)) : 0;
    const completed = chosenColor ? isColorBeeColorDone(save, chosenColor) : false;
    const readyToClaim = Boolean(chosenColor && !completed && progress >= currentQuest.targetPollen);
    const doneColorsCount = HIVE_COLOR_CATALOG.filter((c) => isColorBeeColorDone(save, c.id)).length;

    const colorRewardDesc: Record<HiveColorId, string> = {
      blue: '+%25 Blue Polen · +%25 Depolama + Mavi Kalkan',
      red: '+%35 Red Polen · +%15 Saldırı Hasarı + Kırmızı Kalkan',
      black: '+%45 Black Polen · +%10 Instant Convert + Siyah Kalkan',
      green: '+%40 Green Polen · +%50 Star Bee Şansı + Yeşil Kalkan',
      white: '+%77 White Polen + Beyaz Kalkan',
    };

    const colorTheme: Record<HiveColorId, { header: string; pill: string; bar: string }> = {
      blue: { header: 'from-sky-400 to-blue-700', pill: 'text-sky-300 border-sky-500/60', bar: 'from-sky-300 to-blue-600' },
      red: { header: 'from-rose-400 to-red-700', pill: 'text-rose-300 border-rose-500/60', bar: 'from-rose-400 to-red-600' },
      black: { header: 'from-purple-500 to-zinc-900', pill: 'text-purple-300 border-purple-500/60', bar: 'from-purple-400 to-fuchsia-700' },
      green: { header: 'from-emerald-400 to-green-700', pill: 'text-emerald-300 border-emerald-500/60', bar: 'from-emerald-300 to-green-600' },
      white: { header: 'from-slate-100 to-slate-400', pill: 'text-slate-100 border-slate-300/60', bar: 'from-white to-slate-300' },
    };

    const activeHeader = chosenColor ? colorTheme[chosenColor].header : 'from-[#c084fc] via-[#ec4899] to-[#f59e0b]';

    return (
      <div className="pointer-events-none fixed inset-0 z-30 flex items-end justify-center p-2.5 sm:p-6">
        <div className="pointer-events-auto max-h-[86dvh] w-full max-w-2xl overflow-hidden rounded-3xl border-[4px] border-[#14100c] bg-[#241b2e] text-amber-50 shadow-[0_6px_0_#14100c,0_24px_64px_rgba(0,0,0,0.88)]">
          <div className={`bss-gloss flex items-center justify-between border-b-[3.5px] border-[#14100c] bg-gradient-to-r ${activeHeader} px-4 py-2.5`}>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display text-base font-bold text-white bss-cartoon-stroke-sm truncate">
                🌈 Color Bee (25 Arı Bölgesi)
              </span>
              {colorDef && (
                <span className="rounded-lg border-2 border-[#14100c] bg-[#17120e]/90 px-2 py-0.5 text-[11px] font-extrabold text-amber-200 shrink-0">
                  {colorDef.name} · {completed ? '10/10 ✓' : `Görev ${currentQuest.step}/10`}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="bss-gloss flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
            >
              <X className="h-3.5 w-3.5 stroke-[3]" />
            </button>
          </div>

          <div className="p-4 space-y-3.5 max-h-[75vh] overflow-y-auto custom-scroll">
            {!locked && treeActivated && (
              <div className="rounded-xl border-2 border-[#14100c] bg-[#130f1a] p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold text-amber-200">
                  <span>🌈 Gökkuşağı Ağacı Aktif — Tüm Renkleri Tamamla:</span>
                  <span className="text-emerald-300">Tamamlanan: {doneColorsCount}/5 Renk</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {HIVE_COLOR_CATALOG.map((c) => {
                    const s = getColorBeeStepForColor(save, c.id);
                    const isSel = chosenColor === c.id;
                    const isDone = isColorBeeColorDone(save, c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onChooseColorBee(c.id)}
                        className={`flex flex-col items-center gap-0.5 rounded-xl border-2 px-2 py-1.5 text-center transition ${
                          isSel
                            ? 'border-[#ffe259] bg-[#2a2038] shadow'
                            : 'border-[#272033] bg-[#1c1626] hover:border-amber-400/60'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-[#14100c]"
                          style={{ backgroundColor: c.primaryColor }}
                        />
                        <span className="text-[11px] font-extrabold text-white">{c.label}</span>
                        <span className={`font-mono-num text-[9.5px] font-extrabold ${isDone ? 'text-emerald-300' : 'text-amber-200/80'}`}>
                          {isDone ? '10/10 ✓' : `${s}/10`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {locked ? (
              <div className="rounded-xl border-2 border-rose-800 bg-[#141018] p-5 text-center space-y-2.5">
                <Lock className="mx-auto h-7 w-7 text-rose-400" />
                <div className="font-display text-sm font-extrabold text-white">
                  Color Bee Görevleri Kilitli
                </div>
                <p className="text-xs text-amber-100/80">
                  Color Bee görevlerini açmak için aşağıdaki şartların ikisini de tamamlamalısın:
                </p>
                <div className="mx-auto max-w-sm space-y-1.5 text-left text-xs font-extrabold">
                  <div className={`flex items-center justify-between rounded-lg border px-3 py-1.5 ${needsBees ? 'border-rose-700/70 bg-rose-950/30 text-rose-200' : 'border-emerald-600/70 bg-emerald-950/30 text-emerald-300'}`}>
                    <span>🐝 25 Arı</span>
                    <span>{Math.min(save.bees.length, 25)}/25 {needsBees ? '' : '✓'}</span>
                  </div>
                  <div className={`flex items-center justify-between rounded-lg border px-3 py-1.5 ${needsBlackBear ? 'border-rose-700/70 bg-rose-950/30 text-rose-200' : 'border-emerald-600/70 bg-emerald-950/30 text-emerald-300'}`}>
                    <span>🐻 Siyah Ayı Görevleri</span>
                    <span>{Math.min(save.questIndex, BLACK_BEAR_STORY_QUEST_COUNT)}/{BLACK_BEAR_STORY_QUEST_COUNT} {needsBlackBear ? '' : '✓'}</span>
                  </div>
                </div>
              </div>
            ) : !chosenColor ? (
              <div className="space-y-3">
                <div className="rounded-xl border-2 border-amber-500/60 bg-amber-950/35 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100">
                  {treeActivated ? (
                    <>
                      <strong className="text-emerald-300">🌈 Gökkuşağı Ağacı Aktif:</strong> Yukarıdan veya aşağıdan istediğin rengi seçip 10 görevini yapabilir ve dilediğin zaman diğer renklere geçebilirsin!
                    </>
                  ) : (
                    <>
                      <strong className="text-amber-300">⚠️ Kilitli Seçim Uyarısı:</strong> Bir kovan rengi seçtiğinde o renk için{' '}
                      <strong>10 devasa polen görevi</strong> açılır. Diğer renkleri açmak için <strong>30 Arı Bölgesindeki Gökkuşağı Ağacını</strong> çalıştırman gerekir!
                    </>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {HIVE_COLOR_CATALOG.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col justify-between rounded-xl border-2 border-[#14100c] bg-[#251f2b] p-3 shadow"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="h-5 w-5 rounded-full border-2 border-[#14100c] shrink-0"
                            style={{ backgroundColor: c.primaryColor }}
                          />
                          <div className="font-display text-sm font-extrabold text-white">{c.name}</div>
                        </div>
                        <div className="mt-1.5 text-[11px] font-bold text-emerald-300">
                          10. Görev Final Ödülü: {colorRewardDesc[c.id]}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onChooseColorBee(c.id)}
                        className="mt-3 w-full rounded-lg border-2 border-b-4 border-[#14100c] bg-gradient-to-b from-[#fde047] to-[#f59e0b] py-1.5 text-xs font-extrabold text-[#2b1603] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                      >
                        {c.label} Seç
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : completed ? (
              <div className="space-y-3 text-center rounded-xl border-2 border-emerald-600/70 bg-emerald-950/30 p-4">
                <div className="font-display text-base font-extrabold text-emerald-300">
                  🛡️ {colorDef?.name} Kalkanı ve Kadim Güçlendirme Aktif!
                </div>
                <p className="text-xs text-amber-100/90">
                  {treeActivated
                    ? 'Bu rengin 10 görevini bitirdin! Yukarıdan başka bir renk seçerek kalan renklere devam edebilirsin.'
                    : 'Color Bee’nin 10 görevinin tamamını bitirdin! Diğer renkleri yapmak için 30 Arı Bölgesindeki Gökkuşağı Ağacını çalıştır.'}
                </p>
                <div className="inline-block rounded-lg border border-emerald-500/60 bg-[#141018] px-3.5 py-2 text-xs font-extrabold text-emerald-300">
                  {colorRewardDesc[chosenColor]}
                </div>
                <div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border-2 border-b-4 border-[#14100c] bg-[#2d2635] px-5 py-1.5 text-xs font-extrabold text-white hover:brightness-110"
                  >
                    Kapat
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border-2 border-[#14100c] bg-[#141018] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-extrabold text-[#ffe259]">
                      {currentQuest.title}
                    </span>
                    <span className={`rounded border bg-[#1c1622] px-2 py-0.5 text-[11px] font-extrabold ${colorTheme[chosenColor].pill}`}>
                      {colorDef?.label}
                    </span>
                  </div>
                  <p className="text-xs text-amber-100/85 leading-relaxed">{currentQuest.dialogue}</p>

                  <div className="relative h-7 overflow-hidden rounded-lg border-2 border-[#14100c] bg-[#0f0c12]">
                    <div
                      className={`h-full bg-gradient-to-r ${colorTheme[chosenColor].bar} transition-all`}
                      style={{ width: `${Math.min(100, (progress / currentQuest.targetPollen) * 100)}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-between px-3 font-mono-num text-[11px] font-extrabold text-white drop-shadow-[0_1px_1px_#000]">
                      <span>{colorDef?.label} Polen</span>
                      <span>
                        {Math.min(progress, currentQuest.targetPollen).toLocaleString('tr-TR')} /{' '}
                        {currentQuest.targetPollen.toLocaleString('tr-TR')}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1 text-[10.5px] font-extrabold">
                    <span className="rounded border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 text-amber-300">
                      +{currentQuest.rewardHoney.toLocaleString('tr-TR')} Bal
                    </span>
                    <span className="rounded border border-purple-500/40 bg-purple-950/40 px-2 py-0.5 text-purple-300">
                      +{currentQuest.rewardRoyalJelly} Royal Jelly
                    </span>
                    <span className="rounded border border-yellow-500/40 bg-yellow-950/40 px-2 py-0.5 text-yellow-200">
                      +{currentQuest.rewardTickets} 🎫
                    </span>
                    <span className="rounded border border-rose-500/40 bg-rose-950/40 px-2 py-0.5 text-rose-300">
                      +{currentQuest.rewardBerries} Redberry
                    </span>
                    <span className="rounded border border-sky-500/40 bg-sky-950/40 px-2 py-0.5 text-sky-300">
                      +{currentQuest.rewardBerries} Blueberry
                    </span>
                    <span className="rounded border border-purple-500/40 bg-purple-950/40 px-2 py-0.5 text-purple-300">
                      +{currentQuest.rewardBerries} Blackberry
                    </span>
                    <span className="rounded border border-slate-400/40 bg-slate-900/40 px-2 py-0.5 text-slate-200">
                      +{currentQuest.rewardBerries} Whiteberry
                    </span>
                    <span className="rounded border border-emerald-500/40 bg-emerald-950/40 px-2 py-0.5 text-emerald-300">
                      +{currentQuest.rewardBerries} Greenberry
                    </span>
                    {currentQuest.rewardStarTreat && (
                      <span className="rounded border border-yellow-300/70 bg-yellow-900/50 px-2 py-0.5 text-yellow-200">
                        ★ +{currentQuest.rewardStarTreat} Star Treat + {colorRewardDesc[chosenColor]}
                      </span>
                    )}
                    {currentQuest.rewardSuperEgg && (
                      <span className="rounded border border-rose-400/80 bg-rose-950/60 px-2 py-0.5 text-rose-200">
                        🥚 +{currentQuest.rewardSuperEgg} Super Egg
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold text-amber-200/75">
                    10/10 Final: {colorRewardDesc[chosenColor]}
                  </div>
                  {readyToClaim ? (
                    <button
                      type="button"
                      onClick={onClaimColorBeeQuest}
                      className="shrink-0 rounded-xl border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-5 py-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                    >
                      Ödülü Al &amp; İlerle
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onClose}
                      className="shrink-0 rounded-xl border-2 border-b-4 border-[#14100c] bg-[#2d2635] px-4 py-1.5 text-xs font-extrabold text-amber-100 hover:brightness-110"
                    >
                      Devam Et
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // COLOR BEAR DIALOGUE OVERLAY (30-Bee Zone NPC - 44 escalating quests per color, locked to 1 color until Rainbow Tree)
  if (activeModal === 'color_bear') {
    const unlocked = Boolean(save.colorBeeCompleted || (save.colorBeeCompletedColors?.length ?? 0) > 0);
    const treeActivated = Boolean(save.rainbowTreeActivated);
    const activeColor = save.colorBearActiveColor ?? null;
    const colorDef = activeColor ? HIVE_COLOR_CATALOG.find((c) => c.id === activeColor) : null;
    const stepIdx = activeColor
      ? Math.max(0, Math.floor(save.colorBearSteps?.[activeColor] ?? 0))
      : 0;
    const currentQuest = getColorBearQuest(activeColor, stepIdx);
    const prog = (activeColor ? save.colorBearProgressByColor?.[activeColor] : undefined) ?? {};
    const colorDone = Boolean(activeColor && stepIdx >= COLOR_BEAR_QUEST_COUNT);
    const readyToClaim = Boolean(
      unlocked &&
        activeColor &&
        currentQuest &&
        currentQuest.objectives.every((obj) => Math.floor(prog[obj.id] ?? 0) >= obj.required),
    );
    const masteredColors = save.colorBearCompletedColors ?? [];

    const colorTheme: Record<HiveColorId, { header: string; pill: string; bar: string }> = {
      blue: { header: 'from-sky-500 to-blue-800', pill: 'text-sky-300 border-sky-500/60', bar: 'from-sky-400 to-blue-600' },
      red: { header: 'from-rose-500 to-red-800', pill: 'text-rose-300 border-rose-500/60', bar: 'from-rose-400 to-red-600' },
      black: { header: 'from-purple-600 to-zinc-900', pill: 'text-purple-300 border-purple-500/60', bar: 'from-purple-400 to-fuchsia-700' },
      green: { header: 'from-emerald-500 to-green-800', pill: 'text-emerald-300 border-emerald-500/60', bar: 'from-emerald-400 to-green-600' },
      white: { header: 'from-slate-200 to-slate-500', pill: 'text-slate-100 border-slate-300/60', bar: 'from-white to-slate-400' },
    };

    const berryNameMap: Record<HiveColorId, string> = {
      red: 'Redberry',
      blue: 'Blueberry',
      black: 'Blackberry',
      green: 'Greenberry',
      white: 'Whiteberry',
    };
    const potionNameMap: Record<HiveColorId, string> = {
      red: 'Red Potion',
      blue: 'Blue Potion',
      black: 'Black Potion',
      green: 'Green Potion',
      white: 'White Potion',
    };

    const activeHeader = activeColor
      ? colorTheme[activeColor].header
      : 'from-[#ef4444] via-[#eab308] to-[#3b82f6]';

    return (
      <div className="pointer-events-none fixed inset-0 z-30 flex items-end justify-center p-2.5 sm:p-6">
        <div className="pointer-events-auto max-h-[88dvh] w-full max-w-2xl overflow-hidden rounded-3xl border-[4px] border-[#14100c] bg-[#1e1726] text-amber-50 shadow-[0_6px_0_#14100c,0_24px_64px_rgba(0,0,0,0.88)]">
          <div className={`bss-gloss flex items-center justify-between border-b-[3.5px] border-[#14100c] bg-gradient-to-r ${activeHeader} px-4 py-2.5`}>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display text-base font-bold text-white bss-cartoon-stroke-sm truncate">
                🎨 Color Bear (30 Arı Bölgesi)
              </span>
              {colorDef && (
                <span className="rounded-lg border-2 border-[#14100c] bg-[#17120e]/90 px-2 py-0.5 text-[11px] font-extrabold text-amber-200 shrink-0">
                  {colorDef.label} · {colorDone ? '44/44 ✓' : `Görev ${stepIdx + 1}/${COLOR_BEAR_QUEST_COUNT}`}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="bss-gloss flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
            >
              <X className="h-3.5 w-3.5 stroke-[3]" />
            </button>
          </div>

          <div className="p-4 space-y-3.5 max-h-[76vh] overflow-y-auto custom-scroll">
            {!unlocked ? (
              <div className="rounded-xl border-2 border-rose-800 bg-[#141018] p-5 text-center space-y-2.5">
                <Lock className="mx-auto h-7 w-7 text-rose-400" />
                <div className="font-display text-sm font-extrabold text-white">
                  Color Bear Görevleri Kilitli
                </div>
                <p className="text-xs text-amber-100/85 leading-relaxed">
                  Color Bear’ın her renk için 44 zorlu görevini açabilmen için önce{' '}
                  <strong className="text-pink-300">Color Bee’nin 10 görevini</strong> tamamen bitirmen gerekiyor!
                </p>
                <div className="mx-auto max-w-sm rounded-lg border border-rose-700/70 bg-rose-950/35 px-3 py-2 text-xs font-extrabold text-rose-200 flex items-center justify-between">
                  <span>🌈 Color Bee İlerlemesi</span>
                  <span>
                    {save.colorBeeChosenColor
                      ? `${getColorBeeStepForColor(save, save.colorBeeChosenColor)}/10`
                      : 'Henüz Başlanmadı (0/10)'}
                  </span>
                </div>
              </div>
            ) : (
              <>
                {/* Color Selector Strip (Locked to 1 color until Rainbow Tree is activated) */}
                <div className="rounded-xl border-2 border-[#14100c] bg-[#130f1a] p-2.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold text-amber-200">
                    <span>
                      {treeActivated
                        ? 'Polen Rengini Seç (Her Renk 44 Görev):'
                        : activeColor
                          ? 'Seçili Renk (Diğerleri Gökkuşağı Ağacıyla Açılır):'
                          : 'Polen Rengini Seç (Gökkuşağı Ağacına Kadar Tek Renk):'}
                    </span>
                    {masteredColors.length > 0 && (
                      <span className="text-emerald-300">
                        Ustalaşılan: {masteredColors.length}/5 (+%{masteredColors.length * 10} Tüm Polen)
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {HIVE_COLOR_CATALOG.map((c) => {
                      const s = Math.min(COLOR_BEAR_QUEST_COUNT, Math.floor(save.colorBearSteps?.[c.id] ?? 0));
                      const isSel = activeColor === c.id;
                      const isMastered = s >= COLOR_BEAR_QUEST_COUNT;
                      const isLockedOut = Boolean(!treeActivated && activeColor && activeColor !== c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          disabled={isLockedOut}
                          onClick={() => onSelectColorBearColor(c.id)}
                          className={`flex flex-col items-center gap-0.5 rounded-xl border-2 px-2 py-1.5 text-center transition ${
                            isSel
                              ? 'border-[#ffe259] bg-[#2a2038] shadow'
                              : isLockedOut
                                ? 'border-[#231d2d] bg-[#15111c] opacity-45 cursor-not-allowed'
                                : 'border-[#272033] bg-[#1c1626] hover:border-amber-400/60'
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-[#14100c]"
                            style={{ backgroundColor: c.primaryColor }}
                          />
                          <span className="text-[11px] font-extrabold text-white">{c.label}</span>
                          <span
                            className={`font-mono-num text-[9.5px] font-extrabold ${
                              isMastered ? 'text-emerald-300' : 'text-amber-200/80'
                            }`}
                          >
                            {isLockedOut ? '🔒 Ağaç' : isMastered ? '44/44 ✓' : `${s}/44`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {!activeColor ? (
                  <div className="rounded-xl border-2 border-amber-500/60 bg-amber-950/30 p-4 text-center space-y-2">
                    <div className="font-display text-sm font-extrabold text-[#ffe259]">
                      🎨 İstediğin Polen Rengini Seç!
                    </div>
                    <p className="text-xs text-amber-100/85 leading-relaxed">
                      Her renk için <strong>44 görev</strong> vardır. {!treeActivated && (
                        <>
                          <strong className="text-amber-300">Gökkuşağı Ağacı çalıştırılana kadar sadece 1 renk seçebilirsin!</strong>{' '}
                        </>
                      )}Görevler sadece renk poleni değil, o rengin çoğunlukta olduğu tarlalardan da polen ister ve ilerledikçe çok zorlaşır. Ödüller arasında dev Bal, Meyve, Elmas &amp; Super Egg, Star Treat ve her 44/44 tamamlamada kalıcı{' '}
                      <strong className="text-emerald-300">+%35 Renk Poleni &amp; +%10 Tüm Polen</strong> ustalık bonusu bulunur!
                    </p>
                  </div>
                ) : colorDone || !currentQuest ? (
                  <div className="rounded-xl border-2 border-emerald-500/70 bg-emerald-950/30 p-4 text-center space-y-2">
                    <div className="font-display text-base font-extrabold text-emerald-300">
                      👑 {colorDef?.name} Serisi (44/44) Tamamlandı!
                    </div>
                    <p className="text-xs text-amber-100/90">
                      Bu rengin 44 görevini de bitirdin! Kalıcı bonusun aktif:{' '}
                      <strong className="text-emerald-300">+%35 {colorDef?.label} Polen &amp; +%10 Tüm Polen</strong>.{' '}
                      {treeActivated
                        ? 'Yukarıdan başka bir renk seçerek diğer 44 görevlik serilere devam edebilirsin!'
                        : 'Diğer renklerin 44 görevlik serilerini açmak için 30 Arı Bölgesindeki Gökkuşağı Ağacını çalıştır!'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="rounded-xl border-2 border-[#14100c] bg-[#141018] p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-sm font-extrabold text-[#ffe259]">
                          {currentQuest.step}/44 · {currentQuest.title}
                        </span>
                        <span className={`rounded border bg-[#1c1622] px-2 py-0.5 text-[10.5px] font-extrabold ${colorTheme[activeColor].pill}`}>
                          {colorDef?.label} Yolu
                        </span>
                      </div>
                      <p className="text-xs text-amber-100/85 leading-relaxed">{currentQuest.dialogue}</p>

                      {/* Multi-objective progress bars */}
                      <div className="space-y-1.5">
                        {currentQuest.objectives.map((obj) => {
                          const cur = Math.min(obj.required, Math.floor(prog[obj.id] ?? 0));
                          const pct = Math.min(100, (cur / obj.required) * 100);
                          const done = cur >= obj.required;
                          return (
                            <div
                              key={obj.id}
                              className="relative h-7 overflow-hidden rounded-lg border-2 border-[#14100c] bg-[#0d0a12]"
                            >
                              <div
                                className={`h-full bg-gradient-to-r ${
                                  done ? 'from-emerald-400 to-green-600' : colorTheme[activeColor].bar
                                } transition-all`}
                                style={{ width: `${pct}%` }}
                              />
                              <div className="absolute inset-0 flex items-center justify-between gap-2 px-2.5 font-mono-num text-[10.5px] font-extrabold text-white drop-shadow-[0_1px_1px_#000]">
                                <span className="truncate font-sans">{obj.label}</span>
                                <span className="shrink-0">
                                  {cur.toLocaleString('tr-TR')} / {obj.required.toLocaleString('tr-TR')}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Rewards Preview */}
                      <div className="pt-1 space-y-1">
                        <div className="text-[10px] font-extrabold uppercase tracking-wide text-amber-300/85">
                          Görev Ödülleri:
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[10.5px] font-extrabold">
                          <span className="rounded border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 text-amber-300">
                            +{currentQuest.rewards.honey.toLocaleString('tr-TR')} Bal
                          </span>
                          {currentQuest.rewards.berries && (
                            <span className="rounded border border-pink-500/40 bg-pink-950/40 px-2 py-0.5 text-pink-200">
                              +{currentQuest.rewards.berries.toLocaleString('tr-TR')} {berryNameMap[activeColor]}
                            </span>
                          )}
                          {currentQuest.rewards.allBerries && (
                            <span className="rounded border border-emerald-400/50 bg-emerald-950/40 px-2 py-0.5 text-emerald-200">
                              +{currentQuest.rewards.allBerries.toLocaleString('tr-TR')} Tüm Meyveler
                            </span>
                          )}
                          {currentQuest.rewards.royalJellies && (
                            <span className="rounded border border-purple-500/40 bg-purple-950/40 px-2 py-0.5 text-purple-300">
                              +{currentQuest.rewards.royalJellies.toLocaleString('tr-TR')} Royal Jelly
                            </span>
                          )}
                          {currentQuest.rewards.treats && (
                            <span className="rounded border border-orange-500/40 bg-orange-950/40 px-2 py-0.5 text-orange-200">
                              +{currentQuest.rewards.treats.toLocaleString('tr-TR')} Treat
                            </span>
                          )}
                          {currentQuest.rewards.tickets && (
                            <span className="rounded border border-yellow-500/40 bg-yellow-950/40 px-2 py-0.5 text-yellow-200">
                              +{currentQuest.rewards.tickets.toLocaleString('tr-TR')} 🎫
                            </span>
                          )}
                          {currentQuest.rewards.potions && (
                            <span className="rounded border border-cyan-500/40 bg-cyan-950/40 px-2 py-0.5 text-cyan-200">
                              +{currentQuest.rewards.potions} {potionNameMap[activeColor]}
                            </span>
                          )}
                          {currentQuest.rewards.superPotions && (
                            <span className="rounded border border-fuchsia-400/50 bg-fuchsia-950/40 px-2 py-0.5 text-fuchsia-200">
                              +{currentQuest.rewards.superPotions} Super Potion
                            </span>
                          )}
                          {currentQuest.rewards.instantConverters && (
                            <span className="rounded border border-sky-400/50 bg-sky-950/40 px-2 py-0.5 text-sky-200">
                              +{currentQuest.rewards.instantConverters} Instant Converter
                            </span>
                          )}
                          {currentQuest.rewards.diamondEggs && (
                            <span className="rounded border border-sky-300/60 bg-sky-900/50 px-2 py-0.5 text-sky-200">
                              💎 +{currentQuest.rewards.diamondEggs} Diamond Egg
                            </span>
                          )}
                          {currentQuest.rewards.starTreats && (
                            <span className="rounded border border-yellow-300/70 bg-yellow-900/50 px-2 py-0.5 text-yellow-200">
                              ★ +{currentQuest.rewards.starTreats} Star Treat
                            </span>
                          )}
                          {currentQuest.rewards.superEggs && (
                            <span className="rounded border border-rose-400/80 bg-rose-950/60 px-2 py-0.5 text-rose-200">
                              🥚 +{currentQuest.rewards.superEggs} Super Egg
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[11px] font-bold text-amber-200/75">
                        Çoğunluk Tarlalar:{' '}
                        {COLOR_BEAR_MAJORITY_FIELDS[activeColor].map((f) => f.name.replace(' Field', '')).join(', ')}
                      </div>
                      {readyToClaim ? (
                        <button
                          type="button"
                          onClick={onClaimColorBearQuest}
                          className="shrink-0 rounded-xl border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-5 py-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                        >
                          Ödülü Al &amp; İlerle ({currentQuest.step}/44)
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onClose}
                          className="shrink-0 rounded-xl border-2 border-b-4 border-[#14100c] bg-[#2d2635] px-4 py-1.5 text-xs font-extrabold text-amber-100 hover:brightness-110"
                        >
                          Devam Et
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // BSS Left-Anchored Vertical Slide-Out Drawer (No Kovan Honeycomb GUI)
  if (isDrawer) {
    const drawerWidth = 'w-[325px] sm:w-[340px] max-w-[calc(100vw-16px)]';

    return (
      <div className="pointer-events-none fixed inset-0 z-20">
        {/* Floating Drag Ghost following cursor */}
        {dragState?.active && (
          <div
            className="pointer-events-none fixed z-50 flex items-center gap-2 rounded-2xl border-[3px] border-[#14100c] bss-wood-frame px-3 py-1.5"
            style={{ left: dragState.x + 12, top: dragState.y + 12 }}
          >
            <div className="scale-90">
              <BssItemArt id={dragState.item} />
            </div>
            <div className="text-left">
              <div className="font-display text-xs font-bold text-[#ffe259] bss-cartoon-stroke-sm">
                {dragState.item === 'treat' ||
                dragState.item === 'redberry' ||
                dragState.item === 'blueberry' ||
                dragState.item === 'blackberry' ||
                dragState.item === 'whiteberry' ||
                dragState.item === 'greenberry'
                  ? `${treatBatch === 'level' ? 'Sv.' : `${treatBatch}x`} ${dragState.label}`
                  : dragState.label}
              </div>
              <div className="text-[10px] font-extrabold text-amber-100/90">
                {nearHive ? 'Kovan peteğine bırak!' : 'Önce kovanın yanına git!'}
              </div>
            </div>
          </div>
        )}

        <div
          className={`pointer-events-auto animate-slide-in-left absolute left-1.5 top-[104px] bottom-2 sm:left-2.5 sm:top-[96px] 2xl:top-[62px] sm:bottom-2.5 flex flex-col overflow-hidden rounded-2xl border-[3px] sm:border-[3.5px] border-[#14100c] bss-wood-frame text-amber-50 ${drawerWidth}`}
        >
          {/* Authentic BSS Emoji Tab Strip Inside Left Slide-Out Panel */}
          <div className="flex items-center justify-between gap-1.5 border-b-[3px] border-[#14100c] bg-[#1e150e] px-2 py-2">
            <div className="flex flex-wrap items-center gap-1">
              {bssNavItems.map((item) => {
                const active = activeModal === item.id;
                const badgeDot =
                  item.id === 'quests' && questReadyToText(questAccepted, questComplete);
                return (
                  <button
                    type="button"
                    key={item.id}
                    title={item.label}
                    aria-label={item.label}
                    onClick={() => onSwitchModal(item.id)}
                    className={`bss-gloss relative flex h-8 w-8 items-center justify-center rounded-xl border-2 border-b-[4px] border-[#14100c] text-base leading-none transition-all active:translate-y-0.5 active:border-b-2 ${
                      active
                        ? 'bg-gradient-to-b from-[#ffe259] to-[#f59e0b]'
                        : 'bg-gradient-to-b from-[#54412f] to-[#36281c] hover:brightness-110'
                    }`}
                  >
                    <span>{item.emoji}</span>
                    {badgeDot && (
                      <span
                        className={`absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#14100c] font-mono-num text-[9px] font-extrabold leading-none ${
                          questComplete
                            ? 'bg-emerald-400 text-[#052e16]'
                            : 'bg-[#ffe259] text-[#2b1603]'
                        }`}
                      >
                        {questComplete ? '?' : '!'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="bss-gloss flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
            >
              <X className="h-3.5 w-3.5 stroke-[3]" />
            </button>
          </div>

          {/* Drawer Sub-header Ribbon */}
          <div className="bss-gloss flex items-center justify-between border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#ffe259] via-[#fbbf24] to-[#d97706] px-3 py-1.5">
            <h2 className="font-display text-xs sm:text-sm font-bold text-white bss-cartoon-stroke-sm truncate">
              {activeModal === 'hive' && 'Arılarım (Sürüm Listesi)'}
              {activeModal === 'items' && 'Eşyalar & Envanter'}
              {activeModal === 'quests' && 'Görev Defteri'}
              {activeModal === 'badges' && 'Arıcı Rozetleri'}
              {activeModal === 'settings' && 'Ayarlar & Otomasyon'}
            </h2>
            <div className="flex items-center gap-1.5 font-mono-num text-[10px] font-extrabold text-white bss-cartoon-stroke-sm shrink-0">
              <span>{Math.floor(save.honey).toLocaleString('en-US')} Bal</span>
              <span>·</span>
              <span>{save.inventory.tickets} 🎫</span>
            </div>
          </div>

          {activeModal === 'items' && (save.toolId === 'peak_shovel' || save.ownedTools.includes('peak_shovel')) && (() => {
            const pLvl = Math.min(MAX_PEAK_SHOVEL_LEVEL, Math.max(0, Math.floor(save.peakShovelLevel ?? 0)));
            const pXp = Math.max(0, Math.floor(save.peakShovelXp ?? 0));
            const pNeed = getPeakShovelXpNeeded(pLvl);
            return (
              <div className="flex items-center justify-between border-b-2 border-[#14100c] bg-[#1a120c] px-3 py-1 font-mono-num text-[10.5px] font-extrabold text-yellow-200">
                <span>⛏️ Peak Shovel Sv.{pLvl}/{MAX_PEAK_SHOVEL_LEVEL}</span>
                <span className="text-emerald-300">+%{pLvl * 4} Polen</span>
                <span className="text-amber-100/80">
                  {pLvl >= MAX_PEAK_SHOVEL_LEVEL ? 'MAX' : `${pXp}/${pNeed} XP`}
                </span>
              </div>
            );
          })()}

          {activeModal === 'items' && (save.toolId === 'rainbow_shovel' || save.ownedTools.includes('rainbow_shovel')) && (() => {
            const rLvl = Math.min(100, Math.max(0, Math.floor(save.rainbowShovelLevel ?? 0)));
            const rXp = Math.max(0, Math.floor(save.rainbowShovelXp ?? 0));
            const rNeed = rLvl === 99 ? 7777 : 100;
            const hasRbBee = save.bees.some((b) => b.speciesId === 'rainbow');
            return (
              <div className="flex items-center justify-between border-b-2 border-[#14100c] bg-[#1a120c] px-3 py-1 font-mono-num text-[10.5px] font-extrabold text-pink-200">
                <span>🌈 Rainbow Shovel Sv.{rLvl}/100</span>
                <span className="text-emerald-300">
                  {rLvl >= 100 ? '+%500 Polen & +%175 Depo' : `+%${rLvl * 3} Polen`}
                </span>
                <span className="text-amber-100/80">
                  {rLvl >= 100
                    ? 'MAX'
                    : rLvl === 99 && !hasRbBee
                      ? 'Rainbow Bee Gerekli'
                      : `${rXp}/${rNeed} XP`}
                </span>
              </div>
            );
          })()}


          {/* BEES TAB - Full Bee Swarm & Species Catalog Inspector */}
          {activeModal === 'hive' && (
            <div className="flex-1 overflow-y-auto p-2.5 space-y-2 custom-scroll">
              <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] px-2.5 py-2 text-[11px] text-amber-100/90 space-y-1.5">
                <div className="flex items-center justify-between font-extrabold text-[#ffe259]">
                  <span>
                    Sürüm: {save.bees.length}/{save.unlockedSlots} Arı
                  </span>
                  <span>
                    {new Set(save.bees.filter((b) => b.gifted).map((b) => b.speciesId)).size} Benzersiz ★ Bonus
                    {' · '}
                    {save.bees.filter((b) => b.gifted).length} ★
                  </span>
                </div>
                <p className="text-[10px] leading-snug text-amber-200/75">
                  Yıldızlı Arı (Star Bee) kovan bonusu tür başına yalnızca 1 arıdan alınır; aynı türden 2+ ★ Yıldızlı arı bonusu birleşmez.
                </p>
                {save.hiveColor && (() => {
                  const hc = HIVE_COLOR_CATALOG.find((c) => c.id === save.hiveColor);
                  if (!hc) return null;
                  return (
                    <div className="flex items-center justify-between rounded-md border border-[#3b2e22] bg-[#241c15] px-2 py-1 text-[10px]">
                      <span className="flex items-center gap-1.5 font-extrabold text-amber-100">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-sm border border-white/60"
                          style={{ backgroundColor: hc.primaryColor }}
                        />
                        {hc.name}
                      </span>
                      <span className="font-extrabold text-emerald-300">{hc.bonusLabel}</span>
                    </div>
                  );
                })()}
                {(() => {
                  const hiveLvl = Math.max(0, Math.floor(save.hiveUpgradeLevel ?? 0));
                  const maxed = hiveLvl >= MAX_HIVE_UPGRADE_LEVEL;
                  const upgradeCost = maxed ? 0 : getHiveUpgradePrice(hiveLvl);
                  const canAfford = !maxed && save.honey >= upgradeCost;
                  const affordable = getMaxHiveUpgradeAffordable(hiveLvl, save.honey, MAX_HIVE_UPGRADE_LEVEL);
                  return (
                    <div className="rounded-lg border border-[#3b2e22] bg-[#241c15] p-2 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-extrabold text-amber-200">
                          Kovan Seviyesi: <span className="text-[#ffe259]">Sv.{hiveLvl}/{MAX_HIVE_UPGRADE_LEVEL.toLocaleString('tr-TR')}</span>
                        </span>
                        <span className="font-extrabold text-emerald-300">
                          +%{(hiveLvl * 25).toLocaleString('tr-TR')} Dönüşüm
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          disabled={maxed || !canAfford}
                          onClick={onUpgradeHive}
                          className={`rounded-md border-2 border-b-4 px-2 py-1.5 text-[11px] font-extrabold transition ${
                            maxed
                              ? 'border-[#3b2e22] bg-[#19140f] text-amber-200/45 cursor-not-allowed'
                              : canAfford
                                ? 'border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-[#052e16] hover:brightness-105 active:translate-y-0.5 active:border-b-2'
                                : 'border-[#14100c] bg-[#19140f] text-amber-200/45 cursor-not-allowed'
                          }`}
                        >
                          {maxed
                            ? `Max (Sv.${MAX_HIVE_UPGRADE_LEVEL.toLocaleString('tr-TR')})`
                            : `⬆ +1 Sv. (+%25) · ${upgradeCost.toLocaleString('tr-TR')} Bal`}
                        </button>
                        <button
                          type="button"
                          disabled={maxed || affordable.count <= 0}
                          onClick={onUpgradeHiveMax}
                          className={`rounded-md border-2 border-b-4 px-2 py-1.5 text-[11px] font-extrabold transition ${
                            maxed || affordable.count <= 0
                              ? 'border-[#3b2e22] bg-[#19140f] text-amber-200/45 cursor-not-allowed'
                              : 'border-[#b45309] bg-gradient-to-b from-[#f59e0b] to-[#b45309] text-white hover:brightness-105 active:translate-y-0.5 active:border-b-2'
                          }`}
                        >
                          {maxed
                            ? 'Max Seviye'
                            : affordable.count > 0
                              ? `⚡ Hepsini Al (+${affordable.count.toLocaleString('tr-TR')} Sv.)`
                              : 'Yetersiz Bal'}
                        </button>
                      </div>
                    </div>
                  );
                })()}
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setBeeListView('swarm')}
                    className={`rounded-md border px-2 py-1 text-[10px] font-extrabold transition ${
                      beeListView === 'swarm'
                        ? 'border-[#14100c] bg-[#ffe259] text-[#2b1603]'
                        : 'border-[#3b2e22] bg-[#241c15] text-amber-200 hover:bg-[#2f251c]'
                    }`}
                  >
                    Arılarım ({save.bees.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBeeListView('catalog')}
                    className={`rounded-md border px-2 py-1 text-[10px] font-extrabold transition ${
                      beeListView === 'catalog'
                        ? 'border-[#14100c] bg-[#ffe259] text-[#2b1603]'
                        : 'border-[#3b2e22] bg-[#241c15] text-amber-200 hover:bg-[#2f251c]'
                    }`}
                  >
                    Arı Kataloğu ({Object.keys(BEE_CATALOG).length})
                  </button>
                </div>
                <p className="text-[10px] leading-snug text-amber-200/80">
                  Kovanın yanına gidip <strong>📦 Eşyalar</strong> sekmesinden Yumurta, Kraliyet Jölesi veya Bisküviyi doğrudan haritadaki kovan peteklerine sürükleyip bırakabilirsin.
                </p>
                {(() => {
                  const hiveCode = [...save.bees]
                    .sort((a, b) => a.slotIndex - b.slotIndex)
                    .map((bee) => {
                      const sp = BEE_CATALOG[bee.speciesId] ?? BEE_CATALOG.basic;
                      const beeSlug = String(sp?.name ?? 'basic').toLowerCase().replace(/\s+/g, '_');
                      const meta = bee.gifted ? `star, ${bee.level}lvl` : `${bee.level}lvl`;
                      return `slot${bee.slotIndex + 1}:${beeSlug}(${meta})`;
                    })
                    .join(',');

                  const handleCopyHiveCode = async () => {
                    try {
                      if (navigator.clipboard?.writeText) {
                        await navigator.clipboard.writeText(hiveCode);
                      } else {
                        throw new Error('Clipboard unavailable');
                      }
                    } catch {
                      const ta = document.createElement('textarea');
                      ta.value = hiveCode;
                      ta.style.position = 'fixed';
                      ta.style.opacity = '0';
                      document.body.appendChild(ta);
                      ta.select();
                      try {
                        document.execCommand('copy');
                      } catch {
                        // ignore fallback error
                      }
                      document.body.removeChild(ta);
                    }
                    setHiveCodeCopied(true);
                    window.setTimeout(() => setHiveCodeCopied(false), 2000);
                  };

                  return (
                    <div className="rounded-lg border border-[#3b2e22] bg-[#241c15] p-2 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold text-amber-200">
                          Kovan Kodu ({save.bees.length} Arı)
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyHiveCode}
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-extrabold transition ${
                            hiveCodeCopied
                              ? 'border-emerald-400 bg-emerald-600 text-white'
                              : 'border-[#14100c] bg-[#ffe259] text-[#2b1603] hover:brightness-105'
                          }`}
                        >
                          {hiveCodeCopied ? (
                            <>
                              <Check className="h-3 w-3" />
                              Kopyalandı!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Kodu Kopyala
                            </>
                          )}
                        </button>
                      </div>
                      <input
                        type="text"
                        readOnly
                        value={hiveCode}
                        onClick={(e) => e.currentTarget.select()}
                        aria-label="Kovan Kodu"
                        className="w-full rounded border border-[#14100c] bg-[#14100c] px-2 py-1 font-mono-num text-[10px] text-amber-100/90 focus:outline-none focus:ring-1 focus:ring-amber-400"
                      />
                    </div>
                  );
                })()}
              </div>

              {beeListView === 'swarm' ? (
                <div className="space-y-2">
                  {(() => {
                    const seenGiftedSpecies = new Set<string>();
                    return [...save.bees]
                      .sort((a, b) => a.slotIndex - b.slotIndex)
                      .map((bee) => {
                        const sp = BEE_CATALOG[bee.speciesId] ?? BEE_CATALOG.basic;
                        const rs = getRarityStyle(sp.rarity);
                        const nextXp = getXpForNextLevel(bee.level);
                        const isMaxLevel = bee.level >= MAX_BEE_LEVEL;
                        const xpPct = isMaxLevel ? 100 : Math.min(100, (bee.xp / nextXp) * 100);
                        const lvlMult = 1 + (bee.level - 1) * 0.15;
                        const giftedMult = bee.gifted ? 1.5 : 1;
                        const convertGiftedMult = bee.gifted ? (bee.speciesId === 'honey' ? 2.0 : 1.5) : 1;
                        const effAttack = Math.round((sp.attack + (bee.level - 1)) * giftedMult);
                        const effGather = Math.round(sp.gatherAmount * lvlMult * giftedMult);
                        const effConvert = Math.round(sp.convertAmount * lvlMult * convertGiftedMult);
                        const effSpeed = (sp.speed * (1 + (bee.level - 1) * 0.04)).toFixed(1);
                        const maxEnergyLabel = sp.maxEnergy >= 900 ? '∞' : `${sp.maxEnergy}`;
                        const isUniqueGiftedActive =
                          bee.gifted && !seenGiftedSpecies.has(bee.speciesId);
                        const isDuplicateGifted =
                          bee.gifted && seenGiftedSpecies.has(bee.speciesId);
                        if (bee.gifted) {
                          seenGiftedSpecies.add(bee.speciesId);
                        }
                        return (
                        <div
                          key={bee.uid}
                          className="rounded-lg border-2 border-[#14100c] bg-[#2c241c] p-2 shadow space-y-1.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] shadow"
                              style={{ backgroundColor: sp.bodyColor }}
                            >
                              {bee.gifted && (
                                <Star className="h-4 w-4 fill-yellow-200 text-yellow-200 drop-shadow" />
                              )}
                              <span className="absolute -bottom-1 -right-1 rounded border border-[#14100c] bg-[#14100c] px-1 font-mono-num text-[9px] font-extrabold text-amber-300">
                                #{bee.slotIndex + 1}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="truncate font-display text-xs font-extrabold text-white">
                                  {bee.gifted ? `★ ${sp.name}` : sp.name}
                                </span>
                                <span className={`shrink-0 rounded border px-1 py-0.5 text-[9px] font-extrabold ${rs.badge}`}>
                                  {rs.label}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-amber-200/80">
                                <span className="truncate">
                                  Sv.{bee.level}{isMaxLevel ? ' (MAX)' : ''} · {sp.colorless ? 'Renksiz' : sp.abilityLabel}
                                </span>
                                <span className="shrink-0 text-right font-extrabold text-amber-300">
                                  {bee.gifted ? (
                                    <span className="inline-flex items-center gap-1 rounded border border-yellow-500/50 bg-yellow-400/15 px-1.5 py-0.5 text-[9.5px] text-yellow-300">
                                      ★ {sp.giftedBonusLabel}
                                    </span>
                                  ) : (
                                    <span className="text-amber-200/50">Normal</span>
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Full Effective Stats */}
                          <div className="grid grid-cols-5 gap-1 rounded border border-[#14100c] bg-[#1b1510] px-1.5 py-1 text-center font-mono-num text-[9px]">
                            <div>
                              <div className="text-red-300 font-extrabold">⚔ {effAttack}</div>
                              <div className="text-amber-200/60">Hasar</div>
                            </div>
                            <div>
                              <div className="text-emerald-300 font-extrabold">🌸 {effGather}</div>
                              <div className="text-amber-200/60">Polen</div>
                            </div>
                            <div>
                              <div className="text-amber-300 font-extrabold">🍯 {effConvert}</div>
                              <div className="text-amber-200/60">Bal/sn</div>
                            </div>
                            <div>
                              <div className="text-cyan-300 font-extrabold">⚡ {effSpeed}</div>
                              <div className="text-amber-200/60">Hız</div>
                            </div>
                            <div>
                              <div className="text-lime-300 font-extrabold">🔋 {maxEnergyLabel}</div>
                              <div className="text-amber-200/60">Enerji</div>
                            </div>
                          </div>

                          {/* Tokens Produced & Effects */}
                          <div className="rounded border border-[#14100c]/80 bg-[#17120e] px-2 py-1.5 space-y-1">
                            <div className="text-[9px] font-extrabold uppercase tracking-wide text-amber-300/90">
                              Ürettiği Tokenler
                            </div>
                            {sp.tokens.length === 0 ? (
                              <div className="text-[10px] text-amber-100/60">Token üretmez.</div>
                            ) : (
                              <div className="space-y-1">
                                {sp.tokens.map((tok) => {
                                  const meta = TOKEN_DETAILS[tok];
                                  return (
                                    <div key={tok} className="flex items-start gap-1.5 text-[10px] leading-snug">
                                      <span
                                        className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-white/70 text-[9px] font-extrabold shadow"
                                        style={{ backgroundColor: meta.bg, color: meta.fg ?? '#ffffff' }}
                                      >
                                        {meta.symbol}
                                      </span>
                                      <div className="min-w-0">
                                        <span className="font-extrabold text-white">{meta.name}:</span>{' '}
                                        <span className="text-amber-100/80">{meta.effect}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                            <div className="pt-0.5 text-[9.5px] leading-snug text-amber-200/75 border-t border-white/10">
                              {sp.description}
                            </div>
                          </div>

                          {/* Star Bonus Dedicated Line */}
                          {bee.gifted && (
                            <div
                              className={`rounded border px-2 py-1 text-[10px] font-extrabold shadow-sm ${
                                isUniqueGiftedActive
                                  ? 'border-yellow-500/60 bg-yellow-500/15 text-yellow-200'
                                  : 'border-amber-700/40 bg-amber-950/40 text-amber-300/75'
                              }`}
                            >
                              {isUniqueGiftedActive
                                ? `★ Kovan Bonusu Aktif: ${sp.giftedBonusLabel}`
                                : `★ Kovan Bonusu Zaten Aktif (Aynı türden tek bonus): ${sp.giftedBonusLabel}`}
                            </div>
                          )}

                          <div className="relative h-3.5 overflow-hidden rounded border border-[#14100c] bg-[#14100c]">
                            <div
                              className="h-full bg-gradient-to-b from-emerald-400 to-emerald-600 transition-all"
                              style={{ width: `${xpPct}%` }}
                            />
                            <div className="absolute inset-0 flex items-center justify-between px-1.5 text-[9px] font-extrabold text-white drop-shadow-[0_1px_0_#000]">
                              <span>TP İlerlemesi</span>
                              <span className="font-mono-num">
                                {isMaxLevel
                                  ? `MAX (Sv.${MAX_BEE_LEVEL})`
                                  : `${bee.xp.toLocaleString('en-US')}/${nextXp.toLocaleString('en-US')}`}
                              </span>
                            </div>
                          </div>

                          {/* Delete Bee Row */}
                          <div className="flex items-center justify-end gap-1.5 pt-0.5">
                            {confirmDeleteUid === bee.uid ? (
                              <>
                                <span className="mr-auto text-[10px] font-extrabold text-rose-300">
                                  Bu arı kalıcı silinsin mi?
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteUid(null)}
                                  className="rounded border border-[#3b2e22] bg-[#1a140f] px-2 py-0.5 text-[10px] font-extrabold text-amber-100 hover:bg-[#2a2119]"
                                >
                                  İptal
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmDeleteUid(null);
                                    onDeleteBee(bee.uid);
                                  }}
                                  className="rounded border border-rose-500 bg-rose-700 px-2 py-0.5 text-[10px] font-extrabold text-white hover:bg-rose-600"
                                >
                                  Evet, Sil
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                disabled={save.bees.length <= 1}
                                title={
                                  save.bees.length <= 1
                                    ? 'Kovanda en az 1 arı kalmalı'
                                    : `${sp.name} (#${bee.slotIndex + 1}) arısını sil`
                                }
                                onClick={() => setConfirmDeleteUid(bee.uid)}
                                className="inline-flex items-center gap-1 rounded border border-rose-800/70 bg-[#1a140f] px-2 py-0.5 text-[10px] font-extrabold text-rose-300 hover:border-rose-600 hover:bg-rose-950/60 disabled:border-[#2e261d] disabled:text-slate-600 disabled:hover:bg-[#1a140f] transition"
                              >
                                <Trash2 className="h-3 w-3" />
                                Arıyı Sil
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              ) : (
                <div className="space-y-2">
                  {Object.values(BEE_CATALOG)
                    .sort((a, b) => {
                      const order: Record<BeeRarity, number> = {
                        Basic: 0,
                        Rare: 1,
                        Epic: 2,
                        Legendary: 3,
                        Mythic: 4,
                        Super: 5,
                        Rainbow: 6,
                      };
                      return order[a.rarity] - order[b.rarity];
                    })
                    .map((sp) => {
                      const rs = getRarityStyle(sp.rarity);
                      const ownedCount = save.bees.filter((b) => b.speciesId === sp.id).length;
                      return (
                        <div
                          key={sp.id}
                          className="rounded-lg border-2 border-[#14100c] bg-[#2c241c] p-2 shadow space-y-1.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] shadow"
                              style={{ backgroundColor: sp.bodyColor }}
                            >
                              <span
                                className="h-2.5 w-5 rounded-full"
                                style={{ backgroundColor: sp.stripeColor }}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="truncate font-display text-xs font-extrabold text-white">
                                  {sp.name}
                                </span>
                                <span className={`shrink-0 rounded border px-1 py-0.5 text-[9px] font-extrabold ${rs.badge}`}>
                                  {rs.label}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[10px] font-bold text-amber-200/80">
                                <span>{sp.colorless ? 'Renksiz Tür' : sp.abilityLabel}</span>
                                <span className="font-mono-num text-emerald-300">
                                  {ownedCount > 0 ? `${ownedCount}x Sürüde` : 'Sürüde Yok'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-5 gap-1 rounded border border-[#14100c] bg-[#1b1510] px-1.5 py-1 text-center font-mono-num text-[9px]">
                            <div>
                              <div className="text-red-300 font-extrabold">⚔ {sp.attack}</div>
                              <div className="text-amber-200/60">Hasar</div>
                            </div>
                            <div>
                              <div className="text-emerald-300 font-extrabold">🌸 {sp.gatherAmount}</div>
                              <div className="text-amber-200/60">Polen</div>
                            </div>
                            <div>
                              <div className="text-amber-300 font-extrabold">🍯 {sp.convertAmount}</div>
                              <div className="text-amber-200/60">Bal/sn</div>
                            </div>
                            <div>
                              <div className="text-cyan-300 font-extrabold">⚡ {sp.speed}</div>
                              <div className="text-amber-200/60">Hız</div>
                            </div>
                            <div>
                              <div className="text-lime-300 font-extrabold">
                                🔋 {sp.maxEnergy >= 900 ? '∞' : sp.maxEnergy}
                              </div>
                              <div className="text-amber-200/60">Enerji</div>
                            </div>
                          </div>

                          <div className="rounded border border-[#14100c]/80 bg-[#17120e] px-2 py-1.5 space-y-1">
                            {sp.tokens.length === 0 ? (
                              <div className="text-[10px] text-amber-100/60">Token üretmez.</div>
                            ) : (
                              sp.tokens.map((tok) => {
                                const meta = TOKEN_DETAILS[tok];
                                return (
                                  <div key={tok} className="flex items-start gap-1.5 text-[10px] leading-snug">
                                    <span
                                      className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-white/70 text-[9px] font-extrabold shadow"
                                      style={{ backgroundColor: meta.bg, color: meta.fg ?? '#ffffff' }}
                                    >
                                      {meta.symbol}
                                    </span>
                                    <div className="min-w-0">
                                      <span className="font-extrabold text-white">{meta.name}:</span>{' '}
                                      <span className="text-amber-100/80">{meta.effect}</span>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                            <div className="pt-0.5 text-[9.5px] font-bold text-yellow-300 border-t border-white/10">
                              ★ Yıldızlı Bonus: {sp.giftedBonusLabel}
                            </div>
                            <div className="text-[9.5px] leading-snug text-amber-200/75">
                              {sp.description}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* ITEMS TAB - Compact BSS Left Inventory Drawer */}
          {activeModal === 'items' && (
            <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 custom-scroll">
              {/* Compact Equipped Gear Bar */}
              <section className="space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wide text-amber-300">
                  Kuşanılan Ekipmanlar
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="flex items-center gap-2 rounded-lg border-2 border-[#14100c] bg-[#17120e] p-1.5">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#3b2e22] bg-[#2a221a] p-0.5">
                      <ToolVisualIcon toolId={curTool.id} primaryColor={curTool.primaryColor} accentColor={curTool.accentColor} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11px] font-extrabold text-white">{curTool.name}</div>
                      <div className="font-mono-num text-[9px] font-bold text-amber-300">
                        {curTool.flowerPollenPct
                          ? `${curTool.maxFlowers}×%${Math.round(curTool.flowerPollenPct * 100)} (${curTool.flowerOutputMult ?? 1}x)`
                          : `${curTool.maxFlowers}×${curTool.pollenPerFlower} Pol`}
                      </div>
                      {curTool.id === 'peak_shovel' && (() => {
                        const pLvl = Math.min(MAX_PEAK_SHOVEL_LEVEL, Math.max(0, Math.floor(save.peakShovelLevel ?? 0)));
                        const pXp = Math.max(0, Math.floor(save.peakShovelXp ?? 0));
                        const pNeed = getPeakShovelXpNeeded(pLvl);
                        const pPct = pLvl >= MAX_PEAK_SHOVEL_LEVEL ? 100 : Math.min(100, (pXp / pNeed) * 100);
                        return (
                          <div className="mt-1 space-y-0.5">
                            <div className="flex items-center justify-between font-mono-num text-[8.5px] font-extrabold text-yellow-300">
                              <span>Sv.{pLvl}/{MAX_PEAK_SHOVEL_LEVEL} (+%{pLvl * 4})</span>
                              <span>{pLvl >= MAX_PEAK_SHOVEL_LEVEL ? 'MAX' : `${pXp}/${pNeed} XP`}</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2a221a]">
                              <div
                                className="h-full bg-gradient-to-r from-rose-500 to-yellow-300 transition-all"
                                style={{ width: `${pPct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })()}
                      {curTool.id === 'rainbow_shovel' && (() => {
                        const rLvl = Math.min(100, Math.max(0, Math.floor(save.rainbowShovelLevel ?? 0)));
                        const rXp = Math.max(0, Math.floor(save.rainbowShovelXp ?? 0));
                        const rNeed = rLvl === 99 ? 7777 : 100;
                        const rPct = rLvl >= 100 ? 100 : Math.min(100, (rXp / rNeed) * 100);
                        const hasRbBee = save.bees.some((b) => b.speciesId === 'rainbow');
                        return (
                          <div className="mt-1 space-y-0.5">
                            <div className="flex items-center justify-between font-mono-num text-[8.5px] font-extrabold text-pink-300">
                              <span>
                                Sv.{rLvl}/100 ({rLvl >= 100 ? '+%500' : `+%${rLvl * 3}`})
                              </span>
                              <span>
                                {rLvl >= 100 ? 'MAX' : rLvl === 99 && !hasRbBee ? '🐝 Gerekli' : `${rXp}/${rNeed} XP`}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2a221a]">
                              <div
                                className="h-full bg-gradient-to-r from-pink-500 via-amber-300 to-cyan-400 transition-all"
                                style={{ width: `${rPct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border-2 border-[#14100c] bg-[#17120e] p-1.5">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#3b2e22] bg-[#2a221a] p-0.5">
                      <BagVisualIcon bagId={curBag.id} primaryColor={curBag.primaryColor} accentColor={curBag.accentColor} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-extrabold text-white">{curBag.name}</div>
                      <div className="font-mono-num text-[9px] font-bold text-sky-300">
                        {effCap.toLocaleString('en-US')} Kap.
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border-2 border-[#14100c] bg-[#17120e] p-1.5">
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#3b2e22] p-0.5"
                      style={{ backgroundColor: curBoots ? '#18130e' : '#2a221a', borderColor: curBoots ? curBoots.color : '#3b2e22' }}
                    >
                      {curBoots ? (
                        <BootVisualIcon bootId={curBoots.id} color={curBoots.color} className="h-5 w-5" />
                      ) : (
                        <Sparkles className="h-4 w-4 text-emerald-300" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-extrabold text-white">
                        {curBoots ? curBoots.name : 'Ayakkabı Yok'}
                      </div>
                      <div className="font-mono-num text-[9px] font-bold text-emerald-300">
                        {curBoots
                          ? curBoots.speedBonus > 0
                            ? `+${curBoots.speedBonus} Hız`
                            : curBoots.jumpPollenPct
                              ? `Zıplama +%${Math.round(curBoots.jumpPollenPct * 100)}`
                              : 'Giyildi'
                          : 'Dükkandan al'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border-2 border-[#14100c] bg-[#17120e] p-1.5">
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#3b2e22] p-0.5"
                      style={{ backgroundColor: curJumper ? '#18130e' : '#2a221a', borderColor: curJumper ? curJumper.color : '#3b2e22' }}
                    >
                      {curJumper ? (
                        <JumperVisualIcon jumperId={curJumper.id} color={curJumper.color} className="h-5 w-5" />
                      ) : (
                        <Sparkles className="h-4 w-4 text-cyan-300" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-extrabold text-white">
                        {curJumper ? curJumper.name : 'Jumper Yok'}
                      </div>
                      <div className="font-mono-num text-[9px] font-bold text-cyan-300">
                        {curJumper
                          ? curJumper.bonuses.allPollen
                            ? `+%${Math.round(curJumper.bonuses.allPollen * 100)} Polen`
                            : 'Kuşanıldı'
                          : 'Dükkandan al'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border-2 border-[#14100c] bg-[#17120e] p-1.5">
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#3b2e22] p-0.5"
                      style={{ backgroundColor: curMask ? '#18130e' : '#2a221a', borderColor: curMask ? curMask.accentColor : '#3b2e22' }}
                    >
                      {curMask ? (
                        <MaskVisualIcon maskId={curMask.id} primaryColor={curMask.primaryColor} accentColor={curMask.accentColor} className="h-5 w-5" />
                      ) : (
                        <Shield className="h-4 w-4 text-white drop-shadow" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-extrabold text-white">
                        {curMask ? curMask.name : 'Maske Yok'}
                      </div>
                      <div className="truncate text-[9px] font-bold text-purple-200">
                        {curMask ? 'Aktif' : 'Maskelerden üret'}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`col-span-2 flex items-center gap-2 rounded-lg border-2 p-1.5 ${
                      save.hasFrontPouch
                        ? 'border-sky-500/70 bg-sky-950/40'
                        : 'border-[#14100c] bg-[#17120e] opacity-75'
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border ${
                        save.hasFrontPouch
                          ? 'border-amber-300 bg-sky-600 text-amber-200'
                          : 'border-[#3b2e22] bg-[#2a221a] text-slate-400'
                      }`}
                    >
                      <Backpack className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11px] font-extrabold text-white">
                        Öne Takılan Çanta
                      </div>
                      <div className="truncate text-[9px] font-bold text-sky-300">
                        {save.hasFrontPouch
                          ? 'Aktif · Envanter Kapasitesi 1.5x'
                          : 'Kilitli · 15 Arı Bölgesi Gezgin Arıcı Görevi'}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* BSS Scrollable Horizontal Item Rows (Drag-to-Hive Supported) */}
              <section className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wide text-amber-300">
                    Çanta Eşyaları
                  </span>
                  <span
                    className={`text-[10px] font-extrabold ${
                      nearHive ? 'text-emerald-300' : 'text-amber-200/75'
                    }`}
                  >
                    {nearHive ? 'Kovan yakın: Sürükle & Bırak!' : 'Kullanmak için kovana yaklaş'}
                  </span>
                </div>
                <div className="space-y-1">
                  {visibleInventoryItems.length === 0 ? (
                    <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] px-3 py-4 text-center text-[11px] font-bold text-amber-200/75">
                      Envanterinde şu an hiç eşya yok. Tarlalardan, moblardan veya dükkandan eşya toplayabilirsin.
                    </div>
                  ) : (
                    visibleInventoryItems.map((item) => {
                    const canDrag = Boolean(item.dragItem && item.count > 0);
                    return (
                      <div
                        key={item.id}
                        onPointerDown={(e) => {
                          if (!canDrag || !item.dragItem || e.button !== 0) return;
                          e.preventDefault();
                          setDragState({
                            item: item.dragItem,
                            label: item.name,
                            startX: e.clientX,
                            startY: e.clientY,
                            x: e.clientX,
                            y: e.clientY,
                            active: false,
                          });
                        }}
                        className={`flex items-center gap-2 rounded-lg border-2 border-[#14100c] bg-[#2c241c] p-1.5 shadow select-none transition ${
                          canDrag
                            ? 'cursor-grab hover:border-[#f59e0b]/70 hover:bg-[#352b21] active:cursor-grabbing'
                            : 'opacity-80'
                        }`}
                      >
                        {/* BSS Square Icon Box + Quantity Badge */}
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-2 border-[#14100c] bg-[#19140f]">
                          <div className="scale-75">
                            <BssItemArt id={item.id} />
                          </div>
                          <span className="absolute -bottom-1 -right-1 rounded border border-[#14100c] bg-[#110d09] px-1 font-mono-num text-[9px] font-extrabold text-[#ffe259] shadow">
                            x{item.count.toLocaleString('en-US')}
                          </span>
                        </div>

                        {/* Name & Description */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate font-display text-[11px] font-extrabold text-white">
                              {item.name}
                            </span>
                            {canDrag && (
                              <span className="shrink-0 rounded bg-[#19140f] px-1.5 py-0.5 text-[9px] font-extrabold text-[#ffe259]">
                                Sürükle ➔
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] leading-tight text-amber-100/75 line-clamp-2">
                            {item.desc}
                          </p>

                          {(item.id === 'treat' ||
                            item.id === 'redberry' ||
                            item.id === 'blueberry' ||
                            item.id === 'blackberry' ||
                            item.id === 'whiteberry' ||
                            item.id === 'greenberry') &&
                            item.count > 0 && (
                            <div
                              className="mt-1 flex items-center gap-1"
                              onPointerDown={(e) => e.stopPropagation()}
                            >
                              {([1, 10, 50, 'level'] as const).map((b) => (
                                <button
                                  key={b}
                                  type="button"
                                  onClick={() => setTreatBatch(b)}
                                  className={`rounded border px-1.5 py-0.5 text-[9px] font-extrabold transition ${
                                    treatBatch === b
                                      ? 'border-[#8a4d09] bg-[#ffe259] text-[#2b1603]'
                                      : 'border-[#14100c] bg-[#19140f] text-orange-200 hover:brightness-125'
                                  }`}
                                >
                                  {b === 'level' ? 'Sv.' : `${b}x`}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Non-hive Shop link Button */}
                        {item.action && (
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={item.action.onClick}
                            className="shrink-0 rounded-md border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-2 py-1 text-[10px] font-extrabold text-[#052e16] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                          >
                            {item.action.label}
                          </button>
                        )}
                      </div>
                    );
                  })
                  )}
                </div>
              </section>

              {/* Global Multipliers */}
              <section className="grid grid-cols-4 gap-1.5 pt-1">
                <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] p-2 text-center">
                  <div className="text-[10px] font-bold text-amber-200/75">Polen</div>
                  <div className="font-mono-num text-xs font-extrabold text-amber-300">
                    x{bonuses.allPollen.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] p-2 text-center">
                  <div className="text-[10px] font-bold text-amber-200/75">Kapasite</div>
                  <div className="font-mono-num text-xs font-extrabold text-sky-300">
                    x{bonuses.capacityMult.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] p-2 text-center">
                  <div className="text-[10px] font-bold text-amber-200/75">Dönüşüm</div>
                  <div className="font-mono-num text-xs font-extrabold text-emerald-300">
                    x{bonuses.convertRate >= 100 ? Math.round(bonuses.convertRate).toLocaleString('tr-TR') : bonuses.convertRate.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] p-2 text-center">
                  <div className="text-[10px] font-bold text-amber-200/75">Saldırı</div>
                  <div className="font-mono-num text-xs font-extrabold text-rose-300">
                    x{bonuses.attackMult.toFixed(2)}
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* QUESTS TAB - Clean BSS Parchment Quest Log (No Black Bear inside GUI) */}
          {activeModal === 'quests' && (
            <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 custom-scroll">
              {!activeQuest ? (
                <div className="overflow-hidden rounded-2xl border-[3px] border-[#14100c] bss-parchment text-[#2b1908]">
                  <div className="bss-gloss flex items-center justify-between border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-3.5 py-2">
                    <div className="font-display text-xs font-bold text-[#052e16]">
                      Siyah Ayı · {QUEST_LINE.length}/{QUEST_LINE.length}
                    </div>
                    <span className="rounded-lg border border-[#14100c]/40 bg-[#052e16] px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                      Tamamlandı
                    </span>
                  </div>
                  <div className="p-3 space-y-1.5">
                    <div className="font-display text-xs font-bold text-[#2b1603]">
                      🏆 Tüm Siyah Ayı Görevleri Bitirildi!
                    </div>
                    <p className="text-[11px] font-bold leading-snug text-[#4a2e12]">
                      50 ana görev ve 10 Ustalık görevi dahil toplam {QUEST_LINE.length} Siyah Ayı görevini tamamladın.
                    </p>
                  </div>
                </div>
              ) : !questAccepted ? (
                <div className="overflow-hidden rounded-2xl border-[3px] border-[#14100c] bss-parchment text-[#2b1908]">
                  <div className="bss-gloss flex items-center justify-between border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-3.5 py-2">
                    <div className="font-display text-xs font-bold text-[#2b1603]">
                      Görev #{save.questIndex + 1} Bekliyor
                    </div>
                    <span className="rounded-lg border border-[#14100c]/40 bg-[#2b1603] px-2 py-0.5 text-[10px] font-extrabold text-[#ffe259]">
                      Alınmadı
                    </span>
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="font-display text-xs font-bold text-[#2b1603]">
                      {activeQuest.title}
                    </div>
                    <p className="text-[11px] font-bold leading-snug text-[#4a2e12]">
                      Henüz aktif bir görevin yok. Yeni görevini almak için kovanın solundaki{' '}
                      <strong>Siyah Ayı</strong> ile konuş (<strong>[E]</strong>).
                    </p>
                    {nearBear && (
                      <button
                        type="button"
                        onClick={() => onSwitchModal('bear')}
                        className="bss-gloss w-full rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 font-display text-xs font-bold text-white bss-cartoon-stroke-sm hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                      >
                        Siyah Ayı ile Konuş [E]
                      </button>
                    )}
                  </div>
                </div>
              ) : (
              /* Authentic BSS Parchment Quest Card */
              <div className="overflow-hidden rounded-2xl border-[3px] border-[#14100c] bss-parchment text-[#2b1908]">
                <div className="bss-gloss flex items-center justify-between border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-3.5 py-2">
                  <div className="font-display text-xs font-bold text-[#2b1603]">
                    {activeQuest.giver}: {activeQuest.title}
                  </div>
                  <span className="font-mono-num text-[11px] font-extrabold text-[#451a03]">
                    #{save.questIndex + 1}
                    {save.questIndex < QUEST_LINE.length ? `/${QUEST_LINE.length}` : ''}
                  </span>
                </div>

                <div className="p-3 space-y-2">
                  {activeQuest.objectives.map((obj) => {
                    const rawCur =
                      obj.type === 'own_bees'
                        ? save.bees.length
                        : Math.floor(save.questProgress[obj.id] ?? 0);
                    const cur = questAccepted ? rawCur : obj.type === 'own_bees' ? save.bees.length : 0;
                    const pct = Math.min(100, (cur / obj.required) * 100);
                    const done = questAccepted && cur >= obj.required;
                    return (
                      <div
                        key={obj.id}
                        className="relative h-7 overflow-hidden rounded-md border-2 border-[#14100c] bg-[#3a2818]"
                      >
                        <div
                          className={`h-full transition-all ${
                            done
                              ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a]'
                              : 'bg-gradient-to-b from-[#fde047] to-[#eab308]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                        <div className="absolute inset-0 flex items-center justify-between gap-2 px-2.5 text-[11px] font-extrabold text-white drop-shadow-[0_1.5px_0_rgba(0,0,0,0.95)]">
                          <span className="truncate">{obj.label}</span>
                          <span className="font-mono-num shrink-0">
                            {Math.min(cur, obj.required).toLocaleString('tr-TR')} /{' '}
                            {obj.required.toLocaleString('tr-TR')} ({Math.floor(pct)}%)
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  <div className="pt-1">
                    <div className="text-[11px] font-extrabold text-[#4a2e12] mb-1">Ödüller:</div>
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
                      {activeQuest.rewards.honey && (
                        <span className="rounded-md border border-[#14100c]/40 bg-[#ffe259] px-2 py-0.5 text-[#2b1603]">
                          +{activeQuest.rewards.honey.toLocaleString('tr-TR')} Bal
                        </span>
                      )}
                      {activeQuest.rewards.basicEggs && (
                        <span className="rounded-md border border-[#14100c]/40 bg-[#fef3c7] px-2 py-0.5 text-[#2b1603]">
                          +{activeQuest.rewards.basicEggs} Temel Yumurta
                        </span>
                      )}
                      {activeQuest.rewards.silverEggs && (
                        <span className="rounded-md border border-[#14100c]/40 bg-slate-200 px-2 py-0.5 text-slate-900">
                          +{activeQuest.rewards.silverEggs} Gümüş Yumurta
                        </span>
                      )}
                      {activeQuest.rewards.goldEggs && (
                        <span className="rounded-md border border-[#14100c]/40 bg-yellow-300 px-2 py-0.5 text-slate-950">
                          +{activeQuest.rewards.goldEggs} Altın Yumurta
                        </span>
                      )}
                      {activeQuest.rewards.diamondEggs && (
                        <span className="rounded-md border border-[#14100c]/40 bg-sky-300 px-2 py-0.5 text-slate-950">
                          +{activeQuest.rewards.diamondEggs} Elmas Yumurta
                        </span>
                      )}
                      {activeQuest.rewards.superEggs && (
                        <span className="rounded-md border border-[#14100c]/40 bg-rose-400 px-2 py-0.5 text-white">
                          +{activeQuest.rewards.superEggs} Super Egg
                        </span>
                      )}
                      {activeQuest.rewards.royalJellies && (
                        <span className="rounded-md border border-[#14100c]/40 bg-purple-600 px-2 py-0.5 text-white">
                          +{activeQuest.rewards.royalJellies} Kraliyet Jölesi
                        </span>
                      )}
                      {activeQuest.rewards.treats && (
                        <span className="rounded-md border border-[#14100c]/40 bg-orange-400 px-2 py-0.5 text-[#2b1603]">
                          +{activeQuest.rewards.treats} Bisküvi
                        </span>
                      )}
                      {activeQuest.rewards.starTreats && (
                        <span className="rounded-md border border-[#14100c]/40 bg-yellow-400 px-2 py-0.5 text-[#2b1603]">
                          +{activeQuest.rewards.starTreats} Yıldız Bisküvisi
                        </span>
                      )}
                      {activeQuest.rewards.tickets && (
                        <span className="rounded-md border border-[#14100c]/40 bg-amber-300 px-2 py-0.5 text-[#2b1603]">
                          +{activeQuest.rewards.tickets} Bilet
                        </span>
                      )}
                    </div>
                  </div>

                  {questComplete && (
                    <div className="pt-1">
                      {nearBear ? (
                        <button
                          type="button"
                          onClick={() => onSwitchModal('bear')}
                          className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                        >
                          Siyah Ayı’ya Teslim Et [E]
                        </button>
                      ) : (
                        <div className="rounded-lg border-2 border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-2.5 py-1.5 text-center text-[11px] font-extrabold text-[#052e16]">
                          Tamamlandı! Ödül için Siyah Ayı’ya dön [E]
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              )}

              {(save.completedQuestIds?.length ?? 0) > 0 && (
                <div className="rounded-xl border-2 border-[#14100c] bg-[#18130e] p-3 space-y-1.5">
                  <div className="text-[11px] font-extrabold text-amber-200/80">
                    Tamamlanan Görevler ({save.completedQuestIds.length})
                  </div>
                  <div className="space-y-1">
                    {save.completedQuestIds.slice(-6).reverse().map((qid) => {
                      const q = QUEST_LINE.find((item) => item.id === qid);
                      const label = q ? q.title : qid;
                      return (
                        <div key={qid} className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 15-Bee Zone Gezgin Arıcı Quest Card in Quest Log */}
              {(() => {
                const hAccepted = Boolean(save.highlandQuestAccepted);
                const hCompleted = Boolean(save.highlandQuestCompleted);
                const hProg = save.highlandQuestProgress ?? {};
                const hDoneCount = HIGHLAND_QUEST_FIELDS.filter(
                  (f) => Math.floor(hProg[f.id] ?? 0) >= HIGHLAND_QUEST_TARGET,
                ).length;
                const hReady = hAccepted && !hCompleted && hDoneCount === HIGHLAND_QUEST_FIELDS.length;
                return (
                  <div className="overflow-hidden rounded-xl border-[3px] border-[#14100c] bg-[#e6f6f0] text-[#052e16] shadow-xl">
                    <div className="flex items-center justify-between border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#34d399] to-[#059669] px-3.5 py-2">
                      <div className="font-display text-xs font-extrabold text-white drop-shadow-[0_1px_0_#000]">
                        Gezgin Arıcı (15 Arı Bölgesi)
                      </div>
                      <span className="rounded bg-[#022c22] px-2 py-0.5 text-[10px] font-extrabold text-[#a7f3d0]">
                        {hCompleted
                          ? 'Tamamlandı'
                          : hAccepted
                            ? `${hDoneCount}/${HIGHLAND_QUEST_FIELDS.length}`
                            : 'Alınmadı'}
                      </span>
                    </div>
                    <div className="p-3 space-y-2">
                      {!hAccepted && !hCompleted ? (
                        <p className="text-[11px] font-semibold leading-snug text-[#064e3b]">
                          15 Arı Bölgesindeki <strong>Gezgin Arıcı</strong> ile konuşarak 8 tarladan 2.5M polen görevini alabilirsin. Ödül: <strong>🎒 Öne Takılan Çanta (1.5x Kapasite)</strong>!
                        </p>
                      ) : hCompleted ? (
                        <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>Öne Takılan Çanta kazanıldı (1.5x Envanter Kapasitesi)!</span>
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-1 gap-1.5">
                            {HIGHLAND_QUEST_FIELDS.map((f) => {
                              const cur = Math.min(HIGHLAND_QUEST_TARGET, Math.floor(hProg[f.id] ?? 0));
                              const pct = Math.min(100, (cur / HIGHLAND_QUEST_TARGET) * 100);
                              const done = cur >= HIGHLAND_QUEST_TARGET;
                              return (
                                <div
                                  key={f.id}
                                  className="relative h-6 overflow-hidden rounded-md border-2 border-[#14100c] bg-[#1e293b]"
                                >
                                  <div
                                    className={`h-full transition-all ${
                                      done ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a]' : 'bg-gradient-to-b from-[#38bdf8] to-[#0284c7]'
                                    }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                  <div className="absolute inset-0 flex items-center justify-between gap-2 px-2 text-[10px] font-extrabold text-white drop-shadow-[0_1px_0_#000]">
                                    <span className="truncate">{f.name}</span>
                                    <span className="font-mono-num shrink-0">
                                      {cur.toLocaleString('tr-TR')} / {HIGHLAND_QUEST_TARGET.toLocaleString('tr-TR')}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="text-[11px] font-extrabold text-[#064e3b]">
                            Ödül: 🎒 Öne Takılan Çanta (1.5x Kapasite)
                          </div>
                          {hReady && (
                            <div className="rounded-lg border-2 border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-2.5 py-1.5 text-center text-[11px] font-extrabold text-[#052e16]">
                              Tamamlandı! 15 Arı Bölgesindeki Gezgin Arıcı’ya teslim et [E]
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* 25-Bee Zone Color Bee Quest Card in Quest Log */}
              {(() => {
                const chosen = save.colorBeeChosenColor;
                const cDef = chosen ? HIVE_COLOR_CATALOG.find((c) => c.id === chosen) : null;
                const cStep = chosen ? getColorBeeStepForColor(save, chosen) : 0;
                const cQuest = COLOR_BEE_QUESTS[Math.max(0, Math.min(COLOR_BEE_QUESTS.length - 1, cStep))];
                const cProg = chosen ? Math.floor(getColorBeeProgressForColor(save, chosen)) : 0;
                const cDone = chosen ? isColorBeeColorDone(save, chosen) : false;
                const cReady = Boolean(chosen && !cDone && cProg >= cQuest.targetPollen);
                const doneColorsCount = HIVE_COLOR_CATALOG.filter((c) => isColorBeeColorDone(save, c.id)).length;
                return (
                  <div className="overflow-hidden rounded-xl border-[3px] border-[#14100c] bg-[#211829] text-amber-50 shadow-xl">
                    <div className="flex items-center justify-between border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#c084fc] to-[#7e22ce] px-3.5 py-2">
                      <div className="font-display text-xs font-extrabold text-white drop-shadow-[0_1px_0_#000]">
                        🌈 Color Bee (25 Arı Bölgesi)
                      </div>
                      <span className="rounded bg-[#140d1b] px-2 py-0.5 text-[10px] font-extrabold text-purple-200">
                        {save.rainbowTreeActivated
                          ? `${doneColorsCount}/5 Renk`
                          : cDone
                            ? '10/10 Tamamlandı'
                            : chosen
                              ? `${cQuest.step}/10`
                              : 'Seçilmedi'}
                      </span>
                    </div>
                    <div className="p-3 space-y-2">
                      {!chosen ? (
                        <p className="text-[11px] text-amber-100/80">
                          {save.questIndex < BLACK_BEAR_STORY_QUEST_COUNT ? (
                            <>
                              Color Bee’nin 10 görevini açmak için önce{' '}
                              <strong>Siyah Ayı’nın ilk {BLACK_BEAR_STORY_QUEST_COUNT} görevini</strong> bitir (
                              {save.questIndex}/{BLACK_BEAR_STORY_QUEST_COUNT}) ve 25 Arı Bölgesine ulaş!
                            </>
                          ) : (
                            <>
                              25 Arı Bölgesindeki <strong>Color Bee</strong> ile konuşup kovan rengini seç ve 10 görevlik efsanevi seriyi başlat!
                            </>
                          )}
                        </p>
                      ) : cDone ? (
                        <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>
                            {cDef?.name} kalkanı aktif!
                            {save.rainbowTreeActivated
                              ? ` (${doneColorsCount}/5 renk tamamlandı — Color Bee’den başka renk seçebilirsin)`
                              : ' (Diğer renkler 30 Arı Gökkuşağı Ağacıyla açılır)'}
                          </span>
                        </div>
                      ) : (
                        <>
                          <div className="text-xs font-extrabold text-[#ffe259]">
                            {cQuest.title} ({cDef?.label})
                          </div>
                          <div className="relative h-6 overflow-hidden rounded-md border-2 border-[#14100c] bg-[#120d17]">
                            <div
                              className="h-full bg-gradient-to-b from-[#c084fc] to-[#7e22ce] transition-all"
                              style={{ width: `${Math.min(100, (cProg / cQuest.targetPollen) * 100)}%` }}
                            />
                            <div className="absolute inset-0 flex items-center justify-between gap-2 px-2 text-[10px] font-extrabold text-white drop-shadow-[0_1px_0_#000]">
                              <span className="truncate">{cDef?.label} Polen</span>
                              <span className="font-mono-num shrink-0">
                                {Math.min(cProg, cQuest.targetPollen).toLocaleString('tr-TR')} /{' '}
                                {cQuest.targetPollen.toLocaleString('tr-TR')}
                              </span>
                            </div>
                          </div>
                          {cReady && (
                            <div className="rounded-lg border-2 border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-2.5 py-1.5 text-center text-[11px] font-extrabold text-[#052e16]">
                              Tamamlandı! 25 Arı Bölgesindeki Color Bee’ye teslim et [E]
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* 30-Bee Zone Color Bear Quest Card in Quest Log */}
              {(() => {
                const cbUnlocked = Boolean(save.colorBeeCompleted || (save.colorBeeCompletedColors?.length ?? 0) > 0);
                const cbColor = save.colorBearActiveColor ?? null;
                const cbDef = cbColor ? HIVE_COLOR_CATALOG.find((c) => c.id === cbColor) : null;
                const cbStep = cbColor
                  ? Math.max(0, Math.floor(save.colorBearSteps?.[cbColor] ?? 0))
                  : 0;
                const cbQuest = getColorBearQuest(cbColor, cbStep);
                const cbProg = (cbColor ? save.colorBearProgressByColor?.[cbColor] : undefined) ?? {};
                const cbColorDone = Boolean(cbColor && cbStep >= COLOR_BEAR_QUEST_COUNT);
                const cbReady = Boolean(
                  cbUnlocked &&
                    cbQuest &&
                    cbQuest.objectives.every((obj) => Math.floor(cbProg[obj.id] ?? 0) >= obj.required),
                );
                return (
                  <div className="overflow-hidden rounded-xl border-[3px] border-[#14100c] bg-[#1e1726] text-amber-50 shadow-xl">
                    <div className="flex items-center justify-between border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#fb923c] to-[#be185d] px-3.5 py-2">
                      <div className="font-display text-xs font-extrabold text-white drop-shadow-[0_1px_0_#000]">
                        🎨 Color Bear (30 Arı Bölgesi · Her Renk 44 Görev)
                      </div>
                      <span className="rounded bg-[#140d1b] px-2 py-0.5 text-[10px] font-extrabold text-amber-200">
                        {!cbUnlocked
                          ? 'Kilitli'
                          : cbColorDone
                            ? `${cbDef?.label} 44/44 ✓`
                            : cbQuest
                              ? `${cbDef?.label} ${cbQuest.step}/44`
                              : 'Renk Seç'}
                      </span>
                    </div>
                    <div className="p-3 space-y-2">
                      {!cbUnlocked ? (
                        <p className="text-[11px] text-amber-100/80">
                          Color Bear görevlerini açmak için önce 25 Arı Bölgesindeki{' '}
                          <strong>Color Bee’nin 10 görevini</strong> bitir!
                        </p>
                      ) : !cbColor ? (
                        <p className="text-[11px] text-amber-100/85">
                          30 Arı Bölgesindeki <strong>Color Bear</strong> ile konuşup polen rengini seç ve 44 görevlik seriye başla!
                        </p>
                      ) : cbColorDone || !cbQuest ? (
                        <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>
                            {cbDef?.name} (44/44) tamamlandı!{' '}
                            {save.rainbowTreeActivated
                              ? 'Color Bear’dan başka bir renk seçebilirsin.'
                              : 'Diğer renkler 30 Arı Gökkuşağı Ağacıyla açılır.'}
                          </span>
                        </div>
                      ) : (
                        <>
                          <div className="text-xs font-extrabold text-[#ffe259]">
                            {cbQuest.title} ({cbDef?.label})
                          </div>
                          <div className="space-y-1">
                            {cbQuest.objectives.map((obj) => {
                              const cur = Math.min(obj.required, Math.floor(cbProg[obj.id] ?? 0));
                              const pct = Math.min(100, (cur / obj.required) * 100);
                              return (
                                <div
                                  key={obj.id}
                                  className="relative h-5 overflow-hidden rounded-md border border-[#14100c] bg-[#120d17]"
                                >
                                  <div
                                    className="h-full bg-gradient-to-b from-[#fb923c] to-[#c2410c] transition-all"
                                    style={{ width: `${pct}%` }}
                                  />
                                  <div className="absolute inset-0 flex items-center justify-between gap-2 px-2 text-[9.5px] font-extrabold text-white drop-shadow-[0_1px_0_#000]">
                                    <span className="truncate">{obj.label}</span>
                                    <span className="font-mono-num shrink-0">
                                      {cur.toLocaleString('tr-TR')} / {obj.required.toLocaleString('tr-TR')}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          {cbReady && (
                            <div className="rounded-lg border-2 border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-2.5 py-1.5 text-center text-[11px] font-extrabold text-[#052e16]">
                              Tamamlandı! 30 Arı Bölgesindeki Color Bear’a teslim et [E]
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* BADGES TAB - Compact BSS Badges Drawer */}
          {activeModal === 'badges' && (
            <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 custom-scroll">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] p-2.5 text-center">
                  <div className="text-[10px] font-bold text-amber-200/75">Tüm Polen</div>
                  <div className="font-mono-num text-sm font-extrabold text-amber-300">
                    x{bonuses.allPollen.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] p-2.5 text-center">
                  <div className="text-[10px] font-bold text-amber-200/75">Kapasite</div>
                  <div className="font-mono-num text-sm font-extrabold text-sky-300">
                    x{bonuses.capacityMult.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] p-2.5 text-center">
                  <div className="text-[10px] font-bold text-amber-200/75">Dönüşüm Hızı</div>
                  <div className="font-mono-num text-sm font-extrabold text-emerald-300">
                    x{bonuses.convertRate >= 100 ? Math.round(bonuses.convertRate).toLocaleString('tr-TR') : bonuses.convertRate.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] p-2.5 text-center">
                  <div className="text-[10px] font-bold text-amber-200/75">Saldırı</div>
                  <div className="font-mono-num text-sm font-extrabold text-rose-300">
                    x{bonuses.attackMult.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {BADGES.map((badge) => {
                  const stat = getBadgeStat(save, badge.statKey);
                  let tierIdx = 0;
                  for (const t of badge.tiers) {
                    if (stat >= t) tierIdx++;
                  }
                  const nextTarget = badge.tiers[tierIdx] ?? badge.tiers[badge.tiers.length - 1];
                  const pct = Math.min(100, (stat / nextTarget) * 100);
                  const curTierName = tierIdx > 0 ? badge.tierNames[tierIdx - 1] : 'Kazanılmadı';
                  const totalBonus = Math.round(tierIdx * badge.bonusPerTier * 100);

                  const medalBg =
                    tierIdx >= 5
                      ? 'from-fuchsia-400 to-purple-600'
                      : tierIdx === 4
                        ? 'from-sky-300 to-blue-600'
                        : tierIdx === 3
                          ? 'from-yellow-300 to-amber-500'
                          : tierIdx === 2
                            ? 'from-slate-200 to-slate-400'
                            : tierIdx === 1
                              ? 'from-amber-600 to-amber-800'
                              : 'from-stone-700 to-stone-800';

                  return (
                    <div
                      key={badge.id}
                      className="bss-card-wood flex items-center gap-3 p-2.5"
                    >
                      <div
                        className={`bss-gloss flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#14100c] bg-gradient-to-b shadow-[0_2px_0_#14100c] ${medalBg}`}
                      >
                        <Award className="h-6 w-6 text-white drop-shadow" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="truncate font-display text-xs font-bold text-white bss-cartoon-stroke-sm">
                            {badge.name}
                          </div>
                          <span className="shrink-0 rounded-md border border-[#14100c] bg-[#17120e] px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold text-amber-300">
                            {curTierName} ({tierIdx}/{badge.tiers.length})
                          </span>
                        </div>
                        <div className="text-[11px] font-bold text-emerald-300">
                          +%{totalBonus} {badge.bonusLabel}
                        </div>
                        <div className="relative h-5 overflow-hidden rounded-lg border-2 border-[#14100c] bg-[#14100c]">
                          <div
                            className="bss-gloss h-full bg-gradient-to-b from-[#ffe259] to-[#d97706] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                          <div className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-extrabold text-white drop-shadow-[0_1px_0_#000]">
                            <span>İlerleme</span>
                            <span className="font-mono-num">
                              {stat.toLocaleString('tr-TR')} / {nextTarget.toLocaleString('tr-TR')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SETTINGS TAB - Auto-Converter & Auto Royal Jelly Rules */}
          {activeModal === 'settings' && (
            <div className="flex-1 overflow-y-auto p-2.5 space-y-3 custom-scroll">
              <div className="rounded-lg border-2 border-cyan-700/80 bg-cyan-950/35 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-display text-xs font-extrabold text-cyan-200">
                    <span>⚡</span>
                    <span>Auto-Converter</span>
                  </div>
                  <span className="rounded border border-cyan-500/50 bg-cyan-950/70 px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-cyan-200">
                    Çantada: {save.inventory.instantConverters ?? 0}x
                  </span>
                </div>
                <p className="text-[10.5px] leading-snug text-amber-100/80">
                  Açıkken envanterin tamamen dolduğunda çantanda varsa <strong>Instant Converter</strong> otomatik kullanılır ve tüm polen anında bala dönüşür.
                </p>
                <button
                  type="button"
                  onClick={onToggleAutoConverter}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-lg border-2 p-2.5 text-left transition ${
                    save.autoConverter
                      ? 'border-cyan-400 bg-cyan-950/55 shadow'
                      : 'border-[#14100c] bg-[#2c241c] hover:brightness-110'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-xs font-extrabold text-white">
                      Otomatik Instant Converter
                    </div>
                    <div className="mt-0.5 text-[10px] text-cyan-200/85">
                      {save.autoConverter
                        ? (save.inventory.instantConverters ?? 0) > 0
                          ? 'Aktif — Envanter dolunca otomatik harcar'
                          : 'Aktif — Ancak çantada Instant Converter yok'
                        : 'Kapalı — Manuel kullanılır'}
                    </div>
                  </div>
                  <span
                    className={`flex h-6 w-12 shrink-0 items-center rounded-full border-2 border-[#14100c] p-0.5 transition-colors ${
                      save.autoConverter ? 'bg-cyan-500 justify-end' : 'bg-[#17120e] justify-start'
                    }`}
                  >
                    <span className="h-4 w-4 rounded-full bg-white shadow" />
                  </span>
                </button>
              </div>

              <div className="rounded-lg border-2 border-purple-800/80 bg-purple-950/40 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-display text-xs font-extrabold text-purple-200">
                    <span>🧪</span>
                    <span>Oto Kraliyet Jölesi (Auto Jelly)</span>
                  </div>
                  {isAutoJellyActive(autoJelly) && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateAutoJelly({
                          ...autoJelly,
                          untilSuper: false,
                          untilMythic: false,
                          untilLegendary: false,
                          untilEpic: false,
                          untilBeeType: false,
                        })
                      }
                      className="rounded border border-rose-500/50 bg-rose-950/70 px-2 py-0.5 text-[10px] font-extrabold text-rose-200 hover:brightness-110"
                    >
                      Tümünü Kapat
                    </button>
                  )}
                </div>
                <p className="text-[10.5px] leading-snug text-amber-100/80">
                  Açık olan seçeneklerden biri (seçtiğin arı türü veya nadirlik) gelene kadar Kraliyet Jölesini otomatik olarak harcar.
                </p>
                <div className="rounded-md border border-[#14100c] bg-[#16110d] px-2 py-1 text-[10.5px] font-extrabold">
                  <span className="text-amber-200/70">Aktif Durum: </span>
                  <span className={autoJellySummary ? 'text-purple-300' : 'text-slate-400'}>
                    {autoJellySummary ? `Until ${autoJellySummary}` : 'Kapalı (Tekli Kullanım)'}
                  </span>
                </div>
              </div>

              {/* Rarity Toggles */}
              <section className="space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wide text-amber-300">
                  Nadirlik Hedefleri
                </div>

                {(
                  [
                    {
                      key: 'untilSuper' as const,
                      label: 'Until Super',
                      desc: 'Super (%0.002) arı gelene kadar devam eder.',
                      badgeClass: 'border-rose-400 bg-rose-950/80 text-rose-200',
                      activeClass: 'border-rose-400 bg-rose-950/50',
                    },
                    {
                      key: 'untilMythic' as const,
                      label: 'Until Mythic',
                      desc: 'Mitik (%0.048) veya Super gelene kadar devam eder.',
                      badgeClass: 'border-amber-300 bg-amber-900/60 text-amber-200',
                      activeClass: 'border-amber-400 bg-amber-950/50',
                    },
                    {
                      key: 'untilLegendary' as const,
                      label: 'Until Legendary',
                      desc: 'Legendary, Mythic veya Super gelene kadar devam eder.',
                      badgeClass: 'border-cyan-400/80 bg-cyan-950/70 text-cyan-200',
                      activeClass: 'border-cyan-400 bg-cyan-950/45',
                    },
                    {
                      key: 'untilEpic' as const,
                      label: 'Until Epic',
                      desc: 'Epic, Legendary, Mythic veya Super gelene kadar devam eder.',
                      badgeClass: 'border-purple-400/80 bg-purple-950/70 text-purple-200',
                      activeClass: 'border-purple-400 bg-purple-950/45',
                    },
                  ]
                ).map((opt) => {
                  const enabled = autoJelly[opt.key];
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() =>
                        onUpdateAutoJelly({
                          ...autoJelly,
                          [opt.key]: !enabled,
                        })
                      }
                      className={`flex w-full items-center justify-between gap-2.5 rounded-lg border-2 p-2.5 text-left transition ${
                        enabled
                          ? `${opt.activeClass} shadow`
                          : 'border-[#14100c] bg-[#2c241c] hover:brightness-110'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-extrabold ${opt.badgeClass}`}>
                            {opt.label}
                          </span>
                        </div>
                        <div className="mt-1 text-[10px] text-amber-100/80">{opt.desc}</div>
                      </div>
                      <span
                        className={`flex h-6 w-12 shrink-0 items-center rounded-full border-2 border-[#14100c] p-0.5 transition-colors ${
                          enabled ? 'bg-emerald-500 justify-end' : 'bg-[#17120e] justify-start'
                        }`}
                      >
                        <span className="h-4 w-4 rounded-full bg-white shadow" />
                      </span>
                    </button>
                  );
                })}
              </section>

              {/* Until Bee Type Toggle + Selector */}
              <section className="space-y-2">
                <div className="text-[10px] font-extrabold uppercase tracking-wide text-amber-300">
                  Arı Türü Hedefi
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateAutoJelly({
                      ...autoJelly,
                      untilBeeType: !autoJelly.untilBeeType,
                    })
                  }
                  className={`flex w-full items-center justify-between gap-2.5 rounded-lg border-2 p-2.5 text-left transition ${
                    autoJelly.untilBeeType
                      ? 'border-emerald-400 bg-emerald-950/40 shadow'
                      : 'border-[#14100c] bg-[#2c241c] hover:brightness-110'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-xs font-extrabold text-white">
                      Until Bee Type
                    </div>
                    <div className="mt-0.5 text-[10px] text-amber-100/80">
                      Seçili arı:{' '}
                      <strong className="text-[#ffe259]">
                        {BEE_CATALOG[autoJelly.targetBeeSpeciesId]?.name ?? 'Seçilmedi'}
                      </strong>
                    </div>
                  </div>
                  <span
                    className={`flex h-6 w-12 shrink-0 items-center rounded-full border-2 border-[#14100c] p-0.5 transition-colors ${
                      autoJelly.untilBeeType
                        ? 'bg-emerald-500 justify-end'
                        : 'bg-[#17120e] justify-start'
                    }`}
                  >
                    <span className="h-4 w-4 rounded-full bg-white shadow" />
                  </span>
                </button>

                {autoJelly.untilBeeType &&
                  (autoJelly.untilSuper ||
                    autoJelly.untilMythic ||
                    autoJelly.untilLegendary ||
                    autoJelly.untilEpic) && (
                    <div className="rounded-lg border border-amber-400/60 bg-amber-950/50 px-2.5 py-1.5 text-[10px] font-bold text-amber-200">
                      ⚠️ Nadirlik hedefleri de açık! Başka bir nadirlik gelirse oto jöle hedef arıdan önce durur.
                    </div>
                  )}

                <div className="rounded-lg border-2 border-[#14100c] bg-[#17120e] p-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-amber-200/80">
                    <span>Hedef Arı Türünü Seç:</span>
                    <span>(Jöle Havuzu)</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {ROYAL_JELLY_BEE_IDS.map((beeId) => {
                      const sp = BEE_CATALOG[beeId];
                      if (!sp) return null;
                      const rs = getRarityStyle(sp.rarity);
                      const selected = autoJelly.targetBeeSpeciesId === beeId;
                      return (
                        <button
                          key={beeId}
                          type="button"
                          onClick={() =>
                            onUpdateAutoJelly({
                              ...autoJelly,
                              untilSuper: false,
                              untilMythic: false,
                              untilLegendary: false,
                              untilEpic: false,
                              untilBeeType: true,
                              targetBeeSpeciesId: beeId,
                            })
                          }
                          className={`flex items-center justify-between gap-2 rounded-lg border-2 px-2 py-1.5 text-left transition ${
                            selected
                              ? 'border-emerald-400 bg-emerald-950/55 shadow'
                              : 'border-[#2c2219] bg-[#241c15] hover:border-amber-500/50'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#14100c]"
                              style={{ backgroundColor: sp.bodyColor }}
                            >
                              <span
                                className="h-2 w-4 rounded-full"
                                style={{ backgroundColor: sp.stripeColor }}
                              />
                            </span>
                            <span className="truncate text-[11px] font-extrabold text-white">
                              {sp.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className={`rounded border px-1.5 py-0.5 text-[9px] font-extrabold ${rs.badge}`}>
                              {rs.label}
                            </span>
                            {selected && (
                              <Check className="h-3.5 w-3.5 text-emerald-300 stroke-[3]" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    );
  }

  // SHOP MODAL - Compact Centered BSS Shop Window (Independent per physical shop)
  const activeWorldShop = WORLD_SHOPS.find((s) => s.tab === shopTab);
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-2 sm:p-3 backdrop-blur-[1.5px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90dvh] sm:max-h-[84dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-[4px] border-[#14100c] bss-wood-frame text-amber-50"
      >
        {/* BSS Honey Gold Shop Header */}
        <div className="bss-gloss shrink-0 flex items-center justify-between gap-2.5 border-b-[3.5px] border-[#14100c] bg-gradient-to-b from-[#ffe259] via-[#fbbf24] to-[#d97706] px-3 sm:px-4 py-2.5 sm:py-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border-[2.5px] border-[#14100c] bg-[#fff5dc] text-[#b45309] shadow-[0_2px_0_#14100c]">
              <ShoppingBag className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-lg font-bold text-white bss-cartoon-stroke-sm leading-tight truncate">
                {activeWorldShop?.name ?? 'Dükkan'}
              </h2>
              {activeWorldShop?.subtitle && (
                <p className="text-[10.5px] sm:text-[11px] font-extrabold text-[#3d1e04] leading-tight line-clamp-2">
                  {activeWorldShop.subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative z-10">
            <span
              title={`${Math.floor(save.honey).toLocaleString('en-US')} Bal`}
              className="max-w-[125px] sm:max-w-[220px] truncate rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-2 sm:px-2.5 py-1 font-mono-num text-[11px] sm:text-xs font-extrabold text-[#b45309] shadow-[0_2px_0_#14100c]"
            >
              {Math.floor(save.honey).toLocaleString('en-US')} Bal
            </span>
            <span className="hidden sm:inline-block shrink-0 rounded-xl border-2 border-[#14100c] bg-[#2b1603] px-2 sm:px-2.5 py-1 font-mono-num text-[11px] sm:text-xs font-extrabold text-[#ffe259] shadow-[0_2px_0_#14100c]">
              {save.inventory.tickets} 🎫
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="bss-gloss flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
            >
              <X className="h-4 w-4 stroke-[3]" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 custom-scroll">
          {(shopTab === 'noob' || shopTab === 'pro' || shopTab === 'advanced' || shopTab === 'master' || shopTab === 'wand' || shopTab === 'peak') && (() => {
            const tierInfo = SHOP_TIERS.find((t) => t.id === shopTab)!;
            const tierLocked = save.bees.length < tierInfo.requiredBees;
            const tierTools = TOOL_CATALOG.filter((t) => t.shopTier === shopTab && t.shopTab !== 'rainbow_tree');
            const tierBags = BAG_CATALOG.filter((b) => b.shopTier === shopTab && b.shopTab !== 'rainbow_tree');
            const tierBoots = shopTab === 'peak' ? BOOTS_CATALOG.filter((b) => b.shopTier === 'peak' && b.shopTab !== 'rainbow_tree') : [];
            const tierJumpers = shopTab === 'peak' ? JUMPER_CATALOG.filter((j) => (j.shopTab ?? 'peak') === 'peak') : [];
            const tierMasks = shopTab === 'peak' ? MASK_CATALOG.filter((m) => m.shopTab === 'peak') : [];
            return (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#14100c] bg-[#17120e] px-4 py-2.5">
                  <div>
                    <div className="font-display text-sm font-extrabold text-[#ffe259]">{tierInfo.name}</div>
                    <div className="text-xs text-amber-100/80">{tierInfo.subtitle}</div>
                  </div>
                  {tierInfo.requiredBees > 0 && (
                    <span
                      className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold ${
                        tierLocked
                          ? 'border-rose-700 bg-rose-950/70 text-rose-300'
                          : 'border-emerald-700 bg-emerald-950/70 text-emerald-300'
                      }`}
                    >
                      {tierLocked
                        ? `${tierInfo.requiredBees} Arı Gerekli (${save.bees.length}/${tierInfo.requiredBees})`
                        : `${tierInfo.requiredBees} Arı Bölgesi Açık`}
                    </span>
                  )}
                  {(tierInfo.id === 'wand' || tierInfo.id === 'peak') && (
                    <div className="w-full mt-2 flex flex-wrap gap-3 font-mono-num text-[11px] font-extrabold pt-2 border-t border-[#2e261d]">
                      <span className="text-amber-300">Treat: {save.inventory.treats.toLocaleString('tr-TR')}</span>
                      {tierInfo.id === 'peak' && (
                        <span className="text-purple-300">Royal Jelly: {save.inventory.royalJellies.toLocaleString('tr-TR')}</span>
                      )}
                      <span className="text-rose-400">Redberry: {save.inventory.redberries}</span>
                      <span className="text-sky-400">Blueberry: {save.inventory.blueberries}</span>
                      <span className="text-emerald-400">Greenberry: {save.inventory.greenberries}</span>
                      <span className="text-slate-100">Whiteberry: {save.inventory.whiteberries}</span>
                      <span className="text-purple-300">Blackberry: {save.inventory.blackberries}</span>
                    </div>
                  )}
                </div>

                {tierLocked ? (
                  <div className="rounded-xl border-[3px] border-rose-900 bg-[#18130e] p-6 text-center space-y-2">
                    <Lock className="mx-auto h-8 w-8 text-rose-400" />
                    <h3 className="font-display text-base font-extrabold text-white">
                      Bu Dükkan Henüz Kilitli
                    </h3>
                    <p className="mx-auto max-w-md text-xs leading-relaxed text-amber-100/80">
                      <strong>{tierInfo.name}</strong> haritanın kuzeyindeki{' '}
                      <strong>{tierInfo.requiredBees} Arı Kapısı</strong> ardında yer alır.
                      Kovanına en az <strong>{tierInfo.requiredBees} arı</strong> ekleyip kapıdan geçtiğinde
                      bu dükkana erişebilirsin.
                    </p>
                  </div>
                ) : (
                  <>
                    <section className="space-y-2.5">
                      <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-amber-300">
                        Kürekler & Asalar (Collectors & Wands)
                      </h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {tierTools.map((tool) => {
                          const owned = save.ownedTools.includes(tool.id);
                          const equipped = save.toolId === tool.id;
                          const matEntries = Object.entries(tool.materials ?? {}) as Array<
                            [BootMaterialKey, number]
                          >;
                          const hasMaterials = matEntries.every(
                            ([k, req]) => (save.inventory[k] ?? 0) >= req,
                          );
                          const canBuy = save.honey >= tool.price && hasMaterials;
                          return (
                            <div
                              key={tool.id}
                              className="bss-card-wood flex items-center justify-between gap-3 p-3.5"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] p-1"
                                  style={{ backgroundColor: '#18130e', borderColor: tool.accentColor }}
                                >
                                  <ToolVisualIcon toolId={tool.id} primaryColor={tool.primaryColor} accentColor={tool.accentColor} className="h-9 w-9" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <h4 className="font-display text-sm font-extrabold text-white truncate">
                                      {tool.name}
                                    </h4>
                                    {tool.specialStrikeEvery && (
                                      <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">
                                        ★ Her {tool.specialStrikeEvery}. Vuruş Özel
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-amber-100/80 line-clamp-2">{tool.description}</p>
                                  <div className="mt-1 font-mono-num text-[11px] font-bold text-[#ffe259]">
                                    {tool.flowerPollenPct
                                      ? `${tool.maxFlowers}×%${Math.round(tool.flowerPollenPct * 100)} (${tool.flowerOutputMult ?? 1}x) · Özel: ${tool.specialMaxFlowers ?? tool.maxFlowers}×%${Math.round((tool.specialFlowerPollenPct ?? tool.flowerPollenPct) * 100)}`
                                      : `${tool.maxFlowers}×${tool.pollenPerFlower} Polen`}{' '}
                                    · {tool.cooldown}sn
                                  </div>
                                  {tool.id === 'peak_shovel' && owned && (() => {
                                    const pLvl = Math.min(MAX_PEAK_SHOVEL_LEVEL, Math.max(0, Math.floor(save.peakShovelLevel ?? 0)));
                                    const pXp = Math.max(0, Math.floor(save.peakShovelXp ?? 0));
                                    const pNeed = getPeakShovelXpNeeded(pLvl);
                                    return (
                                      <div className="mt-1 font-mono-num text-[10px] font-extrabold text-emerald-300">
                                        Seviye {pLvl}/{MAX_PEAK_SHOVEL_LEVEL} (+%{pLvl * 4} Polen) · {pLvl >= MAX_PEAK_SHOVEL_LEVEL ? 'MAX' : `${pXp}/${pNeed} XP`}
                                      </div>
                                    );
                                  })()}
                                  {tool.bonuses && (
                                    <div className="mt-1 flex flex-wrap gap-1 text-[10px] font-extrabold">
                                      {tool.bonuses.allPollen && (
                                        <span className="rounded bg-[#17120e] px-1.5 py-0.5 text-amber-300">
                                          +%{(tool.bonuses.allPollen * 100).toFixed(0)} Polen
                                        </span>
                                      )}
                                      {tool.bonuses.redPollen && (
                                        <span className="rounded bg-[#17120e] px-1.5 py-0.5 text-rose-300">
                                          +%{(tool.bonuses.redPollen * 100).toFixed(0)} Kırmızı
                                        </span>
                                      )}
                                      {tool.bonuses.bluePollen && (
                                        <span className="rounded bg-[#17120e] px-1.5 py-0.5 text-sky-300">
                                          +%{(tool.bonuses.bluePollen * 100).toFixed(0)} Mavi
                                        </span>
                                      )}
                                      {tool.bonuses.greenPollen && (
                                        <span className="rounded bg-[#17120e] px-1.5 py-0.5 text-emerald-300">
                                          +%{(tool.bonuses.greenPollen * 100).toFixed(0)} Yeşil
                                        </span>
                                      )}
                                      {tool.bonuses.whitePollen && (
                                        <span className="rounded bg-[#17120e] px-1.5 py-0.5 text-slate-200">
                                          +%{(tool.bonuses.whitePollen * 100).toFixed(0)} Beyaz
                                        </span>
                                      )}
                                      {tool.bonuses.blackPollen && (
                                        <span className="rounded bg-[#17120e] px-1.5 py-0.5 text-purple-300">
                                          +%{(tool.bonuses.blackPollen * 100).toFixed(0)} Siyah
                                        </span>
                                      )}
                                    </div>
                                  )}
                                  {matEntries.length > 0 && (
                                    <div className="mt-1.5 flex flex-wrap gap-1 text-[10px] font-bold">
                                      {matEntries.map(([k, req]) => {
                                        const matNames: Record<BootMaterialKey, string> = {
                                          treats: 'Treat',
                                          royalJellies: 'Royal Jelly',
                                          redberries: 'Redberry',
                                          blueberries: 'Blueberry',
                                          blackberries: 'Blackberry',
                                          whiteberries: 'Whiteberry',
                                          greenberries: 'Greenberry',
                                        };
                                        const cur = save.inventory[k] ?? 0;
                                        const ok = cur >= req;
                                        return (
                                          <span
                                            key={k}
                                            className={`rounded border px-1.5 py-0.5 ${
                                              ok
                                                ? 'border-emerald-700/60 bg-[#17120e] text-amber-200'
                                                : 'border-rose-800/70 bg-[#17120e] text-rose-400'
                                            }`}
                                          >
                                            {req.toLocaleString('tr-TR')} {matNames[k]}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="shrink-0 w-28">
                                {equipped ? (
                                  <div className="flex items-center justify-center gap-1 rounded-xl border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Kuşanıldı</span>
                                  </div>
                                ) : owned ? (
                                  <button
                                    type="button"
                                    onClick={() => onEquipTool(tool.id)}
                                    className="bss-gloss w-full rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-sky-300 to-sky-500 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                                  >
                                    Kuşan
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={!canBuy}
                                    onClick={() => onBuyTool(tool.id)}
                                    className="bss-gloss w-full rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-1 text-[11px] font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                                  >
                                    {tool.price === 0 ? 'Ücretsiz' : `${tool.price.toLocaleString('tr-TR')}`}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    <section className="space-y-2.5">
                      <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-sky-300">
                        Çantalar (Containers)
                      </h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {tierBags.map((bag) => {
                          const owned = save.ownedBags.includes(bag.id);
                          const equipped = save.bagId === bag.id;
                          const matEntries = Object.entries(bag.materials ?? {}) as Array<
                            [BootMaterialKey, number]
                          >;
                          const hasMaterials = matEntries.every(
                            ([k, req]) => (save.inventory[k] ?? 0) >= req,
                          );
                          const canBuy = save.honey >= bag.price && hasMaterials;
                          return (
                            <div
                              key={bag.id}
                              className="bss-card-wood flex items-center justify-between gap-3 p-3.5"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] p-1"
                                  style={{ backgroundColor: '#18130e', borderColor: bag.accentColor }}
                                >
                                  <BagVisualIcon bagId={bag.id} primaryColor={bag.primaryColor} accentColor={bag.accentColor} className="h-9 w-9" />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="font-display text-sm font-extrabold text-white truncate">
                                    {bag.name}
                                  </h4>
                                  <p className="text-[11px] text-amber-100/80 line-clamp-2">{bag.description}</p>
                                  <div className="mt-1 font-mono-num text-[11px] font-bold text-sky-300">
                                    Kapasite: {bag.capacity.toLocaleString('tr-TR')}
                                  </div>
                                  {(bag.instantConvert !== undefined || bag.bonuses?.allPollen !== undefined) && (
                                    <div className="mt-1 flex flex-wrap gap-1 text-[10px] font-extrabold">
                                      {bag.instantConvert !== undefined && (
                                        <span className="rounded bg-[#17120e] px-1.5 py-0.5 text-amber-300">
                                          ⚡ %{(bag.instantConvert * 100).toFixed(0)} Anında Bal
                                        </span>
                                      )}
                                      {bag.bonuses?.allPollen !== undefined && (
                                        <span className="rounded bg-[#17120e] px-1.5 py-0.5 text-emerald-300">
                                          +%{(bag.bonuses.allPollen * 100).toFixed(0)} Polen
                                        </span>
                                      )}
                                    </div>
                                  )}
                                  {matEntries.length > 0 && (
                                    <div className="mt-1.5 flex flex-wrap gap-1 text-[10px] font-bold">
                                      {matEntries.map(([k, req]) => {
                                        const matNames: Record<BootMaterialKey, string> = {
                                          treats: 'Treat',
                                          royalJellies: 'Royal Jelly',
                                          redberries: 'Redberry',
                                          blueberries: 'Blueberry',
                                          blackberries: 'Blackberry',
                                          whiteberries: 'Whiteberry',
                                          greenberries: 'Greenberry',
                                        };
                                        const cur = save.inventory[k] ?? 0;
                                        const ok = cur >= req;
                                        return (
                                          <span
                                            key={k}
                                            className={`rounded border px-1.5 py-0.5 ${
                                              ok
                                                ? 'border-emerald-700/60 bg-[#17120e] text-amber-200'
                                                : 'border-rose-800/70 bg-[#17120e] text-rose-400'
                                            }`}
                                          >
                                            {req.toLocaleString('tr-TR')} {matNames[k]}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="shrink-0 w-28">
                                {equipped ? (
                                  <div className="flex items-center justify-center gap-1 rounded-xl border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Kuşanıldı</span>
                                  </div>
                                ) : owned ? (
                                  <button
                                    type="button"
                                    onClick={() => onEquipBag(bag.id)}
                                    className="bss-gloss w-full rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-sky-300 to-sky-500 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                                  >
                                    Kuşan
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={!canBuy}
                                    onClick={() => onBuyBag(bag.id)}
                                    className="bss-gloss w-full rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-1 text-[11px] font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                                  >
                                    {bag.price === 0 ? 'Ücretsiz' : `${bag.price.toLocaleString('tr-TR')}`}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {tierBoots.length > 0 && (
                      <section className="space-y-2.5">
                        <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-rose-300">
                          Peak Zirve Ayakkabısı (Boots)
                        </h3>
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          {tierBoots.map((boot) => {
                            const owned = save.ownedBoots.includes(boot.id);
                            const equipped = save.bootsId === boot.id;
                            const hasHoney = save.honey >= boot.price;
                            const matEntries = Object.entries(boot.materials ?? {}) as Array<
                              [keyof NonNullable<typeof boot.materials>, number]
                            >;
                            const hasMaterials = matEntries.every(
                              ([k, req]) => (save.inventory[k] ?? 0) >= req,
                            );
                            const canBuy = hasHoney && hasMaterials;
                            return (
                              <div
                                key={boot.id}
                                className="bss-card-wood flex flex-col justify-between gap-3 p-4 sm:col-span-2"
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <div
                                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 bg-[#18130e] p-1.5 shadow-inner"
                                    style={{ borderColor: boot.color }}
                                  >
                                    <BootVisualIcon bootId={boot.id} color={boot.color} className="h-9 w-9 drop-shadow" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <h4 className="font-display text-base font-extrabold text-white truncate">
                                        {boot.name}
                                      </h4>
                                      {boot.speedBonus > 0 && (
                                        <span className="shrink-0 rounded border border-emerald-600/60 bg-[#17120e] px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-emerald-300">
                                          +{boot.speedBonus} Hız
                                        </span>
                                      )}
                                    </div>
                                    <p className="mt-0.5 text-[11px] leading-snug text-amber-100/90">
                                      {boot.description}
                                    </p>
                                    <div className="mt-2 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-extrabold">
                                      <span
                                        className={`rounded-md border px-2 py-0.5 ${
                                          hasHoney
                                            ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]'
                                            : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                        }`}
                                      >
                                        {boot.price.toLocaleString('tr-TR')} Bal
                                      </span>
                                      {boot.jumpPollenPct && (
                                        <span className="rounded-md border border-rose-500/60 bg-[#17120e] px-2 py-0.5 text-rose-300">
                                          🥾 Zıplamada %{(boot.jumpPollenPct * 100).toFixed(0)} Polen
                                        </span>
                                      )}
                                      {matEntries.map(([k, req]) => {
                                        const cur = save.inventory[k] ?? 0;
                                        const ok = cur >= req;
                                        return (
                                          <span
                                            key={k}
                                            className={`rounded-md border px-2 py-0.5 ${
                                              ok
                                                ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                                : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                            }`}
                                          >
                                            {cur.toLocaleString('tr-TR')}/{req.toLocaleString('tr-TR')} {k}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  {equipped ? (
                                    <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                                      <Check className="h-4 w-4" />
                                      <span>Giyildi</span>
                                    </div>
                                  ) : owned ? (
                                    <button
                                      type="button"
                                      onClick={() => onEquipBoots(boot.id)}
                                      className="w-full rounded-lg border-2 border-b-4 border-sky-900 bg-gradient-to-b from-sky-400 to-sky-600 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                                    >
                                      Giy
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={!canBuy}
                                      onClick={() => onBuyBoots(boot.id)}
                                      className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                                    >
                                      Satın Al ({boot.price.toLocaleString('tr-TR')} Bal)
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {tierJumpers.length > 0 && (
                      <section className="space-y-2.5">
                        <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-cyan-300">
                          Peak Zıplayıcısı (Jumper)
                        </h3>
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          {tierJumpers.map((jumper) => {
                            const owned = save.ownedJumpers.includes(jumper.id);
                            const equipped = save.jumperId === jumper.id;
                            const hasHoney = save.honey >= jumper.price;
                            const matEntries = Object.entries(jumper.materials ?? {}) as Array<
                              [BootMaterialKey, number]
                            >;
                            const hasMaterials = matEntries.every(
                              ([k, req]) => (save.inventory[k] ?? 0) >= req,
                            );
                            const canBuy = hasHoney && hasMaterials;
                            return (
                              <div
                                key={jumper.id}
                                className="bss-card-wood flex flex-col justify-between gap-3 p-4 sm:col-span-2"
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  <div
                                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 bg-[#18130e] p-1.5 shadow-inner"
                                    style={{ borderColor: jumper.color }}
                                  >
                                    <JumperVisualIcon jumperId={jumper.id} color={jumper.color} className="h-9 w-9 drop-shadow" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <h4 className="font-display text-base font-extrabold text-white truncate">
                                        {jumper.name}
                                      </h4>
                                      <span className="shrink-0 rounded border border-cyan-600/60 bg-[#17120e] px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-cyan-300">
                                        Ayrı Ekipman (Jumper)
                                      </span>
                                    </div>
                                    <p className="mt-0.5 text-[11px] leading-snug text-amber-100/90">
                                      {jumper.description}
                                    </p>
                                    <div className="mt-2 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-extrabold">
                                      <span
                                        className={`rounded-md border px-2 py-0.5 ${
                                          hasHoney
                                            ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]'
                                            : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                        }`}
                                      >
                                        {jumper.price.toLocaleString('tr-TR')} Bal
                                      </span>
                                      {jumper.jumpPollenPct && (
                                        <span className="rounded-md border border-rose-500/60 bg-[#17120e] px-2 py-0.5 text-rose-300">
                                          🦅 Zıplamada %{(jumper.jumpPollenPct * 100).toFixed(0)} Polen
                                        </span>
                                      )}
                                      {matEntries.map(([k, req]) => {
                                        const cur = save.inventory[k] ?? 0;
                                        const ok = cur >= req;
                                        return (
                                          <span
                                            key={k}
                                            className={`rounded-md border px-2 py-0.5 ${
                                              ok
                                                ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                                : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                            }`}
                                          >
                                            {cur.toLocaleString('tr-TR')}/{req.toLocaleString('tr-TR')} {k}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  {equipped ? (
                                    <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                                      <Check className="h-4 w-4" />
                                      <span>Kuşanıldı</span>
                                    </div>
                                  ) : owned ? (
                                    <button
                                      type="button"
                                      onClick={() => onEquipJumper(jumper.id)}
                                      className="w-full rounded-lg border-2 border-b-4 border-sky-900 bg-gradient-to-b from-sky-400 to-sky-600 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                                    >
                                      Kuşan
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={!canBuy}
                                      onClick={() => onBuyJumper(jumper.id)}
                                      className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                                    >
                                      Satın Al ({jumper.price.toLocaleString('tr-TR')} Bal)
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {tierMasks.length > 0 && (
                      <section className="space-y-2.5">
                        <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-rose-300">
                          Peak Zirve Maskeleri (Masks)
                        </h3>
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          {tierMasks.map((mask) => {
                            const owned = save.ownedMasks.includes(mask.id);
                            const equipped = save.maskId === mask.id;
                            const hasHoney = save.honey >= mask.priceHoney;
                            const berryEntries = Object.entries(mask.berries) as Array<
                              [keyof typeof mask.berries, number]
                            >;
                            const hasBerries = berryEntries.every(
                              ([k, req]) => (save.inventory[k] ?? 0) >= (req ?? 0),
                            );
                            const reqTreats = mask.treats ?? 0;
                            const hasTreats = save.inventory.treats >= reqTreats;
                            const reqJellies = mask.royalJellies ?? 0;
                            const hasJellies = save.inventory.royalJellies >= reqJellies;
                            const reqSuper = mask.eggs?.superEggs ?? 0;
                            const reqDiamond = mask.eggs?.diamondEggs ?? 0;
                            const reqGold = mask.eggs?.goldEggs ?? 0;
                            const hasEggs =
                              (save.inventory.superEggs ?? 0) >= reqSuper &&
                              (save.inventory.diamondEggs ?? 0) >= reqDiamond &&
                              (save.inventory.goldEggs ?? 0) >= reqGold;
                            const hasRainbowBee =
                              !mask.requireRainbowBee ||
                              save.bees.some((b) => b.speciesId === 'rainbow');
                            const canBuy =
                              hasHoney &&
                              hasBerries &&
                              hasTreats &&
                              hasJellies &&
                              hasEggs &&
                              hasRainbowBee;
                            const berryLabelNames: Record<BerryInventoryKey, string> = {
                              redberries: 'Redberry',
                              blueberries: 'Blueberry',
                              blackberries: 'Blackberry',
                              whiteberries: 'Whiteberry',
                              greenberries: 'Greenberry',
                            };
                            const isRainbow = mask.id === 'rainbow_mask';
                            return (
                              <div
                                key={mask.id}
                                className={`bss-card-wood flex flex-col justify-between p-4 ${
                                  isRainbow
                                    ? 'sm:col-span-2 ring-2 ring-fuchsia-400/70'
                                    : ''
                                }`}
                              >
                                <div>
                                  <div className="flex items-center gap-3">
                                    <div
                                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 p-1"
                                      style={{
                                        backgroundColor: '#18130e',
                                        borderColor: mask.accentColor,
                                      }}
                                    >
                                      <MaskVisualIcon
                                        maskId={mask.id}
                                        primaryColor={mask.primaryColor}
                                        accentColor={mask.accentColor}
                                        className="h-9 w-9"
                                      />
                                    </div>
                                    <div>
                                      <h4
                                        className={`font-display text-base font-extrabold ${
                                          isRainbow ? 'text-fuchsia-300' : 'text-white'
                                        }`}
                                      >
                                        {mask.name}
                                      </h4>
                                      <p className="text-[11px] font-semibold leading-snug text-amber-100/90">
                                        {mask.description}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="mt-3 flex flex-wrap gap-1.5 font-mono-num text-[10.5px] font-extrabold">
                                    <span
                                      className={`rounded-md border px-2 py-0.5 ${
                                        hasHoney
                                          ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]'
                                          : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                      }`}
                                    >
                                      {mask.priceHoney.toLocaleString('tr-TR')} Bal
                                    </span>
                                    {berryEntries.map(([k, req]) => {
                                      const cur = save.inventory[k] ?? 0;
                                      const ok = cur >= req;
                                      return (
                                        <span
                                          key={k}
                                          className={`rounded-md border px-2 py-0.5 ${
                                            ok
                                              ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                              : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                          }`}
                                        >
                                          {cur.toLocaleString('tr-TR')}/{req.toLocaleString('tr-TR')}{' '}
                                          {berryLabelNames[k]}
                                        </span>
                                      );
                                    })}
                                    {reqTreats > 0 && (
                                      <span
                                        className={`rounded-md border px-2 py-0.5 ${
                                          hasTreats
                                            ? 'border-orange-500/60 bg-[#17120e] text-orange-300'
                                            : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                        }`}
                                      >
                                        {save.inventory.treats.toLocaleString('tr-TR')}/
                                        {reqTreats.toLocaleString('tr-TR')} Treat
                                      </span>
                                    )}
                                    {reqSuper > 0 && (
                                      <span
                                        className={`rounded-md border px-2 py-0.5 ${
                                          (save.inventory.superEggs ?? 0) >= reqSuper
                                            ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                            : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                        }`}
                                      >
                                        {save.inventory.superEggs ?? 0}/{reqSuper} Super Egg
                                      </span>
                                    )}
                                    {reqDiamond > 0 && (
                                      <span
                                        className={`rounded-md border px-2 py-0.5 ${
                                          (save.inventory.diamondEggs ?? 0) >= reqDiamond
                                            ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                            : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                        }`}
                                      >
                                        {save.inventory.diamondEggs ?? 0}/{reqDiamond} Diamond Egg
                                      </span>
                                    )}
                                    {reqGold > 0 && (
                                      <span
                                        className={`rounded-md border px-2 py-0.5 ${
                                          (save.inventory.goldEggs ?? 0) >= reqGold
                                            ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                            : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                        }`}
                                      >
                                        {save.inventory.goldEggs ?? 0}/{reqGold} Golden Egg
                                      </span>
                                    )}
                                    {mask.requireRainbowBee && (
                                      <span
                                        className={`rounded-md border px-2 py-0.5 ${
                                          hasRainbowBee
                                            ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                            : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                        }`}
                                      >
                                        {hasRainbowBee ? '🌈 Rainbow Bee ✓' : '🌈 Rainbow Bee Gerekli'}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="mt-3.5">
                                  {equipped ? (
                                    <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                                      <Check className="h-4 w-4" />
                                      <span>Takıldı</span>
                                    </div>
                                  ) : owned ? (
                                    <button
                                      type="button"
                                      onClick={() => onEquipMask(mask.id)}
                                      className="w-full rounded-lg border-2 border-b-4 border-sky-900 bg-gradient-to-b from-sky-400 to-sky-600 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                                    >
                                      Tak
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={!canBuy}
                                      onClick={() => onBuyMask(mask.id)}
                                      className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                                    >
                                      Satın Al ({mask.priceHoney.toLocaleString('tr-TR')} Bal)
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    )}
                  </>
                )}
              </div>
            );
          })()}

          {shopTab === 'boots' && (
            <div className="space-y-4">
              <div className="rounded-xl border-2 border-[#14100c] bg-[#17120e] px-4 py-3 text-xs text-amber-100/85">
                <strong className="text-[#ffe259]">Ayakkabı Dükkanı:</strong> Yürüme hızı (+1 ile +5), renkli/genel polen ve çanta kapasitesi artışı sağlayan tüm ayakkabılar.
                <div className="mt-2 flex flex-wrap gap-3 font-mono-num text-[11px] font-extrabold">
                  <span className="text-amber-300">Treat: {save.inventory.treats.toLocaleString('tr-TR')}</span>
                  <span className="text-rose-400">Redberry: {save.inventory.redberries}</span>
                  <span className="text-sky-400">Blueberry: {save.inventory.blueberries}</span>
                  <span className="text-emerald-400">Greenberry: {save.inventory.greenberries}</span>
                  <span className="text-slate-100">Whiteberry: {save.inventory.whiteberries}</span>
                  <span className="text-purple-300">Blackberry: {save.inventory.blackberries}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {BOOTS_CATALOG.filter((b) => b.shopTier !== 'peak' && b.shopTab !== 'rainbow_tree').map((boot) => {
                  const owned = save.ownedBoots.includes(boot.id);
                  const equipped = save.bootsId === boot.id;
                  const hasHoney = save.honey >= boot.price;
                  const matEntries = Object.entries(boot.materials ?? {}) as Array<
                    [keyof NonNullable<typeof boot.materials>, number]
                  >;
                  const hasMaterials = matEntries.every(
                    ([k, req]) => (save.inventory[k] ?? 0) >= req,
                  );
                  const canBuy = hasHoney && hasMaterials;
                  return (
                    <div
                      key={boot.id}
                      className="bss-card-wood flex flex-col justify-between gap-3 p-3.5"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 bg-[#18130e] p-1.5 shadow-inner"
                          style={{ borderColor: boot.color }}
                        >
                          <BootVisualIcon bootId={boot.id} color={boot.color} className="h-9 w-9 drop-shadow" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-sm font-extrabold text-white truncate">
                              {boot.name}
                            </h3>
                            {boot.speedBonus > 0 && (
                              <span className="shrink-0 rounded border border-emerald-600/60 bg-[#17120e] px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold text-emerald-300">
                                +{boot.speedBonus} Hız
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-amber-100/85">
                            {boot.description}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5 font-mono-num text-[10px] font-extrabold">
                            <span
                              className={`rounded-md border px-2 py-0.5 ${
                                hasHoney
                                  ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]'
                                  : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                              }`}
                            >
                              {boot.price.toLocaleString('tr-TR')} Bal
                            </span>
                            {matEntries.map(([k, req]) => {
                              const cur = save.inventory[k] ?? 0;
                              const ok = cur >= req;
                              const matName =
                                boot.materialLabel?.split(' ').slice(1).join(' ') ?? k;
                              return (
                                <span
                                  key={k}
                                  className={`rounded-md border px-2 py-0.5 ${
                                    ok
                                      ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                      : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                  }`}
                                >
                                  {cur}/{req} {matName}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                      <div>
                        {equipped ? (
                          <div className="flex items-center justify-center gap-1 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                            <Check className="h-3.5 w-3.5" />
                            <span>Giyildi</span>
                          </div>
                        ) : owned ? (
                          <button
                            type="button"
                            onClick={() => onEquipBoots(boot.id)}
                            className="w-full rounded-lg border-2 border-b-4 border-sky-900 bg-gradient-to-b from-sky-400 to-sky-600 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                          >
                            Giy
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() => onBuyBoots(boot.id)}
                            className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 px-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                          >
                            Satın Al ({boot.price.toLocaleString('tr-TR')} Bal
                            {boot.materialLabel ? ` + ${boot.materialLabel}` : ''})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {shopTab === 'masks' && (
            <div className="space-y-4">
              <div className="rounded-xl border-2 border-[#14100c] bg-[#17120e] px-4 py-3 text-xs text-amber-100/85">
                <strong className="text-[#ffe259]">Endgame Maskeleri:</strong> Renkli tarlalardan ve böceklerden düşen berry tokenlerini toplayarak maskeleri üretebilirsin.
                <div className="mt-2 flex flex-wrap gap-3 font-mono-num text-[11px] font-extrabold">
                  <span className="text-rose-400">Redberry: {save.inventory.redberries}</span>
                  <span className="text-sky-400">Blueberry: {save.inventory.blueberries}</span>
                  <span className="text-purple-300">Blackberry: {save.inventory.blackberries}</span>
                  <span className="text-slate-100">Whiteberry: {save.inventory.whiteberries}</span>
                  <span className="text-emerald-400">Greenberry: {save.inventory.greenberries}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {MASK_CATALOG.filter((m) => (m.shopTab ?? 'masks') === 'masks').map((mask) => {
                  const owned = save.ownedMasks.includes(mask.id);
                  const equipped = save.maskId === mask.id;
                  const hasHoney = save.honey >= mask.priceHoney;
                  const berryEntries = Object.entries(mask.berries) as Array<
                    [keyof typeof mask.berries, number]
                  >;
                  const hasBerries = berryEntries.every(
                    ([k, req]) => (save.inventory[k] ?? 0) >= (req ?? 0),
                  );
                  const canBuy = hasHoney && hasBerries;
                  return (
                    <div
                      key={mask.id}
                      className="bss-card-wood flex flex-col justify-between p-4"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 p-1"
                            style={{
                              backgroundColor: '#18130e',
                              borderColor: mask.accentColor,
                            }}
                          >
                            <MaskVisualIcon maskId={mask.id} primaryColor={mask.primaryColor} accentColor={mask.accentColor} className="h-9 w-9" />
                          </div>
                          <div>
                            <h3 className="font-display text-base font-extrabold text-white">
                              {mask.name}
                            </h3>
                            <p className="text-[11px] font-semibold leading-snug text-amber-100/90">
                              {mask.description}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2 font-mono-num text-[11px] font-extrabold">
                          <span
                            className={`rounded-md border px-2 py-0.5 ${
                              hasHoney
                                ? 'border-amber-500/50 bg-[#17120e] text-[#ffe259]'
                                : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                            }`}
                          >
                            {mask.priceHoney.toLocaleString('tr-TR')} Bal
                          </span>
                          {berryEntries.map(([k, req]) => {
                            const cur = save.inventory[k] ?? 0;
                            const ok = cur >= req;
                            return (
                              <span
                                key={k}
                                className={`rounded-md border px-2 py-0.5 ${
                                  ok
                                    ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                    : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                }`}
                              >
                                {cur}/{req} {mask.berryLabel.split(' ').slice(1).join(' ')}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <div className="mt-3.5">
                        {equipped ? (
                          <div className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-700 bg-emerald-950/80 py-2 text-xs font-extrabold text-emerald-300">
                            <Check className="h-4 w-4" />
                            <span>Takıldı</span>
                          </div>
                        ) : owned ? (
                          <button
                            type="button"
                            onClick={() => onEquipMask(mask.id)}
                            className="w-full rounded-lg border-2 border-b-4 border-sky-900 bg-gradient-to-b from-sky-400 to-sky-600 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 active:translate-y-0.5 active:border-b-2 transition"
                          >
                            Tak
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() => onBuyMask(mask.id)}
                            className="w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                          >
                            Satın Al ({mask.priceHoney.toLocaleString('tr-TR')} Bal + {mask.berryLabel})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {shopTab === 'potions' && (() => {
            const locked = save.bees.length < 15;
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#14100c] bg-[#17120e] px-4 py-3">
                  <div>
                    <div className="font-display text-sm font-extrabold text-emerald-300">
                      Potion Crafter Machine
                    </div>
                    <div className="text-xs text-amber-100/80">
                      Renk iksirleri için <strong className="text-purple-300">25 Royal Jelly</strong> ve{' '}
                      <strong className="text-amber-200">35 ilgili renk meyve</strong> gerekir (10 dk · 1.20x Polen).{' '}
                      <strong className="text-pink-300">Super Potion</strong> ise 20 dk boyunca <strong>1.65x Polen &amp; 1.75x Depolama</strong> verir!
                    </div>
                  </div>
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold ${
                      locked
                        ? 'border-rose-700 bg-rose-950/70 text-rose-300'
                        : 'border-emerald-700 bg-emerald-950/70 text-emerald-300'
                    }`}
                  >
                    {locked ? `15 Arı Gerekli (${save.bees.length}/15)` : '15 Arı Bölgesi Açık'}
                  </span>
                  <div className="w-full mt-1.5 flex flex-wrap gap-3 font-mono-num text-[11px] font-extrabold pt-2 border-t border-[#2e261d]">
                    <span className="text-purple-300">Royal Jelly: {save.inventory.royalJellies}</span>
                    <span className="text-rose-400">Redberry: {save.inventory.redberries}</span>
                    <span className="text-sky-400">Blueberry: {save.inventory.blueberries}</span>
                    <span className="text-purple-300">Blackberry: {save.inventory.blackberries}</span>
                    <span className="text-slate-100">Whiteberry: {save.inventory.whiteberries}</span>
                    <span className="text-emerald-400">Greenberry: {save.inventory.greenberries}</span>
                  </div>
                </div>

                {locked ? (
                  <div className="rounded-xl border-[3px] border-rose-900 bg-[#18130e] p-6 text-center space-y-2">
                    <Lock className="mx-auto h-8 w-8 text-rose-400" />
                    <h3 className="font-display text-base font-extrabold text-white">
                      Potion Crafter Machine Kilitli
                    </h3>
                    <p className="mx-auto max-w-md text-xs leading-relaxed text-amber-100/80">
                      Bu simya makinesi <strong>15 Arı Bölgesi</strong> içerisindedir. Kovanına en az{' '}
                      <strong>15 arı</strong> eklediğinde tüm renk iksirlerini ve Super Potion’ı üretebilirsin.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {POTION_CATALOG.map((potion) => {
                      const iconId: BssItemIconId =
                        potion.id === 'red_potion'
                          ? 'redPotion'
                          : potion.id === 'blue_potion'
                            ? 'bluePotion'
                            : potion.id === 'black_potion'
                              ? 'blackPotion'
                              : potion.id === 'white_potion'
                                ? 'whitePotion'
                                : potion.id === 'super_potion'
                                  ? 'superPotion'
                                  : 'greenPotion';
                      const parsedQty = Math.max(
                        1,
                        Math.min(10_000, Math.floor(Number(potionQtys[potion.id] ?? '1') || 1)),
                      );
                      const curJelly = save.inventory.royalJellies;
                      const ownedCount = save.inventory[potion.invKey] ?? 0;
                      const reqJelly = potion.royalJellyCount * parsedQty;
                      const reqBerry = potion.berryCount * parsedQty;
                      const hasJelly = curJelly >= reqJelly;

                      const superReqs = [
                        { label: 'Redberry', cur: save.inventory.redberries, req: reqBerry },
                        { label: 'Blueberry', cur: save.inventory.blueberries, req: reqBerry },
                        { label: 'Blackberry', cur: save.inventory.blackberries, req: reqBerry },
                        { label: 'Whiteberry', cur: save.inventory.whiteberries, req: reqBerry },
                        { label: 'Greenberry', cur: save.inventory.greenberries, req: reqBerry },
                      ];

                      const curSingleBerry = potion.berryKey ? save.inventory[potion.berryKey] ?? 0 : 0;
                      const hasBerries = potion.isSuper
                        ? superReqs.every((b) => b.cur >= b.req)
                        : curSingleBerry >= reqBerry;
                      const canCraft = hasJelly && hasBerries;
                      return (
                        <div
                          key={potion.id}
                          className={`flex flex-col justify-between rounded-xl border-2 bg-[#2c241c] p-4 shadow ${
                            potion.isSuper ? 'border-pink-500 sm:col-span-2' : 'border-[#14100c]'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] bg-[#19140f]">
                                  <BssItemArt id={iconId} />
                                </div>
                                <div>
                                  <h3 className={`font-display text-base font-extrabold ${potion.isSuper ? 'text-pink-300' : 'text-white'}`}>
                                    {potion.name}
                                  </h3>
                                  <div className="text-[11px] font-extrabold text-emerald-300">
                                    {potion.isSuper ? '20 dk · 1.65x Tüm Polen & 1.75x Depolama' : `10 dk · 1.20x ${potion.colorLabel}`}
                                  </div>
                                </div>
                              </div>
                              <span className="shrink-0 rounded-md border border-[#14100c] bg-[#17120e] px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-[#ffe259]">
                                Çantada: {ownedCount}
                              </span>
                            </div>

                            <p className="mt-2 text-[11px] leading-snug text-amber-100/85">
                              {potion.description}
                            </p>

                            <div className="mt-2.5 flex flex-wrap gap-2 font-mono-num text-[11px] font-extrabold">
                              <span
                                className={`rounded-md border px-2 py-0.5 ${
                                  hasJelly
                                    ? 'border-purple-500/60 bg-[#17120e] text-purple-300'
                                    : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                }`}
                              >
                                {curJelly}/{reqJelly} Royal Jelly
                              </span>
                              {potion.isSuper ? (
                                superReqs.map((b) => (
                                  <span
                                    key={b.label}
                                    className={`rounded-md border px-2 py-0.5 ${
                                      b.cur >= b.req
                                        ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                        : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                    }`}
                                  >
                                    {b.cur}/{b.req} {b.label}
                                  </span>
                                ))
                              ) : (
                                <span
                                  className={`rounded-md border px-2 py-0.5 ${
                                    hasBerries
                                      ? 'border-emerald-600/60 bg-[#17120e] text-emerald-300'
                                      : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                                  }`}
                                >
                                  {curSingleBerry}/{reqBerry} {potion.berryLabel}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-3.5 flex items-center gap-2">
                            <input
                              type="number"
                              min={1}
                              max={10000}
                              value={potionQtys[potion.id] ?? '1'}
                              onChange={(e) =>
                                setPotionQtys((prev) => ({ ...prev, [potion.id]: e.target.value }))
                              }
                              aria-label={`${potion.name} adet`}
                              className="w-20 rounded-lg border-2 border-[#14100c] bg-[#17120e] px-2.5 py-2 text-center font-mono-num text-xs font-extrabold text-amber-100 focus:border-emerald-400 focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={!canCraft}
                              onClick={() => onCraftPotion(potion.id, parsedQty)}
                              className="flex-1 rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                            >
                              Üret ({parsedQty}x {potion.name})
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {shopTab === 'hive_selecter' && (() => {
            const locked = save.bees.length < 20;
            const activeColorDef = save.hiveColor
              ? HIVE_COLOR_CATALOG.find((c) => c.id === save.hiveColor)
              : undefined;
            const isFreePick = !save.hiveColor;
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#14100c] bg-[#17120e] px-4 py-3">
                  <div>
                    <div className="font-display text-sm font-extrabold text-pink-300">
                      Hive Selecter · Kovan Rengi Seçici
                    </div>
                    <div className="text-xs text-amber-100/85">
                      5 renkten birini seç: kovanın o renge bürünür ve o renk polenlerden{' '}
                      <strong className="text-emerald-300">+%50 daha fazla</strong> kazanırsın!
                    </div>
                  </div>
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold ${
                      locked
                        ? 'border-rose-700 bg-rose-950/70 text-rose-300'
                        : 'border-emerald-700 bg-emerald-950/70 text-emerald-300'
                    }`}
                  >
                    {locked ? `20 Arı Gerekli (${save.bees.length}/20)` : '20 Arı Bölgesi Açık'}
                  </span>
                  <div className="w-full mt-1.5 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#2e261d] text-xs font-extrabold">
                    {activeColorDef ? (
                      <span className="flex items-center gap-2 text-amber-100">
                        <span
                          className="inline-block h-3.5 w-3.5 rounded-sm border border-white/70"
                          style={{ backgroundColor: activeColorDef.primaryColor }}
                        />
                        Aktif Kovan: <strong className="text-white">{activeColorDef.name}</strong>{' '}
                        <span className="text-emerald-300">({activeColorDef.bonusLabel})</span>
                      </span>
                    ) : (
                      <span className="text-emerald-300">
                        🎁 1 Seferlik Ücretsiz Seçim Hakkın Hazır!
                      </span>
                    )}
                    <span className="font-mono-num text-yellow-300">
                      {isFreePick
                        ? 'İlk Seçim: BEDAVA'
                        : `Değişim Ücreti: ${HIVE_COLOR_CHANGE_TICKETS} 🎫 (Mevcut: ${save.inventory.tickets} 🎫)`}
                    </span>
                  </div>
                </div>

                {locked ? (
                  <div className="rounded-xl border-[3px] border-rose-900 bg-[#18130e] p-6 text-center space-y-2">
                    <Lock className="mx-auto h-8 w-8 text-rose-400" />
                    <h3 className="font-display text-base font-extrabold text-white">
                      Hive Selecter Kilitli
                    </h3>
                    <p className="mx-auto max-w-md text-xs leading-relaxed text-amber-100/80">
                      Bu makine <strong>20 Arı Bölgesi</strong> içerisindedir. Kovanına en az{' '}
                      <strong>20 arı</strong> ekleyip kapıdan geçtiğinde ücretsiz kovan rengini seçebilirsin.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                    {HIVE_COLOR_CATALOG.map((colorDef) => {
                      const isActive = save.hiveColor === colorDef.id;
                      const canAfford = isFreePick || save.inventory.tickets >= HIVE_COLOR_CHANGE_TICKETS;
                      const canSelect = !isActive && canAfford;
                      return (
                        <div
                          key={colorDef.id}
                          className={`flex flex-col justify-between rounded-xl border-2 p-4 shadow transition ${
                            isActive
                              ? 'border-emerald-400 bg-[#2f271e] ring-2 ring-emerald-400/40'
                              : 'border-[#14100c] bg-[#2c241c]'
                          }`}
                        >
                          <div>
                            {/* Mini Colored Hive Preview Card */}
                            <div
                              className="mb-3 flex h-16 items-center justify-center rounded-lg border-2"
                              style={{
                                backgroundColor: colorDef.deckOuter,
                                borderColor: colorDef.roofCap,
                              }}
                            >
                              <div
                                className="flex flex-col items-center rounded-md border-2 px-4 py-1.5 shadow"
                                style={{
                                  backgroundColor: colorDef.chassisInner,
                                  borderColor: colorDef.chassisOuter,
                                }}
                              >
                                <div
                                  className="mb-1 h-1.5 w-10 rounded-full"
                                  style={{ backgroundColor: colorDef.roofCap }}
                                />
                                <div className="flex gap-1">
                                  {[0, 1, 2].map((cell) => (
                                    <span
                                      key={cell}
                                      className="h-3 w-3 rounded-sm border"
                                      style={{
                                        backgroundColor: colorDef.emptyCell,
                                        borderColor: colorDef.unlockedBorder,
                                      }}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-base font-extrabold text-white">
                                {colorDef.label}
                              </h3>
                              {isActive && (
                                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300 border border-emerald-500/50">
                                  AKTİF
                                </span>
                              )}
                            </div>

                            <div className="mt-1 inline-block rounded-md border border-emerald-700/60 bg-[#17120e] px-2 py-0.5 text-[11px] font-extrabold text-emerald-300">
                              {colorDef.bonusLabel}
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={!canSelect}
                            onClick={() => onSelectHiveColor(colorDef.id)}
                            className={`mt-3.5 w-full rounded-lg border-2 border-b-4 py-2 text-xs font-extrabold transition ${
                              isActive
                                ? 'border-[#14100c] bg-[#19140f] text-emerald-300 cursor-default'
                                : canSelect
                                  ? isFreePick
                                    ? 'border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-[#052e16] hover:brightness-105 active:translate-y-0.5 active:border-b-2'
                                    : 'border-[#b45309] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] text-[#2b1603] hover:brightness-105 active:translate-y-0.5 active:border-b-2'
                                  : 'border-[#14100c] bg-[#19140f] text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {isActive
                              ? '✓ Seçili Kovan'
                              : isFreePick
                                ? 'Ücretsiz Seç (Bedava)'
                                : canAfford
                                  ? `Değiştir (${HIVE_COLOR_CHANGE_TICKETS} 🎫)`
                                  : `${HIVE_COLOR_CHANGE_TICKETS} 🎫 Gerekli`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {shopTab === 'dispenser' && (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-xl border-2 border-purple-700 bg-[#2c241c] p-4 shadow sm:col-span-2">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] bg-[#19140f]">
                    <BssItemArt id="royalJelly" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-extrabold text-purple-300">
                        Royal Jelly Dispenser ({getJellyPrice(save.jelliesBoughtCount ?? 0).toLocaleString('tr-TR')} Bal · Maks {JELLY_PRICE_CAP.toLocaleString('tr-TR')})
                      </h3>
                      <span className="rounded-md border border-[#14100c] bg-[#19140f] px-2.5 py-0.5 font-mono-num text-xs font-extrabold text-purple-200">
                        Sahip olunan: {save.inventory.royalJellies}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-amber-100/90">
                      Oranlar: <strong className="text-sky-300">%88 Rare</strong> ·{' '}
                      <strong className="text-purple-300">%9.45 Epic</strong> ·{' '}
                      <strong className="text-cyan-300">%2.5 Legendary</strong> ·{' '}
                      <strong className="text-amber-300">%0.048 Mythic</strong> ·{' '}
                      <strong className="text-rose-300">%0.002 Super</strong> ·{' '}
                      <strong className="text-yellow-300">%1 Yıldızlı (★)</strong>
                    </p>
                  </div>
                </div>
                {(() => {
                  const bought = save.jelliesBoughtCount ?? 0;
                  const jellyPrice1 = getJellyPrice(bought);
                  const jellyPrice5 = getBatchJellyPrice(bought, 5);
                  const jellyPrice10 = getBatchJellyPrice(bought, 10);
                  const jellyPrice100 = getBatchJellyPrice(bought, 100);
                  const customQty = Math.max(1, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Number(customJellyQty) || 1)));
                  const customCost = getBatchJellyPrice(bought, customQty);
                  const calcMaxJelly = () => getMaxJellyAffordable(save.honey, bought);
                  return (
                    <div className="mt-4 space-y-2.5">
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <button
                          type="button"
                          disabled={save.honey < jellyPrice1}
                          onClick={() => onBuyItem('royalJelly', 'honey')}
                          className="rounded-lg border-2 border-b-4 border-purple-950 bg-gradient-to-b from-purple-500 to-purple-700 py-2 px-2 text-xs font-extrabold text-white hover:brightness-110 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                        >
                          1x Al ({jellyPrice1.toLocaleString('tr-TR')} Bal)
                        </button>
                        <button
                          type="button"
                          disabled={save.honey < jellyPrice5}
                          onClick={() => onBuyItem('royalJelly5', 'honey')}
                          className="rounded-lg border-2 border-b-4 border-purple-950 bg-gradient-to-b from-purple-500 to-purple-700 py-2 px-2 text-xs font-extrabold text-white hover:brightness-110 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                        >
                          5x Al ({jellyPrice5.toLocaleString('tr-TR')} Bal)
                        </button>
                        <button
                          type="button"
                          disabled={save.honey < jellyPrice10}
                          onClick={() => onBuyItem('royalJelly10', 'honey')}
                          className="rounded-lg border-2 border-b-4 border-purple-950 bg-gradient-to-b from-purple-500 to-purple-700 py-2 px-2 text-xs font-extrabold text-white hover:brightness-110 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                        >
                          10x Al ({jellyPrice10.toLocaleString('tr-TR')} Bal)
                        </button>
                        <button
                          type="button"
                          disabled={save.honey < jellyPrice100}
                          onClick={() => onBuyItem('royalJelly100', 'honey')}
                          className="rounded-lg border-2 border-b-4 border-purple-950 bg-gradient-to-b from-fuchsia-500 to-purple-700 py-2 px-2 text-xs font-extrabold text-white hover:brightness-110 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                        >
                          100x Al ({jellyPrice100.toLocaleString('tr-TR')} Bal)
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-purple-500/40 bg-[#19140f] p-2">
                        <span className="text-[11px] font-extrabold text-purple-200 px-1">Özel Adet:</span>
                        <input
                          type="number"
                          min={1}
                          value={customJellyQty}
                          onChange={(e) => setCustomJellyQty(e.target.value)}
                          aria-label="Özel Royal Jelly miktarı"
                          className="w-24 rounded-md border-2 border-[#14100c] bg-[#2c241c] px-2.5 py-1.5 font-mono-num text-xs font-extrabold text-white focus:border-purple-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setCustomJellyQty(String(calcMaxJelly()))}
                          className="rounded-md border border-purple-500/60 bg-purple-950/60 px-2.5 py-1.5 text-[11px] font-extrabold text-purple-200 hover:brightness-125"
                        >
                          Max
                        </button>
                        <button
                          type="button"
                          disabled={save.honey < customCost}
                          onClick={() => onBuyItem('royalJellyCustom', 'honey', customQty)}
                          className="flex-1 min-w-[160px] rounded-lg border-2 border-b-4 border-purple-950 bg-gradient-to-b from-purple-400 to-purple-700 py-1.5 px-3 text-xs font-extrabold text-white hover:brightness-110 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                        >
                          {customQty.toLocaleString('tr-TR')}x Al ({customCost.toLocaleString('tr-TR')} Bal)
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="flex flex-col justify-between rounded-xl border-2 border-[#14100c] bg-[#2c241c] p-4 shadow">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] bg-[#19140f]">
                    <BssItemArt id="basicEgg" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-extrabold text-[#ffe259]">
                      Temel Arı Yumurtası
                    </h3>
                    <p className="mt-0.5 text-xs text-amber-100/80">
                      Sadece Basic Bee çıkarır; fiyatı her alımda 1.5x artar (Maks 1B Bal). Sahip olunan: {save.inventory.basicEggs}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={save.honey < basicEggPrice}
                  onClick={() => onBuyItem('basicEgg', 'honey')}
                  className="mt-4 w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                >
                  Satın Al ({basicEggPrice.toLocaleString('tr-TR')} Bal)
                </button>
              </div>

              {save.unlockedSlots < 25 && (
                <div className="flex flex-col justify-between rounded-xl border-2 border-[#14100c] bg-[#2c241c] p-4 shadow">
                  <div>
                    <h3 className="font-display text-base font-extrabold text-amber-200">
                      Ek Kovan Yuvası ({save.unlockedSlots}/25)
                    </h3>
                    <p className="mt-1 text-xs text-amber-100/80">
                      Ekstra kovan yuvası açarak sürünü büyüt.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={save.honey < slotPrice}
                    onClick={() => onBuyItem('slot', 'honey')}
                    className="mt-4 w-full rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                  >
                    Yuva Aç ({slotPrice.toLocaleString('tr-TR')} Bal)
                  </button>
                </div>
              )}

              <div className="flex flex-col justify-between rounded-xl border-2 border-[#14100c] bg-[#2c241c] p-4 shadow sm:col-span-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] bg-[#19140f]">
                    <BssItemArt id="treat" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-extrabold text-orange-300">
                      Ödül Bisküvisi Paketleri ({getSingleTreatPrice(save.treatsBoughtCount ?? 0).toLocaleString('tr-TR')} Bal / Bisküvi · Maks {TREAT_PRICE_CAP.toLocaleString('tr-TR')} · +10 TP)
                    </h3>
                    <p className="mt-0.5 text-xs text-amber-100/80">
                      Arılarına seviye atlatır. Sahip olunan:{' '}
                      <span className="font-mono-num font-extrabold text-orange-200">
                        {save.inventory.treats.toLocaleString('tr-TR')}
                      </span>
                    </p>
                  </div>
                </div>
                  {(() => {
                    const bought = save.treatsBoughtCount ?? 0;
                    const cost10 = getBatchTreatPrice(bought, 10);
                    const cost100 = getBatchTreatPrice(bought, 100);
                    const cost1000 = getBatchTreatPrice(bought, 1000);
                    const customQty = Math.max(1, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Number(customTreatQty) || 1)));
                    const customCost = getBatchTreatPrice(bought, customQty);
                    const calcMaxTreats = () => getMaxTreatsAffordable(save.honey, bought);
                    return (
                      <div className="mt-4 space-y-2.5">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <button
                            type="button"
                            disabled={save.honey < cost10}
                            onClick={() => onBuyItem('treats10', 'honey')}
                            className="rounded-lg border-2 border-b-4 border-[#9a3412] bg-gradient-to-b from-orange-400 to-orange-600 py-2 text-xs font-extrabold text-[#2b1603] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                          >
                            10x Al ({cost10.toLocaleString('tr-TR')} Bal)
                          </button>
                          <button
                            type="button"
                            disabled={save.honey < cost100}
                            onClick={() => onBuyItem('treats100', 'honey')}
                            className="rounded-lg border-2 border-b-4 border-[#9a3412] bg-gradient-to-b from-orange-400 to-orange-600 py-2 text-xs font-extrabold text-[#2b1603] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                          >
                            100x Al ({cost100.toLocaleString('tr-TR')} Bal)
                          </button>
                          <button
                            type="button"
                            disabled={save.honey < cost1000}
                            onClick={() => onBuyItem('treats1000', 'honey')}
                            className="rounded-lg border-2 border-b-4 border-[#9a3412] bg-gradient-to-b from-orange-400 to-orange-600 py-2 text-xs font-extrabold text-[#2b1603] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                          >
                            1.000x Al ({cost1000.toLocaleString('tr-TR')} Bal)
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-orange-500/40 bg-[#19140f] p-2">
                          <span className="text-[11px] font-extrabold text-orange-200 px-1">Özel Adet:</span>
                          <input
                            type="number"
                            min={1}
                            value={customTreatQty}
                            onChange={(e) => setCustomTreatQty(e.target.value)}
                            aria-label="Özel Treat miktarı"
                            className="w-28 rounded-md border-2 border-[#14100c] bg-[#2c241c] px-2.5 py-1.5 font-mono-num text-xs font-extrabold text-white focus:border-orange-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setCustomTreatQty(String(calcMaxTreats()))}
                            className="rounded-md border border-orange-500/60 bg-orange-950/60 px-2.5 py-1.5 text-[11px] font-extrabold text-orange-200 hover:brightness-125"
                          >
                            Max
                          </button>
                          <button
                            type="button"
                            disabled={save.honey < customCost}
                            onClick={() => onBuyItem('treatsCustom', 'honey', customQty)}
                            className="flex-1 min-w-[160px] rounded-lg border-2 border-b-4 border-[#9a3412] bg-gradient-to-b from-orange-400 to-orange-600 py-1.5 px-3 text-xs font-extrabold text-[#2b1603] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                          >
                            {customQty.toLocaleString('tr-TR')}x Al ({customCost.toLocaleString('tr-TR')} Bal)
                          </button>
                        </div>
                      </div>
                    );
                  })()}
              </div>
              <div className="sm:col-span-2 pt-2">
                <div className="mb-3 flex items-center justify-between rounded-xl border-2 border-[#14100c] bg-[#17120e] px-4 py-2.5">
                  <span className="font-display text-xs font-extrabold uppercase tracking-wide text-yellow-300">
                    Bilet Çadırı (Tickets)
                  </span>
                  <span className="font-mono-num text-xs font-extrabold text-yellow-200">
                    Biletin: {save.inventory.tickets} 🎫
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="flex flex-col justify-between rounded-xl border-2 border-[#14100c] bg-[#2c241c] p-4 shadow">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] bg-[#19140f]">
                        <BssItemArt id="silverEgg" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-extrabold text-slate-200">Gümüş Yumurta</h3>
                        <p className="mt-0.5 text-xs text-amber-100/80">%90 Epic · %10 Legendary arı verir.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={save.inventory.tickets < 75}
                      onClick={() => onBuyItem('silverEgg', 'tickets')}
                      className="mt-4 w-full rounded-lg border-2 border-b-4 border-slate-600 bg-gradient-to-b from-slate-200 to-slate-400 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                    >
                      75 Bilet ile Al
                    </button>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border-2 border-[#14100c] bg-[#2c241c] p-4 shadow">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] bg-[#19140f]">
                        <BssItemArt id="goldEgg" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-extrabold text-yellow-300">Altın Yumurta</h3>
                        <p className="mt-0.5 text-xs text-amber-100/80">%99.6 Legendary · %0.4 Mythic arı şansı!</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={save.inventory.tickets < 175}
                      onClick={() => onBuyItem('goldEgg', 'tickets')}
                      className="mt-4 w-full rounded-lg border-2 border-b-4 border-yellow-800 bg-gradient-to-b from-yellow-300 to-yellow-500 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                    >
                      175 Bilet ile Al
                    </button>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border-2 border-[#14100c] bg-[#2c241c] p-4 shadow">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] bg-[#19140f]">
                        <BssItemArt id="diamondEgg" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-extrabold text-sky-300">Elmas Yumurta</h3>
                        <p className="mt-0.5 text-xs text-amber-100/80">%50 Legendary · %50 Mythic arı verir!</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={save.inventory.tickets < 400}
                      onClick={() => onBuyItem('diamondEgg', 'tickets')}
                      className="mt-4 w-full rounded-lg border-2 border-b-4 border-sky-800 bg-gradient-to-b from-sky-300 to-sky-500 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                    >
                      400 Bilet ile Al
                    </button>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border-2 border-rose-500/80 bg-[#2c241c] p-4 shadow">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-rose-400 bg-[#19140f]">
                        <BssItemArt id="superEgg" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-extrabold text-rose-300">Super Yumurta</h3>
                        <p className="mt-0.5 text-xs text-amber-100/80">%100 garantili Super arı (TV / Demon / Flower Bee) çıkarır!</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={save.inventory.tickets < 750}
                      onClick={() => onBuyItem('superEgg', 'tickets')}
                      className="mt-4 w-full rounded-lg border-2 border-b-4 border-rose-900 bg-gradient-to-b from-rose-400 to-rose-600 py-2 text-xs font-extrabold text-white hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                    >
                      750 Bilet ile Al
                    </button>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border-2 border-[#14100c] bg-[#2c241c] p-4 shadow sm:col-span-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 border-[#14100c] bg-[#19140f]">
                        <BssItemArt id="starTreat" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-extrabold text-yellow-300">Yıldız Bisküvisi (★)</h3>
                        <p className="mt-0.5 text-xs text-amber-100/80">Seçilen arıyı kalıcı Yıldızlı (Star Bee) yapar ve arının özel yıldızlı bonusunu açar.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={save.inventory.tickets < 1000}
                      onClick={() => onBuyItem('starTreat', 'tickets')}
                      className="mt-4 w-full rounded-lg border-2 border-b-4 border-yellow-800 bg-gradient-to-b from-yellow-300 to-yellow-500 py-2 text-xs font-extrabold text-slate-950 hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                    >
                      1.000 Bilet ile Al
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {shopTab === 'slot_machine' && (() => {
            const locked = save.bees.length < 15;
            const maxed = save.unlockedSlots >= MAX_TOTAL_SLOTS;
            const nextPrice = getSlotPrice(save.unlockedSlots);
            const canBuySlot = !locked && !maxed && save.honey >= nextPrice;
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#14100c] bg-[#17120e] px-4 py-3">
                  <div>
                    <div className="font-display text-sm font-extrabold text-amber-300">
                      Slot Yükseltme Makinesi (25 → 40 Petek)
                    </div>
                    <div className="text-xs text-amber-100/80">
                      15 Arı Bölgesindeki bu makineyle kovanına 15 ekstra petek ekleyerek toplam kapasiteni 40 arıya çıkarabilirsin.
                    </div>
                  </div>
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold ${
                      locked
                        ? 'border-rose-700 bg-rose-950/70 text-rose-300'
                        : 'border-emerald-700 bg-emerald-950/70 text-emerald-300'
                    }`}
                  >
                    {locked ? `15 Arı Gerekli (${save.bees.length}/15)` : `${save.unlockedSlots}/${MAX_TOTAL_SLOTS} Petek Açık`}
                  </span>
                </div>

                {locked ? (
                  <div className="rounded-xl border-[3px] border-rose-900 bg-[#18130e] p-6 text-center space-y-2">
                    <Lock className="mx-auto h-8 w-8 text-rose-400" />
                    <h3 className="font-display text-base font-extrabold text-white">
                      Slot Yükseltme Makinesi Kilitli
                    </h3>
                    <p className="mx-auto max-w-md text-xs leading-relaxed text-amber-100/80">
                      Bu makine <strong>15 Arı Bölgesi</strong> içerisindedir. Kovanına en az <strong>15 arı</strong> eklediğinde 26–40 arası ekstra petekleri satın alabilirsin.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl border-2 border-amber-500/60 bg-[#2c241c] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <div className="font-display text-base font-extrabold text-[#ffe259]">
                          {maxed
                            ? 'Tüm 40 Petek Açıldı!'
                            : save.unlockedSlots < 25
                              ? `Önce Temel Petekleri Tamamla (${save.unlockedSlots}/25)`
                              : `Sonraki Petek: #${save.unlockedSlots + 1}`}
                        </div>
                        <p className="text-xs text-amber-100/80 mt-0.5">
                          {maxed
                            ? 'Maksimum 40 kovan yuvasına ulaştın!'
                            : `Gereken Bal: ${nextPrice.toLocaleString('tr-TR')}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!canBuySlot}
                        onClick={() => onBuyItem('slot', 'honey')}
                        className="w-full sm:w-auto rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-6 py-2.5 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                      >
                        {maxed ? 'Maksimum (40/40)' : `Petek #${save.unlockedSlots + 1} Aç (${nextPrice.toLocaleString('tr-TR')} Bal)`}
                      </button>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {EXTRA_SLOT_PRICES.map((price, idx) => {
                        const slotNum = 26 + idx;
                        const unlocked = save.unlockedSlots >= slotNum;
                        const isNext = save.unlockedSlots === slotNum - 1;
                        return (
                          <div
                            key={slotNum}
                            className={`rounded-lg border-2 px-2.5 py-2 text-center font-mono-num ${
                              unlocked
                                ? 'border-emerald-600/70 bg-emerald-950/40 text-emerald-300'
                                : isNext
                                  ? 'border-amber-400 bg-amber-950/40 text-[#ffe259]'
                                  : 'border-[#14100c] bg-[#18130e] text-amber-100/70'
                            }`}
                          >
                            <div className="text-[10px] font-extrabold">{idx + 1}. Ek (#{slotNum})</div>
                            <div className="text-xs font-extrabold mt-0.5">
                              {unlocked
                                ? '✓ Açık'
                                : price >= 1_000_000_000
                                  ? `${(price / 1_000_000_000).toFixed(price % 1_000_000_000 === 0 ? 0 : 1)}B`
                                  : `${Math.round(price / 1_000_000)}M`}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {shopTab === 'instant_converter' && (() => {
            const locked = save.bees.length < 25;
            const craftedCount = save.instantConvertersCraftedCount ?? 0;
            const unitCost = getInstantConverterSingleCost(craftedCount);
            const isAtCap = craftedCount >= INSTANT_CONVERTER_CAP_COUNT;
            const parsedQty = Math.max(1, Math.min(1_000_000, Math.floor(Number(customConverterQty) || 1)));
            const { royalJellies: reqJelly, treats: reqTreats } = getInstantConverterBatchCost(
              craftedCount,
              parsedQty,
            );
            const curJelly = save.inventory.royalJellies;
            const curTreats = save.inventory.treats;
            const hasJelly = Number.isFinite(reqJelly) && curJelly >= reqJelly;
            const hasTreats = Number.isFinite(reqTreats) && curTreats >= reqTreats;
            const canCraft = !locked && hasJelly && hasTreats;
            const maxCraftable = Math.min(
              1_000_000,
              getMaxInstantConvertersAffordable(curJelly, curTreats, craftedCount),
            );
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#14100c] bg-[#17120e] px-4 py-3">
                  <div>
                    <div className="font-display text-sm font-extrabold text-cyan-300">
                      Instant Converter Üreticisi (25 Arı Bölgesi)
                    </div>
                    <div className="text-xs text-amber-100/80">
                      Ürettikçe maliyeti artar; {INSTANT_CONVERTER_CAP_COUNT} üretimden sonra tanesi{' '}
                      <strong className="text-orange-300">
                        {INSTANT_CONVERTER_CAP_TREATS.toLocaleString('tr-TR')} Treat
                      </strong>{' '}
                      +{' '}
                      <strong className="text-purple-300">
                        {INSTANT_CONVERTER_CAP_JELLY.toLocaleString('tr-TR')} Royal Jelly
                      </strong>{' '}
                      olur.
                    </div>
                  </div>
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold ${
                      locked
                        ? 'border-rose-700 bg-rose-950/70 text-rose-300'
                        : 'border-emerald-700 bg-emerald-950/70 text-emerald-300'
                    }`}
                  >
                    {locked ? `25 Arı Gerekli (${save.bees.length}/25)` : '25 Arı Bölgesi Açık'}
                  </span>
                </div>

                {locked ? (
                  <div className="rounded-xl border-[3px] border-rose-900 bg-[#18130e] p-6 text-center space-y-2">
                    <Lock className="mx-auto h-8 w-8 text-rose-400" />
                    <h3 className="font-display text-base font-extrabold text-white">
                      Instant Converter Kilitli
                    </h3>
                    <p className="mx-auto max-w-md text-xs leading-relaxed text-amber-100/80">
                      Bu üretim istasyonu <strong>25 Arı Bölgesi</strong> içerisindedir. Kovanına en az <strong>25 arı</strong> eklediğinde üretebilirsin.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border-2 border-cyan-500/70 bg-[#2c241c] p-5 shadow space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-[#14100c] bg-[#19140f]">
                          <BssItemArt id="instantConverter" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-extrabold text-cyan-300">
                              Instant Converter
                            </h3>
                            <span
                              className={`rounded-md border px-2 py-0.5 font-mono-num text-[10px] font-extrabold ${
                                isAtCap
                                  ? 'border-rose-500/70 bg-rose-950/60 text-rose-200'
                                  : 'border-cyan-500/60 bg-cyan-950/50 text-cyan-200'
                              }`}
                            >
                              {isAtCap
                                ? `Maks Maliyet (${craftedCount} üretildi)`
                                : `Üretilen: ${craftedCount}/${INSTANT_CONVERTER_CAP_COUNT}`}
                            </span>
                          </div>
                          <p className="text-xs text-amber-100/85 mt-0.5">
                            Kullanıldığında çantadaki ve bekleyen tüm poleni anında bala dönüştürür.
                          </p>
                          <div className="mt-1 font-mono-num text-[11px] font-bold text-amber-200/90">
                            Sonraki 1x Maliyet: {unitCost.royalJellies.toLocaleString('tr-TR')} Royal Jelly ·{' '}
                            {unitCost.treats.toLocaleString('tr-TR')} Treat
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-[#14100c] bg-[#17120e] px-2.5 py-1 font-mono-num text-xs font-extrabold text-[#ffe259]">
                        Çantada: {save.inventory.instantConverters ?? 0}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2.5 font-mono-num text-xs font-extrabold">
                      <span
                        className={`rounded-md border px-2.5 py-1 ${
                          hasJelly
                            ? 'border-purple-500/60 bg-[#17120e] text-purple-300'
                            : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                        }`}
                      >
                        {curJelly.toLocaleString('tr-TR')} / {reqJelly.toLocaleString('tr-TR')} Royal Jelly
                      </span>
                      <span
                        className={`rounded-md border px-2.5 py-1 ${
                          hasTreats
                            ? 'border-orange-500/60 bg-[#17120e] text-orange-300'
                            : 'border-rose-700/60 bg-[#17120e] text-rose-300'
                        }`}
                      >
                        {curTreats.toLocaleString('tr-TR')} / {reqTreats.toLocaleString('tr-TR')} Treat
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={1000000}
                        value={customConverterQty}
                        onChange={(e) => setCustomConverterQty(e.target.value)}
                        aria-label="Instant Converter üretim adedi"
                        className="w-24 rounded-lg border-2 border-[#14100c] bg-[#17120e] px-2.5 py-2.5 text-center font-mono-num text-xs font-extrabold text-cyan-100 focus:border-cyan-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setCustomConverterQty(String(maxCraftable))}
                        className="rounded-lg border border-cyan-500/60 bg-cyan-950/60 px-3 py-2.5 text-xs font-extrabold text-cyan-200 hover:brightness-125"
                      >
                        Max
                      </button>
                      <button
                        type="button"
                        disabled={!canCraft}
                        onClick={() => onCraftInstantConverter(parsedQty)}
                        className="flex-1 rounded-lg border-2 border-b-4 border-cyan-900 bg-gradient-to-b from-cyan-400 to-sky-600 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                      >
                        Üret ({parsedQty.toLocaleString('tr-TR')}x Instant Converter)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {shopTab === 'berry_machine' && (() => {
            const locked = save.bees.length < 30;
            const berryTypes: Array<{
              key: BerryInventoryKey;
              icon: BssItemIconId;
              label: string;
              textClass: string;
            }> = [
              { key: 'redberries', icon: 'redberry', label: 'Redberry', textClass: 'text-rose-300' },
              { key: 'blueberries', icon: 'blueberry', label: 'Blueberry', textClass: 'text-sky-300' },
              { key: 'blackberries', icon: 'blackberry', label: 'Blackberry', textClass: 'text-purple-300' },
              { key: 'whiteberries', icon: 'whiteberry', label: 'Whiteberry', textClass: 'text-slate-100' },
              { key: 'greenberries', icon: 'greenberry', label: 'Greenberry', textClass: 'text-emerald-300' },
            ];
            const safeAmt = Math.max(1, Math.min(1000, Math.floor(Number(berryQty) || 1)));
            const ownedFrom = save.inventory[berryFromKey] ?? 0;
            const hasTickets = (save.inventory.tickets ?? 0) >= 5;
            const hasBerries = ownedFrom >= safeAmt;
            const validPair = berryFromKey !== berryToKey;
            const canConvert = !locked && validPair && hasTickets && hasBerries;
            const maxConvert = Math.max(1, Math.min(1000, ownedFrom));

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#14100c] bg-[#17120e] px-4 py-3">
                  <div>
                    <div className="font-display text-sm font-extrabold text-emerald-300">
                      Berry Machine (30 Arı Bölgesi)
                    </div>
                    <div className="text-xs text-amber-100/80">
                      Bir meyve türünü diğer herhangi bir meyve türüne 1:1 dönüştür! Maks 1.000 meyve/işlem · Ücret:{' '}
                      <strong className="text-yellow-300">5 Bilet</strong>
                    </div>
                  </div>
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold ${
                      locked
                        ? 'border-rose-700 bg-rose-950/70 text-rose-300'
                        : 'border-emerald-700 bg-emerald-950/70 text-emerald-300'
                    }`}
                  >
                    {locked ? `30 Arı Gerekli (${save.bees.length}/30)` : '30 Arı Bölgesi Açık'}
                  </span>
                </div>

                {locked ? (
                  <div className="rounded-xl border-[3px] border-rose-900 bg-[#18130e] p-6 text-center space-y-2">
                    <Lock className="mx-auto h-8 w-8 text-rose-400" />
                    <h3 className="font-display text-base font-extrabold text-white">
                      Berry Machine Kilitli
                    </h3>
                    <p className="mx-auto max-w-md text-xs leading-relaxed text-amber-100/80">
                      Bu makine <strong>30 Arı Bölgesi</strong> içerisindedir. Kovanına en az{' '}
                      <strong>30 arı</strong> ekleyip kuzey zirvesine ulaştığında meyve dönüştürebilirsin.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border-2 border-emerald-500/70 bg-[#2c241c] p-4 shadow space-y-4">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {berryTypes.map((bt) => (
                        <div
                          key={bt.key}
                          className="flex items-center gap-2 rounded-lg border border-[#14100c] bg-[#17120e] px-2.5 py-1.5"
                        >
                          <div className="scale-75 -mx-1">
                            <BssItemArt id={bt.icon} />
                          </div>
                          <div className="min-w-0">
                            <div className={`truncate text-[10px] font-extrabold ${bt.textClass}`}>
                              {bt.label}
                            </div>
                            <div className="font-mono-num text-xs font-extrabold text-white">
                              {(save.inventory[bt.key] ?? 0).toLocaleString('tr-TR')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-[#14100c] bg-[#17120e] p-3 space-y-2">
                        <div className="text-[11px] font-extrabold uppercase tracking-wide text-amber-300">
                          Kaynak Meyve (Verilecek)
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {berryTypes.map((bt) => {
                            const selected = berryFromKey === bt.key;
                            return (
                              <button
                                key={bt.key}
                                type="button"
                                onClick={() => {
                                  setBerryFromKey(bt.key);
                                  if (bt.key === berryToKey) {
                                    const alt = berryTypes.find((x) => x.key !== bt.key);
                                    if (alt) setBerryToKey(alt.key);
                                  }
                                }}
                                className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs font-extrabold transition ${
                                  selected
                                    ? 'border-amber-400 bg-amber-950/50 text-white'
                                    : 'border-[#2e261d] bg-[#241c15] text-amber-100/80 hover:brightness-110'
                                }`}
                              >
                                <span className={bt.textClass}>{bt.label}</span>
                                <span className="font-mono-num text-[11px] text-amber-200">
                                  {(save.inventory[bt.key] ?? 0).toLocaleString('tr-TR')}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-lg border border-[#14100c] bg-[#17120e] p-3 space-y-2">
                        <div className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-300">
                          Hedef Meyve (Alınacak)
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {berryTypes.map((bt) => {
                            const selected = berryToKey === bt.key;
                            const sameAsSource = berryFromKey === bt.key;
                            return (
                              <button
                                key={bt.key}
                                type="button"
                                disabled={sameAsSource}
                                onClick={() => setBerryToKey(bt.key)}
                                className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs font-extrabold transition ${
                                  sameAsSource
                                    ? 'border-[#1f1914] bg-[#14100c] text-slate-600 cursor-not-allowed'
                                    : selected
                                      ? 'border-emerald-400 bg-emerald-950/50 text-white'
                                      : 'border-[#2e261d] bg-[#241c15] text-amber-100/80 hover:brightness-110'
                                }`}
                              >
                                <span className={sameAsSource ? 'text-slate-600' : bt.textClass}>
                                  {bt.label}
                                </span>
                                <span className="font-mono-num text-[11px] text-amber-200">
                                  {(save.inventory[bt.key] ?? 0).toLocaleString('tr-TR')}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#14100c] bg-[#17120e] p-2.5">
                      <span className="text-[11px] font-extrabold text-amber-200 px-1">Miktar (1-1.000):</span>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={berryQty}
                        onChange={(e) => setBerryQty(e.target.value)}
                        aria-label="Dönüştürülecek meyve miktarı"
                        className="w-24 rounded-md border-2 border-[#14100c] bg-[#2c241c] px-2.5 py-1.5 font-mono-num text-xs font-extrabold text-white focus:border-emerald-400 focus:outline-none"
                      />
                      {[10, 100, 500].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setBerryQty(String(preset))}
                          className="rounded-md border border-emerald-600/50 bg-emerald-950/50 px-2 py-1.5 text-[11px] font-extrabold text-emerald-200 hover:brightness-125"
                        >
                          {preset}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setBerryQty(String(maxConvert))}
                        className="rounded-md border border-amber-500/60 bg-amber-950/60 px-2.5 py-1.5 text-[11px] font-extrabold text-amber-200 hover:brightness-125"
                      >
                        Max ({maxConvert})
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                      <span className={hasBerries ? 'text-emerald-300' : 'text-rose-400'}>
                        Maliyet: {safeAmt.toLocaleString('tr-TR')}{' '}
                        {berryTypes.find((b) => b.key === berryFromKey)?.label} +{' '}
                        <span className={hasTickets ? 'text-yellow-300' : 'text-rose-400'}>
                          5 🎫 (Mevcut: {save.inventory.tickets})
                        </span>
                      </span>
                      <button
                        type="button"
                        disabled={!canConvert}
                        onClick={() => onConvertBerries(berryFromKey, berryToKey, safeAmt)}
                        className="w-full sm:w-auto rounded-lg border-2 border-b-4 border-[#15803d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-5 py-2.5 text-xs font-extrabold text-[#052e16] hover:brightness-105 disabled:border-[#14100c] disabled:from-[#19140f] disabled:to-[#19140f] disabled:text-slate-500 active:translate-y-0.5 active:border-b-2 transition"
                      >
                        Dönüştür ({safeAmt.toLocaleString('tr-TR')}x · 5 🎫)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

function questReadyToText(accepted: boolean, complete: boolean): boolean {
  return !accepted || complete;
}

export interface RoyalJellyRevealData {
  beeUid: string;
  slotIndex: number;
  speciesId: string;
  gifted: boolean;
  rollCount: number;
  isAutoRolling?: boolean;
  autoRollsSpent?: number;
  stoppedByMatch?: boolean;
  outOfJellies?: boolean;
}

interface RoyalJellyRevealModalProps {
  reveal: RoyalJellyRevealData | null;
  royalJellies: number;
  autoJellySummary: string | null;
  onReroll: (beeUid: string) => void;
  onStopAutoRoll: () => void;
  onSkipAutoRoll: () => void;
  onOpenSettings: () => void;
  onClose: () => void;
}

export const RoyalJellyRevealModal: React.FC<RoyalJellyRevealModalProps> = ({
  reveal,
  royalJellies,
  autoJellySummary,
  onReroll,
  onStopAutoRoll,
  onSkipAutoRoll,
  onOpenSettings,
  onClose,
}) => {
  if (!reveal) return null;

  const sp = BEE_CATALOG[reveal.speciesId] ?? BEE_CATALOG.basic;
  const rs = getRarityStyle(sp.rarity);
  const hasJellies = royalJellies > 0;
  const isRainbow = sp.rarity === 'Rainbow';
  const isSuper = sp.rarity === 'Super';
  const isMythic = sp.rarity === 'Mythic';
  const isLegendary = sp.rarity === 'Legendary';
  const isAutoRolling = Boolean(reveal.isAutoRolling);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1.5px]"
      onClick={onClose}
    >
      <div
        key={reveal.beeUid}
        onClick={(e) => e.stopPropagation()}
        className={`animate-jelly-pop w-full max-w-sm overflow-hidden rounded-3xl border-[4px] border-[#14100c] bss-wood-frame text-amber-50 ${
          reveal.gifted
            ? 'ring-4 ring-yellow-300/80'
            : isRainbow
              ? 'ring-4 ring-cyan-300/90'
              : isSuper
                ? 'ring-4 ring-rose-400/85'
                : isMythic
                  ? 'ring-4 ring-amber-400/75'
                  : isLegendary
                    ? 'ring-4 ring-cyan-400/70'
                    : ''
        }`}
      >
        {/* Top Ribbon */}
        <div className="bss-gloss flex items-center justify-between border-b-[3.5px] border-[#14100c] bg-gradient-to-b from-[#c084fc] via-[#a855f7] to-[#7e22ce] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="text-base leading-none">🧪</span>
            <span className="font-display text-sm font-bold text-white bss-cartoon-stroke-sm">
              Kraliyet Jölesi · Petek #{reveal.slotIndex + 1}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="bss-gloss flex h-7 w-7 items-center justify-center rounded-xl border-2 border-b-[4px] border-[#14100c] bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow hover:brightness-110 active:translate-y-0.5 active:border-b-2 transition"
          >
            <X className="h-3.5 w-3.5 stroke-[3]" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {/* Active Auto-Jelly Strip */}
          <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#14100c] bg-purple-950/55 px-2.5 py-1.5 text-[10.5px]">
            <div className="truncate font-bold text-purple-200">
              {autoJellySummary ? `⚙️ Oto Hedef: ${autoJellySummary}` : '⚙️ Oto Jöle: Kapalı'}
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="shrink-0 rounded-lg border border-purple-400/60 bg-purple-800/80 px-2 py-0.5 text-[10px] font-extrabold text-white hover:brightness-110"
            >
              Ayarlar
            </button>
          </div>

          {isAutoRolling && (
            <div className="rounded-xl border-2 border-[#14100c] bg-amber-900/70 px-3 py-1.5 text-center font-display text-xs font-bold text-[#ffe259] bss-cartoon-stroke-sm">
              Oto Jöle Aranıyor... ({reveal.autoRollsSpent ?? 0} Jöle harcandı)
            </div>
          )}

          {!isAutoRolling && (reveal.autoRollsSpent ?? 0) > 1 && (
            <div
              className={`rounded-lg border px-3 py-1.5 text-center text-[11px] font-extrabold ${
                reveal.stoppedByMatch
                  ? 'border-emerald-400/60 bg-emerald-950/50 text-emerald-200'
                  : reveal.outOfJellies
                    ? 'border-rose-500/60 bg-rose-950/50 text-rose-200'
                    : 'border-amber-400/60 bg-amber-950/50 text-amber-200'
              }`}
            >
              {reveal.stoppedByMatch
                ? `${(reveal.autoRollsSpent ?? 0).toLocaleString('tr-TR')} Kraliyet Jölesi ile bulundu!`
                : reveal.outOfJellies
                  ? `${(reveal.autoRollsSpent ?? 0).toLocaleString('tr-TR')} Jöle harcandı — hedef gelmeden jöle bitti!`
                  : `${(reveal.autoRollsSpent ?? 0).toLocaleString('tr-TR')} Jöle harcandı — hedef bulunmadan durduruldu.`}
            </div>
          )}

          {/* Bee Visual Showcase */}
          <div className="relative flex flex-col items-center rounded-xl border-2 border-[#14100c] bg-[#16110d] px-4 py-3.5 text-center shadow-[inset_0_2px_14px_rgba(0,0,0,0.75)]">
            {reveal.gifted && (
              <div className="mb-1.5 inline-flex flex-col items-center gap-0.5 rounded-xl border border-yellow-300/80 bg-yellow-500/20 px-3 py-1 text-center shadow">
                <div className="flex items-center gap-1 text-[10px] font-extrabold text-yellow-200">
                  <Star className="h-3 w-3 fill-yellow-300 text-yellow-300" />
                  <span>★ YILDIZLI (GIFTED) ARI!</span>
                </div>
                <div className="text-[10px] font-bold text-yellow-100">
                  ★ Yıldızlı Bonus: {sp.giftedBonusLabel}
                </div>
              </div>
            )}

            <div className="relative flex h-24 w-24 items-center justify-center">
              {/* Glow ring */}
              <div
                className={`absolute inset-2 rounded-full blur-md opacity-60 ${
                  reveal.gifted
                    ? 'bg-yellow-300'
                    : isRainbow
                      ? 'bg-gradient-to-tr from-rose-400 via-yellow-300 to-cyan-400'
                      : isSuper
                        ? 'bg-rose-500'
                        : isMythic
                          ? 'bg-amber-400'
                          : isLegendary
                            ? 'bg-cyan-400'
                            : sp.rarity === 'Epic'
                              ? 'bg-purple-500'
                              : 'bg-sky-400'
                }`}
              />

              <svg viewBox="0 0 120 120" className="relative h-24 w-24 drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)]" aria-hidden="true">
                {reveal.gifted && (
                  <circle
                    cx="60"
                    cy="62"
                    r="47"
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth="3"
                    strokeDasharray="6 5"
                  />
                )}
                {/* Left & Right Wings */}
                <ellipse
                  cx="42"
                  cy="34"
                  rx="16"
                  ry="11"
                  transform="rotate(-24 42 34)"
                  fill={sp.wingTint}
                  stroke="#14100c"
                  strokeWidth="3"
                  opacity="0.92"
                />
                <ellipse
                  cx="78"
                  cy="34"
                  rx="16"
                  ry="11"
                  transform="rotate(24 78 34)"
                  fill={sp.wingTint}
                  stroke="#14100c"
                  strokeWidth="3"
                  opacity="0.92"
                />
                {/* Stinger */}
                <polygon points="20,64 31,58 31,70" fill="#18181b" stroke="#14100c" strokeWidth="2" />
                {/* Bee Body */}
                <rect
                  x="29"
                  y="40"
                  width="64"
                  height="48"
                  rx="22"
                  fill={sp.bodyColor}
                  fillOpacity={sp.colorless ? 0.85 : 1}
                  stroke="#14100c"
                  strokeWidth="4"
                />
                {/* Stripes */}
                <rect x="43" y="42" width="10" height="44" rx="3" fill={sp.stripeColor} />
                <rect x="60" y="42" width="10" height="44" rx="3" fill={sp.stripeColor} />
                {/* Cute BSS Face on Right Front */}
                <circle cx="77" cy="57" r="4.2" fill="#09090b" />
                <circle cx="88" cy="57" r="4.2" fill="#09090b" />
                <circle cx="78.2" cy="55.5" r="1.4" fill="#ffffff" />
                <circle cx="89.2" cy="55.5" r="1.4" fill="#ffffff" />
                <path
                  d="M78 68 Q83 73 88 68"
                  fill="none"
                  stroke="#09090b"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                {/* Gloss Highlight */}
                <ellipse cx="52" cy="49" rx="14" ry="4.5" fill="#ffffff" opacity="0.32" />
              </svg>
            </div>

            <div className="mt-1 flex items-center justify-center gap-2">
              <h3 className="font-display text-xl font-extrabold text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.85)]">
                {reveal.gifted ? `★ ${sp.name}` : sp.name}
              </h3>
              <span className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${rs.badge}`}>
                {rs.label}
              </span>
            </div>

            <p className="mt-1 text-xs leading-snug text-amber-100/80">{sp.description}</p>

            {/* Quick Stats + Tokens */}
            <div className="mt-2.5 grid w-full grid-cols-4 gap-1 rounded-lg border border-[#3b2e22] bg-[#211a14] px-2 py-1.5 font-mono-num text-[10px]">
              <div>
                <div className="font-extrabold text-red-300">⚔ {sp.attack}</div>
                <div className="text-[9px] text-amber-200/60">Hasar</div>
              </div>
              <div>
                <div className="font-extrabold text-emerald-300">🌸 {sp.gatherAmount}</div>
                <div className="text-[9px] text-amber-200/60">Polen</div>
              </div>
              <div>
                <div className="font-extrabold text-amber-300">🍯 {sp.convertAmount}</div>
                <div className="text-[9px] text-amber-200/60">Bal/sn</div>
              </div>
              <div>
                <div className="font-extrabold text-cyan-300">⚡ {sp.speed}</div>
                <div className="text-[9px] text-amber-200/60">Hız</div>
              </div>
            </div>

            {sp.tokens.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                {sp.tokens.map((tok) => {
                  const meta = TOKEN_DETAILS[tok];
                  return (
                    <span
                      key={tok}
                      className="inline-flex items-center gap-1 rounded-md border border-[#14100c] bg-[#241c15] px-2 py-0.5 text-[10px] font-bold text-amber-100"
                    >
                      <span
                        className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] font-extrabold"
                        style={{ backgroundColor: meta.bg, color: meta.fg ?? '#ffffff' }}
                      >
                        {meta.symbol}
                      </span>
                      {meta.name}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Buttons Underneath */}
          <div className="space-y-2">
            {isAutoRolling ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onSkipAutoRoll}
                  className="bss-gloss flex w-full items-center justify-center gap-1.5 rounded-2xl border-[3px] border-b-[5px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-3 py-2.5 font-display text-sm font-bold text-[#2b1603] shadow hover:brightness-105 active:translate-y-0.5 active:border-b-[3px] transition"
                >
                  <span>⚡ Atla</span>
                </button>
                <button
                  type="button"
                  onClick={onStopAutoRoll}
                  className="bss-gloss flex w-full items-center justify-center gap-1.5 rounded-2xl border-[3px] border-b-[5px] border-[#14100c] bg-gradient-to-b from-rose-400 to-rose-600 px-3 py-2.5 font-display text-sm font-bold text-white shadow hover:brightness-110 active:translate-y-0.5 active:border-b-[3px] transition"
                >
                  <span className="bss-cartoon-stroke-sm">⏹️ Durdur ({royalJellies})</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!hasJellies}
                onClick={() => onReroll(reveal.beeUid)}
                className="bss-gloss flex w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-b-[5px] border-[#14100c] bg-gradient-to-b from-purple-400 to-purple-600 px-4 py-2.5 font-display text-sm font-bold text-white shadow hover:brightness-110 disabled:border-[#14100c] disabled:from-[#261f19] disabled:to-[#1a1511] disabled:text-slate-400 active:translate-y-0.5 active:border-b-[3px] transition"
              >
                <span className="scale-75 -my-2">
                  <BssItemArt id="royalJelly" />
                </span>
                <span className={hasJellies ? 'bss-cartoon-stroke-sm' : ''}>
                  {hasJellies
                    ? autoJellySummary
                      ? `Oto Tekrar Kullan (${royalJellies} Jöle)`
                      : `Tekrar Kullan (${royalJellies} Jöle)`
                    : 'Kraliyet Jölesi Kalmadı (0)'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="bss-gloss w-full rounded-2xl border-[3px] border-b-[5px] border-[#14100c] bg-gradient-to-b from-[#443a2e] to-[#2e261d] py-2 text-xs font-extrabold text-amber-100 hover:brightness-110 active:translate-y-0.5 active:border-b-[3px] transition"
            >
              Tamam
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

