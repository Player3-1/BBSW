import { sound } from './sound';
import {
  ActiveBuff,
  areAllColorBearColorsCompleted,
  areAnyColorBearColorsCompleted,
  areAllColorBeeColorsCompleted,
  BAG_CATALOG,
  BagDef,
  BEE_CATALOG,
  BeeRarity,
  BLACK_BEAR_STORY_QUEST_COUNT,
  BOOTS_CATALOG,
  BootsDef,
  JUMPER_CATALOG,
  JumperDef,
  BugStatus,
  COLOR_BEAR_QUEST_COUNT,
  COLOR_BEE_QUESTS,
  computeGlobalBonuses,
  DensityWeight,
  FIELD_DEFINITIONS,
  FieldDef,
  FieldMobDef,
  FloatingPopup,
  getColorBearQuest,
  getColorBeeProgressForColor,
  getColorBeeStepForColor,
  getEffectiveBagCapacity,
  getQuestAt,
  HIGHLAND_QUEST_FIELDS,
  HIGHLAND_QUEST_TARGET,
  HIVE_COLOR_CATALOG,
  HiveDraggableItem,
  isColorBearQuestReady,
  isColorBeeColorDone,
  MASK_CATALOG,
  MaskDef,
  MAX_BEE_LEVEL,
  MAX_PEAK_SHOVEL_LEVEL,
  MAX_TOTAL_SLOTS,
  MobType,
  NearbyInteractable,
  OwnedBee,
  PollenColor,
  PollenCounts,
  PotionDef,
  RAINBOW_BEE_COST_HONEY,
  RAINBOW_TREE_ACTIVATION_HONEY,
  RAINBOW_TREE_REQ_BEES,
  RAINBOW_TREE_REQ_STAR_BEES,
  SaveState,
  ShopTabId,
  TokenType,
  TOOL_CATALOG,
  ToolDef,
  WORLD_SHOPS,
  WorldShopDef,
} from './types';

const PX_PER_METER = 32;
const CELL_SIZE = 2.0;

const HIVE_POS = { x: 0, z: -6.2 };
const CONVERT_PAD_POS = { x: 0, z: -0.6 };
const BEAR_POS = { x: -10.5, z: 3.0 };
const HIGHLAND_NPC_POS = { x: -23.5, z: -28.5 };
const COLOR_BEE_POS = { x: -24.5, z: -119.5 };
const COLOR_BEAR_POS = { x: -13.5, z: -142.5 };
const RAINBOW_TREE_POS = { x: 0, z: -162.5 };

const WORLD_MIN_X = -73;
const WORLD_MAX_X = 73;
const WORLD_MIN_Z = -170;
const WORLD_MAX_Z = 36;

const MINIMAP_MIN_X = -76;
const MINIMAP_SPAN_X = 152;
const MINIMAP_MIN_Z = -175;
const MINIMAP_SPAN_Z = 213;

interface CliffRect {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
}

interface GateDef {
  id: string;
  x: number;
  z: number;
  orientation: 'horizontal' | 'vertical';
  halfSpan: number;
  req: number;
  color: string;
  label: string;
}

const ZONE_GATES: GateDef[] = [
  { id: 'g5', x: -39, z: -6, orientation: 'vertical', halfSpan: 3.4, req: 5, color: '#f59e0b', label: '5 Arı Kapısı' },
  { id: 'g10', x: 39, z: -6, orientation: 'vertical', halfSpan: 3.4, req: 10, color: '#4ade80', label: '10 Arı Kapısı' },
  { id: 'g15', x: 0, z: -23, orientation: 'horizontal', halfSpan: 3.8, req: 15, color: '#c084fc', label: '15 Arı Kapısı' },
  { id: 'g20', x: 0, z: -65, orientation: 'horizontal', halfSpan: 3.8, req: 20, color: '#22c55e', label: '20 Arı Kapısı' },
  { id: 'g25', x: 0, z: -97, orientation: 'horizontal', halfSpan: 3.8, req: 25, color: '#a855f7', label: '25 Arı Kapısı' },
  { id: 'g30', x: 0, z: -134, orientation: 'horizontal', halfSpan: 3.8, req: 30, color: '#f43f5e', label: '30 Arı Kapısı' },
];

const CLIFF_WALLS: CliffRect[] = [
  // West 5-Bee divider (opening at z = -9.4 .. -2.6)
  { x1: -40.5, z1: -65, x2: -37.5, z2: -9.4 },
  { x1: -40.5, z1: -2.6, x2: -37.5, z2: 37 },
  // East 10-Bee divider (opening at z = -9.4 .. -2.6)
  { x1: 37.5, z1: -65, x2: 40.5, z2: -9.4 },
  { x1: 37.5, z1: -2.6, x2: 40.5, z2: 37 },
  // North 15-Bee divider (opening at x = -3.8 .. +3.8)
  { x1: -39.5, z1: -24.5, x2: -3.8, z2: -21.5 },
  { x1: 3.8, z1: -24.5, x2: 39.5, z2: -21.5 },
  // North 20-Bee summit divider across entire width (opening at x = -3.8 .. +3.8)
  { x1: -75, z1: -66.5, x2: -3.8, z2: -63.5 },
  { x1: 3.8, z1: -66.5, x2: 75, z2: -63.5 },
  // North 25-Bee sky citadel divider (opening at x = -3.8 .. +3.8)
  { x1: -75, z1: -98.5, x2: -3.8, z2: -95.5 },
  { x1: 3.8, z1: -98.5, x2: 75, z2: -95.5 },
  // Sky citadel tapered side cliffs
  { x1: -36.5, z1: -134, x2: -33.5, z2: -97 },
  { x1: 33.5, z1: -134, x2: 36.5, z2: -97 },
  // North 30-Bee Peak Citadel divider (opening at x = -3.8 .. +3.8)
  { x1: -75, z1: -135.5, x2: -3.8, z2: -132.5 },
  { x1: 3.8, z1: -135.5, x2: 75, z2: -132.5 },
  // 30-Bee Peak Citadel outer perimeter (widened for Rose & Orchid wing fields)
  { x1: -76, z1: -174, x2: -73, z2: -134 },
  { x1: 73, z1: -174, x2: 76, z2: -134 },
  { x1: -76, z1: -174, x2: 76, z2: -171 },
];

interface Flower2D {
  index: number;
  x: number;
  z: number;
  fieldIdx: number;
  colorType: PollenColor;
  spriteKey: 'white' | 'yellow' | 'red' | 'blue' | 'black' | 'green';
  density: number;
  pollen: number;
  baseScale: number;
  rotation: number;
  petalColor: string;
}

type TokenKind =
  | TokenType
  | 'honey'
  | 'treat'
  | 'star_treat'
  | 'ticket'
  | 'jelly'
  | 'redberry'
  | 'blueberry'
  | 'blackberry'
  | 'whiteberry'
  | 'greenberry'
  | 'silver_egg'
  | 'gold_egg'
  | 'diamond_egg';

interface Token2D {
  id: number;
  kind: TokenKind;
  x: number;
  z: number;
  spawnedAt: number;
  expiresAt: number;
  amount: number;
  sourceSpeciesId?: string;
  sourceBeeLevel?: number;
  sourceBeeGifted?: boolean;
}

interface Bee2D {
  owned: OwnedBee;
  x: number;
  z: number;
  angle: number;
  state: 'follow' | 'gather' | 'convert_to_hive' | 'convert_to_player' | 'attack' | 'sleep';
  targetFlowerIdx: number;
  gatherOrbiting: boolean;
  gatherOrbitTimer: number;
  gatherOrbitAngle: number;
  energy: number;
  sleepTimer: number;
  timer: number;
  abilityCooldown: number;
  dinoLoveCooldown: number;
  hallucinationCooldown: number;
  gamaCooldown: number;
  dupeCooldown: number;
  demonTokenCooldown: number;
  demonBombCooldown: number;
  flowerTokenCooldown: number;
  flowerUltiCooldown: number;
  rainbowTokenCooldown: number;
  rainbowBombCooldown: number;
  cloudCooldown: number;
  tsunamiCooldown: number;
  tokenFlashTimer: number;
  tokenFlashColor: string;
  wingPhase: number;
  hoverSeed: number;
  dashTimer: number;
  dashDuration: number;
  dashStartX: number;
  dashStartZ: number;
  dashEndX: number;
  dashEndZ: number;
}

interface Bug2D {
  id: string;
  name: string;
  type: MobType;
  level: number;
  mobDef: FieldMobDef;
  fieldIdx: number;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  angle: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  respawnTimer: number;
  patrolAngle: number;
  hitFlash: number;
  attackCooldown: number;
  aggro: boolean;
  burnTimer: number;
  burnTickTimer: number;
}

interface Particle2D {
  x: number;
  z: number;
  vx: number;
  vz: number;
  radius: number;
  color: string;
  age: number;
  maxAge: number;
}

interface RingEffect2D {
  x: number;
  z: number;
  maxRadius: number;
  color: string;
  age: number;
  duration: number;
}

interface GamaBeamEffect2D {
  x: number;
  z: number;
  angle: number;
  length: number;
  width: number;
  age: number;
  duration: number;
}

interface FallingRainbowBomb2D {
  targetX: number;
  targetZ: number;
  delay: number;
  age: number;
  duration: number;
}

interface CloudEffect2D {
  x: number;
  z: number;
  radius: number;
  expiresAt: number;
}

interface TsunamiWave2D {
  fieldIdx: number;
  delay: number;
  age: number;
  duration: number;
  completed: boolean;
  growthPct?: number;
  harvestPct?: number;
  harvestGrownPollen?: boolean;
  totalBagHarvested?: number;
  totalInstantHarvested?: number;
  sourceBeeSpecies?: string;
  hitFlowers?: Set<number>;
}

export interface EngineCallbacks {
  onBatchPollen: (
    gains: PollenCounts,
    fieldCounts: Record<string, number>,
    instantGains: PollenCounts,
    instantFieldCounts: Record<string, number>,
  ) => void;
  onBatchConvert: (pollenConverted: number, honeyGained: number) => void;
  onTokenReward: (kind: string, amount: number) => void;
  onBugDefeated: (bugName: string) => void;
  onPlayerDefeated: (killerName: string) => void;
  onPeakShovelSwing?: () => void;
  onHudTick: (snapshot: {
    currentField: FieldDef | null;
    nearby: NearbyInteractable | null;
    converting: boolean;
    buffs: ActiveBuff[];
    bugStatus: BugStatus | null;
    playerHp: number;
    playerMaxHp: number;
  }) => void;
  onPopup: (popup: FloatingPopup) => void;
  onOpenModal: (
    modal: 'hive' | 'shop' | 'quests' | 'bear' | 'highland_npc' | 'color_bee' | 'color_bear' | 'rainbow_tree',
    shopTab?: ShopTabId,
  ) => void;
  onUpgradeHive: () => void;
}

const TOKEN_META: Record<TokenKind, { symbol: string; bg: string; fg?: string }> = {
  red_boost: { symbol: '▲', bg: '#e11d48' },
  blue_boost: { symbol: '▲', bg: '#0284c7' },
  white_boost: { symbol: '▲', bg: '#e2e8f0', fg: '#0f172a' },
  black_boost: { symbol: '▲', bg: '#18181b', fg: '#c084fc' },
  green_boost: { symbol: '▲', bg: '#16a34a' },
  attack_boost: { symbol: '⚔', bg: '#dc2626' },
  focus: { symbol: '◎', bg: '#10b981' },
  melody: { symbol: '♫', bg: '#9333ea' },
  zap: { symbol: '⚡', bg: '#eab308', fg: '#0f172a' },
  eye: { symbol: '◉', bg: '#0ea5e9' },
  dash: { symbol: '»', bg: '#06b6d4', fg: '#ffffff' },
  bomb: { symbol: '💣', bg: '#f97316', fg: '#0f172a' },
  dino_love: { symbol: '🦖', bg: '#16a34a', fg: '#fef08a' },
  ice_token: { symbol: '❄️', bg: '#0ea5e9', fg: '#f8fafc' },
  dark_token: { symbol: '🌑', bg: '#18181b', fg: '#d8b4fe' },
  hallucination: { symbol: '◈', bg: '#6d28d9', fg: '#5eead4' },
  gama: { symbol: 'Γ', bg: '#9333ea', fg: '#f3e8ff' },
  demon_token: { symbol: '🔥', bg: '#dc2626', fg: '#fef08a' },
  demon_bomb: { symbol: '💣', bg: '#dc2626', fg: '#fef08a' },
  flower_token: { symbol: '✿', bg: '#ec4899', fg: '#fef08a' },
  flower_ulti: { symbol: '🌺', bg: '#db2777', fg: '#fef08a' },
  rainbow_token: { symbol: '🌈', bg: '#ec4899', fg: '#fef08a' },
  rainbow_bomb: { symbol: '☄️', bg: '#8b5cf6', fg: '#fef08a' },
  cloud_token: { symbol: '☁️', bg: '#38bdf8', fg: '#f8fafc' },
  tsunami_token: { symbol: '🌊', bg: '#0284c7', fg: '#e0f2fe' },
  honey: { symbol: '⬡', bg: '#f59e0b' },
  treat: { symbol: '★', bg: '#a16207' },
  star_treat: { symbol: '★', bg: '#eab308', fg: '#ffffff' },
  ticket: { symbol: '✦', bg: '#d97706' },
  jelly: { symbol: '◈', bg: '#7e22ce' },
  redberry: { symbol: '●', bg: '#450a0a', fg: '#fb7185' },
  blueberry: { symbol: '●', bg: '#0f172a', fg: '#3b82f6' },
  blackberry: { symbol: '●', bg: '#18181b', fg: '#a855f7' },
  whiteberry: { symbol: '●', bg: '#475569', fg: '#f8fafc' },
  greenberry: { symbol: '●', bg: '#052e16', fg: '#22c55e' },
  silver_egg: { symbol: '🥚', bg: '#cbd5e1', fg: '#334155' },
  gold_egg: { symbol: '🥚', bg: '#facc15', fg: '#78350f' },
  diamond_egg: { symbol: '🥚', bg: '#38bdf8', fg: '#0c4a6e' },
};

const MAX_PARTICLES = 160;
const MAX_RINGS = 32;

export class BeeSwarm2DEngine {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  // Offscreen Caches
  private grassPattern: CanvasPattern | null = null;
  private highlandPattern: CanvasPattern | null = null;
  private summitPattern: CanvasPattern | null = null;
  private flowerSprites: Record<string, HTMLCanvasElement> = {};
  private tokenSprites: Record<string, HTMLCanvasElement> = {};
  private treeSprite!: HTMLCanvasElement;
  private oakSprite!: HTMLCanvasElement;
  private bushSprite!: HTMLCanvasElement;
  private rockSprite!: HTMLCanvasElement;
  private minimapBgCanvas: HTMLCanvasElement | null = null;

  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private elapsed = 0;

  // Player state (world meters)
  private playerX = 0;
  private playerZ = 3;
  private playerAngle = -Math.PI / 2;
  private playerVx = 0;
  private playerVz = 0;
  private playerHp = 100;
  private playerMaxHp = 100;
  private playerInvulnTimer = 0;
  private playerHitFlash = 0;
  private playerRegenDelay = 0;
  private hopTimer = 0;
  private hopCooldown = 0;
  private swingTimer = 0;
  private swingDir = 1;
  private toolCooldown = 0;
  private toolSwingCount = 0;
  private autoDig = false;
  private mouseDown = false;
  private touchSwing = false;
  private hasMouseAim = false;
  private mouseScreenX = 0;
  private mouseScreenY = 0;

  // Rainbow visual helpers that dynamically cycle hues over elapsed game time
  public getRainbowColor(offsetHue = 0, speed = 120, lightness = 60, saturation = 95): string {
    const hue = (this.elapsed * speed + offsetHue) % 360;
    return `hsl(${hue.toFixed(1)}, ${saturation}%, ${lightness}%)`;
  }

  public createDynamicRainbowGradient(
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    phaseOffset = 0,
    speed = 120,
  ): CanvasGradient {
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    const stops = 6;
    for (let i = 0; i <= stops; i++) {
      const stopRatio = i / stops;
      const hue = (this.elapsed * speed + phaseOffset + stopRatio * 360) % 360;
      grad.addColorStop(stopRatio, `hsl(${hue.toFixed(1)}, 96%, 60%)`);
    }
    return grad;
  }

  // Camera state
  private camX = 0;
  private camZ = 1;
  private zoom = 1.0;
  private viewW = 1280;
  private viewH = 720;

  // Input
  private keys = new Set<string>();
  private touchMoveX = 0;
  private touchMoveZ = 0;
  private activePointers = new Map<number, { x: number; y: number; type: string }>();
  private pinchBaseDist = 0;
  private pinchBaseZoom = 1;

  // Spatial Indexing & World Entities
  private flowers: Flower2D[] = [];
  private fieldFlowerIndices: number[][] = [];
  private flowerGrid = new Map<number, number[]>();
  private bees: Bee2D[] = [];
  private bugs: Bug2D[] = [];
  private tokens: Token2D[] = [];
  private particles: Particle2D[] = [];
  private rings: RingEffect2D[] = [];
  private gamaBeams: GamaBeamEffect2D[] = [];
  private fallingRainbowBombs: FallingRainbowBomb2D[] = [];
  private activeClouds: CloudEffect2D[] = [];
  private activeTsunamis: TsunamiWave2D[] = [];
  private trees: Array<{ x: number; z: number; scale: number; kind: 'pine' | 'oak' }> = [];
  private bushes: Array<{ x: number; z: number; scale: number }> = [];
  private rocks: Array<{ x: number; z: number; scale: number; rot: number }> = [];
  private lanterns: Array<{ x: number; z: number }> = [];

  private saveState: SaveState;
  private bonuses: ReturnType<typeof computeGlobalBonuses>;
  private isConverting = false;
  private buffs = new Map<string, ActiveBuff>();
  private hudThrottle = 0;
  private batchFlushTimer = 0;
  private popupThrottle = 0;
  private convertSoundTimer = 0;
  private gateWarnCooldown = 0;
  private fieldBerrySpawnTimer = 2.5;
  private rainbowMaskTsunamiTimer = 12;
  private rainbowMaskFlowerUltiTimer = 17;
  private rainbowMaskBombTimer = 23;
  private rainbowBootsTimer = 37;
  private popupSeq = 1;
  private tokenSeq = 1;

  // Physical Hive Hover & Drag-Drop state
  private hoverHiveSlot: number | null = null;
  private dragHoverItem: HiveDraggableItem | null = null;
  private dragHoverSlot: number | null = null;
  private dragHoverValid = false;
  private dragHoverReason = '';

  // Pending batched updates to avoid per-frame React churn
  private pendingPollen: PollenCounts = { white: 0, red: 0, blue: 0, black: 0, green: 0 };
  private pendingFieldCounts: Record<string, number> = {};
  private pendingInstantPollen: PollenCounts = { white: 0, red: 0, blue: 0, black: 0, green: 0 };
  private pendingInstantFieldCounts: Record<string, number> = {};
  private pendingConvertPollen = 0;
  private pendingConvertHoney = 0;

  private cleanupFns: Array<() => void> = [];

  constructor(container: HTMLElement, initialState: SaveState, callbacks: EngineCallbacks) {
    this.container = container;
    this.saveState = initialState;
    this.bonuses = computeGlobalBonuses(initialState);
    this.callbacks = callbacks;

    this.canvas = document.createElement('canvas');
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.touchAction = 'none';
    this.container.appendChild(this.canvas);

    const ctx = this.canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D Canvas desteklenmiyor');
    this.ctx = ctx;

    this.initOffscreenSprites();
    this.buildWorld();
    this.buildMinimapBg();
    this.syncSaveState(initialState);
    this.handleResize();
    this.bindEvents();

    this.lastTime = performance.now();
    this.loop();
  }

  private gridKey(cx: number, cz: number): number {
    return ((cx + 512) << 12) | (cz + 512);
  }

  private initOffscreenSprites() {
    // 1. Biome Grass Tiles
    const makeGrass = (base: string, c1: string, c2: string, c3: string): CanvasPattern | null => {
      const tile = document.createElement('canvas');
      tile.width = 192;
      tile.height = 192;
      const tctx = tile.getContext('2d')!;
      tctx.fillStyle = base;
      tctx.fillRect(0, 0, 192, 192);
      for (let i = 0; i < 230; i++) {
        const x = Math.random() * 192;
        const y = Math.random() * 192;
        tctx.fillStyle = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
        tctx.fillRect(x, y, 4, 2);
        tctx.fillRect(x + 1, y - 2, 2, 4);
      }
      return this.ctx.createPattern(tile, 'repeat');
    };

    this.grassPattern = makeGrass('#52a447', '#48943d', '#5eb652', '#6ac35d');
    this.highlandPattern = makeGrass('#428a48', '#397b3e', '#4d9c53', '#59aa5f');
    this.summitPattern = makeGrass('#356e46', '#2c603c', '#3e7f52', '#4c8e60');

    // 2. Flower Sprites (48x48) across Density Tiers 1..10
    const variants: Array<{ key: string; petal: string; inner: string; center: string }> = [
      { key: 'white', petal: '#f8fafc', inner: '#e2e8f0', center: '#f59e0b' },
      { key: 'yellow', petal: '#fde047', inner: '#facc15', center: '#b45309' },
      { key: 'red', petal: '#fb7185', inner: '#f43f5e', center: '#fef08a' },
      { key: 'blue', petal: '#38bdf8', inner: '#0284c7', center: '#fef08a' },
      { key: 'black', petal: '#1e1b2e', inner: '#4c1d95', center: '#c084fc' },
      { key: 'green', petal: '#4ade80', inner: '#16a34a', center: '#14532d' },
    ];
    for (const v of variants) {
      for (let tier = 1; tier <= 10; tier++) {
        const fc = document.createElement('canvas');
        fc.width = 48;
        fc.height = 48;
        const fctx = fc.getContext('2d')!;
        fctx.translate(24, 24);

        const outerR = 14 + tier * 0.42;
        fctx.fillStyle = 'rgba(10, 20, 10, 0.24)';
        fctx.beginPath();
        fctx.arc(2, 2.5, outerR + 1.5, 0, Math.PI * 2);
        fctx.fill();

        const petalCount = tier <= 1 ? 4 : tier <= 3 ? 5 : tier <= 5 ? 6 : tier === 10 ? 12 : tier >= 9 ? 10 : 8;
        const petalDist = 7.5 + tier * 0.38;
        const petalRadius = 5.6 + tier * 0.24;

        fctx.fillStyle = v.petal;
        for (let p = 0; p < petalCount; p++) {
          const a = (p / petalCount) * Math.PI * 2;
          fctx.beginPath();
          fctx.arc(Math.cos(a) * petalDist, Math.sin(a) * petalDist, petalRadius, 0, Math.PI * 2);
          fctx.fill();
        }

        // Extra inner petal ring for higher flower densities (Tier 3+)
        if (tier >= 3) {
          fctx.fillStyle = v.inner;
          const innerCount = tier === 10 ? 10 : tier >= 6 ? 8 : 5;
          const innerDist = 4.6 + tier * 0.21;
          const innerRad = 3.8 + tier * 0.15;
          for (let p = 0; p < innerCount; p++) {
            const a = (p / innerCount) * Math.PI * 2 + Math.PI / innerCount;
            fctx.beginPath();
            fctx.arc(Math.cos(a) * innerDist, Math.sin(a) * innerDist, innerRad, 0, Math.PI * 2);
            fctx.fill();
          }
        }

        if (tier >= 6) {
          fctx.strokeStyle =
            tier === 10
              ? 'rgba(232, 121, 249, 0.96)'
              : tier >= 9
                ? 'rgba(125, 211, 252, 0.92)'
                : 'rgba(254, 240, 138, 0.72)';
          fctx.lineWidth = tier >= 8 ? 2.2 : 1.4;
          fctx.beginPath();
          fctx.arc(0, 0, tier >= 10 ? 9.4 : tier >= 9 ? 8.6 : 7.6, 0, Math.PI * 2);
          fctx.stroke();
        }

        fctx.fillStyle = v.center;
        fctx.beginPath();
        fctx.arc(0, 0, 5.2 + tier * 0.19, 0, Math.PI * 2);
        fctx.fill();

        if (tier >= 7) {
          fctx.fillStyle = tier === 10 ? '#fde047' : tier >= 9 ? '#ffffff' : '#fef9c3';
          fctx.beginPath();
          fctx.arc(-1.2, -1.2, tier >= 9 ? 2.6 : 2.2, 0, Math.PI * 2);
          fctx.fill();
        }

        this.flowerSprites[`${v.key}_${tier}`] = fc;
      }
    }

    // 3. Token Sprites (128x128 crisp hexagonal coin badges with custom vector icons)
    const drawHexPath = (c: CanvasRenderingContext2D, r: number) => {
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
    };

    const drawFivePointStar = (
      c: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      outerR: number,
      innerR: number,
    ) => {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
    };

    (Object.keys(TOKEN_META) as TokenKind[]).forEach((kind) => {
      const meta = TOKEN_META[kind];
      const tc = document.createElement('canvas');
      tc.width = 128;
      tc.height = 128;
      const kctx = tc.getContext('2d')!;
      kctx.translate(64, 64);

      const isBerry =
        kind === 'redberry' ||
        kind === 'blueberry' ||
        kind === 'blackberry' ||
        kind === 'whiteberry' ||
        kind === 'greenberry';

      // Outer dark rim for sharp contrast on any field color
      kctx.fillStyle = '#0f172a';
      drawHexPath(kctx, 59);
      kctx.fill();

      // Bright white/pearl coin bezel
      kctx.fillStyle = kind === 'star_treat' || kind === 'honey' || kind === 'ticket' ? '#fef3c7' : '#ffffff';
      drawHexPath(kctx, 54);
      kctx.fill();

      // Inner dark separator line
      kctx.fillStyle = '#1e293b';
      drawHexPath(kctx, 47.5);
      kctx.fill();

      // Token body background with subtle radial depth
      const faceGrad = kctx.createRadialGradient(-10, -14, 4, 0, 0, 46);
      faceGrad.addColorStop(0, meta.bg);
      faceGrad.addColorStop(1, meta.bg);
      kctx.fillStyle = faceGrad;
      drawHexPath(kctx, 45);
      kctx.fill();

      // Top glossy sheen clipped inside coin face
      kctx.save();
      drawHexPath(kctx, 45);
      kctx.clip();
      kctx.fillStyle = 'rgba(255,255,255,0.22)';
      kctx.beginPath();
      kctx.ellipse(0, -24, 42, 22, 0, 0, Math.PI * 2);
      kctx.fill();
      kctx.restore();

      if (isBerry) {
        const berryFill =
          kind === 'redberry'
            ? '#ef4444'
            : kind === 'blueberry'
              ? '#3b82f6'
              : kind === 'blackberry'
                ? '#6b21a8'
                : kind === 'whiteberry'
                  ? '#f8fafc'
                  : '#22c55e';
        const berryStroke =
          kind === 'redberry'
            ? '#7f1d1d'
            : kind === 'blueberry'
              ? '#1e3a8a'
              : kind === 'blackberry'
                ? '#c084fc'
                : kind === 'whiteberry'
                  ? '#475569'
                  : '#14532d';

        // Twin leaves
        kctx.fillStyle = kind === 'greenberry' ? '#bbf7d0' : '#4ade80';
        kctx.strokeStyle = '#14532d';
        kctx.lineWidth = 2.5;
        kctx.beginPath();
        kctx.ellipse(-9, -20, 11, 5.5, -0.45, 0, Math.PI * 2);
        kctx.fill();
        kctx.stroke();
        kctx.beginPath();
        kctx.ellipse(9, -20, 11, 5.5, 0.45, 0, Math.PI * 2);
        kctx.fill();
        kctx.stroke();

        // Berry body
        kctx.fillStyle = berryFill;
        kctx.strokeStyle = berryStroke;
        kctx.lineWidth = 3.5;
        kctx.beginPath();
        kctx.arc(0, 5, 22, 0, Math.PI * 2);
        kctx.fill();
        kctx.stroke();

        // Glossy berry highlight
        kctx.fillStyle = '#ffffff';
        kctx.globalAlpha = 0.8;
        kctx.beginPath();
        kctx.ellipse(-7, -3, 6, 4, -0.5, 0, Math.PI * 2);
        kctx.fill();
        kctx.globalAlpha = 1;
      } else if (
        kind === 'red_boost' ||
        kind === 'blue_boost' ||
        kind === 'white_boost' ||
        kind === 'black_boost' ||
        kind === 'green_boost'
      ) {
        const arrowFill =
          kind === 'white_boost'
            ? '#0f172a'
            : kind === 'black_boost'
              ? '#d8b4fe'
              : '#ffffff';
        const arrowStroke = kind === 'white_boost' ? '#ffffff' : '#0f172a';
        kctx.lineJoin = 'round';
        kctx.lineWidth = 4;
        // Double boost chevron arrow
        for (const yOff of [-10, 11]) {
          kctx.beginPath();
          kctx.moveTo(0, yOff - 16);
          kctx.lineTo(22, yOff + 4);
          kctx.lineTo(12, yOff + 4);
          kctx.lineTo(12, yOff + 13);
          kctx.lineTo(-12, yOff + 13);
          kctx.lineTo(-12, yOff + 4);
          kctx.lineTo(-22, yOff + 4);
          kctx.closePath();
          kctx.fillStyle = arrowFill;
          kctx.strokeStyle = arrowStroke;
          kctx.fill();
          kctx.stroke();
        }
      } else if (kind === 'attack_boost') {
        // Crossed twin swords
        kctx.lineCap = 'round';
        for (const dir of [-1, 1]) {
          kctx.save();
          kctx.rotate(dir * 0.72);
          // Blade
          kctx.fillStyle = '#f8fafc';
          kctx.strokeStyle = '#0f172a';
          kctx.lineWidth = 3;
          kctx.beginPath();
          kctx.moveTo(0, -30);
          kctx.lineTo(6, -18);
          kctx.lineTo(4.5, 14);
          kctx.lineTo(-4.5, 14);
          kctx.lineTo(-6, -18);
          kctx.closePath();
          kctx.fill();
          kctx.stroke();
          // Gold guard & pommel
          kctx.fillStyle = '#facc15';
          kctx.fillRect(-11, 12, 22, 5);
          kctx.strokeRect(-11, 12, 22, 5);
          kctx.fillStyle = '#78350f';
          kctx.fillRect(-3.5, 17, 7, 11);
          kctx.restore();
        }
      } else if (kind === 'focus') {
        // Target bullseye crosshair
        kctx.strokeStyle = '#ffffff';
        kctx.lineWidth = 5;
        kctx.beginPath();
        kctx.arc(0, 0, 22, 0, Math.PI * 2);
        kctx.stroke();
        kctx.beginPath();
        kctx.arc(0, 0, 11, 0, Math.PI * 2);
        kctx.stroke();
        kctx.fillStyle = '#fef08a';
        kctx.beginPath();
        kctx.arc(0, 0, 5, 0, Math.PI * 2);
        kctx.fill();
        // Crosshair ticks
        kctx.strokeStyle = '#0f172a';
        kctx.lineWidth = 6;
        for (const [x1, y1, x2, y2] of [
          [0, -30, 0, -17],
          [0, 17, 0, 30],
          [-30, 0, -17, 0],
          [17, 0, 30, 0],
        ]) {
          kctx.beginPath();
          kctx.moveTo(x1, y1);
          kctx.lineTo(x2, y2);
          kctx.stroke();
        }
        kctx.strokeStyle = '#ffffff';
        kctx.lineWidth = 3;
        for (const [x1, y1, x2, y2] of [
          [0, -30, 0, -17],
          [0, 17, 0, 30],
          [-30, 0, -17, 0],
          [17, 0, 30, 0],
        ]) {
          kctx.beginPath();
          kctx.moveTo(x1, y1);
          kctx.lineTo(x2, y2);
          kctx.stroke();
        }
      } else if (kind === 'melody') {
        // Crisp beamed eighth notes
        kctx.fillStyle = '#ffffff';
        kctx.strokeStyle = '#3b0764';
        kctx.lineWidth = 3;
        kctx.beginPath();
        kctx.moveTo(-6, -18);
        kctx.lineTo(20, -25);
        kctx.lineTo(20, -14);
        kctx.lineTo(-6, -7);
        kctx.closePath();
        kctx.fill();
        kctx.stroke();
        kctx.fillRect(-8, -14, 6, 30);
        kctx.fillRect(14, -22, 6, 32);
        kctx.beginPath();
        kctx.ellipse(-13, 16, 10, 7.5, -0.35, 0, Math.PI * 2);
        kctx.fill();
        kctx.stroke();
        kctx.beginPath();
        kctx.ellipse(9, 10, 10, 7.5, -0.35, 0, Math.PI * 2);
        kctx.fill();
        kctx.stroke();
      } else if (kind === 'zap') {
        // Bold jagged lightning bolt
        kctx.fillStyle = '#ffffff';
        kctx.strokeStyle = '#0f172a';
        kctx.lineWidth = 4.5;
        kctx.lineJoin = 'round';
        kctx.beginPath();
        kctx.moveTo(6, -32);
        kctx.lineTo(-18, 3);
        kctx.lineTo(-2, 3);
        kctx.lineTo(-9, 32);
        kctx.lineTo(20, -4);
        kctx.lineTo(2, -4);
        kctx.closePath();
        kctx.fill();
        kctx.stroke();
      } else if (kind === 'eye') {
        // Mystic glowing cyan eye
        kctx.fillStyle = '#ffffff';
        kctx.strokeStyle = '#0f172a';
        kctx.lineWidth = 3.5;
        kctx.beginPath();
        kctx.moveTo(-30, 0);
        kctx.quadraticCurveTo(0, -26, 30, 0);
        kctx.quadraticCurveTo(0, 26, -30, 0);
        kctx.closePath();
        kctx.fill();
        kctx.stroke();
        kctx.fillStyle = '#0284c7';
        kctx.beginPath();
        kctx.arc(0, 0, 12.5, 0, Math.PI * 2);
        kctx.fill();
        kctx.fillStyle = '#0f172a';
        kctx.beginPath();
        kctx.arc(0, 0, 6.2, 0, Math.PI * 2);
        kctx.fill();
        kctx.fillStyle = '#ffffff';
        kctx.beginPath();
        kctx.arc(-4, -4, 3.2, 0, Math.PI * 2);
        kctx.fill();
      } else if (kind === 'dash') {
        // Triple forward speed chevrons
        kctx.lineCap = 'round';
        kctx.lineJoin = 'round';
        for (const xOff of [-16, 0, 16]) {
          kctx.strokeStyle = '#0f172a';
          kctx.lineWidth = 9;
          kctx.beginPath();
          kctx.moveTo(xOff - 8, -16);
          kctx.lineTo(xOff + 6, 0);
          kctx.lineTo(xOff - 8, 16);
          kctx.stroke();
          kctx.strokeStyle = '#ffffff';
          kctx.lineWidth = 4.5;
          kctx.beginPath();
          kctx.moveTo(xOff - 8, -16);
          kctx.lineTo(xOff + 6, 0);
          kctx.lineTo(xOff - 8, 16);
          kctx.stroke();
        }
      } else if (kind === 'bomb') {
        // Classic iron bomb with fuse & spark
        kctx.strokeStyle = '#fef08a';
        kctx.lineWidth = 4;
        kctx.lineCap = 'round';
        kctx.beginPath();
        kctx.moveTo(7, -14);
        kctx.quadraticCurveTo(15, -28, 24, -22);
        kctx.stroke();
        // Fuse cap
        kctx.fillStyle = '#475569';
        kctx.strokeStyle = '#0f172a';
        kctx.lineWidth = 2.5;
        kctx.beginPath();
        kctx.roundRect(-5, -21, 14, 9, 3);
        kctx.fill();
        kctx.stroke();
        // Bomb sphere
        kctx.fillStyle = '#18181b';
        kctx.beginPath();
        kctx.arc(-2, 6, 22, 0, Math.PI * 2);
        kctx.fill();
        kctx.strokeStyle = '#09090b';
        kctx.lineWidth = 3;
        kctx.stroke();
        // Gloss highlight
        kctx.fillStyle = 'rgba(255,255,255,0.45)';
        kctx.beginPath();
        kctx.ellipse(-10, -2, 6, 4, -0.6, 0, Math.PI * 2);
        kctx.fill();
        // Spark star
        kctx.fillStyle = '#fef08a';
        kctx.strokeStyle = '#ef4444';
        kctx.lineWidth = 2;
        drawFivePointStar(kctx, 24, -22, 9, 4);
        kctx.fill();
        kctx.stroke();
      } else if (kind === 'dino_love') {
        // Green Dino crest + bright heart emblem
        kctx.fillStyle = '#bbf7d0';
        kctx.strokeStyle = '#052e16';
        kctx.lineWidth = 3;
        kctx.lineJoin = 'round';
        // Dino head silhouette facing right
        kctx.beginPath();
        kctx.moveTo(-22, 22);
        kctx.lineTo(-22, -4);
        kctx.quadraticCurveTo(-20, -26, 2, -26);
        kctx.lineTo(22, -16);
        kctx.lineTo(22, -4);
        kctx.lineTo(4, -2);
        kctx.lineTo(18, 6);
        kctx.lineTo(14, 14);
        kctx.lineTo(-4, 10);
        kctx.lineTo(-4, 22);
        kctx.closePath();
        kctx.fill();
        kctx.stroke();
        // Dino eye
        kctx.fillStyle = '#052e16';
        kctx.beginPath();
        kctx.arc(-2, -14, 3.2, 0, Math.PI * 2);
        kctx.fill();
        // Little red-gold love heart
        kctx.fillStyle = '#f43f5e';
        kctx.strokeStyle = '#ffffff';
        kctx.lineWidth = 2.2;
        kctx.beginPath();
        kctx.moveTo(15, 24);
        kctx.bezierCurveTo(4, 16, 4, 4, 11, 4);
        kctx.bezierCurveTo(14, 4, 15, 7, 15, 8);
        kctx.bezierCurveTo(15, 7, 16, 4, 19, 4);
        kctx.bezierCurveTo(26, 4, 26, 16, 15, 24);
        kctx.fill();
        kctx.stroke();
      } else if (kind === 'ice_token') {
        // 6-armed symmetrical crystal snowflake
        kctx.strokeStyle = '#ffffff';
        kctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          kctx.save();
          kctx.rotate((i * Math.PI) / 3);
          kctx.lineWidth = 4.5;
          kctx.beginPath();
          kctx.moveTo(0, 0);
          kctx.lineTo(0, -28);
          kctx.stroke();
          kctx.lineWidth = 3;
          kctx.beginPath();
          kctx.moveTo(-8, -19);
          kctx.lineTo(0, -13);
          kctx.lineTo(8, -19);
          kctx.stroke();
          kctx.restore();
        }
        kctx.fillStyle = '#bae6fd';
        kctx.beginPath();
        kctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        kctx.fill();
      } else if (kind === 'dark_token') {
        // Radiant violet crescent moon + eclipse stars
        kctx.fillStyle = '#d8b4fe';
        kctx.beginPath();
        kctx.arc(-2, 0, 22, 0, Math.PI * 2);
        kctx.fill();
        kctx.fillStyle = meta.bg;
        kctx.beginPath();
        kctx.arc(8, -4, 18, 0, Math.PI * 2);
        kctx.fill();
        kctx.fillStyle = '#f3e8ff';
        drawFivePointStar(kctx, 16, -12, 7.5, 3);
        kctx.fill();
        kctx.beginPath();
        kctx.arc(18, 12, 3, 0, Math.PI * 2);
        kctx.fill();
      } else if (kind === 'hallucination') {
        // Psychedelic teal/violet vortex spiral eye
        kctx.strokeStyle = '#5eead4';
        kctx.lineWidth = 5;
        kctx.beginPath();
        kctx.arc(0, 0, 24, 0, Math.PI * 1.65);
        kctx.stroke();
        kctx.strokeStyle = '#e879f9';
        kctx.lineWidth = 4;
        kctx.beginPath();
        kctx.arc(0, 0, 14, Math.PI * 0.4, Math.PI * 2.05);
        kctx.stroke();
        kctx.fillStyle = '#fef08a';
        kctx.beginPath();
        kctx.arc(0, 0, 6, 0, Math.PI * 2);
        kctx.fill();
      } else if (kind === 'gama') {
        // Violet gamma beam waves & core
        kctx.strokeStyle = '#e9d5ff';
        kctx.lineWidth = 4;
        kctx.beginPath();
        kctx.moveTo(-24, 14);
        kctx.lineTo(14, -18);
        kctx.stroke();
        kctx.fillStyle = '#f3e8ff';
        kctx.beginPath();
        kctx.moveTo(28, -26);
        kctx.lineTo(20, -4);
        kctx.lineTo(6, -18);
        kctx.closePath();
        kctx.fill();
        kctx.strokeStyle = '#c084fc';
        kctx.lineWidth = 3.5;
        kctx.beginPath();
        kctx.arc(-14, 12, 11, -Math.PI * 0.8, Math.PI * 0.3);
        kctx.stroke();
      } else if (kind === 'demon_token') {
        // Fiery crimson & gold blazing flame
        kctx.fillStyle = '#fef08a';
        kctx.strokeStyle = '#450a0a';
        kctx.lineWidth = 3;
        kctx.beginPath();
        kctx.moveTo(0, -30);
        kctx.bezierCurveTo(22, -10, 24, 18, 0, 27);
        kctx.bezierCurveTo(-24, 18, -22, -10, 0, -30);
        kctx.fill();
        kctx.stroke();
        kctx.fillStyle = '#f97316';
        kctx.beginPath();
        kctx.moveTo(0, -14);
        kctx.bezierCurveTo(12, 0, 12, 16, 0, 22);
        kctx.bezierCurveTo(-12, 16, -12, 0, 0, -14);
        kctx.fill();
      } else if (kind === 'flower_token') {
        // Vibrant 5-petal blossom with gold core
        kctx.fillStyle = '#fbcfe8';
        kctx.strokeStyle = '#831843';
        kctx.lineWidth = 2.6;
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
          kctx.beginPath();
          kctx.arc(Math.cos(a) * 15, Math.sin(a) * 15, 11, 0, Math.PI * 2);
          kctx.fill();
          kctx.stroke();
        }
        kctx.fillStyle = '#fde047';
        kctx.beginPath();
        kctx.arc(0, 0, 9.5, 0, Math.PI * 2);
        kctx.fill();
        kctx.stroke();
      } else if (kind === 'demon_bomb') {
        // Fiery explosive demon bomb with demonic horns and flame fuse
        kctx.fillStyle = '#18181b';
        kctx.strokeStyle = '#450a0a';
        kctx.lineWidth = 3.5;
        kctx.beginPath();
        kctx.arc(0, 4, 21, 0, Math.PI * 2);
        kctx.fill();
        kctx.stroke();

        // Demonic fiery horns
        kctx.fillStyle = '#dc2626';
        kctx.strokeStyle = '#450a0a';
        kctx.lineWidth = 2.5;
        kctx.beginPath();
        kctx.moveTo(-12, -10);
        kctx.quadraticCurveTo(-22, -26, -18, -32);
        kctx.quadraticCurveTo(-10, -22, -4, -15);
        kctx.closePath();
        kctx.fill();
        kctx.stroke();
        kctx.beginPath();
        kctx.moveTo(12, -10);
        kctx.quadraticCurveTo(22, -26, 18, -32);
        kctx.quadraticCurveTo(10, -22, 4, -15);
        kctx.closePath();
        kctx.fill();
        kctx.stroke();

        // Fuse + flame spark
        kctx.strokeStyle = '#f59e0b';
        kctx.lineWidth = 3;
        kctx.beginPath();
        kctx.moveTo(0, -17);
        kctx.quadraticCurveTo(6, -24, 0, -28);
        kctx.stroke();
        kctx.fillStyle = '#fef08a';
        kctx.beginPath();
        kctx.arc(0, -28, 4, 0, Math.PI * 2);
        kctx.fill();

        // Glowing red eyes
        kctx.fillStyle = '#ef4444';
        kctx.beginPath();
        kctx.ellipse(-7, 2, 4, 3, -0.3, 0, Math.PI * 2);
        kctx.ellipse(7, 2, 4, 3, 0.3, 0, Math.PI * 2);
        kctx.fill();
      } else if (kind === 'flower_ulti') {
        // Radiant blooming lotus / cosmic flower ulti
        kctx.fillStyle = '#f472b6';
        kctx.strokeStyle = '#831843';
        kctx.lineWidth = 2.5;
        for (let p = 0; p < 8; p++) {
          const a = (p / 8) * Math.PI * 2;
          kctx.beginPath();
          kctx.arc(Math.cos(a) * 17, Math.sin(a) * 17, 10, 0, Math.PI * 2);
          kctx.fill();
          kctx.stroke();
        }
        kctx.fillStyle = '#fde047';
        kctx.strokeStyle = '#b45309';
        kctx.lineWidth = 2;
        kctx.beginPath();
        kctx.arc(0, 0, 11, 0, Math.PI * 2);
        kctx.fill();
        kctx.stroke();
        kctx.fillStyle = '#ffffff';
        drawFivePointStar(kctx, 0, 0, 7, 3);
        kctx.fill();
      } else if (kind === 'honey') {
        // Golden honey drop + mini hex cell
        kctx.fillStyle = '#fef3c7';
        kctx.strokeStyle = '#78350f';
        kctx.lineWidth = 3.5;
        kctx.beginPath();
        kctx.moveTo(0, -28);
        kctx.bezierCurveTo(22, -4, 22, 24, 0, 26);
        kctx.bezierCurveTo(-22, 24, -22, -4, 0, -28);
        kctx.fill();
        kctx.stroke();
        kctx.fillStyle = '#f59e0b';
        drawHexPath(kctx, 11);
        kctx.fill();
      } else if (kind === 'treat') {
        // Golden biscuit bone treat
        kctx.fillStyle = '#fde68a';
        kctx.strokeStyle = '#451a03';
        kctx.lineWidth = 3.5;
        kctx.beginPath();
        kctx.roundRect(-22, -9, 44, 18, 7);
        kctx.fill();
        kctx.stroke();
        for (const [bx, by] of [
          [-20, -9],
          [-20, 9],
          [20, -9],
          [20, 9],
        ]) {
          kctx.beginPath();
          kctx.arc(bx, by, 7.5, 0, Math.PI * 2);
          kctx.fill();
          kctx.stroke();
        }
        kctx.fillRect(-18, -6.5, 36, 13);
      } else if (kind === 'star_treat') {
        // Radiant 5-pointed star treat
        kctx.fillStyle = '#ffffff';
        kctx.strokeStyle = '#713f12';
        kctx.lineWidth = 4;
        kctx.lineJoin = 'round';
        drawFivePointStar(kctx, 0, 0, 29, 13);
        kctx.fill();
        kctx.stroke();
        kctx.fillStyle = '#fde047';
        drawFivePointStar(kctx, 0, 0, 17, 7.5);
        kctx.fill();
      } else if (kind === 'ticket') {
        // Event ticket with star emblem
        kctx.fillStyle = '#fef3c7';
        kctx.strokeStyle = '#451a03';
        kctx.lineWidth = 3.5;
        kctx.beginPath();
        kctx.roundRect(-27, -17, 54, 34, 6);
        kctx.fill();
        kctx.stroke();
        kctx.fillStyle = '#d97706';
        drawFivePointStar(kctx, 0, 0, 11, 5);
        kctx.fill();
      } else if (kind === 'jelly') {
        // Royal Jelly faceted jewel
        kctx.fillStyle = '#e879f9';
        kctx.strokeStyle = '#3b0764';
        kctx.lineWidth = 3.5;
        kctx.lineJoin = 'round';
        kctx.beginPath();
        kctx.moveTo(0, -28);
        kctx.lineTo(22, -6);
        kctx.lineTo(14, 24);
        kctx.lineTo(-14, 24);
        kctx.lineTo(-22, -6);
        kctx.closePath();
        kctx.fill();
        kctx.stroke();
        kctx.fillStyle = '#fae8ff';
        kctx.beginPath();
        kctx.moveTo(0, -22);
        kctx.lineTo(11, -5);
        kctx.lineTo(0, 14);
        kctx.lineTo(-11, -5);
        kctx.closePath();
        kctx.fill();
      } else if (kind === 'silver_egg' || kind === 'gold_egg' || kind === 'diamond_egg') {
        const eggFill =
          kind === 'diamond_egg' ? '#e0f2fe' : kind === 'gold_egg' ? '#fef08a' : '#f1f5f9';
        const eggStroke =
          kind === 'diamond_egg' ? '#0284c7' : kind === 'gold_egg' ? '#b45309' : '#475569';
        const eggBand =
          kind === 'diamond_egg' ? '#38bdf8' : kind === 'gold_egg' ? '#f59e0b' : '#94a3b8';
        kctx.fillStyle = eggFill;
        kctx.strokeStyle = eggStroke;
        kctx.lineWidth = 4;
        kctx.beginPath();
        kctx.moveTo(0, -28);
        kctx.bezierCurveTo(22, -24, 24, 24, 0, 26);
        kctx.bezierCurveTo(-24, 24, -22, -24, 0, -28);
        kctx.fill();
        kctx.stroke();
        kctx.fillStyle = eggBand;
        kctx.beginPath();
        kctx.ellipse(-6, -4, 6, 12, -0.25, 0, Math.PI * 2);
        kctx.fill();
        kctx.fillStyle = '#ffffff';
        kctx.beginPath();
        kctx.arc(8, -11, 4.5, 0, Math.PI * 2);
        kctx.fill();
      } else if (kind === 'rainbow_token') {
        const arcColors = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
        kctx.lineWidth = 4.5;
        arcColors.forEach((col, ci) => {
          kctx.strokeStyle = col;
          kctx.beginPath();
          kctx.arc(0, 12, 26 - ci * 4.3, Math.PI, 0);
          kctx.stroke();
        });
      } else if (kind === 'rainbow_bomb') {
        const bGrad = kctx.createLinearGradient(-22, -22, 22, 22);
        bGrad.addColorStop(0, '#f43f5e');
        bGrad.addColorStop(0.35, '#facc15');
        bGrad.addColorStop(0.7, '#38bdf8');
        bGrad.addColorStop(1, '#a855f7');
        kctx.fillStyle = bGrad;
        kctx.strokeStyle = '#0f172a';
        kctx.lineWidth = 3.5;
        kctx.beginPath();
        kctx.arc(-2, 6, 20, 0, Math.PI * 2);
        kctx.fill();
        kctx.stroke();
        kctx.strokeStyle = '#fef08a';
        kctx.lineWidth = 4;
        kctx.beginPath();
        kctx.moveTo(10, -10);
        kctx.lineTo(22, -22);
        kctx.stroke();
        kctx.fillStyle = '#fde047';
        drawFivePointStar(kctx, 22, -22, 8, 3.5);
        kctx.fill();
      } else if (kind === 'cloud_token') {
        kctx.fillStyle = '#ffffff';
        kctx.strokeStyle = '#0284c7';
        kctx.lineWidth = 3;
        kctx.beginPath();
        kctx.arc(-13, 6, 12, 0, Math.PI * 2);
        kctx.arc(0, -4, 15, 0, Math.PI * 2);
        kctx.arc(14, 6, 11, 0, Math.PI * 2);
        kctx.arc(0, 8, 12, 0, Math.PI * 2);
        kctx.fill();
        kctx.stroke();
      } else if (kind === 'tsunami_token') {
        kctx.fillStyle = '#bae6fd';
        kctx.strokeStyle = '#0c4a6e';
        kctx.lineWidth = 3;
        kctx.beginPath();
        kctx.moveTo(-26, 16);
        kctx.quadraticCurveTo(-8, -22, 16, -12);
        kctx.quadraticCurveTo(26, -6, 18, 8);
        kctx.quadraticCurveTo(6, 2, 26, 16);
        kctx.closePath();
        kctx.fill();
        kctx.stroke();
      } else {
        kctx.fillStyle = meta.fg ?? '#ffffff';
        kctx.font = 'bold 42px Outfit, sans-serif';
        kctx.textAlign = 'center';
        kctx.textBaseline = 'middle';
        kctx.fillText(meta.symbol, 0, 2);
      }

      this.tokenSprites[kind] = tc;
    });

    // 4. Pine Tree Sprite (160x160)
    const tr = document.createElement('canvas');
    tr.width = 160;
    tr.height = 160;
    const trctx = tr.getContext('2d')!;
    trctx.translate(80, 80);
    trctx.fillStyle = 'rgba(0,0,0,0.28)';
    trctx.beginPath();
    trctx.arc(7, 9, 66, 0, Math.PI * 2);
    trctx.fill();
    trctx.fillStyle = '#1b4332';
    trctx.beginPath();
    trctx.arc(0, 0, 64, 0, Math.PI * 2);
    trctx.fill();
    trctx.fillStyle = '#2d6a4f';
    trctx.beginPath();
    trctx.arc(0, -3, 47, 0, Math.PI * 2);
    trctx.fill();
    trctx.fillStyle = '#40916c';
    trctx.beginPath();
    trctx.arc(0, -6, 27, 0, Math.PI * 2);
    trctx.fill();
    this.treeSprite = tr;

    // 5. Lush Oak Tree Sprite (160x160)
    const oak = document.createElement('canvas');
    oak.width = 160;
    oak.height = 160;
    const octx = oak.getContext('2d')!;
    octx.translate(80, 80);
    octx.fillStyle = 'rgba(0,0,0,0.24)';
    octx.beginPath();
    octx.arc(6, 9, 62, 0, Math.PI * 2);
    octx.fill();
    octx.fillStyle = '#38761d';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      octx.beginPath();
      octx.arc(Math.cos(a) * 28, Math.sin(a) * 28, 34, 0, Math.PI * 2);
      octx.fill();
    }
    octx.fillStyle = '#529b2f';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      octx.beginPath();
      octx.arc(Math.cos(a) * 18, Math.sin(a) * 18 - 4, 26, 0, Math.PI * 2);
      octx.fill();
    }
    octx.fillStyle = '#73be43';
    octx.beginPath();
    octx.arc(-4, -8, 22, 0, Math.PI * 2);
    octx.fill();
    this.oakSprite = oak;

    // 6. Bush & Rock Sprites (72x72)
    const bush = document.createElement('canvas');
    bush.width = 72;
    bush.height = 72;
    const bctx = bush.getContext('2d')!;
    bctx.translate(36, 36);
    bctx.fillStyle = 'rgba(0,0,0,0.2)';
    bctx.beginPath();
    bctx.arc(2, 4, 26, 0, Math.PI * 2);
    bctx.fill();
    bctx.fillStyle = '#2d6a4f';
    bctx.beginPath();
    bctx.arc(-8, 4, 15, 0, Math.PI * 2);
    bctx.arc(9, 4, 15, 0, Math.PI * 2);
    bctx.arc(0, -6, 17, 0, Math.PI * 2);
    bctx.fill();
    bctx.fillStyle = '#52b788';
    bctx.beginPath();
    bctx.arc(-2, -6, 11, 0, Math.PI * 2);
    bctx.fill();
    bctx.fillStyle = '#fda4af';
    bctx.beginPath();
    bctx.arc(-9, -2, 2.5, 0, Math.PI * 2);
    bctx.arc(7, 2, 2.5, 0, Math.PI * 2);
    bctx.arc(1, -11, 2.5, 0, Math.PI * 2);
    bctx.fill();
    this.bushSprite = bush;

    const rock = document.createElement('canvas');
    rock.width = 72;
    rock.height = 72;
    const rctx = rock.getContext('2d')!;
    rctx.translate(36, 36);
    rctx.fillStyle = 'rgba(0,0,0,0.24)';
    rctx.beginPath();
    rctx.ellipse(3, 5, 24, 18, 0, 0, Math.PI * 2);
    rctx.fill();
    rctx.fillStyle = '#475569';
    rctx.beginPath();
    rctx.moveTo(-22, 6);
    rctx.lineTo(-14, -15);
    rctx.lineTo(8, -19);
    rctx.lineTo(22, -2);
    rctx.lineTo(15, 16);
    rctx.lineTo(-12, 16);
    rctx.closePath();
    rctx.fill();
    rctx.fillStyle = '#64748b';
    rctx.beginPath();
    rctx.moveTo(-14, -15);
    rctx.lineTo(8, -19);
    rctx.lineTo(14, -4);
    rctx.lineTo(-5, -2);
    rctx.closePath();
    rctx.fill();
    this.rockSprite = rock;
  }

  private buildMinimapBg() {
    const size = 152;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const mctx = c.getContext('2d')!;

    mctx.save();
    mctx.beginPath();
    mctx.roundRect(0, 0, size, size, 12);
    mctx.clip();

    const mapX = (wx: number) => ((wx - MINIMAP_MIN_X) / MINIMAP_SPAN_X) * size;
    const mapZ = (wz: number) => ((wz - MINIMAP_MIN_Z) / MINIMAP_SPAN_Z) * size;

    // Multi-wing biome regions
    mctx.fillStyle = '#0f172a';
    mctx.fillRect(0, 0, size, size);

    // Zone 0: Central Meadow
    mctx.fillStyle = '#24472d';
    mctx.fillRect(mapX(-39), mapZ(-23), ((78) / MINIMAP_SPAN_X) * size, ((61) / MINIMAP_SPAN_Z) * size);
    // Zone 5: West Canyon
    mctx.fillStyle = '#2d4026';
    mctx.fillRect(mapX(-76), mapZ(-65), ((37) / MINIMAP_SPAN_X) * size, ((103) / MINIMAP_SPAN_Z) * size);
    // Zone 10: East Valley
    mctx.fillStyle = '#183d2c';
    mctx.fillRect(mapX(39), mapZ(-65), ((37) / MINIMAP_SPAN_X) * size, ((103) / MINIMAP_SPAN_Z) * size);
    // Zone 15: North Highland
    mctx.fillStyle = '#1d3a2f';
    mctx.fillRect(mapX(-39), mapZ(-65), ((78) / MINIMAP_SPAN_X) * size, ((42) / MINIMAP_SPAN_Z) * size);
    // Zone 20: Alpine Summit + East Coastline
    mctx.fillStyle = '#132e25';
    mctx.fillRect(mapX(-76), mapZ(-97), ((128) / MINIMAP_SPAN_X) * size, ((32) / MINIMAP_SPAN_Z) * size);
    mctx.fillStyle = '#0c4a6e';
    mctx.fillRect(mapX(52), mapZ(-97), ((24) / MINIMAP_SPAN_X) * size, ((32) / MINIMAP_SPAN_Z) * size);
    // Zone 25: Sky Cloud Citadel
    mctx.fillStyle = '#1e293b';
    mctx.fillRect(mapX(-35), mapZ(-134), ((70) / MINIMAP_SPAN_X) * size, ((37) / MINIMAP_SPAN_Z) * size);
    // Zone 30: Peak Citadel (full width with Rose & Orchid wings)
    mctx.fillStyle = '#1e293b';
    mctx.fillRect(mapX(-76), mapZ(-174), ((152) / MINIMAP_SPAN_X) * size, ((40) / MINIMAP_SPAN_Z) * size);
    mctx.fillStyle = 'rgba(244, 63, 94, 0.14)';
    mctx.fillRect(mapX(-76), mapZ(-174), ((152) / MINIMAP_SPAN_X) * size, ((40) / MINIMAP_SPAN_Z) * size);

    // Winding road network preview on minimap
    mctx.strokeStyle = 'rgba(212, 180, 131, 0.42)';
    mctx.lineWidth = 2.6;
    mctx.lineCap = 'round';
    mctx.lineJoin = 'round';
    const roadPaths: Array<Array<[number, number]>> = [
      [[0, 3], [-11, 9.5], [-24, 15]],
      [[0, 3], [11, 9.5], [24, 15]],
      [[0, 0], [-10, -4], [-12.5, -13.5], [0, -23]],
      [[0, 0], [10, -4], [12.5, -13.5], [0, -23]],
      [[-12.5, -13.5], [-24, -6], [-52, -8]],
      [[12.5, -13.5], [24, -6], [52, -8]],
      [[-57, 15], [-52, 0], [-52, -16], [-57, -36]],
      [[57, 15], [52, 0], [52, -16], [57, -36]],
      [[0, -23], [0, -39], [-21, -44]],
      [[0, -39], [21, -44]],
      [[0, -39], [0, -78]],
      [[-38, -81], [0, -78], [38, -81]],
      [[0, -78], [0, -119]],
      [[0, -119], [0, -152]],
      [[-48, -152], [48, -152]],
      [[-13.5, -152], [-13.5, -161.5]],
      [[13.5, -152], [13.5, -161.5]],
      [[0, -152], [0, -162.5]],
      [[-13.5, -152], [-13.5, -142.5]],
    ];
    for (const seg of roadPaths) {
      mctx.beginPath();
      seg.forEach(([rx, rz], idx) => {
        if (idx === 0) mctx.moveTo(mapX(rx), mapZ(rz));
        else mctx.lineTo(mapX(rx), mapZ(rz));
      });
      mctx.stroke();
    }
    mctx.fillStyle = 'rgba(212, 180, 131, 0.45)';
    mctx.beginPath();
    mctx.arc(mapX(0), mapZ(0), 7, 0, Math.PI * 2);
    mctx.fill();

    for (const f of FIELD_DEFINITIONS) {
      const fx = mapX(f.centerX - f.width / 2);
      const fz = mapZ(f.centerZ - f.depth / 2);
      const fw = (f.width / MINIMAP_SPAN_X) * size;
      const fh = (f.depth / MINIMAP_SPAN_Z) * size;
      mctx.fillStyle = f.accentColor;
      mctx.globalAlpha = 0.68;
      mctx.fillRect(fx, fz, fw, fh);
    }
    mctx.globalAlpha = 1;

    // Cliff walls
    mctx.fillStyle = '#475569';
    for (const w of CLIFF_WALLS) {
      mctx.fillRect(
        mapX(w.x1),
        mapZ(w.z1),
        Math.max(1.5, ((w.x2 - w.x1) / MINIMAP_SPAN_X) * size),
        Math.max(1.5, ((w.z2 - w.z1) / MINIMAP_SPAN_Z) * size),
      );
    }

    // Gates
    for (const g of ZONE_GATES) {
      mctx.fillStyle = g.color;
      if (g.orientation === 'horizontal') {
        mctx.fillRect(mapX(g.x - g.halfSpan), mapZ(g.z) - 1.2, ((g.halfSpan * 2) / MINIMAP_SPAN_X) * size, 2.4);
      } else {
        mctx.fillRect(mapX(g.x) - 1.2, mapZ(g.z - g.halfSpan), 2.4, ((g.halfSpan * 2) / MINIMAP_SPAN_Z) * size);
      }
    }

    // Hive & Siyah Ayı (Black Bear)
    const activeHiveColor = this.saveState?.hiveColor
      ? HIVE_COLOR_CATALOG.find((c) => c.id === this.saveState.hiveColor)
      : undefined;
    const { extraHeight: miniHiveExtra } = this.getHiveLayoutMetrics();
    const miniExtraPx = miniHiveExtra * 1.4;
    mctx.fillStyle = activeHiveColor ? activeHiveColor.primaryColor : '#f59e0b';
    mctx.fillRect(mapX(HIVE_POS.x) - 5, mapZ(HIVE_POS.z) - 2 - miniExtraPx, 10, 4 + miniExtraPx);
    mctx.fillStyle = '#18181b';
    mctx.strokeStyle = '#fbbf24';
    mctx.lineWidth = 1.1;
    mctx.beginPath();
    mctx.arc(mapX(BEAR_POS.x), mapZ(BEAR_POS.z), 3.0, 0, Math.PI * 2);
    mctx.fill();
    mctx.stroke();

    // 15-Bee Zone Gezgin Arıcı NPC
    mctx.fillStyle = '#059669';
    mctx.strokeStyle = '#fde047';
    mctx.lineWidth = 1.1;
    mctx.beginPath();
    mctx.arc(mapX(HIGHLAND_NPC_POS.x), mapZ(HIGHLAND_NPC_POS.z), 3.0, 0, Math.PI * 2);
    mctx.fill();
    mctx.stroke();

    // 25-Bee Zone Color Bee NPC
    mctx.fillStyle = '#ec4899';
    mctx.strokeStyle = '#fef08a';
    mctx.lineWidth = 1.1;
    mctx.beginPath();
    mctx.arc(mapX(COLOR_BEE_POS.x), mapZ(COLOR_BEE_POS.z), 3.0, 0, Math.PI * 2);
    mctx.fill();
    mctx.stroke();

    // 30-Bee Zone Color Bear NPC
    mctx.fillStyle = '#f97316';
    mctx.strokeStyle = '#67e8f9';
    mctx.lineWidth = 1.1;
    mctx.beginPath();
    mctx.arc(mapX(COLOR_BEAR_POS.x), mapZ(COLOR_BEAR_POS.z), 3.0, 0, Math.PI * 2);
    mctx.fill();
    mctx.stroke();

    // 30-Bee Zone Rainbow Tree
    mctx.fillStyle = '#ec4899';
    mctx.strokeStyle = '#fde047';
    mctx.lineWidth = 1.3;
    mctx.beginPath();
    mctx.arc(mapX(RAINBOW_TREE_POS.x), mapZ(RAINBOW_TREE_POS.z), 3.6, 0, Math.PI * 2);
    mctx.fill();
    mctx.stroke();

    // World Shops
    for (const shop of WORLD_SHOPS) {
      mctx.fillStyle = shop.primaryColor;
      mctx.strokeStyle = shop.accentColor;
      mctx.lineWidth = 0.9;
      mctx.beginPath();
      mctx.rect(mapX(shop.x) - 2.6, mapZ(shop.z) - 2.0, 5.2, 4.0);
      mctx.fill();
      mctx.stroke();
    }
    mctx.restore();

    mctx.strokeStyle = '#6e4318';
    mctx.lineWidth = 3;
    mctx.beginPath();
    mctx.roundRect(1.5, 1.5, size - 3, size - 3, 12);
    mctx.stroke();

    mctx.strokeStyle = '#fbbf24';
    mctx.lineWidth = 1;
    mctx.beginPath();
    mctx.roundRect(3.2, 3.2, size - 6.4, size - 6.4, 10);
    mctx.stroke();

    this.minimapBgCanvas = c;
  }

  private rollFlowerDensity(weights: DensityWeight[]): number {
    const r = Math.random();
    let acc = 0;
    for (let i = 0; i < weights.length; i++) {
      acc += weights[i].weight;
      if (r <= acc) return weights[i].level;
    }
    return weights[weights.length - 1]?.level ?? 1;
  }

  private buildWorld() {
    this.fieldFlowerIndices = FIELD_DEFINITIONS.map(() => []);

    FIELD_DEFINITIONS.forEach((field, fieldIdx) => {
      const spacing = 1.3;
      const cols = Math.floor((field.width - 1.4) / spacing);
      const rows = Math.floor((field.depth - 1.4) / spacing);
      const startX = field.centerX - ((cols - 1) * spacing) / 2;
      const startZ = field.centerZ - ((rows - 1) * spacing) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * spacing + (Math.random() - 0.5) * 0.34;
          const z = startZ + r * spacing + (Math.random() - 0.5) * 0.34;
          const roll = Math.random();
          let colorType: PollenColor = 'white';
          const wRed = field.weights.red;
          const wBlue = wRed + field.weights.blue;
          const wBlack = wBlue + field.weights.black;
          const wGreen = wBlack + field.weights.green;
          if (roll < wRed) colorType = 'red';
          else if (roll < wBlue) colorType = 'blue';
          else if (roll < wBlack) colorType = 'black';
          else if (roll < wGreen) colorType = 'green';
          else colorType = 'white';

          const spriteKey: Flower2D['spriteKey'] =
            colorType === 'red'
              ? 'red'
              : colorType === 'blue'
                ? 'blue'
                : colorType === 'black'
                  ? 'black'
                  : colorType === 'green'
                    ? 'green'
                    : 'white';

          const density = this.rollFlowerDensity(field.densityWeights);

          const petalColor =
            spriteKey === 'red'
              ? '#fb7185'
              : spriteKey === 'blue'
                ? '#38bdf8'
                : spriteKey === 'black'
                  ? '#a855f7'
                  : spriteKey === 'green'
                    ? '#4ade80'
                    : '#f8fafc';

          const idx = this.flowers.length;
          this.flowers.push({
            index: idx,
            x,
            z,
            fieldIdx,
            colorType,
            spriteKey,
            density,
            pollen: 1,
            baseScale: 0.78 + density * 0.045 + Math.random() * 0.14,
            rotation: Math.random() * Math.PI * 2,
            petalColor,
          });
          this.fieldFlowerIndices[fieldIdx].push(idx);

          const gx = Math.floor(x / CELL_SIZE);
          const gz = Math.floor(z / CELL_SIZE);
          const key = this.gridKey(gx, gz);
          let bucket = this.flowerGrid.get(key);
          if (!bucket) {
            bucket = [];
            this.flowerGrid.set(key, bucket);
          }
          bucket.push(idx);
        }
      }
    });

    // Spawn Mobs across fields according to exact count/level/hp
    FIELD_DEFINITIONS.forEach((f, idx) => {
      if (!f.mob || f.mob.count <= 0) return;
      for (let m = 0; m < f.mob.count; m++) {
        const angleOffset = (m / f.mob.count) * Math.PI * 2;
        const spread = f.mob.count > 1 ? 3.2 : 0;
        const homeX = f.centerX + Math.cos(angleOffset) * spread;
        const homeZ = f.centerZ + Math.sin(angleOffset) * spread;
        this.bugs.push({
          id: `bug_${f.id}_${m}`,
          name: f.mob.name,
          type: f.mob.type,
          level: f.mob.level,
          mobDef: f.mob,
          fieldIdx: idx,
          homeX,
          homeZ,
          x: homeX,
          z: homeZ,
          angle: 0,
          hp: f.mob.hp,
          maxHp: f.mob.hp,
          alive: true,
          respawnTimer: 0,
          patrolAngle: angleOffset + Math.random() * 0.6,
          hitFlash: 0,
          attackCooldown: 0,
          aggro: false,
          burnTimer: 0,
          burnTickTimer: 1.0,
        });
      }
    });

    // Perimeter & Scenic Trees, Bushes, Rocks, Lanterns across the multi-wing mountain
    this.trees = [
      // Zone 30 Peak Citadel framing (Rose & Orchid Wings)
      { x: -67, z: -165, scale: 1.4, kind: 'pine' },
      { x: 67, z: -165, scale: 1.4, kind: 'pine' },
      { x: -67, z: -141, scale: 1.35, kind: 'pine' },
      { x: 67, z: -141, scale: 1.35, kind: 'pine' },
      { x: -29, z: -165, scale: 1.3, kind: 'pine' },
      { x: 29, z: -165, scale: 1.3, kind: 'pine' },
      { x: -29, z: -141, scale: 1.25, kind: 'pine' },
      { x: 29, z: -141, scale: 1.25, kind: 'pine' },
      // Zone 25 Sky Peak framing
      { x: -29, z: -126, scale: 1.35, kind: 'pine' },
      { x: 29, z: -126, scale: 1.35, kind: 'pine' },
      { x: -25, z: -106, scale: 1.25, kind: 'pine' },
      { x: 25, z: -106, scale: 1.25, kind: 'pine' },
      // Zone 20 Tree Field forest & Summit framing
      { x: -66, z: -90, scale: 1.45, kind: 'pine' },
      { x: -58, z: -80, scale: 1.4, kind: 'pine' },
      { x: -65, z: -72, scale: 1.35, kind: 'pine' },
      { x: -20, z: -90, scale: 1.2, kind: 'pine' },
      { x: 20, z: -90, scale: 1.2, kind: 'pine' },
      { x: -18, z: -72, scale: 1.15, kind: 'pine' },
      { x: 18, z: -72, scale: 1.15, kind: 'pine' },
      // Zone 15 North Highland
      { x: -34, z: -58, scale: 1.25, kind: 'pine' },
      { x: 34, z: -58, scale: 1.25, kind: 'pine' },
      { x: -34, z: -30, scale: 1.2, kind: 'pine' },
      { x: 34, z: -30, scale: 1.2, kind: 'pine' },
      // Zone 5 West Canyon
      { x: -69, z: -55, scale: 1.35, kind: 'pine' },
      { x: -45, z: -56, scale: 1.2, kind: 'pine' },
      { x: -69, z: -14, scale: 1.25, kind: 'oak' },
      { x: -69, z: 28, scale: 1.3, kind: 'oak' },
      { x: -45, z: 29, scale: 1.2, kind: 'oak' },
      // Zone 10 East Valley
      { x: 69, z: -55, scale: 1.4, kind: 'pine' },
      { x: 45, z: -56, scale: 1.25, kind: 'pine' },
      { x: 69, z: -14, scale: 1.3, kind: 'pine' },
      { x: 69, z: 28, scale: 1.3, kind: 'oak' },
      { x: 45, z: 29, scale: 1.2, kind: 'pine' },
      // Zone 0 Central Meadow
      { x: -33, z: -16, scale: 1.2, kind: 'oak' },
      { x: 33, z: -16, scale: 1.2, kind: 'oak' },
      { x: -34, z: 29, scale: 1.25, kind: 'oak' },
      { x: 34, z: 29, scale: 1.25, kind: 'oak' },
      { x: -12, z: 30, scale: 1.15, kind: 'oak' },
      { x: 12, z: 30, scale: 1.15, kind: 'oak' },
    ];

    this.bushes = [
      { x: -13, z: 12, scale: 0.95 },
      { x: 13, z: 12, scale: 0.95 },
      { x: -11, z: 23, scale: 1.0 },
      { x: 11, z: 23, scale: 1.0 },
      { x: -26, z: -15, scale: 0.95 },
      { x: 26, z: -15, scale: 0.95 },
      { x: -46, z: 4, scale: 1.0 },
      { x: -46, z: -23, scale: 1.0 },
      { x: 46, z: 4, scale: 1.0 },
      { x: 46, z: -23, scale: 1.0 },
      { x: -8, z: -34, scale: 0.95 },
      { x: 8, z: -34, scale: 0.95 },
      { x: -22, z: -76, scale: 1.0 },
      { x: 22, z: -76, scale: 1.0 },
    ];

    this.rocks = [
      { x: -35, z: -19, scale: 1.15, rot: 0.4 },
      { x: 35, z: -19, scale: 1.15, rot: -0.5 },
      { x: -44, z: -15, scale: 1.2, rot: 0.2 },
      { x: 44, z: -15, scale: 1.2, rot: -0.3 },
      { x: -9, z: -60, scale: 1.25, rot: 0.5 },
      { x: 9, z: -60, scale: 1.25, rot: -0.4 },
      { x: -11, z: -92, scale: 1.25, rot: 0.3 },
      { x: 11, z: -92, scale: 1.25, rot: -0.4 },
      { x: 52.5, z: -72, scale: 1.2, rot: 0.2 },
      { x: 52.5, z: -89, scale: 1.3, rot: -0.3 },
      { x: -24, z: -144, scale: 1.25, rot: 0.2 },
      { x: 24, z: -144, scale: 1.25, rot: -0.25 },
      { x: -65, z: -152, scale: 1.3, rot: 0.3 },
      { x: 65, z: -152, scale: 1.3, rot: -0.35 },
    ];

    this.lanterns = [
      { x: -7.5, z: -12 },
      { x: 7.5, z: -12 },
      { x: -35, z: -9.5 },
      { x: -35, z: -2.5 },
      { x: 35, z: -9.5 },
      { x: 35, z: -2.5 },
      { x: -3.6, z: -20 },
      { x: 3.6, z: -20 },
      { x: -3.2, z: -36 },
      { x: 3.2, z: -36 },
      { x: -3.6, z: -61.5 },
      { x: 3.6, z: -61.5 },
      { x: -12, z: -78 },
      { x: 12, z: -78 },
      { x: -3.6, z: -93.5 },
      { x: 3.6, z: -93.5 },
      { x: -3.6, z: -102 },
      { x: 3.6, z: -102 },
      { x: -3.6, z: -140 },
      { x: 3.6, z: -140 },
      { x: -3.6, z: -160 },
      { x: 3.6, z: -160 },
    ];
  }

  public syncSaveState(next: SaveState) {
    const prevHiveColor = this.saveState?.hiveColor ?? null;
    this.saveState = next;
    this.bonuses = computeGlobalBonuses(next);
    if (prevHiveColor !== (next.hiveColor ?? null)) {
      this.buildMinimapBg();
    }

    const wantedIds = new Set(next.bees.map((b) => b.uid));
    this.bees = this.bees.filter((b) => wantedIds.has(b.owned.uid));

    next.bees.forEach((owned, idx) => {
      const sp = BEE_CATALOG[owned.speciesId] ?? BEE_CATALOG.basic;
      const dinoRange: [number, number] = this.bonuses.dinoLoveFast ? [40, 60] : [60, 80];
      const halRange: [number, number] = owned.gifted ? [25, 35] : [30, 50];
      const dupeBase = owned.gifted ? 7 : 12;
      const existing = this.bees.find((b) => b.owned.uid === owned.uid);
      if (existing) {
        const speciesChanged = existing.owned.speciesId !== owned.speciesId;
        existing.owned = owned;
        if (speciesChanged) {
          existing.abilityCooldown = this.rollSpeciesTokenCooldown(
            sp.id,
            sp.rarity,
            idx,
          );
          existing.dinoLoveCooldown = dinoRange[0] + Math.random() * (dinoRange[1] - dinoRange[0]);
          existing.hallucinationCooldown = halRange[0] + Math.random() * (halRange[1] - halRange[0]);
          existing.gamaCooldown = 50 + Math.random() * 25;
          existing.dupeCooldown = dupeBase;
          existing.demonTokenCooldown = 35 + Math.random() * 10;
          existing.demonBombCooldown = 10 + Math.random() * 6;
          existing.flowerTokenCooldown = 11 + Math.random() * 11;
          existing.flowerUltiCooldown = 34 + Math.random() * 9;
          existing.rainbowTokenCooldown = 35;
          existing.rainbowBombCooldown = 20;
          existing.cloudCooldown =
            sp.id === 'cloud_bee'
              ? owned.gifted
                ? 30 + Math.random() * 5
                : 40 + Math.random() * 10
              : 35;
          existing.tsunamiCooldown =
            sp.id === 'tsunami_bee' ? 15 + Math.random() * 15 : 25;
        } else if (this.bonuses.dinoLoveFast && existing.dinoLoveCooldown > 60) {
          existing.dinoLoveCooldown = 40 + Math.random() * 20;
        }
      } else {
        const angle = (idx / Math.max(1, next.bees.length)) * Math.PI * 2;
        this.bees.push({
          owned,
          x: this.playerX + Math.cos(angle) * 2.2,
          z: this.playerZ + Math.sin(angle) * 2.2,
          angle: 0,
          state: 'follow',
          targetFlowerIdx: -1,
          gatherOrbiting: false,
          gatherOrbitTimer: 0,
          gatherOrbitAngle: Math.random() * Math.PI * 2,
          energy: sp.maxEnergy,
          sleepTimer: 0,
          timer: Math.random() * 0.6,
          abilityCooldown: this.rollSpeciesTokenCooldown(sp.id, sp.rarity, idx),
          dinoLoveCooldown: dinoRange[0] + Math.random() * (dinoRange[1] - dinoRange[0]),
          hallucinationCooldown: 10 + Math.random() * (halRange[1] - 10),
          gamaCooldown: 20 + Math.random() * 35,
          dupeCooldown: 4 + Math.random() * dupeBase,
          demonTokenCooldown: 8 + Math.random() * 12,
          demonBombCooldown: 5 + Math.random() * 7,
          flowerTokenCooldown: 5 + Math.random() * 8,
          flowerUltiCooldown: 12 + Math.random() * 15,
          rainbowTokenCooldown: 10 + Math.random() * 10,
          rainbowBombCooldown: 6 + Math.random() * 6,
          cloudCooldown:
            sp.id === 'cloud_bee'
              ? owned.gifted
                ? 10 + Math.random() * 6
                : 12 + Math.random() * 10
              : 14 + Math.random() * 10,
          tsunamiCooldown:
            sp.id === 'tsunami_bee' ? 6 + Math.random() * 8 : 8 + Math.random() * 8,
          tokenFlashTimer: 0,
          tokenFlashColor: '#facc15',
          wingPhase: Math.random() * 10,
          hoverSeed: idx * 1.3,
          dashTimer: 0,
          dashDuration: 0.28,
          dashStartX: 0,
          dashStartZ: 0,
          dashEndX: 0,
          dashEndZ: 0,
        });
      }
    });
  }

  private hasGiftedSpecies(speciesId: string): boolean {
    return this.saveState.bees.some((b) => b.speciesId === speciesId && b.gifted);
  }

  private getRarityTokenRange(rarity: BeeRarity, speciesId?: string): [number, number] {
    if (speciesId === 'demon') return [35, 45];
    if (speciesId === 'flower') return [11, 22];
    switch (rarity) {
      case 'Basic':
        return [20, 30];
      case 'Rare':
        return [15, 25];
      case 'Epic':
        return [20, 25];
      case 'Legendary':
        return [20, 30];
      case 'Mythic':
        return [15, 20];
      case 'Super':
        return [15, 25];
      case 'Rainbow':
        return [20, 35];
    }
  }

  private rollBeeTokenCooldown(rarity: BeeRarity, speciesId?: string): number {
    const [min, max] = this.getRarityTokenRange(rarity, speciesId);
    return min + Math.random() * (max - min);
  }

  private rollSpeciesTokenCooldown(speciesId: string, rarity: BeeRarity, index: number): number {
    const [min, max] = this.getRarityTokenRange(rarity, speciesId);
    const frac = (index * 0.61803398875 + Math.random() * 0.12) % 1;
    const low = Math.min(min, 3);
    return low + frac * (max - low);
  }

  public setAutoDig(enabled: boolean) {
    this.autoDig = enabled;
  }

  public teleportToHive() {
    this.teleportTo(CONVERT_PAD_POS.x, CONVERT_PAD_POS.z + 1.0);
    this.isConverting = this.getTotalPollen() > 0;
  }

  public resetCharacterToHive() {
    this.mouseDown = false;
    this.touchSwing = false;
    this.touchMoveX = 0;
    this.touchMoveZ = 0;
    this.isConverting = false;
    this.playerAngle = -Math.PI / 2;
    this.teleportTo(0, 3.0);
    this.spawnPopupAtWorld(0, 1.8, 'Karakter Sıfırlandı!', '#38bdf8', true);
    this.emitHudSnapshot();
  }

  public teleportTo(x: number, z: number) {
    this.playerX = x;
    this.playerZ = z;
    this.camX = x;
    this.camZ = z;
    this.playerVx = 0;
    this.playerVz = 0;
    this.isConverting = false;
    sound.playJump();
  }

  public respawnAllBugs() {
    for (let i = 0; i < this.bugs.length; i++) {
      this.bugs[i].alive = true;
      this.bugs[i].hp = this.bugs[i].maxHp;
      this.bugs[i].respawnTimer = 0;
      this.bugs[i].hitFlash = 0;
    }
    this.spawnPopupAtWorld(this.playerX, this.playerZ - 1.2, 'Tüm Böcekler Canlandı!', '#fb7185', true);
    this.emitHudSnapshot();
  }

  public grantTestBuffs() {
    const now = performance.now();
    this.buffs.set('red_boost', { id: 'red_boost', label: 'Red Boost', color: '#fb7185', stacks: 10, maxStacks: 10, expiresAt: now + 10000 });
    this.buffs.set('blue_boost', { id: 'blue_boost', label: 'Blue Boost', color: '#38bdf8', stacks: 10, maxStacks: 10, expiresAt: now + 10000 });
    this.buffs.set('white_boost', { id: 'white_boost', label: 'White Boost', color: '#f8fafc', stacks: 10, maxStacks: 10, expiresAt: now + 10000 });
    this.buffs.set('black_boost', { id: 'black_boost', label: 'Black Boost', color: '#c084fc', stacks: 10, maxStacks: 10, expiresAt: now + 10000 });
    this.buffs.set('green_boost', { id: 'green_boost', label: 'Green Boost', color: '#4ade80', stacks: 10, maxStacks: 10, expiresAt: now + 10000 });
    this.buffs.set('attack_boost', { id: 'attack_boost', label: 'Attack Boost', color: '#f87171', stacks: 5, maxStacks: 5, expiresAt: now + 20000 });
    this.buffs.set('focus', { id: 'focus', label: 'Focus', color: '#34d399', stacks: 20, maxStacks: 20, expiresAt: now + 25000 });
    this.buffs.set('melody', { id: 'melody', label: 'Melody', color: '#d8b4fe', stacks: 1, maxStacks: 1, expiresAt: now + 30000 });
    this.buffs.set('eye', { id: 'eye', label: 'Eye Token', color: '#7dd3fc', stacks: 4, maxStacks: 4, expiresAt: now + 15000 });
    this.spawnPopupAtWorld(this.playerX, this.playerZ - 1.2, 'Maks. Güçlendirmeler!', '#facc15', true);
    this.emitHudSnapshot();
  }

  public activatePotionBuff(potion: PotionDef) {
    this.addBuff(potion.buffId, potion.name, potion.primaryColor, 1, potion.durationMs);
    this.spawnPopupAtWorld(
      this.playerX,
      this.playerZ - 1.25,
      potion.isSuper
        ? `⚗️ ${potion.name} (1.65x Polen & 1.75x Depolama)!`
        : `🧪 ${potion.name} (1.2x ${potion.colorLabel})!`,
      potion.accentColor,
      true,
    );
    this.emitHudSnapshot();
  }

  public consumePendingPollenForInstantConvert(): {
    pendingTotal: number;
    pendingFieldCounts: Record<string, number>;
  } {
    const pendingTotal =
      this.pendingPollen.white +
      this.pendingPollen.red +
      this.pendingPollen.blue +
      this.pendingPollen.black +
      this.pendingPollen.green;
    const fieldCopy = { ...this.pendingFieldCounts };
    this.pendingPollen.white = 0;
    this.pendingPollen.red = 0;
    this.pendingPollen.blue = 0;
    this.pendingPollen.black = 0;
    this.pendingPollen.green = 0;
    this.pendingFieldCounts = {};
    this.isConverting = false;
    this.spawnPopupAtWorld(
      this.playerX,
      this.playerZ - 1.35,
      '⚡ INSTANT CONVERTER!',
      '#22d3ee',
      true,
    );
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      this.particles.push({
        x: this.playerX + Math.cos(a) * 0.5,
        z: this.playerZ + Math.sin(a) * 0.5,
        vx: Math.cos(a) * 4.2,
        vz: Math.sin(a) * 4.2,
        radius: 4,
        color: i % 2 === 0 ? '#22d3ee' : '#facc15',
        age: 0,
        maxAge: 0.55,
      });
    }
    this.emitHudSnapshot();
    return { pendingTotal, pendingFieldCounts: fieldCopy };
  }

  public toggleConvert() {
    if (Math.hypot(this.playerX - CONVERT_PAD_POS.x, this.playerZ - CONVERT_PAD_POS.z) <= 4.6) {
      if (this.getTotalPollen() > 0) {
        this.isConverting = !this.isConverting;
        if (this.isConverting) sound.playTokenCollect();
      }
    }
  }

  public setTouchControls(moveX: number, moveZ: number) {
    this.touchMoveX = moveX;
    this.touchMoveZ = moveZ;
  }

  public setTouchSwing(active: boolean) {
    this.touchSwing = active;
    if (active) {
      this.trySwingTool(false);
    }
  }

  public triggerJump() {
    if (this.hopCooldown <= 0) {
      this.hopTimer = 0.28;
      this.hopCooldown = 0.45;
      sound.playJump();
      this.executeJumpPollenHarvest();
    }
  }

  private executeJumpPollenHarvest() {
    const jumper = this.saveState.jumperId
      ? JUMPER_CATALOG.find((j) => j.id === this.saveState.jumperId)
      : undefined;
    const boot = this.saveState.bootsId
      ? BOOTS_CATALOG.find((b) => b.id === this.saveState.bootsId)
      : undefined;
    const jumpPct = (jumper?.jumpPollenPct ?? 0) || (boot?.jumpPollenPct ?? 0);
    if (jumpPct <= 0) return;

    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: this.playerX,
        z: this.playerZ,
        maxRadius: 2.8,
        color: jumper?.color ?? boot?.color ?? '#f43f5e',
        age: 0,
        duration: 0.34,
      });
    }

    const curField = this.getCurrentField();
    if (!curField || this.saveState.bees.length < curField.field.requiredBees) return;

    const tool = TOOL_CATALOG.find((t) => t.id === this.saveState.toolId) ?? TOOL_CATALOG[0];
    const peakLvlMult =
      tool.id === 'peak_shovel'
        ? 1 + Math.min(MAX_PEAK_SHOVEL_LEVEL, Math.max(0, Math.floor(this.saveState.peakShovelLevel ?? 0))) * 0.04
        : 1;
    const basePerFlower = Math.max(
      12,
      tool.pollenPerFlower * (tool.flowerOutputMult ?? 1) * peakLvlMult * 0.5,
    );

    this.harvestFlowers(
      this.playerX,
      this.playerZ,
      2.7,
      18,
      basePerFlower,
      curField.field,
      '🥾 JUMP %8!',
      jumpPct,
    );
  }

  public triggerSwing() {
    this.trySwingTool(false);
  }

  public adjustZoom(delta: number) {
    this.zoom = Math.max(0.58, Math.min(1.45, this.zoom + delta));
  }

  private getBaseViewportScale(): number {
    const vwRatio = this.viewW / 1200;
    const vhRatio = this.viewH / 720;
    const minRatio = Math.min(vwRatio, vhRatio);
    return Math.max(0.56, Math.min(1.0, Math.sqrt(Math.max(0.31, minRatio * 1.15))));
  }

  private getEffectiveScale(): number {
    return PX_PER_METER * this.zoom * this.getBaseViewportScale();
  }

  private getBagCapacity(): number {
    const baseCap = getEffectiveBagCapacity(this.saveState);
    const superMult = this.getBuffMultiplier('super_potion') > 0 ? 1.75 : 1.0;
    return Math.round(baseCap * superMult);
  }

  private getTotalPollen(): number {
    const p = this.saveState.pollen;
    return (
      p.white +
      p.red +
      p.blue +
      (p.black ?? 0) +
      (p.green ?? 0) +
      this.pendingPollen.white +
      this.pendingPollen.red +
      this.pendingPollen.blue +
      this.pendingPollen.black +
      this.pendingPollen.green
    );
  }

  private getFieldAt(x: number, z: number): { field: FieldDef; index: number } | null {
    for (let i = 0; i < FIELD_DEFINITIONS.length; i++) {
      const f = FIELD_DEFINITIONS[i];
      if (
        Math.abs(x - f.centerX) <= f.width / 2 + 0.6 &&
        Math.abs(z - f.centerZ) <= f.depth / 2 + 0.6
      ) {
        return { field: f, index: i };
      }
    }
    return null;
  }

  private getCurrentField(): { field: FieldDef; index: number } | null {
    return this.getFieldAt(this.playerX, this.playerZ);
  }

  private getBuffMultiplier(id: string): number {
    const b = this.buffs.get(id);
    if (!b || b.expiresAt < performance.now()) return 0;
    return b.stacks;
  }

  private addBuff(id: string, label: string, color: string, maxStacks: number, durationMs = 10000) {
    const now = performance.now();
    const cur = this.buffs.get(id);
    const stacks = cur && cur.expiresAt > now ? Math.min(maxStacks, cur.stacks + 1) : 1;
    this.buffs.set(id, { id, label, color, stacks, maxStacks, expiresAt: now + durationMs });
  }

  private getCritInfo(): { chance: number; damageMult: number } {
    const focusStacks = this.getBuffMultiplier('focus');
    const melodyActive = this.getBuffMultiplier('melody') > 0;
    const rainbowCritActive = this.getBuffMultiplier('rainbow_crit') > 0;
    const baseChance = Math.min(
      1,
      (0.01 + this.bonuses.critChanceBonus + focusStacks * 0.05) *
        (this.bonuses.critChanceMult ?? 1),
    );
    const chance = rainbowCritActive ? 1.0 : baseChance;
    const damageMult =
      (melodyActive ? 4 : 2) *
      (1 + (this.bonuses.critDamageBonus ?? 0)) *
      (this.bonuses.critDamageMult ?? 1);
    return { chance, damageMult };
  }

  private getFlowerDensityMult(density: number): number {
    return Math.pow(1.18, Math.max(0, density - 1));
  }

  private getLevelDamageFactor(beeLevel: number, mobLevel: number): number {
    const diff = mobLevel - beeLevel;
    if (diff <= 0) return 1.0;
    if (diff === 1) return 0.75; // -%25
    if (diff === 2) return 0.6; // -%40
    if (diff === 3) return 0.5; // -%50
    if (diff === 4) return 0.4; // -%60
    return 0.15; // +5 lvl ve üzeri: -%85
  }

  private isPlayerInsideCloud(): boolean {
    const now = performance.now();
    for (const c of this.activeClouds) {
      if (c.expiresAt > now && Math.hypot(this.playerX - c.x, this.playerZ - c.z) <= c.radius) {
        return true;
      }
    }
    return false;
  }

  private getInstantConvertRate(color?: PollenColor): number {
    const darkTokenBonus = this.getBuffMultiplier('dark_token') > 0 ? 0.12 : 0;
    const hallucinationBonus = this.getBuffMultiplier('hallucination') > 0 ? 0.5 : 0;
    const rainbowBonus = this.getBuffMultiplier('rainbow_token') > 0 ? 1.0 : 0;
    const cloudBonus = this.isPlayerInsideCloud() ? 1.0 : 0;
    const colorBonus = color ? (this.bonuses.colorInstantConvert?.[color] ?? 0) : 0;
    return Math.min(
      1.0,
      Math.max(
        0,
        (this.bonuses.instantConvert ?? 0) +
          colorBonus +
          darkTokenBonus +
          hallucinationBonus +
          rainbowBonus +
          cloudBonus,
      ),
    );
  }

  private getColorPollenMult(color: PollenColor): number {
    const eyeMult = Math.pow(1.3, this.getBuffMultiplier('eye'));
    const dwarfActive = this.getBuffMultiplier('dwarf_boost') > 0;
    const dwarfAllMult = dwarfActive ? 1.2 : 1.0;
    const dwarfGreenMult = dwarfActive && color === 'green' ? 1.25 : 1.0;
    const dinoActive = this.getBuffMultiplier('dino_love') > 0;
    const dinoAllMult = dinoActive ? 1.1 : 1.0;
    const dinoGreenMult = dinoActive && color === 'green' ? 1.25 : 1.0;
    const iceActive = this.getBuffMultiplier('ice_token') > 0;
    const iceColorMult = iceActive && (color === 'blue' || color === 'white') ? 1.33 : 1.0;
    const darkActive = this.getBuffMultiplier('dark_token') > 0;
    const darkBlackMult = darkActive && color === 'black' ? 1.5 : 1.0;
    const hallucinationMult = this.getBuffMultiplier('hallucination') > 0 ? 1.5 : 1.0;
    const rainbowTokenMult = this.getBuffMultiplier('rainbow_token') > 0 ? 2.0 : 1.0;
    const flowerTokenMult =
      this.getBuffMultiplier('flower_token') > 0
        ? (this.hasGiftedSpecies('flower') ? 1.75 : 1.5)
        : 1.0;
    const blackBoostBase = this.bonuses.blackBoost15x ? 1.28 : 1.16;
    const potionMult = this.getBuffMultiplier(`${color}_potion`) > 0 ? 1.2 : 1.0;
    const superPotionMult = this.getBuffMultiplier('super_potion') > 0 ? 1.65 : 1.0;
    const demonRedMult = this.getBuffMultiplier('demon_token') > 0 ? 1.75 : 1.0;
    const allMult =
      this.bonuses.allPollen *
      eyeMult *
      dwarfAllMult *
      dinoAllMult *
      superPotionMult *
      hallucinationMult *
      rainbowTokenMult *
      flowerTokenMult;
    if (color === 'red') return Math.pow(1.16, this.getBuffMultiplier('red_boost')) * this.bonuses.redPollen * potionMult * allMult * demonRedMult;
    if (color === 'blue') return Math.pow(1.16, this.getBuffMultiplier('blue_boost')) * this.bonuses.bluePollen * iceColorMult * potionMult * allMult;
    if (color === 'black') return Math.pow(blackBoostBase, this.getBuffMultiplier('black_boost')) * this.bonuses.blackPollen * darkBlackMult * potionMult * allMult;
    if (color === 'green') return Math.pow(1.16, this.getBuffMultiplier('green_boost')) * this.bonuses.greenPollen * dwarfGreenMult * dinoGreenMult * potionMult * allMult;
    return Math.pow(1.16, this.getBuffMultiplier('white_boost')) * this.bonuses.whitePollen * iceColorMult * potionMult * allMult;
  }

  private trySwingTool(aimAtMouse: boolean) {
    if (this.toolCooldown > 0) return;
    const tool = TOOL_CATALOG.find((t) => t.id === this.saveState.toolId) ?? TOOL_CATALOG[0];
    this.toolCooldown = tool.cooldown;
    this.swingTimer = 0.22;
    this.swingDir *= -1;
    this.isConverting = false;
    sound.playSwing();

    this.toolSwingCount++;
    const isSpecialStrike = Boolean(
      tool.specialStrikeEvery && this.toolSwingCount % tool.specialStrikeEvery === 0,
    );

    if (aimAtMouse) {
      const scale = this.getEffectiveScale();
      const worldMouseX = this.camX + (this.mouseScreenX - this.viewW / 2) / scale;
      const worldMouseZ = this.camZ + (this.mouseScreenY - this.viewH / 2) / scale;
      this.playerAngle = Math.atan2(worldMouseZ - this.playerZ, worldMouseX - this.playerX);
    }

    const hitX = this.playerX + Math.cos(this.playerAngle) * 1.45;
    const hitZ = this.playerZ + Math.sin(this.playerAngle) * 1.45;

    const curField = this.getCurrentField();
    const { chance, damageMult } = this.getCritInfo();
    const isCrit = Boolean(curField) && Math.random() < chance;

    const hitRadius = tool.radius * (isSpecialStrike ? 1.6 : 1.0) * (isCrit ? 1.42 : 1.0);
    const specialCount = tool.specialMaxFlowers ?? Math.round(tool.maxFlowers * 1.5);
    const maxFlowers = (isSpecialStrike ? specialCount : tool.maxFlowers) * (isCrit ? 2 : 1);

    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: hitX,
        z: hitZ,
        maxRadius: hitRadius,
        color: isSpecialStrike ? '#fde047' : isCrit ? '#34d399' : tool.accentColor,
        age: 0,
        duration: isSpecialStrike || isCrit ? 0.38 : 0.24,
      });
    }

    if (isSpecialStrike) {
      sound.playFanfare();
      for (let s = 0; s < 12; s++) {
        const a = (s / 12) * Math.PI * 2;
        this.particles.push({
          x: hitX + Math.cos(a) * 0.9,
          z: hitZ + Math.sin(a) * 0.9,
          vx: Math.cos(a) * 3.6,
          vz: Math.sin(a) * 3.6,
          radius: 3.6,
          color: '#fef08a',
          age: 0,
          maxAge: 0.42,
        });
      }
    }

    if (!curField) return;

    const critMult = isCrit ? damageMult : 1.0;
    const toolPollenMult = this.bonuses.toolPollenMult ?? 1;
    const peakLevelMult =
      tool.id === 'peak_shovel'
        ? 1 + Math.min(MAX_PEAK_SHOVEL_LEVEL, Math.max(0, Math.floor(this.saveState.peakShovelLevel ?? 0))) * 0.04
        : 1.0;
    const flowerTokenActive = this.getBuffMultiplier('flower_token') > 0;
    const flowerToolMult = flowerTokenActive ? (this.hasGiftedSpecies('flower') ? 3.0 : 2.0) : 1.0;
    const baseFlowerAmount =
      tool.id === 'rainbow_shovel'
        ? (isSpecialStrike ? 999 : 347)
        : (isSpecialStrike ? tool.pollenPerFlower * 2.0 : tool.pollenPerFlower);
    const basePollen =
      baseFlowerAmount *
      peakLevelMult *
      critMult *
      toolPollenMult *
      flowerToolMult *
      (tool.flowerOutputMult ?? 1);

    const activeFlowerPct = isSpecialStrike
      ? (tool.specialFlowerPollenPct ?? tool.flowerPollenPct)
      : tool.flowerPollenPct;

    const tag = isSpecialStrike
      ? (isCrit ? '★ ÖZEL KRİTİK!' : '★ ÖZEL VURUŞ!')
      : (isCrit ? 'KRİTİK!' : undefined);

    this.harvestFlowers(
      hitX,
      hitZ,
      hitRadius,
      maxFlowers,
      basePollen,
      curField.field,
      tag,
      activeFlowerPct,
    );
  }

  private harvestFlowers(
    cx: number,
    cz: number,
    radius: number,
    maxFlowers: number,
    basePollenPerFlower: number,
    field: FieldDef,
    tag?: string,
    flowerPollenPct?: number,
  ) {
    const cap = this.getBagCapacity();
    let remaining = cap - this.getTotalPollen();

    if (remaining <= 0) {
      this.spawnPopupAtWorld(cx, cz - 0.8, 'Çanta Dolu!', '#f87171', true);
      return;
    }

    const rSq = radius * radius;
    const minCx = Math.floor((cx - radius) / CELL_SIZE);
    const maxCx = Math.floor((cx + radius) / CELL_SIZE);
    const minCz = Math.floor((cz - radius) / CELL_SIZE);
    const maxCz = Math.floor((cz + radius) / CELL_SIZE);

    const candidates: Array<{ fl: Flower2D; distSq: number }> = [];
    for (let gx = minCx; gx <= maxCx; gx++) {
      for (let gz = minCz; gz <= maxCz; gz++) {
        const bucket = this.flowerGrid.get(this.gridKey(gx, gz));
        if (!bucket) continue;
        for (let b = 0; b < bucket.length; b++) {
          const fl = this.flowers[bucket[b]];
          const dx = fl.x - cx;
          const dz = fl.z - cz;
          const distSq = dx * dx + dz * dz;
          if (distSq <= rSq && fl.pollen > 0.02) {
            candidates.push({ fl, distSq });
          }
        }
      }
    }

    if (candidates.length === 0) return;
    candidates.sort((a, b) => a.distSq - b.distSq);
    const pickCount = Math.min(maxFlowers, candidates.length);

    const gains: PollenCounts = { white: 0, red: 0, blue: 0, black: 0, green: 0 };
    const instantGains: PollenCounts = { white: 0, red: 0, blue: 0, black: 0, green: 0 };
    let instantHoneyTotal = 0;

    for (let i = 0; i < pickCount; i++) {
      if (remaining <= 0) break;
      const fl = candidates[i].fl;
      if (fl.pollen <= 0.02) continue;
      const take = flowerPollenPct
        ? Math.min(fl.pollen, Math.max(0.01, fl.pollen * flowerPollenPct))
        : Math.min(fl.pollen, 0.34 / Math.sqrt(fl.density));
      fl.pollen = Math.max(0, fl.pollen - take);

      const mult = this.getColorPollenMult(fl.colorType) * this.getFlowerDensityMult(fl.density);
      const rawAmount = basePollenPerFlower * field.pollenMultiplier * mult * fl.pollen;
      const totalAmount = Math.max(1, Math.round(rawAmount));

      let instantHoney = 0;
      let bagAmount = totalAmount;
      const instantRate = this.getInstantConvertRate(fl.colorType);

      if (instantRate > 0) {
        instantHoney = Math.max(1, Math.round(totalAmount * instantRate));
        bagAmount = Math.max(0, totalAmount - instantHoney);
        instantHoneyTotal += instantHoney;
        instantGains[fl.colorType] += instantHoney;
      }

      const clamped = Math.min(remaining, bagAmount);
      if (clamped > 0) {
        gains[fl.colorType] += clamped;
        remaining -= clamped;
      }

      if (this.particles.length < MAX_PARTICLES && Math.random() < 0.65) {
        this.particles.push({
          x: fl.x,
          z: fl.z,
          vx: (Math.random() - 0.5) * 3.4,
          vz: -1.4 - Math.random() * 2.2,
          radius: 2.5 + Math.random() * 2,
          color: fl.petalColor,
          age: 0,
          maxAge: 0.38,
        });
      }

      if (remaining <= 0) break;
    }

    if (instantHoneyTotal > 0) {
      this.pendingConvertHoney += instantHoneyTotal;
      this.pendingInstantPollen.white += instantGains.white;
      this.pendingInstantPollen.red += instantGains.red;
      this.pendingInstantPollen.blue += instantGains.blue;
      this.pendingInstantPollen.black += instantGains.black;
      this.pendingInstantPollen.green += instantGains.green;
      this.pendingInstantFieldCounts[field.id] =
        (this.pendingInstantFieldCounts[field.id] ?? 0) + instantHoneyTotal;
      sound.playTokenCollect();
    }

    const total = gains.white + gains.red + gains.blue + gains.black + gains.green;
    if (total > 0 || instantHoneyTotal > 0) {
      if (this.saveState.toolId === 'peak_shovel' || this.saveState.toolId === 'rainbow_shovel') {
        this.callbacks.onPeakShovelSwing?.();
      }
      sound.playPollenPop(Math.min(6, pickCount));
      if (total > 0) {
        this.pendingPollen.white += gains.white;
        this.pendingPollen.red += gains.red;
        this.pendingPollen.blue += gains.blue;
        this.pendingPollen.black += gains.black;
        this.pendingPollen.green += gains.green;
        this.pendingFieldCounts[field.id] = (this.pendingFieldCounts[field.id] ?? 0) + total;
      }

      const combinedR = gains.red + instantGains.red;
      const combinedB = gains.blue + instantGains.blue;
      const combinedG = gains.green + instantGains.green;
      const combinedBk = gains.black + instantGains.black;
      const combinedW = gains.white + instantGains.white;

      const color =
        combinedR >= combinedB && combinedR >= combinedG && combinedR >= combinedBk && combinedR > combinedW
          ? '#fb7185'
          : combinedB >= combinedG && combinedB >= combinedBk && combinedB > combinedW
            ? '#38bdf8'
            : combinedG >= combinedBk && combinedG > combinedW
              ? '#4ade80'
              : combinedBk > combinedW
                ? '#c084fc'
                : '#fef08a';

      const popupLabel = [
        tag,
        total > 0 ? `+${total.toLocaleString('en-US')}` : null,
        instantHoneyTotal > 0 ? `⚡+${instantHoneyTotal.toLocaleString('en-US')} Bal` : null,
      ]
        .filter(Boolean)
        .join(' ');

      this.spawnPopupAtWorld(cx, cz - 0.6, popupLabel, color, true);

      // Drop berry token matching the field's color profile
      const domColor: PollenColor =
        combinedB >= combinedBk && combinedB >= combinedG && combinedB >= combinedW && combinedB >= combinedR
          ? 'blue'
          : combinedBk >= combinedG && combinedBk >= combinedW && combinedBk >= combinedR
            ? 'black'
            : combinedG >= combinedW && combinedG >= combinedR
              ? 'green'
              : combinedR > combinedW
                ? 'red'
                : 'white';
      this.maybeDropBerry(domColor, cx, cz, 0.03, field);
    }
  }

  private resolveBerryKindForField(color: PollenColor, _field?: FieldDef): TokenKind {
    if (color === 'red') return 'redberry';
    if (color === 'blue') return 'blueberry';
    if (color === 'black') return 'blackberry';
    if (color === 'green') return 'greenberry';
    return 'whiteberry';
  }

  private maybeDropBerry(
    color: PollenColor,
    x: number,
    z: number,
    chance: number,
    field?: FieldDef,
  ) {
    const effectiveChance = chance * (this.bonuses.luckMult ?? 1);
    if (Math.random() >= effectiveChance) return;
    const kind = this.resolveBerryKindForField(color, field);
    const tx = x + (Math.random() - 0.5) * 1.1;
    const tz = z + (Math.random() - 0.5) * 1.1;
    this.spawnToken(kind, tx, tz, 1, true);
  }

  private spawnToken(
    kind: TokenKind,
    x: number,
    z: number,
    amount = 1,
    showBurst = false,
    force = false,
    sourceSpeciesId?: string,
    sourceBeeLevel?: number,
    sourceBeeGifted?: boolean,
  ) {
    if (!force && this.tokens.length > 42) return;
    const now = performance.now();
    this.tokens.push({
      id: this.tokenSeq++,
      kind,
      x,
      z,
      spawnedAt: now,
      expiresAt: now + (force ? 22000 : 14000),
      amount,
      sourceSpeciesId,
      sourceBeeLevel,
      sourceBeeGifted,
    });
    if (showBurst) {
      const meta = TOKEN_META[kind];
      const burstColor = meta.fg && meta.bg === '#18181b' ? meta.fg : meta.bg;
      if (this.rings.length < MAX_RINGS) {
        this.rings.push({
          x,
          z,
          maxRadius: 1.65,
          color: burstColor,
          age: 0,
          duration: 0.35,
        });
      }
      for (let p = 0; p < 7 && this.particles.length < MAX_PARTICLES; p++) {
        const a = (p / 7) * Math.PI * 2 + Math.random() * 0.4;
        const spd = 1.8 + Math.random() * 1.8;
        this.particles.push({
          x,
          z,
          vx: Math.cos(a) * spd,
          vz: Math.sin(a) * spd,
          radius: 3.2,
          color: p % 2 === 0 ? burstColor : '#ffffff',
          age: 0,
          maxAge: 0.38,
        });
      }
    }
  }

  private spawnPopupAtWorld(wx: number, wz: number, text: string, color: string, priority = false) {
    if (!priority && this.popupThrottle > 0) return;
    this.popupThrottle = priority ? 0.04 : 0.11;

    const scale = this.getEffectiveScale();
    const sx = (wx - this.camX) * scale + this.viewW / 2;
    const sy = (wz - this.camZ) * scale + this.viewH / 2;
    if (sx < -40 || sx > this.viewW + 40 || sy < -40 || sy > this.viewH + 40) return;
    this.callbacks.onPopup({
      id: this.popupSeq++,
      text,
      color,
      x: sx,
      y: sy,
    });
  }

  private handleResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = w;
    this.viewH = h;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private bindEvents() {
    const isTypingTarget = (target: EventTarget | null) => {
      const el = (target as HTMLElement | null) ?? (document.activeElement as HTMLElement | null);
      if (!el) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (typeof e.key !== 'string' || !e.key) return;
      if (isTypingTarget(e.target)) return;
      sound.unlock();
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (e.code === 'Space') {
        e.preventDefault();
        this.triggerJump();
      } else if (k === 'e') {
        this.handleInteractKey();
      } else if (k === 'r') {
        this.teleportToHive();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (typeof e.key !== 'string' || !e.key) return;
      this.keys.delete(e.key.toLowerCase());
    };

    const onPointerDown = (e: PointerEvent) => {
      sound.unlock();
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      this.activePointers.set(e.pointerId, { x: sx, y: sy, type: e.pointerType });

      if (this.activePointers.size === 2) {
        this.mouseDown = false;
        const pts = Array.from(this.activePointers.values());
        this.pinchBaseDist = Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
        this.pinchBaseZoom = this.zoom;
        return;
      }

      this.hasMouseAim = true;
      this.mouseScreenX = sx;
      this.mouseScreenY = sy;
      if (e.button === 0 || e.pointerType === 'touch') {
        this.mouseDown = true;
        this.trySwingTool(true);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, { x: sx, y: sy, type: e.pointerType });
        if (this.activePointers.size === 2 && this.pinchBaseDist > 0) {
          const pts = Array.from(this.activePointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          this.zoom = Math.max(0.58, Math.min(1.45, this.pinchBaseZoom * (dist / this.pinchBaseDist)));
          return;
        }
      }

      if (e.pointerType !== 'touch' || this.activePointers.has(e.pointerId)) {
        this.hasMouseAim = true;
        this.mouseScreenX = sx;
        this.mouseScreenY = sy;
      }
      this.hoverHiveSlot = this.getHiveSlotAtScreen(e.clientX, e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) {
        this.pinchBaseDist = 0;
      }
      if (e.button === 0 || e.pointerType === 'touch') {
        this.mouseDown = false;
      }
      if (e.pointerType === 'touch' && this.activePointers.size === 0) {
        this.hasMouseAim = false;
      }
    };

    const onWheel = (e: WheelEvent) => {
      this.zoom = Math.max(0.58, Math.min(1.45, this.zoom - e.deltaY * 0.0008));
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => this.handleResize());
      resizeObserver.observe(this.container);
    }

    const onBlur = () => {
      this.keys.clear();
      this.activePointers.clear();
      this.pinchBaseDist = 0;
      this.mouseDown = false;
      this.touchSwing = false;
      this.touchMoveX = 0;
      this.touchMoveZ = 0;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleResize);
    window.addEventListener('blur', onBlur);
    this.canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    this.canvas.addEventListener('wheel', onWheel, { passive: true });

    this.cleanupFns.push(() => {
      resizeObserver?.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', this.handleResize);
      window.removeEventListener('orientationchange', this.handleResize);
      window.removeEventListener('blur', onBlur);
      this.canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      this.canvas.removeEventListener('wheel', onWheel);
    });
  }

  private findNearestShop(): WorldShopDef | null {
    let best: WorldShopDef | null = null;
    let bestDist = 4.9;
    for (const shop of WORLD_SHOPS) {
      const d = Math.hypot(this.playerX - shop.x, this.playerZ - shop.z);
      if (d <= bestDist) {
        bestDist = d;
        best = shop;
      }
    }
    return best;
  }

  private handleInteractKey() {
    if (Math.hypot(this.playerX - CONVERT_PAD_POS.x, this.playerZ - CONVERT_PAD_POS.z) <= 4.6) {
      this.toggleConvert();
      return;
    }
    if (Math.hypot(this.playerX - BEAR_POS.x, this.playerZ - BEAR_POS.z) <= 5.0) {
      this.callbacks.onOpenModal('bear');
      return;
    }
    if (Math.hypot(this.playerX - HIGHLAND_NPC_POS.x, this.playerZ - HIGHLAND_NPC_POS.z) <= 5.0) {
      this.callbacks.onOpenModal('highland_npc');
      return;
    }
    if (Math.hypot(this.playerX - COLOR_BEE_POS.x, this.playerZ - COLOR_BEE_POS.z) <= 5.0) {
      this.callbacks.onOpenModal('color_bee');
      return;
    }
    if (Math.hypot(this.playerX - COLOR_BEAR_POS.x, this.playerZ - COLOR_BEAR_POS.z) <= 5.0) {
      this.callbacks.onOpenModal('color_bear');
      return;
    }
    if (Math.hypot(this.playerX - RAINBOW_TREE_POS.x, this.playerZ - RAINBOW_TREE_POS.z) <= 5.6) {
      this.callbacks.onOpenModal('rainbow_tree');
      return;
    }
    const shop = this.findNearestShop();
    if (shop) {
      this.callbacks.onOpenModal('shop', shop.tab);
    }
  }

  private flushBatches() {
    const pTotal =
      this.pendingPollen.white +
      this.pendingPollen.red +
      this.pendingPollen.blue +
      this.pendingPollen.black +
      this.pendingPollen.green;
    const iTotal =
      this.pendingInstantPollen.white +
      this.pendingInstantPollen.red +
      this.pendingInstantPollen.blue +
      this.pendingInstantPollen.black +
      this.pendingInstantPollen.green;
    if (pTotal > 0 || iTotal > 0) {
      this.callbacks.onBatchPollen(
        { ...this.pendingPollen },
        { ...this.pendingFieldCounts },
        { ...this.pendingInstantPollen },
        { ...this.pendingInstantFieldCounts },
      );
      this.pendingPollen.white = 0;
      this.pendingPollen.red = 0;
      this.pendingPollen.blue = 0;
      this.pendingPollen.black = 0;
      this.pendingPollen.green = 0;
      this.pendingFieldCounts = {};
      this.pendingInstantPollen.white = 0;
      this.pendingInstantPollen.red = 0;
      this.pendingInstantPollen.blue = 0;
      this.pendingInstantPollen.black = 0;
      this.pendingInstantPollen.green = 0;
      this.pendingInstantFieldCounts = {};
    }

    if (this.pendingConvertPollen > 0 || this.pendingConvertHoney > 0) {
      this.callbacks.onBatchConvert(this.pendingConvertPollen, this.pendingConvertHoney);
      this.pendingConvertPollen = 0;
      this.pendingConvertHoney = 0;
    }
  }

  private loop = () => {
    if (this.disposed) return;

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.08);
    this.lastTime = now;
    this.elapsed += dt;

    this.update(dt);
    this.render();

    this.frameId = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    this.toolCooldown = Math.max(0, this.toolCooldown - dt);
    this.hopTimer = Math.max(0, this.hopTimer - dt);
    this.hopCooldown = Math.max(0, this.hopCooldown - dt);
    this.gateWarnCooldown = Math.max(0, this.gateWarnCooldown - dt);
    this.swingTimer = Math.max(0, this.swingTimer - dt);
    this.popupThrottle = Math.max(0, this.popupThrottle - dt);
    this.playerInvulnTimer = Math.max(0, this.playerInvulnTimer - dt);
    this.playerHitFlash = Math.max(0, this.playerHitFlash - dt);
    this.playerRegenDelay = Math.max(0, this.playerRegenDelay - dt);

    // Player movement
    let inX = this.touchMoveX;
    let inZ = this.touchMoveZ;
    if (this.keys.has('w') || this.keys.has('arrowup')) inZ -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) inZ += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) inX -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) inX += 1;

    const len = Math.hypot(inX, inZ);
    const hasteMult = 1 + this.getBuffMultiplier('haste') * 0.14;
    const hopBoost = this.hopTimer > 0 ? 1.4 : 1.0;
    const moveSpeed =
      (11.4 + this.bonuses.flatPlayerSpeed) * this.bonuses.playerSpeed * hasteMult * hopBoost;

    if (len > 0.05) {
      inX /= len;
      inZ /= len;
      this.playerVx = inX * moveSpeed;
      this.playerVz = inZ * moveSpeed;

      if (!this.hasMouseAim && this.swingTimer <= 0) {
        const targetAngle = Math.atan2(inZ, inX);
        let diff = targetAngle - this.playerAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.playerAngle += diff * Math.min(1, dt * 14);
      }

      if (
        this.isConverting &&
        Math.hypot(this.playerX - CONVERT_PAD_POS.x, this.playerZ - CONVERT_PAD_POS.z) > 4.6
      ) {
        this.isConverting = false;
      }
    } else {
      const damp = Math.exp(-14 * dt);
      this.playerVx *= damp;
      this.playerVz *= damp;
    }

    if (this.hasMouseAim) {
      const scale = this.getEffectiveScale();
      const worldMouseX = this.camX + (this.mouseScreenX - this.viewW / 2) / scale;
      const worldMouseZ = this.camZ + (this.mouseScreenY - this.viewH / 2) / scale;
      const mdx = worldMouseX - this.playerX;
      const mdz = worldMouseZ - this.playerZ;
      if (mdx * mdx + mdz * mdz > 0.002) {
        this.playerAngle = Math.atan2(mdz, mdx);
      }
    }

    let nextX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, this.playerX + this.playerVx * dt));
    let nextZ = Math.max(WORLD_MIN_Z, Math.min(WORLD_MAX_Z, this.playerZ + this.playerVz * dt));

    const resolveRect = (x1: number, z1: number, x2: number, z2: number, pad = 0.65): boolean => {
      const rx1 = x1 - pad;
      const rx2 = x2 + pad;
      const rz1 = z1 - pad;
      const rz2 = z2 + pad;
      if (nextX > rx1 && nextX < rx2 && nextZ > rz1 && nextZ < rz2) {
        const pLeft = nextX - rx1;
        const pRight = rx2 - nextX;
        const pTop = nextZ - rz1;
        const pBottom = rz2 - nextZ;
        const m = Math.min(pLeft, pRight, pTop, pBottom);
        if (m === pLeft) nextX = rx1;
        else if (m === pRight) nextX = rx2;
        else if (m === pTop) nextZ = rz1;
        else nextZ = rz2;
        return true;
      }
      return false;
    };

    // Solid cliff walls partitioning the multi-wing mountain
    for (const w of CLIFF_WALLS) {
      resolveRect(w.x1, w.z1, w.x2, w.z2);
    }

    // Progressive Bee Gates (5, 10, 15, 20, 25 Bees)
    for (const g of ZONE_GATES) {
      if (this.saveState.bees.length >= g.req) continue;
      const hit =
        g.orientation === 'horizontal'
          ? resolveRect(g.x - g.halfSpan, g.z - 1.5, g.x + g.halfSpan, g.z + 1.5)
          : resolveRect(g.x - 1.5, g.z - g.halfSpan, g.x + 1.5, g.z + g.halfSpan);
      if (hit && this.gateWarnCooldown <= 0) {
        this.gateWarnCooldown = 2.0;
        this.spawnPopupAtWorld(g.x, g.z - 1.0, `${g.req} Arı Gerekli!`, g.color, true);
      }
    }

    // Hive chassis collision (expands upward as extra slots unlock)
    const { extraHeight: hiveColExtra } = this.getHiveLayoutMetrics();
    resolveRect(
      HIVE_POS.x - 4.2,
      HIVE_POS.z - 3.2 - hiveColExtra,
      HIVE_POS.x + 4.2,
      HIVE_POS.z + 2.6,
      0.35,
    );

    this.playerX = nextX;
    this.playerZ = nextZ;

    // Camera smooth follow
    const camDamp = 1 - Math.exp(-9 * dt);
    this.camX += (this.playerX - this.camX) * camDamp;
    this.camZ += (this.playerZ - this.camZ) * camDamp;

    // Tool swinging
    const curField = this.getCurrentField();
    if (this.mouseDown) {
      this.trySwingTool(true);
    } else if (this.touchSwing || this.keys.has('f') || (this.autoDig && curField && !this.isConverting)) {
      this.trySwingTool(false);
    }

    // Flowers regrow slowly
    for (let i = 0; i < this.flowers.length; i++) {
      if (this.flowers[i].pollen < 1) {
        this.flowers[i].pollen = Math.min(1, this.flowers[i].pollen + dt * 0.055);
      }
    }

    if (this.playerHp < this.playerMaxHp && this.playerRegenDelay <= 0) {
      const regenRate = curField ? 4.5 : 14;
      this.playerHp = Math.min(this.playerMaxHp, this.playerHp + regenRate * dt);
    }

    if (this.saveState.maskId === 'rainbow_mask') {
      if (curField && this.saveState.bees.length >= curField.field.requiredBees) {
        this.rainbowMaskTsunamiTimer -= dt;
        this.rainbowMaskFlowerUltiTimer -= dt;
        this.rainbowMaskBombTimer -= dt;

        if (this.rainbowMaskTsunamiTimer <= 0) {
          this.rainbowMaskTsunamiTimer += 12;
          if (this.rainbowMaskTsunamiTimer <= 0) this.rainbowMaskTsunamiTimer = 12;
          const nowTs = performance.now();
          this.executeTsunamiToken({
            id: -1,
            kind: 'tsunami_token',
            x: this.playerX,
            z: this.playerZ,
            amount: 1,
            spawnedAt: nowTs,
            expiresAt: nowTs + 1000,
            sourceSpeciesId: 'rainbow',
          });
        }
        if (this.rainbowMaskFlowerUltiTimer <= 0) {
          this.rainbowMaskFlowerUltiTimer += 17;
          if (this.rainbowMaskFlowerUltiTimer <= 0) this.rainbowMaskFlowerUltiTimer = 17;
          const nowTs = performance.now();
          this.executeFlowerUltiToken({
            id: -1,
            kind: 'flower_ulti',
            x: this.playerX,
            z: this.playerZ,
            amount: 1,
            spawnedAt: nowTs,
            expiresAt: nowTs + 1000,
          });
        }
        if (this.rainbowMaskBombTimer <= 0) {
          this.rainbowMaskBombTimer += 23;
          if (this.rainbowMaskBombTimer <= 0) this.rainbowMaskBombTimer = 23;
          const nowTs = performance.now();
          this.executeRainbowBombToken({
            id: -1,
            kind: 'rainbow_bomb',
            x: this.playerX,
            z: this.playerZ,
            amount: 1,
            spawnedAt: nowTs,
            expiresAt: nowTs + 1000,
          });
        }
      }
    } else {
      this.rainbowMaskTsunamiTimer = 12;
      this.rainbowMaskFlowerUltiTimer = 17;
      this.rainbowMaskBombTimer = 23;
    }

    if (this.saveState.bootsId === 'rainbow_boots') {
      this.rainbowBootsTimer -= dt;
      if (this.rainbowBootsTimer <= 0) {
        this.rainbowBootsTimer += 37;
        if (this.rainbowBootsTimer <= 0) this.rainbowBootsTimer = 37;
        this.addBuff('rainbow_crit', 'Rainbow Crit (%100 Kritik)', '#ec4899', 1, 4000);
        sound.playFanfare();
        this.spawnPopupAtWorld(this.playerX, this.playerZ - 1.2, '🌈 RAINBOW CRIT! (4sn)', '#ec4899', true);
      }
    } else {
      this.rainbowBootsTimer = 37;
    }

    this.updateBees(dt);
    this.updateBugs(dt, curField?.index ?? -1);
    this.updateFieldBerryTokens(dt, curField);
    this.updateTokens(dt);
    this.updateEffects(dt);

    this.batchFlushTimer += dt;
    if (this.batchFlushTimer >= 0.14) {
      this.batchFlushTimer = 0;
      this.flushBatches();
    }

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.16) {
      this.hudThrottle = 0;
      this.emitHudSnapshot();
    }
  }

  private updateBees(dt: number) {
    const curField = this.getCurrentField();
    const totalPollen = this.getTotalPollen();
    const cap = this.getBagCapacity();
    let beeRemaining = Math.max(0, cap - totalPollen);

    const aliveBugs: Bug2D[] = curField
      ? this.bugs.filter((b) => b.alive && b.fieldIdx === curField.index)
      : [];

    if (this.isConverting && totalPollen <= 0) {
      this.isConverting = false;
    }

    for (let i = 0; i < this.bees.length; i++) {
      const bee = this.bees[i];
      const sp = BEE_CATALOG[bee.owned.speciesId] ?? BEE_CATALOG.basic;
      const giftedMult = bee.owned.gifted ? 1.5 : 1.0;
      const convertGiftedMult = bee.owned.gifted
        ? (bee.owned.speciesId === 'honey' ? 2.0 : 1.5)
        : 1.0;
      // Arı leveli başına bala çevirmesi %22, toplaması %10 artar
      const convertLvlMult = (1 + (bee.owned.level - 1) * 0.22) * convertGiftedMult;
      const gatherLvlMult = (1 + (bee.owned.level - 1) * 0.10) * giftedMult;
      // Arı hızı %60 düşürüldü (0.4x)
      const beeSpeed =
        sp.speed * 0.4 * this.bonuses.beeSpeed * (1 + (bee.owned.level - 1) * 0.04);

      bee.wingPhase += dt * 42;
      bee.timer -= dt;
      bee.tokenFlashTimer = Math.max(0, bee.tokenFlashTimer - dt);

      if (bee.dashTimer > 0) {
        bee.dashTimer = Math.max(0, bee.dashTimer - dt);
        const progress = 1 - bee.dashTimer / Math.max(0.01, bee.dashDuration);
        const prevX = bee.x;
        const prevZ = bee.z;
        bee.x = bee.dashStartX + (bee.dashEndX - bee.dashStartX) * progress;
        bee.z = bee.dashStartZ + (bee.dashEndZ - bee.dashStartZ) * progress;
        bee.angle = Math.atan2(bee.dashEndZ - bee.dashStartZ, bee.dashEndX - bee.dashStartX);
        if (this.particles.length < MAX_PARTICLES && Math.random() < 0.75) {
          this.particles.push({
            x: prevX,
            z: prevZ,
            vx: (Math.random() - 0.5) * 1.4,
            vz: (Math.random() - 0.5) * 1.4,
            radius: 4.5,
            color: '#22d3ee',
            age: 0,
            maxAge: 0.28,
          });
        }
        continue;
      }

      const pos = this.getHiveCellWorldPos(bee.owned.slotIndex);
      const hiveSlotX = pos.x;
      const hiveSlotZ = pos.z;

      // Sleep / Recharge at Hive when energy hits 0 (unless converting)
      if (bee.state === 'sleep' && !this.isConverting) {
        bee.gatherOrbiting = false;
        bee.gatherOrbitTimer = 0;
        if (this.steerBee(bee, hiveSlotX, hiveSlotZ, beeSpeed * 1.2, dt) < 0.5) {
          bee.sleepTimer -= dt;
          if (bee.sleepTimer <= 0) {
            bee.energy = sp.maxEnergy;
            bee.state = 'follow';
          }
        }
        continue;
      }

      // Priority 1: Convert at Hive (exact bal/saniye per bee)
      if (this.isConverting && totalPollen > 0) {
        bee.gatherOrbiting = false;
        bee.gatherOrbitTimer = 0;
        if (bee.state !== 'convert_to_hive' && bee.state !== 'convert_to_player') {
          bee.state = 'convert_to_hive';
          bee.timer = 0;
        }
        if (bee.state === 'convert_to_hive') {
          if (this.steerBee(bee, hiveSlotX, hiveSlotZ, beeSpeed * 1.35, dt) < 0.65) {
            if (bee.timer <= 0) {
              bee.timer = 0.75;
              const availablePollen = Math.max(0, totalPollen - this.pendingConvertPollen);
              const rainbowConvertMult =
                sp.id === 'rainbow' ? (this.bonuses.rainbowBeeConvertMult ?? 1) : 1;
              const convertPerSec = Math.round(
                sp.convertAmount * 2.0 * convertLvlMult * this.bonuses.convertRate * rainbowConvertMult,
              );
              const convertAmt = Math.min(availablePollen, Math.max(1, convertPerSec));
              if (convertAmt > 0) {
                this.pendingConvertPollen += convertAmt;
                this.pendingConvertHoney += convertAmt;
                this.spawnPopupAtWorld(hiveSlotX, hiveSlotZ - 0.8, `+${convertAmt} Bal`, '#facc15', false);
                if (this.convertSoundTimer <= 0) {
                  this.convertSoundTimer = 0.18;
                  sound.playConvertTick();
                }
              }
              bee.energy = sp.maxEnergy;
            }
          }
        } else {
          if (this.steerBee(bee, this.playerX, this.playerZ, beeSpeed * 1.25, dt) < 0.75) {
            bee.state = 'convert_to_hive';
          }
        }
        continue;
      }

      // Priority 2: Attack Bug(s) in current field (with Mob vs Bee level damage reduction)
      if (aliveBugs.length > 0) {
        const activeBug = aliveBugs[i % aliveBugs.length];
        bee.gatherOrbiting = false;
        bee.gatherOrbitTimer = 0;
        bee.state = 'attack';
        if (
          bee.owned.speciesId === 'attacker' ||
          bee.owned.speciesId === 'music'
        ) {
          bee.abilityCooldown -= dt;
          if (bee.abilityCooldown <= 0 && sp.tokens.length > 0) {
            bee.abilityCooldown = this.rollBeeTokenCooldown(sp.rarity, bee.owned.speciesId);
            const chosen = sp.tokens[Math.floor(Math.random() * sp.tokens.length)];
            const meta = TOKEN_META[chosen];
            const flashColor = meta.fg && meta.bg === '#18181b' ? meta.fg : meta.bg;
            bee.tokenFlashTimer = 0.75;
            bee.tokenFlashColor = flashColor;
            this.spawnToken(chosen, bee.x, bee.z, 1, true);
            this.spawnPopupAtWorld(bee.x, bee.z - 0.8, `${meta.symbol} Token!`, flashColor, true);
          }
        } else if (bee.owned.speciesId === 'demon') {
          bee.demonBombCooldown -= dt;
          bee.demonTokenCooldown -= dt;
          if (bee.demonBombCooldown <= 0) {
            bee.demonBombCooldown = 10 + Math.random() * 6;
            bee.tokenFlashTimer = 0.85;
            bee.tokenFlashColor = '#f97316';
            this.spawnToken('demon_bomb', bee.x, bee.z, bee.owned.level, true);
            this.spawnPopupAtWorld(bee.x, bee.z - 0.85, '💣 Demon Bomb!', '#f97316', true);
          } else if (bee.demonTokenCooldown <= 0) {
            bee.demonTokenCooldown = 35 + Math.random() * 10;
            bee.tokenFlashTimer = 0.85;
            bee.tokenFlashColor = '#ef4444';
            this.spawnToken('demon_token', bee.x, bee.z, 1, true);
            this.spawnPopupAtWorld(bee.x, bee.z - 0.85, '🔥 Demon Token!', '#ef4444', true);
          }
        }
        if (this.steerBee(bee, activeBug.x, activeBug.z, beeSpeed * 1.15, dt) < 1.15 && bee.timer <= 0) {
          bee.timer = 1.0;
          const attackBoostMult = Math.pow(1.1, this.getBuffMultiplier('attack_boost'));
          const demonTokenMult = this.getBuffMultiplier('demon_token') > 0 ? 1.5 : 1.0;
          const rainbowDmgMult =
            sp.id === 'rainbow' ? (this.bonuses.rainbowBeeDamageMult ?? 1) : 1;
          const baseAtk = sp.attack + (bee.owned.level - 1) + this.bonuses.attackBonus;
          let rawDmg =
            baseAtk * giftedMult * attackBoostMult * demonTokenMult * this.bonuses.attackMult * rainbowDmgMult;

          const { chance, damageMult } = this.getCritInfo();
          const isCrit = Math.random() < chance;
          if (isCrit) {
            rawDmg *= damageMult;
          }

          const lvlFactor = this.getLevelDamageFactor(bee.owned.level, activeBug.level);
          const finalDmg = Math.max(1, Math.round(rawDmg * lvlFactor));

          this.damageBug(activeBug, finalDmg, isCrit, true);
          bee.energy -= 1;
          if (bee.energy <= 0 && sp.maxEnergy < 900) {
            bee.state = 'sleep';
            bee.sleepTimer = 2.2;
          }
        }
        continue;
      }

      // Priority 3: Gather pollen in field & dedicated Super Bee timers
      if (curField) {
        if (bee.owned.speciesId === 'tv') {
          bee.hallucinationCooldown -= dt;
          bee.gamaCooldown -= dt;
          bee.dupeCooldown -= dt;
          if (bee.dupeCooldown <= 0) {
            const duped = this.duplicateNearestFieldToken(bee);
            bee.dupeCooldown = duped ? (bee.owned.gifted ? 7 : 12) : 1.5;
          }
        } else if (bee.owned.speciesId === 'demon') {
          bee.demonTokenCooldown -= dt;
          bee.demonBombCooldown -= dt;
        } else if (bee.owned.speciesId === 'flower') {
          bee.flowerTokenCooldown -= dt;
          bee.flowerUltiCooldown -= dt;
        } else if (bee.owned.speciesId === 'rainbow') {
          bee.rainbowTokenCooldown -= dt;
          bee.rainbowBombCooldown -= dt;
          bee.cloudCooldown -= dt;
          bee.tsunamiCooldown -= dt;
        } else if (bee.owned.speciesId === 'cloud_bee') {
          bee.cloudCooldown -= dt;
        } else if (bee.owned.speciesId === 'tsunami_bee') {
          bee.tsunamiCooldown -= dt;
        }
      }

      if (curField && beeRemaining > 0) {
        bee.abilityCooldown -= dt;
        if (bee.owned.speciesId === 'dino') {
          bee.dinoLoveCooldown -= dt;
        }
        const curTarget = bee.targetFlowerIdx >= 0 ? this.flowers[bee.targetFlowerIdx] : undefined;
        if (
          bee.state !== 'gather' ||
          !curTarget ||
          curTarget.fieldIdx !== curField.index
        ) {
          bee.state = 'gather';
          bee.targetFlowerIdx = this.pickRandomFieldFlower(curField.index);
          bee.gatherOrbiting = false;
          bee.gatherOrbitTimer = 0;
          bee.gatherOrbitAngle = Math.random() * Math.PI * 2;
        }
        const fl = this.flowers[bee.targetFlowerIdx];
        if (fl) {
          if (!bee.gatherOrbiting) {
            const dist = this.steerBee(bee, fl.x, fl.z, beeSpeed, dt);
            if (dist <= 0.48) {
              bee.gatherOrbiting = true;
              bee.gatherOrbitTimer = 0;
              bee.gatherOrbitAngle = Math.atan2(bee.z - fl.z, bee.x - fl.x);
            }
          } else {
            bee.gatherOrbitTimer += dt;
            bee.gatherOrbitAngle += dt * 3.6;
            const orbitR = 0.34;
            const ox = fl.x + Math.cos(bee.gatherOrbitAngle) * orbitR;
            const oz = fl.z + Math.sin(bee.gatherOrbitAngle) * orbitR;
            const blend = Math.min(1, dt * 10);
            bee.x += (ox - bee.x) * blend;
            bee.z += (oz - bee.z) * blend;
            bee.angle = bee.gatherOrbitAngle + Math.PI / 2;

            if (bee.gatherOrbitTimer >= 4.5 && beeRemaining > 0) {
              if (fl.pollen <= 0.02) {
                bee.targetFlowerIdx = this.pickRandomFieldFlower(curField.index);
                bee.gatherOrbiting = false;
                break;
              }
              const take = Math.min(fl.pollen, 0.32 / Math.sqrt(fl.density));
              if (take > 0.02) {
                fl.pollen = Math.max(0, fl.pollen - take);
                const gain =
                  sp.gatherAmount *
                  gatherLvlMult *
                  (this.bonuses.beeGatherMult ?? 1) *
                  curField.field.pollenMultiplier *
                  this.getFlowerDensityMult(fl.density) *
                  this.getColorPollenMult(fl.colorType) *
                  fl.pollen;

                const finalGain = Math.max(1, Math.round(gain));
                const instantRate = this.getInstantConvertRate(fl.colorType);
                const instantHoney = instantRate > 0 ? Math.max(1, Math.round(finalGain * instantRate)) : 0;
                const rawBagGain = Math.max(0, finalGain - instantHoney);
                const bagGain = Math.min(beeRemaining, rawBagGain);
                beeRemaining = Math.max(0, beeRemaining - bagGain);

                if (bagGain > 0) {
                  this.pendingPollen[fl.colorType] += bagGain;
                  this.pendingFieldCounts[curField.field.id] =
                    (this.pendingFieldCounts[curField.field.id] ?? 0) + bagGain;
                }
                if (instantHoney > 0) {
                  this.pendingConvertHoney += instantHoney;
                  this.pendingInstantPollen[fl.colorType] += instantHoney;
                  this.pendingInstantFieldCounts[curField.field.id] =
                    (this.pendingInstantFieldCounts[curField.field.id] ?? 0) + instantHoney;
                }

                this.spawnPopupAtWorld(
                  fl.x,
                  fl.z - 0.5,
                  instantHoney > 0
                    ? `${bagGain > 0 ? `+${bagGain} ` : ''}⚡+${instantHoney} Bal`
                    : `+${finalGain}`,
                  fl.colorType === 'red'
                    ? '#fb7185'
                    : fl.colorType === 'blue'
                      ? '#38bdf8'
                      : fl.colorType === 'green'
                        ? '#4ade80'
                        : fl.colorType === 'black'
                          ? '#c084fc'
                          : '#fef08a',
                  false,
                );
              }

              if (bee.owned.speciesId === 'dino' && bee.dinoLoveCooldown <= 0) {
                const [minCd, maxCd] = this.bonuses.dinoLoveFast ? [40, 60] : [60, 80];
                bee.dinoLoveCooldown = minCd + Math.random() * (maxCd - minCd);
                const meta = TOKEN_META.dino_love;
                bee.tokenFlashTimer = 0.85;
                bee.tokenFlashColor = '#16a34a';
                this.spawnToken('dino_love', fl.x, fl.z, 1, true);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, `${meta.symbol} Dino Love!`, '#4ade80', true);
              } else if (bee.owned.speciesId === 'tv' && bee.hallucinationCooldown <= 0) {
                const [minCd, maxCd] = bee.owned.gifted ? [25, 35] : [30, 50];
                bee.hallucinationCooldown = minCd + Math.random() * (maxCd - minCd);
                bee.tokenFlashTimer = 0.85;
                bee.tokenFlashColor = '#5eead4';
                this.spawnToken('hallucination', fl.x, fl.z, 1, true);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '◈ Hallucination!', '#5eead4', true);
              } else if (bee.owned.speciesId === 'tv' && bee.gamaCooldown <= 0) {
                bee.gamaCooldown = 50 + Math.random() * 25;
                bee.tokenFlashTimer = 0.85;
                bee.tokenFlashColor = '#a855f7';
                this.spawnToken('gama', fl.x, fl.z, 1, true);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, 'Γ Gama Token!', '#c084fc', true);
              } else if (bee.owned.speciesId === 'demon' && bee.demonBombCooldown <= 0) {
                bee.demonBombCooldown = 10 + Math.random() * 6;
                bee.tokenFlashTimer = 0.85;
                bee.tokenFlashColor = '#f97316';
                this.spawnToken('demon_bomb', fl.x, fl.z, bee.owned.level, true);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '💣 Demon Bomb!', '#f97316', true);
              } else if (bee.owned.speciesId === 'demon' && bee.demonTokenCooldown <= 0) {
                bee.demonTokenCooldown = 35 + Math.random() * 10;
                bee.tokenFlashTimer = 0.85;
                bee.tokenFlashColor = '#ef4444';
                this.spawnToken('demon_token', fl.x, fl.z, 1, true);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '🔥 Demon Token!', '#ef4444', true);
              } else if (bee.owned.speciesId === 'flower' && bee.flowerTokenCooldown <= 0) {
                bee.flowerTokenCooldown = 11 + Math.random() * 11;
                bee.tokenFlashTimer = 0.85;
                bee.tokenFlashColor = '#ec4899';
                this.spawnToken('flower_token', fl.x, fl.z, 1, true);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '✿ Flower Boost!', '#ec4899', true);
              } else if (bee.owned.speciesId === 'flower' && bee.flowerUltiCooldown <= 0) {
                bee.flowerUltiCooldown = 34 + Math.random() * 9;
                bee.tokenFlashTimer = 0.85;
                bee.tokenFlashColor = '#db2777';
                this.spawnToken('flower_ulti', fl.x, fl.z, 1, true);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '🌺 Flower Ulti!', '#db2777', true);
              } else if (bee.owned.speciesId === 'rainbow' && bee.rainbowBombCooldown <= 0) {
                const speedMult = bee.owned.gifted ? 0.85 : 1.0;
                bee.rainbowBombCooldown = 20 * speedMult;
                bee.tokenFlashTimer = 0.9;
                bee.tokenFlashColor = '#8b5cf6';
                this.spawnToken('rainbow_bomb', fl.x, fl.z, 1, true, false, 'rainbow', bee.owned.level, bee.owned.gifted);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '☄️ Rainbow Bomb!', '#a855f7', true);
              } else if (bee.owned.speciesId === 'rainbow' && bee.tsunamiCooldown <= 0) {
                const speedMult = bee.owned.gifted ? 0.85 : 1.0;
                bee.tsunamiCooldown = 25 * speedMult;
                bee.tokenFlashTimer = 0.9;
                bee.tokenFlashColor = '#0284c7';
                this.spawnToken('tsunami_token', fl.x, fl.z, 1, true, false, 'rainbow', bee.owned.level, bee.owned.gifted);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '🌊 Tsunami!', '#38bdf8', true);
              } else if (bee.owned.speciesId === 'rainbow' && bee.rainbowTokenCooldown <= 0) {
                const speedMult = bee.owned.gifted ? 0.85 : 1.0;
                bee.rainbowTokenCooldown = 35 * speedMult;
                bee.tokenFlashTimer = 0.9;
                bee.tokenFlashColor = '#ec4899';
                this.spawnToken('rainbow_token', fl.x, fl.z, 1, true, false, 'rainbow', bee.owned.level, bee.owned.gifted);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '🌈 Rainbow Token!', '#f472b6', true);
              } else if (bee.owned.speciesId === 'rainbow' && bee.cloudCooldown <= 0) {
                const speedMult = bee.owned.gifted ? 0.85 : 1.0;
                bee.cloudCooldown = 35 * speedMult;
                bee.tokenFlashTimer = 0.9;
                bee.tokenFlashColor = '#38bdf8';
                this.spawnToken('cloud_token', fl.x, fl.z, 1, true, false, 'rainbow', bee.owned.level, bee.owned.gifted);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '☁️ Cloud Token!', '#7dd3fc', true);
              } else if (bee.owned.speciesId === 'cloud_bee' && bee.cloudCooldown <= 0) {
                bee.cloudCooldown = bee.owned.gifted
                  ? 30 + Math.random() * 5
                  : 40 + Math.random() * 10;
                bee.tokenFlashTimer = 0.85;
                bee.tokenFlashColor = '#38bdf8';
                this.spawnToken('cloud_token', fl.x, fl.z, 1, true, false, 'cloud_bee', bee.owned.level, bee.owned.gifted);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '☁️ Cloud Token!', '#7dd3fc', true);
              } else if (bee.owned.speciesId === 'tsunami_bee' && bee.tsunamiCooldown <= 0) {
                bee.tsunamiCooldown = 15 + Math.random() * 15;
                bee.tokenFlashTimer = 0.85;
                bee.tokenFlashColor = '#0284c7';
                this.spawnToken('tsunami_token', fl.x, fl.z, 1, true, false, 'tsunami_bee', bee.owned.level, bee.owned.gifted);
                this.spawnPopupAtWorld(fl.x, fl.z - 0.85, '🌊 Tsunami Token!', '#38bdf8', true);
              } else if (
                bee.owned.speciesId !== 'tv' &&
                bee.owned.speciesId !== 'demon' &&
                bee.owned.speciesId !== 'flower' &&
                bee.owned.speciesId !== 'rainbow' &&
                bee.owned.speciesId !== 'cloud_bee' &&
                bee.owned.speciesId !== 'tsunami_bee' &&
                bee.abilityCooldown <= 0
              ) {
                bee.abilityCooldown = this.rollBeeTokenCooldown(sp.rarity, bee.owned.speciesId);
                const pool = bee.owned.speciesId === 'dino'
                  ? sp.tokens.filter((t) => t !== 'dino_love')
                  : sp.tokens;
                if (pool.length > 0) {
                  const chosen = pool[Math.floor(Math.random() * pool.length)];
                  const meta = TOKEN_META[chosen];
                  const flashColor = meta.fg && meta.bg === '#18181b' ? meta.fg : meta.bg;
                  bee.tokenFlashTimer = 0.75;
                  bee.tokenFlashColor = flashColor;
                  const tokenAmt = chosen === 'bomb' ? bee.owned.level : 1;
                  this.spawnToken(chosen, fl.x, fl.z, tokenAmt, true);
                  this.spawnPopupAtWorld(fl.x, fl.z - 0.8, `${meta.symbol} Token!`, flashColor, true);
                }
              }

              this.maybeDropBerry(fl.colorType, fl.x, fl.z, 0.04, curField.field);

              bee.gatherOrbiting = false;
              bee.gatherOrbitTimer = 0;
              bee.energy -= 1;
              if (bee.energy <= 0 && sp.maxEnergy < 900) {
                bee.state = 'sleep';
                bee.sleepTimer = 2.2;
              } else {
                bee.targetFlowerIdx = this.pickRandomFieldFlower(curField.index);
                bee.gatherOrbitAngle = Math.random() * Math.PI * 2;
              }
            }
          }
          continue;
        }
      }

      // Priority 4: Orbit/Follow Player
      bee.gatherOrbiting = false;
      bee.gatherOrbitTimer = 0;
      bee.state = 'follow';
      const orbitAngle = (i / Math.max(1, this.bees.length)) * Math.PI * 2 + this.elapsed * 0.85;
      const radius = 1.9 + (i % 3) * 0.55;
      const tx = this.playerX + Math.cos(orbitAngle) * radius;
      const tz = this.playerZ + Math.sin(orbitAngle) * radius;
      this.steerBee(bee, tx, tz, beeSpeed, dt);
    }

    this.convertSoundTimer = Math.max(0, this.convertSoundTimer - dt);
  }

  private steerBee(bee: Bee2D, tx: number, tz: number, speed: number, dt: number): number {
    const dx = tx - bee.x;
    const dz = tz - bee.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.02) {
      const step = Math.min(dist, speed * dt);
      bee.x += (dx / dist) * step;
      bee.z += (dz / dist) * step;
      bee.angle = Math.atan2(dz, dx);
    }
    return dist;
  }

  private pickRandomFieldFlower(fieldIdx: number): number {
    const list = this.fieldFlowerIndices[fieldIdx];
    if (!list || list.length === 0) return -1;
    for (let attempt = 0; attempt < 6; attempt++) {
      const idx = list[Math.floor(Math.random() * list.length)];
      if (this.flowers[idx].pollen > 0.25) return idx;
    }
    return list[Math.floor(Math.random() * list.length)];
  }

  private randInt(min: number, max: number): number {
    if (max <= min) return min;
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  private getBugChaseSpeed(type: MobType): number {
    switch (type) {
      case 'orchid_bird':
        return 7.8;
      case 'bird':
        return 7.4;
      case 'fish_beetle':
        return 6.8;
      case 'cloud_monster':
        return 6.7;
      case 'forest_dwarf':
        return 6.5;
      case 'vine_monster':
      case 'spider':
        return 6.4;
      case 'larva':
        return 5.8;
      default:
        return 5.3;
    }
  }

  private getBugHitRadius(type: MobType): number {
    switch (type) {
      case 'vine_monster':
      case 'cloud_monster':
        return 1.85;
      case 'orchid_bird':
        return 1.75;
      case 'forest_dwarf':
        return 1.55;
      case 'fish_beetle':
      case 'bird':
        return 1.3;
      default:
        return 1.15;
    }
  }

  private updateBugs(dt: number, activeFieldIdx: number) {
    for (let idx = 0; idx < this.bugs.length; idx++) {
      const bug = this.bugs[idx];
      const f = FIELD_DEFINITIONS[bug.fieldIdx];
      if (!bug.alive) {
        bug.aggro = false;
        bug.attackCooldown = 0;
        bug.burnTimer = 0;
        bug.burnTickTimer = 1.0;
        bug.respawnTimer -= dt;
        if (bug.respawnTimer <= 0) {
          bug.alive = true;
          bug.hp = bug.maxHp;
          bug.x = bug.homeX;
          bug.z = bug.homeZ;
        }
        continue;
      }

      bug.hitFlash = Math.max(0, bug.hitFlash - dt);
      bug.attackCooldown = Math.max(0, bug.attackCooldown - dt);

      if (bug.burnTimer > 0) {
        bug.burnTimer = Math.max(0, bug.burnTimer - dt);
        bug.burnTickTimer -= dt;
        if (bug.burnTickTimer <= 0) {
          bug.burnTickTimer += 1.0;
          const burnPct = bug.hp < bug.maxHp * 0.25 ? 0.10 : 0.05;
          const burnDmg = Math.max(1, Math.round(bug.hp * burnPct));
          this.damageBug(bug, burnDmg, false, false, true);
          if (!bug.alive) continue;
        }
      }

      const inFieldAggro =
        bug.fieldIdx === activeFieldIdx ||
        (Math.abs(this.playerX - f.centerX) <= f.width * 0.5 + 1.2 &&
          Math.abs(this.playerZ - f.centerZ) <= f.depth * 0.5 + 1.2 &&
          this.saveState.bees.length >= f.requiredBees);

      const iceActive = this.getBuffMultiplier('ice_token') > 0;
      const distToPlayerRaw = Math.hypot(this.playerX - bug.x, this.playerZ - bug.z);
      const iceSlowed = iceActive && distToPlayerRaw <= 22;

      if (inFieldAggro) {
        bug.aggro = true;
        const speed = this.getBugChaseSpeed(bug.type) * (iceSlowed ? 0.7 : 1.0);
        const dxToPlayer = this.playerX - bug.x;
        const dzToPlayer = this.playerZ - bug.z;
        const dist = Math.hypot(dxToPlayer, dzToPlayer);

        if (dist > 0.1) {
          // Slight flank weave when far so grouped mobs don't overlap into one point
          const flankAmt = dist > 2.8 ? Math.sin(this.elapsed * 2.4 + idx * 1.9) * 0.28 : 0;
          const dirX = dxToPlayer / dist;
          const dirZ = dzToPlayer / dist;
          const moveX = dirX - dirZ * flankAmt;
          const moveZ = dirZ + dirX * flankAmt;
          const moveLen = Math.hypot(moveX, moveZ) || 1;
          const step = Math.min(dist, speed * dt);

          const minFX = f.centerX - f.width * 0.5 - 1.4;
          const maxFX = f.centerX + f.width * 0.5 + 1.4;
          const minFZ = f.centerZ - f.depth * 0.5 - 1.4;
          const maxFZ = f.centerZ + f.depth * 0.5 + 1.4;

          bug.x = Math.max(minFX, Math.min(maxFX, bug.x + (moveX / moveLen) * step));
          bug.z = Math.max(minFZ, Math.min(maxFZ, bug.z + (moveZ / moveLen) * step));
          bug.angle = Math.atan2(dzToPlayer, dxToPlayer);
        }

        const hitRadius = this.getBugHitRadius(bug.type);
        const airborneDodge =
          this.hopTimer > 0.1 &&
          bug.type !== 'bird' &&
          bug.type !== 'cloud_monster' &&
          bug.type !== 'orchid_bird';

        if (
          dist <= hitRadius &&
          !airborneDodge &&
          bug.attackCooldown <= 0 &&
          this.playerInvulnTimer <= 0
        ) {
          const baseMobDamage = Math.max(5, bug.level * 5);
          const mobDamage = iceSlowed ? Math.max(1, Math.round(baseMobDamage * 0.7)) : baseMobDamage;
          this.playerHp = Math.max(0, this.playerHp - mobDamage);
          this.playerInvulnTimer = 1.05;
          this.playerHitFlash = 0.35;
          this.playerRegenDelay = 4.0;
          bug.attackCooldown = 1.15;

          sound.playPlayerHit();

          // Small knockback away from the mob
          if (dist > 0.01) {
            const kx = (dxToPlayer / dist) * 1.65;
            const kz = (dzToPlayer / dist) * 1.65;
            this.playerX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, this.playerX + kx));
            this.playerZ = Math.max(WORLD_MIN_Z, Math.min(WORLD_MAX_Z, this.playerZ + kz));
          }

          if (this.rings.length < MAX_RINGS) {
            this.rings.push({
              x: this.playerX,
              z: this.playerZ,
              maxRadius: 2.2,
              color: '#ef4444',
              age: 0,
              duration: 0.35,
            });
          }

          this.spawnPopupAtWorld(
            this.playerX,
            this.playerZ - 1.0,
            `-${mobDamage} Can!`,
            '#ef4444',
            true,
          );

          if (this.playerHp <= 0) {
            this.playerHp = this.playerMaxHp;
            this.playerInvulnTimer = 1.6;
            this.playerHitFlash = 0;
            this.playerRegenDelay = 0;
            this.mouseDown = false;
            this.touchSwing = false;
            this.isConverting = false;
            for (const b of this.bugs) {
              b.aggro = false;
            }
            this.teleportTo(0, 3.0);
            this.spawnPopupAtWorld(
              0,
              1.6,
              `${bug.name} Seni Yendi! Kovana Döndün!`,
              '#ef4444',
              true,
            );
            this.callbacks.onPlayerDefeated(bug.name);
          }

          this.emitHudSnapshot();
        }
        continue;
      }

      bug.aggro = false;
      bug.patrolAngle += dt * (bug.type === 'bird' ? 1.15 : 0.78);
      const tx = bug.homeX + Math.cos(bug.patrolAngle) * (f.width * 0.24);
      const tz = bug.homeZ + Math.sin(bug.patrolAngle * 1.25) * (f.depth * 0.24);
      const dx = tx - bug.x;
      const dz = tz - bug.z;
      bug.x += dx * Math.min(1, dt * 1.45);
      bug.z += dz * Math.min(1, dt * 1.45);
      bug.angle = Math.atan2(dz, dx);
    }
  }

  private damageBug(
    bug: Bug2D,
    dmg: number,
    isCrit = false,
    applyDemonBurn = false,
    fromBurn = false,
  ) {
    if (!bug.alive) return;
    if (applyDemonBurn && this.getBuffMultiplier('demon_token') > 0) {
      if (bug.burnTimer <= 0) {
        bug.burnTickTimer = 1.0;
      }
      bug.burnTimer = Math.max(bug.burnTimer, 8.0);
    }
    bug.hp = Math.max(0, bug.hp - dmg);
    bug.hitFlash = 0.16;
    if (!fromBurn) sound.playBugHit();
    this.spawnPopupAtWorld(
      bug.x,
      bug.z - 0.9,
      fromBurn ? `🔥 -${dmg}` : isCrit ? `KRİTİK -${dmg}!` : `-${dmg}`,
      fromBurn ? '#fb923c' : isCrit ? '#fde047' : '#f87171',
      isCrit || fromBurn,
    );

    if (bug.hp <= 0) {
      bug.alive = false;
      bug.respawnTimer = bug.mobDef.respawnSeconds;
      sound.playFanfare();
      this.callbacks.onBugDefeated(bug.name);
      this.spawnPopupAtWorld(bug.x, bug.z - 1.2, `${bug.name} (Lv.${bug.level}) Yenildi!`, '#fde047', true);

      const { drops } = bug.mobDef;
      const luck = this.bonuses.luckMult ?? 1;
      const applyLuckBonus = (qty: number) =>
        qty > 0 && luck > 1 && Math.random() < luck - 1
          ? qty + Math.max(1, Math.round(qty * 0.15))
          : qty;
      if (drops.berryKind) {
        const berryQty = applyLuckBonus(this.randInt(drops.berryMin, drops.berryMax));
        if (berryQty > 0) {
          this.spawnToken(drops.berryKind, bug.x - 0.9, bug.z + 0.5, berryQty, true, true);
        }
      }

      if (drops.extraBerryKind && drops.extraBerryMin !== undefined && drops.extraBerryMax !== undefined) {
        const extraQty = applyLuckBonus(this.randInt(drops.extraBerryMin, drops.extraBerryMax));
        if (extraQty > 0) {
          this.spawnToken(drops.extraBerryKind, bug.x, bug.z + 1.0, extraQty, true, true);
        }
      }

      const treatQty = applyLuckBonus(this.randInt(drops.treatMin, drops.treatMax));
      if (treatQty > 0) {
        this.spawnToken('treat', bug.x + 0.9, bug.z + 0.5, treatQty, true, true);
      }

      if (drops.starTreatChance && Math.random() < drops.starTreatChance * luck) {
        this.spawnToken('star_treat', bug.x, bug.z - 0.3, 1, true, true);
        this.spawnPopupAtWorld(bug.x, bug.z - 2.1, '★ YILDIZ BİSKÜVİSİ DÜŞTÜ!', '#fde047', true);
      }

      if (drops.diamondEggChance) {
        const guaranteed = drops.diamondEggChance >= 1;
        if (guaranteed || Math.random() < drops.diamondEggChance * luck) {
          this.spawnToken('diamond_egg', bug.x - 1.2, bug.z - 0.5, 1, true, true);
          this.spawnPopupAtWorld(bug.x - 1.2, bug.z - 2.2, '💎 DIAMOND EGG DÜŞTÜ!', '#7dd3fc', true);
        }
      }

      if (drops.goldEggChance && Math.random() < drops.goldEggChance * luck) {
        this.spawnToken('gold_egg', bug.x + 1.2, bug.z - 0.5, 1, true, true);
        this.spawnPopupAtWorld(bug.x + 1.2, bug.z - 2.2, '🥇 GOLD EGG DÜŞTÜ!', '#fde047', true);
      }

      if (drops.silverEggChance && Math.random() < drops.silverEggChance * luck) {
        this.spawnToken('silver_egg', bug.x, bug.z + 1.3, 1, true, true);
        this.spawnPopupAtWorld(bug.x, bug.z - 2.0, '🥈 SILVER EGG DÜŞTÜ!', '#e2e8f0', true);
      }

      if (drops.dwarfBoostMs && drops.dwarfBoostMs > 0) {
        this.addBuff(
          'dwarf_boost',
          'Dwarf Boost (+%25 Y, +%20 Tüm)',
          '#22c55e',
          1,
          drops.dwarfBoostMs,
        );
        this.spawnPopupAtWorld(
          bug.x,
          bug.z - 1.9,
          '🌲 Dwarf Boost (15dk: +%25 Yeşil, +%20 Tüm)!',
          '#4ade80',
          true,
        );
        if (this.rings.length < MAX_RINGS) {
          this.rings.push({
            x: bug.x,
            z: bug.z,
            maxRadius: 6,
            color: '#22c55e',
            age: 0,
            duration: 0.55,
          });
        }
      }
    }
  }

  private updateFieldBerryTokens(dt: number, curField: { field: FieldDef; index: number } | null) {
    if (!curField) return;
    this.fieldBerrySpawnTimer -= dt;
    if (this.fieldBerrySpawnTimer > 0) return;
    this.fieldBerrySpawnTimer = 15 + Math.random() * 10;

    if (this.tokens.length >= 34) return;
    let activeBerries = 0;
    for (let i = 0; i < this.tokens.length; i++) {
      const k = this.tokens[i].kind;
      if (
        k === 'redberry' ||
        k === 'blueberry' ||
        k === 'blackberry' ||
        k === 'whiteberry' ||
        k === 'greenberry'
      ) {
        activeBerries++;
      }
    }
    if (activeBerries >= 2) return;

    const f = curField.field;
    if (this.saveState.bees.length < f.requiredBees) return;

    const flIdx = this.pickRandomFieldFlower(curField.index);
    const fl = flIdx >= 0 ? this.flowers[flIdx] : null;
    const bx = fl ? fl.x : f.centerX + (Math.random() - 0.5) * (f.width * 0.6);
    const bz = fl ? fl.z : f.centerZ + (Math.random() - 0.5) * (f.depth * 0.6);
    const kind = this.resolveBerryKindForField(fl ? fl.colorType : 'red', f);
    this.spawnToken(kind, bx, bz, 1, true);
  }

  private duplicateNearestFieldToken(tvBee: Bee2D): boolean {
    if (this.tokens.length === 0 || this.tokens.length >= 44) return false;
    let best: Token2D | null = null;
    let bestDistSq = 28 * 28;
    for (let i = 0; i < this.tokens.length; i++) {
      const tok = this.tokens[i];
      const dSq = (tok.x - tvBee.x) ** 2 + (tok.z - tvBee.z) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = tok;
      }
    }
    if (!best) return false;
    const dx = best.x + (Math.random() - 0.5) * 1.3;
    const dz = best.z + (Math.random() - 0.5) * 1.3;
    this.spawnToken(best.kind, dx, dz, best.amount, true, true);
    tvBee.tokenFlashTimer = 0.85;
    tvBee.tokenFlashColor = '#e879f9';
    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: dx,
        z: dz,
        maxRadius: 1.9,
        color: '#e879f9',
        age: 0,
        duration: 0.36,
      });
    }
    this.spawnPopupAtWorld(dx, dz - 0.9, '📺 Token Kopyalandı!', '#e879f9', true);
    return true;
  }

  private updateTokens(dt: number) {
    const now = performance.now();
    const slowDecay = this.getBuffMultiplier('hallucination') > 0;
    for (let i = this.tokens.length - 1; i >= 0; i--) {
      if (i >= this.tokens.length) {
        i = this.tokens.length - 1;
        if (i < 0) break;
      }
      const tok = this.tokens[i];
      if (!tok) continue;
      if (slowDecay) {
        tok.expiresAt += dt * 500;
      }
      if (now >= tok.expiresAt) {
        this.tokens.splice(i, 1);
        continue;
      }
      const dx = this.playerX - tok.x;
      const dz = this.playerZ - tok.z;
      const dist = Math.hypot(dx, dz);
      // Direct touch pickup only (no magnet pull)
      if (dist < 1.25) {
        this.tokens.splice(i, 1);
        this.collectToken(tok);
        i = Math.min(i, this.tokens.length);
      }
    }
  }

  private spawnTokenCollectEffect(tok: Token2D) {
    const meta = TOKEN_META[tok.kind] ?? TOKEN_META.honey;
    const effectColor = meta.fg && meta.bg === '#18181b' ? meta.fg : meta.bg;

    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: tok.x,
        z: tok.z,
        maxRadius: 2.15,
        color: effectColor,
        age: 0,
        duration: 0.36,
      });
    }
    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: tok.x,
        z: tok.z,
        maxRadius: 1.35,
        color: '#ffffff',
        age: 0,
        duration: 0.24,
      });
    }
    for (let p = 0; p < 10 && this.particles.length < MAX_PARTICLES; p++) {
      const a = (p / 10) * Math.PI * 2 + Math.random() * 0.35;
      const spd = 2.4 + Math.random() * 2.6;
      this.particles.push({
        x: tok.x,
        z: tok.z,
        vx: Math.cos(a) * spd,
        vz: Math.sin(a) * spd,
        radius: 3.4 + Math.random() * 1.6,
        color: p % 3 === 0 ? '#ffffff' : p % 3 === 1 ? '#fde047' : effectColor,
        age: 0,
        maxAge: 0.42 + Math.random() * 0.12,
      });
    }
  }

  private collectToken(tok: Token2D, fromZap = false) {
    if (!fromZap) sound.playTokenCollect();
    this.spawnTokenCollectEffect(tok);

    if (tok.kind === 'red_boost') {
      this.addBuff('red_boost', 'Red Boost', '#f43f5e', 10, 10000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '+Red Boost', '#fb7185', true);
    } else if (tok.kind === 'blue_boost') {
      this.addBuff('blue_boost', 'Blue Boost', '#38bdf8', 10, 10000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '+Blue Boost', '#7dd3fc', true);
    } else if (tok.kind === 'white_boost') {
      this.addBuff('white_boost', 'White Boost', '#f8fafc', 10, 10000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '+White Boost', '#f8fafc', true);
    } else if (tok.kind === 'black_boost') {
      this.addBuff('black_boost', 'Black Boost', '#c084fc', 10, 10000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '+Black Boost', '#c084fc', true);
    } else if (tok.kind === 'green_boost') {
      this.addBuff('green_boost', 'Green Boost', '#4ade80', 10, 10000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '+Green Boost', '#4ade80', true);
    } else if (tok.kind === 'attack_boost') {
      this.addBuff('attack_boost', 'Attack Boost', '#f87171', 5, 20000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '+Attack Boost', '#f87171', true);
    } else if (tok.kind === 'focus') {
      this.addBuff('focus', 'Focus', '#10b981', 20, 25000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '+Focus', '#6ee7b7', true);
    } else if (tok.kind === 'melody') {
      this.addBuff('melody', 'Melody (2x Crit)', '#c084fc', 1, 30000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '♫ Melody!', '#d8b4fe', true);
    } else if (tok.kind === 'eye') {
      this.addBuff('eye', 'Eye Token (1.3x)', '#38bdf8', 4, 15000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '◉ Eye Token!', '#7dd3fc', true);
    } else if (tok.kind === 'dino_love') {
      this.addBuff('dino_love', 'Dino Love (+%25 Y, +%10 Tüm)', '#16a34a', 1, 30000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '🦖 Dino Love! +%25Y +%10T', '#4ade80', true);
    } else if (tok.kind === 'ice_token') {
      this.addBuff('ice_token', 'Ice Token (+%33 M/B, -%30 Mob)', '#38bdf8', 1, 15000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '❄️ Ice Token! +%33 M/B', '#bae6fd', true);
    } else if (tok.kind === 'dark_token') {
      this.addBuff('dark_token', 'Dark Token (+%50 S, +%12 Anında)', '#a855f7', 1, 12000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, '🌑 Dark Token! +%50S +%12⚡', '#d8b4fe', true);
    } else if (tok.kind === 'hallucination') {
      const durMs = this.hasGiftedSpecies('tv') ? 25000 : 14000;
      this.addBuff('hallucination', 'Hallucination (+%50 Polen & Bal)', '#5eead4', 1, durMs);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.7, '◈ HALLUCINATION!', '#5eead4', true);
    } else if (tok.kind === 'gama') {
      this.executeGamaToken(tok);
    } else if (tok.kind === 'demon_token') {
      this.addBuff('demon_token', 'Demon Gücü (+%50 Hasar, +%75 Kırmızı, Yanma)', '#ef4444', 1, 17000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.7, '🔥 DEMON GÜCÜ (+%50 Hasar, +%75 Kırmızı)!', '#fb7185', true);
    } else if (tok.kind === 'demon_bomb') {
      this.executeDemonBombToken(tok);
    } else if (tok.kind === 'flower_token') {
      this.addBuff('flower_token', 'Flower Boost (+Polen & 2x Item)', '#ec4899', 1, 11000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.7, '✿ FLOWER BOOST!', '#f472b6', true);
    } else if (tok.kind === 'flower_ulti') {
      this.executeFlowerUltiToken(tok);
    } else if (tok.kind === 'rainbow_token') {
      this.addBuff('rainbow_token', 'Rainbow Token (%100 Dönüşüm, +%100 Polen)', '#ec4899', 1, 15000);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.75, '🌈 RAINBOW BOOST! (%100 Dönüşüm, +%100 Polen)', '#f472b6', true);
    } else if (tok.kind === 'rainbow_bomb') {
      this.executeRainbowBombToken(tok);
    } else if (tok.kind === 'cloud_token') {
      this.executeCloudToken(tok);
    } else if (tok.kind === 'tsunami_token') {
      this.executeTsunamiToken(tok);
    } else if (tok.kind === 'bomb') {
      this.executeBombToken(tok);
    } else if (tok.kind === 'dash') {
      this.executeDashToken(tok);
    } else if (tok.kind === 'zap') {
      this.spawnPopupAtWorld(tok.x, tok.z - 0.8, '⚡ ZAP! Tüm Tokenler!', '#fde047', true);
      if (this.rings.length < MAX_RINGS) {
        this.rings.push({ x: tok.x, z: tok.z, maxRadius: 8, color: '#fde047', age: 0, duration: 0.35 });
      }
      if (!fromZap) {
        const otherTokens = this.tokens.filter((t) => t.id !== tok.id);
        this.tokens = [];
        for (const other of otherTokens) {
          this.collectToken(other, true);
        }
      }
    } else if (tok.kind === 'honey') {
      this.callbacks.onTokenReward('honey', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, `+${tok.amount} Bal`, '#facc15', true);
    } else if (tok.kind === 'treat') {
      this.callbacks.onTokenReward('treat', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, `+${tok.amount} Bisküvi`, '#fdba74', true);
    } else if (tok.kind === 'star_treat') {
      sound.playFanfare();
      this.callbacks.onTokenReward('star_treat', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.8, `+${tok.amount} ★ Yıldız Bisküvisi!`, '#fde047', true);
    } else if (tok.kind === 'ticket') {
      this.callbacks.onTokenReward('ticket', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, `+${tok.amount} Bilet`, '#fde047', true);
    } else if (tok.kind === 'jelly') {
      this.callbacks.onTokenReward('jelly', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, `+${tok.amount} Royal Jelly`, '#c084fc', true);
    } else if (tok.kind === 'redberry') {
      this.callbacks.onTokenReward('redberry', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, `+${tok.amount} Redberry`, '#fb7185', true);
    } else if (tok.kind === 'blueberry') {
      this.callbacks.onTokenReward('blueberry', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, `+${tok.amount} Blueberry`, '#60a5fa', true);
    } else if (tok.kind === 'blackberry') {
      this.callbacks.onTokenReward('blackberry', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, `+${tok.amount} Blackberry`, '#c084fc', true);
    } else if (tok.kind === 'whiteberry') {
      this.callbacks.onTokenReward('whiteberry', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, `+${tok.amount} Whiteberry`, '#f8fafc', true);
    } else if (tok.kind === 'greenberry') {
      this.callbacks.onTokenReward('greenberry', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.6, `+${tok.amount} Greenberry`, '#4ade80', true);
    } else if (tok.kind === 'silver_egg') {
      sound.playFanfare();
      this.callbacks.onTokenReward('silver_egg', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.8, `+${tok.amount} 🥈 Silver Egg!`, '#e2e8f0', true);
    } else if (tok.kind === 'gold_egg') {
      sound.playFanfare();
      this.callbacks.onTokenReward('gold_egg', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.8, `+${tok.amount} 🥇 Gold Egg!`, '#fde047', true);
    } else if (tok.kind === 'diamond_egg') {
      sound.playFanfare();
      this.callbacks.onTokenReward('diamond_egg', tok.amount);
      this.spawnPopupAtWorld(tok.x, tok.z - 0.8, `+${tok.amount} 💎 Diamond Egg!`, '#7dd3fc', true);
    }
    this.callbacks.onTokenReward('stat_only', 1);
  }

  private executeDashToken(tok: Token2D) {
    // Pick a Dash Bee first (or closest awake bee) to perform the dash, NEVER moving the player
    let dashingBee: Bee2D | null = null;
    let bestScore = Infinity;
    for (const b of this.bees) {
      if (b.state === 'sleep') continue;
      const dist = Math.hypot(b.x - tok.x, b.z - tok.z);
      const priorityPenalty = b.owned.speciesId === 'dash' ? 0 : 1000;
      const busyPenalty = b.dashTimer > 0 ? 500 : 0;
      const score = priorityPenalty + busyPenalty + dist;
      if (score < bestScore) {
        bestScore = score;
        dashingBee = b;
      }
    }
    if (!dashingBee && this.bees.length > 0) {
      dashingBee = this.bees[0];
    }

    const fieldInfo = this.getFieldAt(tok.x, tok.z) ?? this.getCurrentField();
    let startX = tok.x;
    let startZ = tok.z;
    if (dashingBee && Math.hypot(dashingBee.x - tok.x, dashingBee.z - tok.z) <= 16) {
      startX = dashingBee.x;
      startZ = dashingBee.z;
    }

    let dirX = Math.cos(this.playerAngle);
    let dirZ = Math.sin(this.playerAngle);
    const maxDist = 8.5;

    if (fieldInfo) {
      const f = fieldInfo.field;
      const fIdx = fieldInfo.index;
      const flIndices = this.fieldFlowerIndices[fIdx];
      let bestFlX = f.centerX;
      let bestFlZ = f.centerZ;
      let bestFlScore = -1;

      if (flIndices && flIndices.length > 0) {
        for (let attempt = 0; attempt < 10; attempt++) {
          const fl = this.flowers[flIndices[Math.floor(Math.random() * flIndices.length)]];
          const d = Math.hypot(fl.x - startX, fl.z - startZ);
          const score = fl.pollen * (d >= 4.5 && d <= 12 ? 2.0 : 0.6) + Math.random() * 0.25;
          if (d > 1.2 && score > bestFlScore) {
            bestFlScore = score;
            bestFlX = fl.x;
            bestFlZ = fl.z;
          }
        }
      }

      const toX = bestFlX - startX;
      const toZ = bestFlZ - startZ;
      const toLen = Math.hypot(toX, toZ);
      if (toLen > 0.3) {
        dirX = toX / toLen;
        dirZ = toZ / toLen;
      } else {
        const ang = Math.random() * Math.PI * 2;
        dirX = Math.cos(ang);
        dirZ = Math.sin(ang);
      }

      const steps = 16;
      const stepLen = maxDist / steps;
      let endX = startX;
      let endZ = startZ;
      const minFX = f.centerX - f.width * 0.48;
      const maxFX = f.centerX + f.width * 0.48;
      const minFZ = f.centerZ - f.depth * 0.48;
      const maxFZ = f.centerZ + f.depth * 0.48;

      for (let s = 1; s <= steps; s++) {
        const tx = Math.max(minFX, Math.min(maxFX, endX + dirX * stepLen));
        const tz = Math.max(minFZ, Math.min(maxFZ, endZ + dirZ * stepLen));
        if (Math.hypot(tx - endX, tz - endZ) < 0.05) break;
        endX = tx;
        endZ = tz;
      }

      this.finishBeeDash(dashingBee, startX, startZ, endX, endZ);
      return;
    }

    const endX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, startX + dirX * maxDist));
    const endZ = Math.max(WORLD_MIN_Z, Math.min(WORLD_MAX_Z, startZ + dirZ * maxDist));
    this.finishBeeDash(dashingBee, startX, startZ, endX, endZ);
  }

  private finishBeeDash(
    dashingBee: Bee2D | null,
    startX: number,
    startZ: number,
    endX: number,
    endZ: number,
  ) {
    if (dashingBee) {
      dashingBee.dashStartX = startX;
      dashingBee.dashStartZ = startZ;
      dashingBee.dashEndX = endX;
      dashingBee.dashEndZ = endZ;
      dashingBee.dashDuration = 0.28;
      dashingBee.dashTimer = 0.28;
      dashingBee.gatherOrbiting = false;
      dashingBee.gatherOrbitTimer = 0;
      dashingBee.tokenFlashTimer = 0.7;
      dashingBee.tokenFlashColor = '#22d3ee';
      dashingBee.angle = Math.atan2(endZ - startZ, endX - startX);
    }

    for (let s = 1; s <= 5; s++) {
      if (this.particles.length >= MAX_PARTICLES) break;
      const t = s / 6;
      this.particles.push({
        x: startX + (endX - startX) * t,
        z: startZ + (endZ - startZ) * t,
        vx: (Math.random() - 0.5) * 2.0,
        vz: (Math.random() - 0.5) * 2.0,
        radius: 5.2,
        color: '#22d3ee',
        age: 0,
        maxAge: 0.35,
      });
    }

    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: endX,
        z: endZ,
        maxRadius: 3.0,
        color: '#06b6d4',
        age: 0,
        duration: 0.28,
      });
    }

    // Collect 50% pollen from all flowers along the bee's dash corridor
    const segDx = endX - startX;
    const segDz = endZ - startZ;
    const segLenSq = segDx * segDx + segDz * segDz;
    const corridorR = 1.65;
    const corridorRSq = corridorR * corridorR;

    const minX = Math.min(startX, endX) - corridorR;
    const maxX = Math.max(startX, endX) + corridorR;
    const minZ = Math.min(startZ, endZ) - corridorR;
    const maxZ = Math.max(startZ, endZ) + corridorR;

    const minCx = Math.floor(minX / CELL_SIZE);
    const maxCx = Math.floor(maxX / CELL_SIZE);
    const minCz = Math.floor(minZ / CELL_SIZE);
    const maxCz = Math.floor(maxZ / CELL_SIZE);

    const cap = this.getBagCapacity();
    let remaining = cap - this.getTotalPollen();
    let totalGain = 0;
    let totalInstant = 0;

    if (remaining > 0) {
      const tool = TOOL_CATALOG.find((t) => t.id === this.saveState.toolId) ?? TOOL_CATALOG[0];
      const baseStrength = Math.max(12, tool.pollenPerFlower * 2.2);

      for (let cx = minCx; cx <= maxCx; cx++) {
        for (let cz = minCz; cz <= maxCz; cz++) {
          const list = this.flowerGrid.get(this.gridKey(cx, cz));
          if (!list) continue;
          for (let i = 0; i < list.length; i++) {
            if (remaining <= 0) break;
            const fl = this.flowers[list[i]];
            let tProj = 0;
            if (segLenSq > 0.0001) {
              tProj = Math.max(0, Math.min(1, ((fl.x - startX) * segDx + (fl.z - startZ) * segDz) / segLenSq));
            }
            const closestX = startX + tProj * segDx;
            const closestZ = startZ + tProj * segDz;
            const dSq = (fl.x - closestX) ** 2 + (fl.z - closestZ) ** 2;
            if (dSq > corridorRSq) continue;

            const field = FIELD_DEFINITIONS[fl.fieldIdx];
            if (this.saveState.bees.length < field.requiredBees) continue;

            // 50% of flower's current pollen
            const takeFraction = fl.pollen * 0.5;
            if (takeFraction <= 0.02) continue;
            fl.pollen = Math.max(0.05, fl.pollen - takeFraction);

            const mult =
              field.pollenMultiplier *
              this.getFlowerDensityMult(fl.density) *
              this.getColorPollenMult(fl.colorType);
            const rawGain = Math.max(1, Math.round(takeFraction * baseStrength * mult));
            const instantRate = this.getInstantConvertRate(fl.colorType);
            const instantAmt = instantRate > 0 ? Math.max(1, Math.round(rawGain * instantRate)) : 0;
            const bagAmt = Math.max(0, rawGain - instantAmt);
            const actual = Math.min(remaining, bagAmt);

            if (actual > 0) {
              this.pendingPollen[fl.colorType] += actual;
              this.pendingFieldCounts[field.id] = (this.pendingFieldCounts[field.id] ?? 0) + actual;
              remaining -= actual;
              totalGain += actual;
            }
            if (instantAmt > 0) {
              this.pendingConvertHoney += instantAmt;
              this.pendingInstantPollen[fl.colorType] += instantAmt;
              this.pendingInstantFieldCounts[field.id] =
                (this.pendingInstantFieldCounts[field.id] ?? 0) + instantAmt;
              totalInstant += instantAmt;
            }
          }
        }
      }
    }

    sound.playJump();
    const dashLabel =
      totalGain > 0 || totalInstant > 0
        ? [
            '» ARI DASH!',
            totalGain > 0 ? `+${totalGain.toLocaleString('tr-TR')}` : null,
            totalInstant > 0 ? `⚡+${totalInstant.toLocaleString('tr-TR')} Bal` : null,
            '(%50)',
          ]
            .filter(Boolean)
            .join(' ')
        : '» ARI DASH!';
    this.spawnPopupAtWorld(
      endX,
      endZ - 0.9,
      dashLabel,
      '#22d3ee',
      true,
    );
  }

  private executeBombToken(tok: Token2D) {
    const beeLevel = Math.max(1, tok.amount || 1);
    const collectPct = Math.min(0.95, 0.35 + (beeLevel - 1) * 0.03);
    const bombPower = this.bonuses.bombPower ?? 1.0;

    sound.playFanfare();
    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: tok.x,
        z: tok.z,
        maxRadius: 3.8,
        color: '#f97316',
        age: 0,
        duration: 0.42,
      });
    }
    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: tok.x,
        z: tok.z,
        maxRadius: 2.3,
        color: '#fef08a',
        age: 0,
        duration: 0.3,
      });
    }
    for (let p = 0; p < 16 && this.particles.length < MAX_PARTICLES; p++) {
      const a = (p / 16) * Math.PI * 2 + Math.random() * 0.2;
      const spd = 2.8 + Math.random() * 3.4;
      this.particles.push({
        x: tok.x,
        z: tok.z,
        vx: Math.cos(a) * spd,
        vz: Math.sin(a) * spd,
        radius: 4.5 + Math.random() * 2,
        color: p % 3 === 0 ? '#fef08a' : p % 3 === 1 ? '#f97316' : '#ef4444',
        age: 0,
        maxAge: 0.45,
      });
    }

    // 4x4 flower area (spacing = 1.3 -> half-extent = 2.6 meters, max 16 flowers)
    const halfExtent = 2.6;
    const minCx = Math.floor((tok.x - halfExtent) / CELL_SIZE);
    const maxCx = Math.floor((tok.x + halfExtent) / CELL_SIZE);
    const minCz = Math.floor((tok.z - halfExtent) / CELL_SIZE);
    const maxCz = Math.floor((tok.z + halfExtent) / CELL_SIZE);

    const candidates: Array<{ fl: Flower2D; distSq: number }> = [];
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const list = this.flowerGrid.get(this.gridKey(cx, cz));
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const fl = this.flowers[list[i]];
          if (Math.abs(fl.x - tok.x) <= halfExtent && Math.abs(fl.z - tok.z) <= halfExtent) {
            const field = FIELD_DEFINITIONS[fl.fieldIdx];
            if (this.saveState.bees.length < field.requiredBees) continue;
            const dSq = (fl.x - tok.x) ** 2 + (fl.z - tok.z) ** 2;
            candidates.push({ fl, distSq: dSq });
          }
        }
      }
    }

    candidates.sort((a, b) => a.distSq - b.distSq);
    const targetFlowers = candidates.slice(0, 16);

    const cap = this.getBagCapacity();
    let remaining = cap - this.getTotalPollen();
    let totalGain = 0;
    let totalInstant = 0;

    if (remaining > 0) {
      const tool = TOOL_CATALOG.find((t) => t.id === this.saveState.toolId) ?? TOOL_CATALOG[0];
      const baseStrength = Math.max(14, tool.pollenPerFlower * 2.4) * bombPower;

      for (let i = 0; i < targetFlowers.length; i++) {
        if (remaining <= 0) break;
        const fl = targetFlowers[i].fl;
        if (fl.pollen <= 0.02) continue;
        const takeFraction = fl.pollen * collectPct;
        if (takeFraction <= 0.015) continue;
        fl.pollen = Math.max(0.05, fl.pollen - takeFraction);

        const field = FIELD_DEFINITIONS[fl.fieldIdx];
        const mult =
          field.pollenMultiplier *
          this.getFlowerDensityMult(fl.density) *
          this.getColorPollenMult(fl.colorType);
        const rawGain = Math.max(1, Math.round(takeFraction * baseStrength * mult));
        const instantRate = this.getInstantConvertRate(fl.colorType);
        const instantAmt = instantRate > 0 ? Math.max(1, Math.round(rawGain * instantRate)) : 0;
        const bagAmt = Math.max(0, rawGain - instantAmt);
        const actual = Math.min(remaining, bagAmt);

        if (actual > 0) {
          this.pendingPollen[fl.colorType] += actual;
          this.pendingFieldCounts[field.id] = (this.pendingFieldCounts[field.id] ?? 0) + actual;
          remaining -= actual;
          totalGain += actual;
        }
        if (instantAmt > 0) {
          this.pendingConvertHoney += instantAmt;
          this.pendingInstantPollen[fl.colorType] += instantAmt;
          this.pendingInstantFieldCounts[field.id] =
            (this.pendingInstantFieldCounts[field.id] ?? 0) + instantAmt;
          totalInstant += instantAmt;
        }
      }
    }

    const pctShown = Math.round(collectPct * 100);
    const bombLabel =
      totalGain > 0 || totalInstant > 0
        ? [
            '💣 BOMB!',
            totalGain > 0 ? `+${totalGain.toLocaleString('tr-TR')}` : null,
            totalInstant > 0 ? `⚡+${totalInstant.toLocaleString('tr-TR')} Bal` : null,
            `(%${pctShown})`,
          ]
            .filter(Boolean)
            .join(' ')
        : `💣 BOMB! (%${pctShown})`;
    this.spawnPopupAtWorld(tok.x, tok.z - 0.9, bombLabel, '#fb923c', true);
  }

  private executeDemonBombToken(tok: Token2D) {
    const beeLevel = Math.max(1, tok.amount || 1);
    const baseCollectPct = Math.min(0.95, 0.5 + (beeLevel - 1) * 0.02);
    const bombPower = this.bonuses.bombPower ?? 1.0;

    sound.playFanfare();
    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: tok.x,
        z: tok.z,
        maxRadius: 5.2,
        color: '#dc2626',
        age: 0,
        duration: 0.48,
      });
    }
    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: tok.x,
        z: tok.z,
        maxRadius: 3.4,
        color: '#f97316',
        age: 0,
        duration: 0.35,
      });
    }
    for (let p = 0; p < 24 && this.particles.length < MAX_PARTICLES; p++) {
      const a = (p / 24) * Math.PI * 2 + Math.random() * 0.2;
      const spd = 3.2 + Math.random() * 4.2;
      this.particles.push({
        x: tok.x,
        z: tok.z,
        vx: Math.cos(a) * spd,
        vz: Math.sin(a) * spd,
        radius: 4.8 + Math.random() * 2.5,
        color: p % 3 === 0 ? '#fef08a' : p % 3 === 1 ? '#ef4444' : '#7f1d1d',
        age: 0,
        maxAge: 0.52,
      });
    }

    // 6x6 flower area (spacing = 1.3 -> half-extent = 3.9 meters, max 36 flowers)
    const halfExtent = 3.9;
    const minCx = Math.floor((tok.x - halfExtent) / CELL_SIZE);
    const maxCx = Math.floor((tok.x + halfExtent) / CELL_SIZE);
    const minCz = Math.floor((tok.z - halfExtent) / CELL_SIZE);
    const maxCz = Math.floor((tok.z + halfExtent) / CELL_SIZE);

    const candidates: Array<{ fl: Flower2D; distSq: number }> = [];
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const list = this.flowerGrid.get(this.gridKey(cx, cz));
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const fl = this.flowers[list[i]];
          if (Math.abs(fl.x - tok.x) <= halfExtent && Math.abs(fl.z - tok.z) <= halfExtent) {
            const field = FIELD_DEFINITIONS[fl.fieldIdx];
            if (this.saveState.bees.length < field.requiredBees) continue;
            const dSq = (fl.x - tok.x) ** 2 + (fl.z - tok.z) ** 2;
            candidates.push({ fl, distSq: dSq });
          }
        }
      }
    }

    candidates.sort((a, b) => a.distSq - b.distSq);
    const targetFlowers = candidates.slice(0, 36);

    const cap = this.getBagCapacity();
    let remaining = cap - this.getTotalPollen();
    let totalGain = 0;
    let totalInstant = 0;

    if (remaining > 0) {
      const tool = TOOL_CATALOG.find((t) => t.id === this.saveState.toolId) ?? TOOL_CATALOG[0];
      const baseStrength = Math.max(16, tool.pollenPerFlower * 2.6) * bombPower;

      for (let i = 0; i < targetFlowers.length; i++) {
        if (remaining <= 0) break;
        const fl = targetFlowers[i].fl;
        if (fl.pollen <= 0.02) continue;
        const isRed = fl.colorType === 'red';
        const collectPct = isRed ? 1.0 : baseCollectPct;
        const takeFraction = fl.pollen * collectPct;
        if (takeFraction <= 0.01) continue;
        fl.pollen = Math.max(0.02, fl.pollen - takeFraction);

        const field = FIELD_DEFINITIONS[fl.fieldIdx];
        const mult =
          field.pollenMultiplier *
          this.getFlowerDensityMult(fl.density) *
          this.getColorPollenMult(fl.colorType);
        const rawGain = Math.max(1, Math.round(takeFraction * baseStrength * mult));
        const instantRate = this.getInstantConvertRate(fl.colorType);
        const instantAmt = instantRate > 0 ? Math.max(1, Math.round(rawGain * instantRate)) : 0;
        const bagAmt = Math.max(0, rawGain - instantAmt);
        const actual = Math.min(remaining, bagAmt);

        if (actual > 0) {
          this.pendingPollen[fl.colorType] += actual;
          this.pendingFieldCounts[field.id] = (this.pendingFieldCounts[field.id] ?? 0) + actual;
          remaining -= actual;
          totalGain += actual;
        }
        if (instantAmt > 0) {
          this.pendingConvertHoney += instantAmt;
          this.pendingInstantPollen[fl.colorType] += instantAmt;
          this.pendingInstantFieldCounts[field.id] =
            (this.pendingInstantFieldCounts[field.id] ?? 0) + instantAmt;
          totalInstant += instantAmt;
        }
      }
    }

    const pctShown = Math.round(baseCollectPct * 100);
    const bombLabel =
      totalGain > 0 || totalInstant > 0
        ? [
            '💣 DEMON BOMB!',
            totalGain > 0 ? `+${totalGain.toLocaleString('tr-TR')}` : null,
            totalInstant > 0 ? `⚡+${totalInstant.toLocaleString('tr-TR')} Bal` : null,
            `(%${pctShown} / Kırmızı %100)`,
          ]
            .filter(Boolean)
            .join(' ')
        : `💣 DEMON BOMB! (%${pctShown})`;
    this.spawnPopupAtWorld(tok.x, tok.z - 0.9, bombLabel, '#ef4444', true);
  }

  private executeFlowerUltiToken(tok: Token2D) {
    const curField = this.getCurrentField();
    const targetFieldIdx = curField
      ? curField.index
      : (FIELD_DEFINITIONS.findIndex(
          (f) =>
            tok.x >= f.centerX - f.width / 2 &&
            tok.x <= f.centerX + f.width / 2 &&
            tok.z >= f.centerZ - f.depth / 2 &&
            tok.z <= f.centerZ + f.depth / 2,
        ) ?? -1);

    if (targetFieldIdx < 0) return;
    const field = FIELD_DEFINITIONS[targetFieldIdx];
    if (this.saveState.bees.length < field.requiredBees) return;

    sound.playFanfare();

    // Field-wide visual blast
    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: field.centerX,
        z: field.centerZ,
        maxRadius: Math.max(field.width, field.depth) * 0.75,
        color: '#f472b6',
        age: 0,
        duration: 0.65,
      });
    }
    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: tok.x,
        z: tok.z,
        maxRadius: 4.5,
        color: '#fde047',
        age: 0,
        duration: 0.45,
      });
    }

    // Sparkle particles across the field
    for (let p = 0; p < 28 && this.particles.length < MAX_PARTICLES; p++) {
      const fx = field.centerX + (Math.random() - 0.5) * field.width;
      const fz = field.centerZ + (Math.random() - 0.5) * field.depth;
      this.particles.push({
        x: fx,
        z: fz,
        vx: (Math.random() - 0.5) * 1.5,
        vz: -2.0 - Math.random() * 2.0,
        radius: 3.8 + Math.random() * 2.2,
        color: p % 3 === 0 ? '#fde047' : p % 3 === 1 ? '#f472b6' : '#ec4899',
        age: 0,
        maxAge: 0.55,
      });
    }

    const cap = this.getBagCapacity();
    let remaining = cap - this.getTotalPollen();
    let totalGain = 0;
    let totalInstant = 0;

    const tool = TOOL_CATALOG.find((t) => t.id === this.saveState.toolId) ?? TOOL_CATALOG[0];
    const baseStrength = Math.max(16, tool.pollenPerFlower * 2.4);

    for (let i = 0; i < this.flowers.length; i++) {
      const fl = this.flowers[i];
      if (fl.fieldIdx !== targetFieldIdx) continue;
      if (fl.pollen <= 0.02) continue;
      const takeFraction = fl.pollen * 0.3; // %30 polen toplar
      if (takeFraction <= 0.01) continue;
      fl.pollen = Math.max(0.05, fl.pollen - takeFraction);

      if (remaining <= 0) continue;

      const mult =
        field.pollenMultiplier *
        this.getFlowerDensityMult(fl.density) *
        this.getColorPollenMult(fl.colorType);
      const rawGain = Math.max(1, Math.round(takeFraction * baseStrength * mult));
      const instantRate = this.getInstantConvertRate(fl.colorType);
      const instantAmt = instantRate > 0 ? Math.max(1, Math.round(rawGain * instantRate)) : 0;
      const bagAmt = Math.max(0, rawGain - instantAmt);
      const actual = Math.min(remaining, bagAmt);

      if (actual > 0) {
        this.pendingPollen[fl.colorType] += actual;
        this.pendingFieldCounts[field.id] = (this.pendingFieldCounts[field.id] ?? 0) + actual;
        remaining -= actual;
        totalGain += actual;
      }
      if (instantAmt > 0) {
        this.pendingConvertHoney += instantAmt;
        this.pendingInstantPollen[fl.colorType] += instantAmt;
        this.pendingInstantFieldCounts[field.id] =
          (this.pendingInstantFieldCounts[field.id] ?? 0) + instantAmt;
        totalInstant += instantAmt;
      }
    }

    const ultiLabel =
      totalGain > 0 || totalInstant > 0
        ? [
            '🌺 FLOWER ULTİ!',
            totalGain > 0 ? `+${totalGain.toLocaleString('tr-TR')}` : null,
            totalInstant > 0 ? `⚡+${totalInstant.toLocaleString('tr-TR')} Bal` : null,
            '(%30 Tüm Tarla)',
          ]
            .filter(Boolean)
            .join(' ')
        : '🌺 FLOWER ULTİ! (%30 Tüm Tarla)';
    this.spawnPopupAtWorld(field.centerX, field.centerZ - 1.2, ultiLabel, '#ec4899', true);
  }

  private executeGamaToken(tok: Token2D) {
    let tvBee: Bee2D | undefined;
    let bestDistSq = Infinity;
    for (const b of this.bees) {
      if (b.owned.speciesId !== 'tv') continue;
      const dx = b.x - tok.x;
      const dz = b.z - tok.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        tvBee = b;
      }
    }
    const originX = tvBee ? tvBee.x : tok.x;
    const originZ = tvBee ? tvBee.z : tok.z;
    const beamAngle = tvBee ? tvBee.angle : this.playerAngle;
    const dirX = Math.cos(beamAngle);
    const dirZ = Math.sin(beamAngle);
    const beamLength = 15;
    const halfWidth = 2.6;

    sound.playFanfare();
    this.gamaBeams.push({
      x: originX,
      z: originZ,
      angle: beamAngle,
      length: beamLength,
      width: halfWidth * 2,
      age: 0,
      duration: 0.95,
    });

    const minX = Math.min(originX, originX + dirX * beamLength) - halfWidth - 1;
    const maxX = Math.max(originX, originX + dirX * beamLength) + halfWidth + 1;
    const minZ = Math.min(originZ, originZ + dirZ * beamLength) - halfWidth - 1;
    const maxZ = Math.max(originZ, originZ + dirZ * beamLength) + halfWidth + 1;

    const minCx = Math.floor(minX / CELL_SIZE);
    const maxCx = Math.floor(maxX / CELL_SIZE);
    const minCz = Math.floor(minZ / CELL_SIZE);
    const maxCz = Math.floor(maxZ / CELL_SIZE);

    const cap = this.getBagCapacity();
    let remaining = cap - this.getTotalPollen();
    let totalGain = 0;
    let totalInstant = 0;
    const tool = TOOL_CATALOG.find((t) => t.id === this.saveState.toolId) ?? TOOL_CATALOG[0];
    const baseStrength = Math.max(18, tool.pollenPerFlower * 2.8);

    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const list = this.flowerGrid.get(this.gridKey(cx, cz));
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const fl = this.flowers[list[i]];
          const rx = fl.x - originX;
          const rz = fl.z - originZ;
          const forward = rx * dirX + rz * dirZ;
          const lateral = Math.abs(-rx * dirZ + rz * dirX);
          if (forward < -0.8 || forward > beamLength || lateral > halfWidth) continue;

          const field = FIELD_DEFINITIONS[fl.fieldIdx];
          if (this.saveState.bees.length < field.requiredBees) continue;

          const take = fl.pollen;
          if (take <= 0.02) continue;
          fl.pollen = 0;

          if (this.particles.length < MAX_PARTICLES && Math.random() < 0.45) {
            this.particles.push({
              x: fl.x,
              z: fl.z,
              vx: (Math.random() - 0.5) * 2.4,
              vz: -1.5 - Math.random() * 1.5,
              radius: 3.4,
              color: '#c084fc',
              age: 0,
              maxAge: 0.48,
            });
          }

          if (remaining <= 0) continue;
          const mult =
            field.pollenMultiplier *
            this.getFlowerDensityMult(fl.density) *
            this.getColorPollenMult(fl.colorType);
          const rawGain = Math.max(1, Math.round(take * baseStrength * mult));
          const instantRate = this.getInstantConvertRate(fl.colorType);
          const instantAmt = instantRate > 0 ? Math.max(1, Math.round(rawGain * instantRate)) : 0;
          const bagAmt = Math.max(0, rawGain - instantAmt);
          const actual = Math.min(remaining, bagAmt);

          if (actual > 0) {
            this.pendingPollen[fl.colorType] += actual;
            this.pendingFieldCounts[field.id] = (this.pendingFieldCounts[field.id] ?? 0) + actual;
            remaining -= actual;
            totalGain += actual;
          }
          if (instantAmt > 0) {
            this.pendingConvertHoney += instantAmt;
            this.pendingInstantPollen[fl.colorType] += instantAmt;
            this.pendingInstantFieldCounts[field.id] =
              (this.pendingInstantFieldCounts[field.id] ?? 0) + instantAmt;
            totalInstant += instantAmt;
          }
        }
      }
    }

    const label = [
      'Γ GAMA IŞINI!',
      totalGain > 0 ? `+${totalGain.toLocaleString('tr-TR')}` : null,
      totalInstant > 0 ? `⚡+${totalInstant.toLocaleString('tr-TR')} Bal` : null,
    ]
      .filter(Boolean)
      .join(' ');
    this.spawnPopupAtWorld(originX + dirX * 4, originZ + dirZ * 4 - 0.8, label, '#d8b4fe', true);
  }

  private executeRainbowBombToken(tok: Token2D) {
    sound.playFanfare();
    const fieldInfo = this.getFieldAt(tok.x, tok.z) ?? this.getCurrentField();
    const offsets: Array<[number, number]> = [
      [0, 0],
      [-4.2, -2.6],
      [4.2, 2.6],
    ];
    offsets.forEach(([ox, oz], idx) => {
      let tx = tok.x + ox;
      let tz = tok.z + oz;
      if (fieldInfo) {
        const f = fieldInfo.field;
        const pad = 2.0;
        tx = Math.max(f.centerX - f.width / 2 + pad, Math.min(f.centerX + f.width / 2 - pad, tx));
        tz = Math.max(f.centerZ - f.depth / 2 + pad, Math.min(f.centerZ + f.depth / 2 - pad, tz));
      }
      this.fallingRainbowBombs.push({
        targetX: tx,
        targetZ: tz,
        delay: idx * 0.24,
        age: 0,
        duration: 0.48,
      });
    });
    this.spawnPopupAtWorld(tok.x, tok.z - 0.9, '☄️ 3x GÖKKUŞAĞI BOMBASI!', '#c084fc', true);
  }

  private detonateRainbowBomb(bx: number, bz: number) {
    sound.playFanfare();
    const rainbowCols = ['#f43f5e', '#facc15', '#4ade80', '#38bdf8', '#a855f7'];
    for (let r = 0; r < 2; r++) {
      if (this.rings.length < MAX_RINGS) {
        this.rings.push({
          x: bx,
          z: bz,
          maxRadius: r === 0 ? 4.2 : 2.6,
          color: rainbowCols[(Math.floor(this.elapsed * 6) + r) % rainbowCols.length],
          age: 0,
          duration: r === 0 ? 0.45 : 0.3,
        });
      }
    }
    for (let p = 0; p < 18 && this.particles.length < MAX_PARTICLES; p++) {
      const a = (p / 18) * Math.PI * 2;
      const spd = 2.6 + Math.random() * 3.8;
      this.particles.push({
        x: bx,
        z: bz,
        vx: Math.cos(a) * spd,
        vz: Math.sin(a) * spd,
        radius: 5 + Math.random() * 2,
        color: rainbowCols[p % rainbowCols.length],
        age: 0,
        maxAge: 0.5,
      });
    }

    const halfExtent = 2.6;
    const minCx = Math.floor((bx - halfExtent) / CELL_SIZE);
    const maxCx = Math.floor((bx + halfExtent) / CELL_SIZE);
    const minCz = Math.floor((bz - halfExtent) / CELL_SIZE);
    const maxCz = Math.floor((bz + halfExtent) / CELL_SIZE);

    const candidates: Array<{ fl: Flower2D; distSq: number }> = [];
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const list = this.flowerGrid.get(this.gridKey(cx, cz));
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const fl = this.flowers[list[i]];
          if (Math.abs(fl.x - bx) <= halfExtent && Math.abs(fl.z - bz) <= halfExtent) {
            const field = FIELD_DEFINITIONS[fl.fieldIdx];
            if (this.saveState.bees.length < field.requiredBees) continue;
            candidates.push({ fl, distSq: (fl.x - bx) ** 2 + (fl.z - bz) ** 2 });
          }
        }
      }
    }

    candidates.sort((a, b) => a.distSq - b.distSq);
    const targetFlowers = candidates.slice(0, 16);

    const cap = this.getBagCapacity();
    let remaining = cap - this.getTotalPollen();
    let totalGain = 0;
    let totalInstant = 0;
    const tool = TOOL_CATALOG.find((t) => t.id === this.saveState.toolId) ?? TOOL_CATALOG[0];
    const bombPower = this.bonuses.bombPower ?? 1.0;
    const baseStrength = Math.max(18, tool.pollenPerFlower * 3.0) * bombPower;

    for (let i = 0; i < targetFlowers.length; i++) {
      const fl = targetFlowers[i].fl;
      const takeFraction = fl.pollen;
      if (takeFraction <= 0.01) continue;
      fl.pollen = 0;

      const field = FIELD_DEFINITIONS[fl.fieldIdx];
      const mult =
        field.pollenMultiplier *
        this.getFlowerDensityMult(fl.density) *
        this.getColorPollenMult(fl.colorType);
      const rawGain = Math.max(1, Math.round(takeFraction * baseStrength * mult));
      const instantRate = this.getInstantConvertRate(fl.colorType);
      const instantAmt = instantRate > 0 ? Math.max(1, Math.round(rawGain * instantRate)) : 0;
      const bagAmt = Math.max(0, rawGain - instantAmt);
      const actual = Math.min(Math.max(0, remaining), bagAmt);

      if (actual > 0) {
        this.pendingPollen[fl.colorType] += actual;
        this.pendingFieldCounts[field.id] = (this.pendingFieldCounts[field.id] ?? 0) + actual;
        remaining -= actual;
        totalGain += actual;
      }
      if (instantAmt > 0) {
        this.pendingConvertHoney += instantAmt;
        this.pendingInstantPollen[fl.colorType] += instantAmt;
        this.pendingInstantFieldCounts[field.id] =
          (this.pendingInstantFieldCounts[field.id] ?? 0) + instantAmt;
        totalInstant += instantAmt;
      }
    }

    const label = [
      '🌈 BOMBA (%100)!',
      totalGain > 0 ? `+${totalGain.toLocaleString('tr-TR')}` : null,
      totalInstant > 0 ? `⚡+${totalInstant.toLocaleString('tr-TR')} Bal` : null,
    ]
      .filter(Boolean)
      .join(' ');
    this.spawnPopupAtWorld(bx, bz - 0.85, label, '#f472b6', true);
  }

  private executeCloudToken(tok: Token2D) {
    sound.playJump();
    const cloudRadius = 6.4;
    this.activeClouds.push({
      x: tok.x,
      z: tok.z,
      radius: cloudRadius,
      expiresAt: performance.now() + 11000,
    });
    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: tok.x,
        z: tok.z,
        maxRadius: cloudRadius,
        color: '#bae6fd',
        age: 0,
        duration: 0.45,
      });
    }
    this.spawnPopupAtWorld(tok.x, tok.z - 0.9, '☁️ DEV BULUT! (11sn · İçinde %100 Dönüşüm)', '#7dd3fc', true);
  }

  private executeTsunamiToken(tok: Token2D) {
    const fieldInfo = this.getFieldAt(tok.x, tok.z) ?? this.getCurrentField();
    if (!fieldInfo) return;
    sound.playFanfare();

    const tsunamiPowerMult = Math.max(1, this.bonuses.tsunamiPowerMult ?? 1);
    const hasStarTsunami = Boolean(this.bonuses.giftedTsunami || tok.sourceBeeGifted);

    if (tok.sourceSpeciesId === 'tsunami_bee') {
      const lvl = Math.max(1, tok.sourceBeeLevel ?? 1);
      const baseGrowth = 0.30 + lvl * 0.01;
      const finalGrowth = baseGrowth * tsunamiPowerMult;
      this.activeTsunamis.push({
        fieldIdx: fieldInfo.index,
        delay: 0,
        age: 0,
        duration: 0.9,
        completed: false,
        growthPct: finalGrowth,
        harvestPct: finalGrowth,
        harvestGrownPollen: hasStarTsunami,
        totalBagHarvested: 0,
        totalInstantHarvested: 0,
        sourceBeeSpecies: 'tsunami_bee',
        hitFlowers: new Set<number>(),
      });
      const growthLabel = Math.round(finalGrowth * 100);
      this.spawnPopupAtWorld(
        fieldInfo.field.centerX,
        fieldInfo.field.centerZ - 1.1,
        hasStarTsunami
          ? `🌊 ★ TSUNAMİ! (+%${growthLabel} Büyüme & Polen Toplama)`
          : `🌊 TSUNAMİ! (+%${growthLabel} Çiçek Büyümesi)`,
        '#38bdf8',
        true,
      );
    } else {
      for (let w = 0; w < 3; w++) {
        this.activeTsunamis.push({
          fieldIdx: fieldInfo.index,
          delay: w * 0.9,
          age: 0,
          duration: 0.85,
          completed: false,
          growthPct: 1.0,
          harvestPct: 0.3 * tsunamiPowerMult,
          harvestGrownPollen: Boolean(this.bonuses.giftedTsunami),
          totalBagHarvested: 0,
          totalInstantHarvested: 0,
          sourceBeeSpecies: 'rainbow',
          hitFlowers: new Set<number>(),
        });
      }
      this.spawnPopupAtWorld(
        fieldInfo.field.centerX,
        fieldInfo.field.centerZ - 1.1,
        '🌊 3x TSUNAMİ! Tüm Çiçekler Tam Büyümede!',
        '#38bdf8',
        true,
      );
    }
  }

  private updateEffects(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      if (p.age >= p.maxAge) this.particles.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.age += dt;
      if (r.age >= r.duration) this.rings.splice(i, 1);
    }
    for (let i = this.gamaBeams.length - 1; i >= 0; i--) {
      const b = this.gamaBeams[i];
      b.age += dt;
      if (b.age >= b.duration) this.gamaBeams.splice(i, 1);
    }
    for (let i = this.fallingRainbowBombs.length - 1; i >= 0; i--) {
      const bomb = this.fallingRainbowBombs[i];
      if (bomb.delay > 0) {
        bomb.delay -= dt;
        continue;
      }
      bomb.age += dt;
      if (bomb.age >= bomb.duration) {
        this.detonateRainbowBomb(bomb.targetX, bomb.targetZ);
        this.fallingRainbowBombs.splice(i, 1);
      }
    }
    const now = performance.now();
    for (let i = this.activeClouds.length - 1; i >= 0; i--) {
      if (this.activeClouds[i].expiresAt <= now) {
        this.activeClouds.splice(i, 1);
      }
    }
    for (let i = this.activeTsunamis.length - 1; i >= 0; i--) {
      const wave = this.activeTsunamis[i];
      if (wave.delay > 0) {
        wave.delay -= dt;
        continue;
      }
      wave.age += dt;
      const field = FIELD_DEFINITIONS[wave.fieldIdx];
      const indices = this.fieldFlowerIndices[wave.fieldIdx];
      if (field && indices) {
        if (!wave.hitFlowers) wave.hitFlowers = new Set<number>();
        const progress = Math.min(1, wave.age / wave.duration);
        const waveFrontX = field.centerX - field.width / 2 + field.width * progress;

        let waveHarvestHoney = 0;
        const waveHarvestBag: PollenCounts = { white: 0, red: 0, blue: 0, black: 0, green: 0 };
        const waveInstantByColor: PollenCounts = { white: 0, red: 0, blue: 0, black: 0, green: 0 };
        const cap = this.getBagCapacity();
        let bagRemaining = cap - this.getTotalPollen();
        const tool = TOOL_CATALOG.find((t) => t.id === this.saveState.toolId) ?? TOOL_CATALOG[0];
        const baseFlowerPower = Math.max(
          18,
          tool.pollenPerFlower * (tool.flowerOutputMult ?? 1) * 2.2,
        );
        const effectiveHarvestPct = wave.harvestPct ?? wave.growthPct ?? 1.0;

        for (let k = 0; k < indices.length; k++) {
          const flIdx = indices[k];
          const fl = this.flowers[flIdx];
          if ((progress >= 0.98 || fl.x <= waveFrontX + 1.0) && !wave.hitFlowers.has(flIdx)) {
            wave.hitFlowers.add(flIdx);
            if (wave.growthPct === undefined || wave.growthPct >= 1.0) {
              fl.pollen = 1.0;
            } else {
              fl.pollen = Math.min(1.0, fl.pollen + wave.growthPct);
            }

            if (wave.harvestGrownPollen && effectiveHarvestPct > 0) {
              const mult = this.getColorPollenMult(fl.colorType) * this.getFlowerDensityMult(fl.density);
              const rawAmount = effectiveHarvestPct * baseFlowerPower * field.pollenMultiplier * mult;
              const totalAmount = Math.max(1, Math.round(rawAmount));
              const instantRate = this.getInstantConvertRate(fl.colorType);

              let instantHoney = 0;
              let bagAmount = totalAmount;
              if (instantRate > 0) {
                instantHoney = Math.max(1, Math.round(totalAmount * instantRate));
                bagAmount = Math.max(0, totalAmount - instantHoney);
                waveHarvestHoney += instantHoney;
                waveInstantByColor[fl.colorType] += instantHoney;
              }
              const clamped = Math.min(Math.max(0, bagRemaining), bagAmount);
              if (clamped > 0) {
                waveHarvestBag[fl.colorType] += clamped;
                bagRemaining -= clamped;
              }
            }
          }
        }

        if (waveHarvestHoney > 0) {
          this.pendingConvertHoney += waveHarvestHoney;
          this.pendingInstantPollen.white += waveInstantByColor.white;
          this.pendingInstantPollen.red += waveInstantByColor.red;
          this.pendingInstantPollen.blue += waveInstantByColor.blue;
          this.pendingInstantPollen.black += waveInstantByColor.black;
          this.pendingInstantPollen.green += waveInstantByColor.green;
          this.pendingInstantFieldCounts[field.id] = (this.pendingInstantFieldCounts[field.id] ?? 0) + waveHarvestHoney;
          wave.totalInstantHarvested = (wave.totalInstantHarvested ?? 0) + waveHarvestHoney;
        }
        const totalBagGained =
          waveHarvestBag.white + waveHarvestBag.red + waveHarvestBag.blue + waveHarvestBag.black + waveHarvestBag.green;
        if (totalBagGained > 0) {
          this.pendingPollen.white += waveHarvestBag.white;
          this.pendingPollen.red += waveHarvestBag.red;
          this.pendingPollen.blue += waveHarvestBag.blue;
          this.pendingPollen.black += waveHarvestBag.black;
          this.pendingPollen.green += waveHarvestBag.green;
          this.pendingFieldCounts[field.id] = (this.pendingFieldCounts[field.id] ?? 0) + totalBagGained;
          wave.totalBagHarvested = (wave.totalBagHarvested ?? 0) + totalBagGained;
        }

        if (Math.random() < 0.65 && this.particles.length < MAX_PARTICLES) {
          this.particles.push({
            x: waveFrontX,
            z: field.centerZ + (Math.random() - 0.5) * field.depth * 0.9,
            vx: 3.5,
            vz: (Math.random() - 0.5) * 2.0,
            radius: 4.5,
            color: Math.random() < 0.5 ? '#bae6fd' : '#38bdf8',
            age: 0,
            maxAge: 0.35,
          });
        }
      }
      if (wave.age >= wave.duration) {
        if (
          field &&
          wave.harvestGrownPollen &&
          ((wave.totalBagHarvested ?? 0) > 0 || (wave.totalInstantHarvested ?? 0) > 0)
        ) {
          const bagTotal = wave.totalBagHarvested ?? 0;
          const instantTotal = wave.totalInstantHarvested ?? 0;
          const label = [
            '🌊★',
            bagTotal > 0 ? `+${bagTotal.toLocaleString('tr-TR')}` : null,
            instantTotal > 0 ? `⚡+${instantTotal.toLocaleString('tr-TR')} Bal` : null,
          ]
            .filter(Boolean)
            .join(' ');
          this.spawnPopupAtWorld(field.centerX, field.centerZ - 0.4, label, '#7dd3fc', true);
        }
        this.activeTsunamis.splice(i, 1);
      }
    }
  }

  private getHiveCellLocalPos(slotIndex: number): { x: number; z: number } {
    const col = slotIndex % 5;
    const row = Math.floor(slotIndex / 5);
    const sx = (col - 2) * 1.18;
    const sz = 1.82 - row * 0.94 + (col % 2 === 1 ? -0.47 : 0);
    return { x: sx, z: sz };
  }

  private getHiveCellWorldPos(slotIndex: number): { x: number; z: number } {
    const local = this.getHiveCellLocalPos(slotIndex);
    return { x: HIVE_POS.x + local.x, z: HIVE_POS.z + local.z };
  }

  public isPlayerNearHive(): boolean {
    return Math.hypot(this.playerX - HIVE_POS.x, this.playerZ - (HIVE_POS.z + 2.0)) <= 7.8;
  }

  private getHiveLayoutMetrics(): { visibleSlots: number; extraHeight: number } {
    const visibleSlots = Math.min(
      MAX_TOTAL_SLOTS,
      Math.max(25, this.saveState?.unlockedSlots ?? 25),
    );
    let minCellZ = -2.41;
    for (let idx = 25; idx < visibleSlots; idx++) {
      const pos = this.getHiveCellLocalPos(idx);
      if (pos.z < minCellZ) minCellZ = pos.z;
    }
    const extraHeight = Math.max(0, -2.41 - minCellZ);
    return { visibleSlots, extraHeight };
  }

  private getHiveSlotAtScreen(clientX: number, clientY: number): number | null {
    const rect = this.canvas.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const scale = this.getEffectiveScale();
    const wx = (sx - this.viewW / 2) / scale + this.camX;
    const wz = (sy - this.viewH / 2) / scale + this.camZ;

    let bestIdx: number | null = null;
    let bestDist = 0.72;
    const { visibleSlots: totalVisibleSlots } = this.getHiveLayoutMetrics();
    for (let idx = 0; idx < totalVisibleSlots; idx++) {
      const pos = this.getHiveCellWorldPos(idx);
      const d = Math.hypot(wx - pos.x, wz - pos.z);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    }
    return bestIdx;
  }

  private evaluateHiveDrop(
    item: HiveDraggableItem,
    slotIndex: number | null,
  ): { valid: boolean; bee?: OwnedBee; reason: string } {
    if (slotIndex === null) {
      return {
        valid: false,
        reason: this.isPlayerNearHive() ? 'Peteğin üstüne bırak' : 'Kovanın yanına git',
      };
    }
    if (!this.isPlayerNearHive()) {
      return { valid: false, reason: 'Kovanın yanına yaklaş!' };
    }
    if (slotIndex >= this.saveState.unlockedSlots) {
      return { valid: false, reason: 'Bu yuva kilitli!' };
    }
    const bee = this.saveState.bees.find((b) => b.slotIndex === slotIndex);
    const isEgg =
      item === 'basicEgg' ||
      item === 'silverEgg' ||
      item === 'goldEgg' ||
      item === 'diamondEgg' ||
      item === 'superEgg';
    if (isEgg) {
      if (bee) {
        const sp = BEE_CATALOG[bee.speciesId];
        return { valid: true, bee, reason: `${sp ? sp.name : 'Arı'} Yerine Çatlat!` };
      }
      return { valid: true, reason: 'Yumurtayı Çatlat!' };
    }
    if (!bee) {
      return { valid: false, reason: 'Arı olan peteğe bırak!' };
    }
    if (item === 'starTreat' && bee.gifted) {
      return { valid: false, bee, reason: 'Zaten ★ Yıldızlı!' };
    }
    if (item === 'royalJelly') return { valid: true, bee, reason: 'Jöle Kullan!' };
    if (item === 'starTreat') return { valid: true, bee, reason: '★ Yıldızlı Yap!' };
    if (
      item === 'redberry' ||
      item === 'blueberry' ||
      item === 'blackberry' ||
      item === 'whiteberry' ||
      item === 'greenberry'
    ) {
      if (bee.level >= MAX_BEE_LEVEL && bee.gifted) {
        return { valid: false, bee, reason: `Maks Seviye (Sv.${MAX_BEE_LEVEL}) & ★!` };
      }
      return { valid: true, bee, reason: 'Meyve Ver!' };
    }
    if (bee.level >= MAX_BEE_LEVEL && (bee.speciesId !== 'basic' || bee.gifted)) {
      return { valid: false, bee, reason: `Maks Seviye (Sv.${MAX_BEE_LEVEL})!` };
    }
    return { valid: true, bee, reason: 'Bisküvi Ver!' };
  }

  public setHiveDragPreview(item: HiveDraggableItem | null, clientX: number, clientY: number) {
    if (!item) {
      this.dragHoverItem = null;
      this.dragHoverSlot = null;
      this.dragHoverValid = false;
      this.dragHoverReason = '';
      return;
    }
    const slot = this.getHiveSlotAtScreen(clientX, clientY);
    const check = this.evaluateHiveDrop(item, slot);
    this.dragHoverItem = item;
    this.dragHoverSlot = slot;
    this.dragHoverValid = check.valid;
    this.dragHoverReason = check.reason;
  }

  public resolveHiveDrop(
    item: HiveDraggableItem,
    clientX: number,
    clientY: number,
  ): {
    slotIndex: number | null;
    valid: boolean;
    nearHive: boolean;
    beeUid?: string;
    reason: string;
  } {
    const slot = this.getHiveSlotAtScreen(clientX, clientY);
    const nearHive = this.isPlayerNearHive();
    const check = this.evaluateHiveDrop(item, slot);
    this.dragHoverItem = null;
    this.dragHoverSlot = null;
    this.dragHoverValid = false;
    this.dragHoverReason = '';
    return {
      slotIndex: slot,
      valid: check.valid,
      nearHive,
      beeUid: check.bee?.uid,
      reason: check.reason,
    };
  }

  public playHiveSlotBurst(slotIndex: number, color: string, label?: string) {
    const pos = this.getHiveCellWorldPos(slotIndex);
    if (this.rings.length < MAX_RINGS) {
      this.rings.push({
        x: pos.x,
        z: pos.z,
        maxRadius: 1.9,
        color,
        age: 0,
        duration: 0.45,
      });
    }
    for (let i = 0; i < 12 && this.particles.length < MAX_PARTICLES; i++) {
      const a = (i / 12) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 1.6 + Math.random() * 2.2;
      this.particles.push({
        x: pos.x,
        z: pos.z,
        vx: Math.cos(a) * spd,
        vz: Math.sin(a) * spd,
        radius: 3.6,
        color: i % 2 === 0 ? color : '#fef08a',
        age: 0,
        maxAge: 0.48,
      });
    }
    if (label) {
      this.spawnPopupAtWorld(pos.x, pos.z - 0.7, label, color, true);
    }
  }

  private render() {
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;
    const scale = this.getEffectiveScale();

    ctx.save();
    ctx.translate(w / 2 - this.camX * scale, h / 2 - this.camZ * scale);
    ctx.scale(scale, scale);

    const visHalfW = w / (2 * scale) + 3;
    const visHalfH = h / (2 * scale) + 3;
    const minX = this.camX - visHalfW;
    const maxX = this.camX + visHalfW;
    const minZ = this.camZ - visHalfH;
    const maxZ = this.camZ + visHalfH;

    // 1. Multi-Biome Terrain Grass
    const fillZonePattern = (pattern: CanvasPattern | null, fallback: string, zStart: number, zEnd: number) => {
      const y0 = Math.max(minZ, zStart);
      const y1 = Math.min(maxZ, zEnd);
      if (y1 <= y0) return;
      if (pattern) {
        ctx.save();
        ctx.scale(1 / PX_PER_METER, 1 / PX_PER_METER);
        ctx.fillStyle = pattern;
        ctx.fillRect(
          minX * PX_PER_METER,
          y0 * PX_PER_METER,
          (maxX - minX) * PX_PER_METER,
          (y1 - y0) * PX_PER_METER,
        );
        ctx.restore();
      } else {
        ctx.fillStyle = fallback;
        ctx.fillRect(minX, y0, maxX - minX, y1 - y0);
      }
    };

    fillZonePattern(this.summitPattern, '#255236', -180, -65);
    fillZonePattern(this.highlandPattern, '#387d41', -65, -23);
    fillZonePattern(this.grassPattern, '#52a447', -23, 60);

    // Coastal Ocean Lagoon next to Ocean Field (Zone 20 East)
    if (maxX > 51 && minZ < -65 && maxZ > -97) {
      ctx.fillStyle = '#d6c38d';
      ctx.fillRect(52, -96.5, 4.5, 31);
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(55.5, -96.5, 25, 31);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.25)';
      for (let wz = -93; wz <= -68; wz += 4.5) {
        const waveShift = Math.sin(this.elapsed * 2.2 + wz) * 0.45;
        ctx.beginPath();
        ctx.roundRect(57 + waveShift, wz, 14, 1.1, 0.55);
        ctx.fill();
      }
    }

    // Sky Citadel misty rim around Cloud Field (Zone 25) & Peak Sanctuary (Zone 30)
    if (minZ < -97) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
      ctx.fillRect(-35, -134, 70, 37);
    }
    if (minZ < -134) {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.08)';
      ctx.fillRect(-75, -172, 150, 38);
    }

    // 2. Rounded Stone Pathways & Cobblestone Plaza
    this.drawPathNetwork(ctx);

    // 3. Framed Fields + Frustum-Culled Flowers
    for (let fIdx = 0; fIdx < FIELD_DEFINITIONS.length; fIdx++) {
      const f = FIELD_DEFINITIONS[fIdx];
      const left = f.centerX - f.width / 2;
      const right = f.centerX + f.width / 2;
      const top = f.centerZ - f.depth / 2;
      const bottom = f.centerZ + f.depth / 2;

      if (right < minX - 1 || left > maxX + 1 || bottom < minZ - 1 || top > maxZ + 1) continue;

      // Soft ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath();
      ctx.roundRect(left - 0.35, top - 0.25, f.width + 0.85, f.depth + 0.85, 0.8);
      ctx.fill();

      // Timber / stone outer border frame
      ctx.fillStyle = f.requiredBees >= 10 ? '#475569' : '#78350f';
      ctx.beginPath();
      ctx.roundRect(left - 0.35, top - 0.35, f.width + 0.7, f.depth + 0.7, 0.7);
      ctx.fill();

      // Rich soil / field turf bed
      ctx.fillStyle =
        f.id === 'pine'
          ? '#204231'
          : f.id === 'lavender'
            ? '#332544'
            : f.id === 'mushroom' || f.id === 'rose'
              ? '#4a2626'
              : f.id === 'spider'
                ? '#28302c'
                : f.id === 'tree'
                  ? '#1c4427'
                  : f.id === 'ocean'
                    ? '#164e63'
                    : f.id === 'cloud'
                      ? '#475569'
                      : f.id === 'orchid'
                        ? '#1e1b2e'
                        : '#36602a';
      ctx.beginPath();
      ctx.roundRect(left, top, f.width, f.depth, 0.45);
      ctx.fill();

      // Subtle inner accent outline
      ctx.lineWidth = 0.14;
      ctx.strokeStyle = f.accentColor;
      ctx.globalAlpha = 0.45;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // 4 Corner Fence Posts
      ctx.fillStyle = f.requiredBees >= 10 ? '#94a3b8' : '#b45309';
      for (const [cx, cz] of [
        [left - 0.2, top - 0.2],
        [right + 0.2, top - 0.2],
        [left - 0.2, bottom + 0.2],
        [right + 0.2, bottom + 0.2],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cz, 0.32, 0, Math.PI * 2);
        ctx.fill();
      }

      // Field Name & Zone Plaque
      const labelText = `${f.name} (${f.requiredBees} Arı)`;
      ctx.font = 'bold 0.64px Outfit, sans-serif';
      const tw = ctx.measureText(labelText).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      ctx.roundRect(f.centerX - tw / 2 - 0.45, top - 1.38, tw + 0.9, 0.92, 0.3);
      ctx.fill();
      ctx.strokeStyle = f.accentColor;
      ctx.lineWidth = 0.08;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, f.centerX, top - 0.92);
      ctx.textBaseline = 'alphabetic';

      const indices = this.fieldFlowerIndices[fIdx];
      for (let j = 0; j < indices.length; j++) {
        const fl = this.flowers[indices[j]];
        if (fl.x < minX - 1 || fl.x > maxX + 1 || fl.z < minZ - 1 || fl.z > maxZ + 1) continue;
        const size = fl.baseScale * (0.44 + 0.56 * fl.pollen) * 1.05;
        const sprite = this.flowerSprites[`${fl.spriteKey}_${fl.density}`] ?? this.flowerSprites[`${fl.spriteKey}_1`];
        ctx.drawImage(sprite, fl.x - size / 2, fl.z - size / 2, size, size);
      }
    }

    // 4. Rings, Purple Gama Light Beams, Tsunamis & Falling Rainbow Bombs
    for (const wave of this.activeTsunamis) {
      if (wave.delay > 0) continue;
      const field = FIELD_DEFINITIONS[wave.fieldIdx];
      if (!field) continue;
      const p = Math.min(1, wave.age / wave.duration);
      const wx = field.centerX - field.width / 2 + field.width * p;
      const top = field.centerZ - field.depth / 2;
      ctx.save();
      const tGrad = ctx.createLinearGradient(wx - 4.2, 0, wx + 1.0, 0);
      tGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      tGrad.addColorStop(0.65, 'rgba(14, 165, 233, 0.45)');
      tGrad.addColorStop(0.92, 'rgba(186, 230, 253, 0.82)');
      tGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = tGrad;
      ctx.fillRect(Math.max(field.centerX - field.width / 2, wx - 4.2), top, Math.min(field.width, 5.2), field.depth);
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
      ctx.lineWidth = 0.22;
      ctx.beginPath();
      ctx.moveTo(wx, top);
      ctx.lineTo(wx, top + field.depth);
      ctx.stroke();
      ctx.restore();
    }

    for (const beam of this.gamaBeams) {
      const alpha = Math.max(0, 1 - beam.age / beam.duration);
      ctx.save();
      ctx.translate(beam.x, beam.z);
      ctx.rotate(beam.angle);
      const grad = ctx.createLinearGradient(0, 0, beam.length, 0);
      grad.addColorStop(0, `rgba(192, 132, 252, ${(0.72 * alpha).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(168, 85, 247, ${(0.48 * alpha).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(-0.5, -beam.width / 2, beam.length + 0.5, beam.width, beam.width / 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(243, 232, 255, ${(0.8 * alpha).toFixed(3)})`;
      ctx.lineWidth = 0.16;
      ctx.stroke();
      ctx.restore();
    }

    for (const bomb of this.fallingRainbowBombs) {
      if (bomb.delay > 0) continue;
      const t = Math.min(1, bomb.age / bomb.duration);
      const dropHeight = (1 - t) * 7.5;
      ctx.save();
      // Ground landing target ring
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.75)';
      ctx.lineWidth = 0.12;
      ctx.beginPath();
      ctx.arc(bomb.targetX, bomb.targetZ, 2.2 * (1 - t * 0.4), 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(bomb.targetX, bomb.targetZ, 0.35 + t * 0.45, 0.18 + t * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      // Descending bomb orb
      const by = bomb.targetZ - dropHeight;
      const orbGrad = ctx.createLinearGradient(bomb.targetX - 0.6, by - 0.6, bomb.targetX + 0.6, by + 0.6);
      orbGrad.addColorStop(0, '#f43f5e');
      orbGrad.addColorStop(0.35, '#facc15');
      orbGrad.addColorStop(0.7, '#38bdf8');
      orbGrad.addColorStop(1, '#a855f7');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(bomb.targetX, by, 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.1;
      ctx.stroke();
      ctx.restore();
    }

    for (const r of this.rings) {
      const t = r.age / r.duration;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 0.2;
      ctx.beginPath();
      ctx.arc(r.x, r.z, r.maxRadius * t, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Terraced Cliff Walls & Gated Passes (5, 10, 15, 20, 25 Bees)
    this.drawCliffWalls(ctx);
    for (const g of ZONE_GATES) {
      this.drawGateWall(ctx, g);
    }

    // 6. Hive, Bear, NPCs, Rainbow Tree & Progressive World Shop Booths
    if (maxZ > -18 && minZ < 9) {
      this.drawHive(ctx);
      this.drawBearNpc(ctx);
    }

    if (
      HIGHLAND_NPC_POS.x >= minX - 5 &&
      HIGHLAND_NPC_POS.x <= maxX + 5 &&
      HIGHLAND_NPC_POS.z >= minZ - 5 &&
      HIGHLAND_NPC_POS.z <= maxZ + 5
    ) {
      this.drawHighlandNpc(ctx);
    }

    if (
      COLOR_BEE_POS.x >= minX - 5 &&
      COLOR_BEE_POS.x <= maxX + 5 &&
      COLOR_BEE_POS.z >= minZ - 5 &&
      COLOR_BEE_POS.z <= maxZ + 5
    ) {
      this.drawColorBeeNpc(ctx);
    }

    if (
      COLOR_BEAR_POS.x >= minX - 5 &&
      COLOR_BEAR_POS.x <= maxX + 5 &&
      COLOR_BEAR_POS.z >= minZ - 5 &&
      COLOR_BEAR_POS.z <= maxZ + 5
    ) {
      this.drawColorBearNpc(ctx);
    }

    if (
      RAINBOW_TREE_POS.x >= minX - 7 &&
      RAINBOW_TREE_POS.x <= maxX + 7 &&
      RAINBOW_TREE_POS.z >= minZ - 7 &&
      RAINBOW_TREE_POS.z <= maxZ + 7
    ) {
      this.drawRainbowTree(ctx);
    }

    for (const shop of WORLD_SHOPS) {
      if (shop.x < minX - 5 || shop.x > maxX + 5 || shop.z < minZ - 5 || shop.z > maxZ + 5) continue;
      this.drawWorldShopBooth(ctx, shop);
    }

    // Rocks & Bushes (underneath characters/bees)
    for (const rk of this.rocks) {
      if (rk.x < minX - 2 || rk.x > maxX + 2 || rk.z < minZ - 2 || rk.z > maxZ + 2) continue;
      const sz = 2.1 * rk.scale;
      ctx.save();
      ctx.translate(rk.x, rk.z);
      ctx.rotate(rk.rot);
      ctx.drawImage(this.rockSprite, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }
    for (const bs of this.bushes) {
      if (bs.x < minX - 2 || bs.x > maxX + 2 || bs.z < minZ - 2 || bs.z > maxZ + 2) continue;
      const sz = 2.1 * bs.scale;
      ctx.drawImage(this.bushSprite, bs.x - sz / 2, bs.z - sz / 2, sz, sz);
    }

    // 7. Tokens (crisp upright 3D-spinning hexagonal coin tokens)
    const nowMs = performance.now();
    for (const tok of this.tokens) {
      if (tok.x < minX - 1.5 || tok.x > maxX + 1.5 || tok.z < minZ - 1.5 || tok.z > maxZ + 1.5) continue;
      const lifeLeft = tok.expiresAt - nowMs;
      if (lifeLeft < 3000 && Math.floor(lifeLeft / 180) % 2 === 0) continue;

      const ageSec = Math.max(0, (nowMs - tok.spawnedAt) / 1000);
      const popScale =
        ageSec < 0.28
          ? 0.45 + 0.9 * Math.sin((ageSec / 0.28) * (Math.PI * 0.65))
          : 1.0;

      const meta = TOKEN_META[tok.kind];
      const glowColor = meta.fg && meta.bg === '#18181b' ? meta.fg : meta.bg;
      const bob = Math.sin(this.elapsed * 4.2 + tok.id) * 0.09;
      const spinAngle = this.elapsed * 2.8 + tok.id * 1.4;
      const cosSpin = Math.cos(spinAngle);
      const sinSpin = Math.sin(spinAngle);
      const spinScaleX = Math.max(0.14, Math.abs(cosSpin));
      const sz = 1.55 * popScale;

      // Ground shadow scaling gently with 3D coin turn
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(
        tok.x,
        tok.z + 0.36,
        0.58 * popScale * (0.45 + 0.55 * spinScaleX),
        0.21 * popScale,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      // Clean subtle outer ring (no muddy fill covering token artwork)
      ctx.save();
      ctx.globalAlpha = 0.42 + 0.24 * Math.sin(this.elapsed * 5 + tok.id);
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 0.09;
      ctx.beginPath();
      ctx.arc(tok.x, tok.z + bob, 0.92 * popScale, 0, Math.PI * 2);
      ctx.stroke();

      // Two small orbiting glint dots so spin & presence stand out
      for (let g = 0; g < 2; g++) {
        const ga = spinAngle + g * Math.PI;
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.arc(
          tok.x + Math.cos(ga) * 0.92 * popScale,
          tok.z + bob + Math.sin(ga) * 0.92 * popScale,
          0.075 * popScale,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.restore();

      // 3D turntable spinning token face + visible metallic rim depth
      ctx.save();
      ctx.translate(tok.x, tok.z + bob);
      const edgeOffset = (1 - spinScaleX) * 0.16 * (sinSpin >= 0 ? -1 : 1);
      if (spinScaleX < 0.95) {
        ctx.save();
        ctx.translate(edgeOffset, 0);
        ctx.scale(spinScaleX, 1);
        ctx.fillStyle = glowColor;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 0.08;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 - Math.PI / 2;
          const r = sz * 0.45;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.scale(spinScaleX, 1);
      ctx.drawImage(this.tokenSprites[tok.kind], -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }

    // 8. Bugs & Respawn Spawn-Point Countdowns
    for (const bug of this.bugs) {
      if (!bug.alive) {
        if (
          bug.respawnTimer > 0 &&
          bug.homeX >= minX - 3 &&
          bug.homeX <= maxX + 3 &&
          bug.homeZ >= minZ - 3 &&
          bug.homeZ <= maxZ + 3
        ) {
          this.drawBugRespawnMarker(ctx, bug);
        }
        continue;
      }
      if (bug.x < minX - 3 || bug.x > maxX + 3 || bug.z < minZ - 3 || bug.z > maxZ + 3) continue;
      this.drawBug(ctx, bug);
    }

    // 9. Player
    this.drawPlayer(ctx);

    // 10. Bees
    for (const bee of this.bees) {
      if (bee.x < minX - 2 || bee.x > maxX + 2 || bee.z < minZ - 2 || bee.z > maxZ + 2) continue;
      this.drawBee(ctx, bee);
    }

    // 11. Particles & Active Clouds (hovering above player/bees)
    for (const p of this.particles) {
      const alpha = 1 - p.age / p.maxAge;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.z, p.radius / PX_PER_METER, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const cloudNow = performance.now();
    for (const c of this.activeClouds) {
      const rem = c.expiresAt - cloudNow;
      if (rem <= 0) continue;
      const alphaPulse = rem < 2000 ? 0.35 + 0.25 * Math.sin(this.elapsed * 10) : 0.56;
      const inside = Math.hypot(this.playerX - c.x, this.playerZ - c.z) <= c.radius;
      ctx.save();
      ctx.translate(c.x, c.z);
      // Instant convert zone circle
      ctx.fillStyle = inside ? 'rgba(56, 189, 248, 0.18)' : 'rgba(186, 230, 253, 0.12)';
      ctx.beginPath();
      ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = inside ? '#fde047' : '#7dd3fc';
      ctx.lineWidth = inside ? 0.14 : 0.09;
      ctx.setLineDash([0.38, 0.22]);
      ctx.lineDashOffset = -this.elapsed * 1.2;
      ctx.stroke();
      ctx.setLineDash([]);
      // Fluffy cloud puffs scaled proportionally to cloud radius
      const cloudScale = c.radius / 4.5;
      ctx.globalAlpha = alphaPulse;
      ctx.fillStyle = '#f8fafc';
      const bob = Math.sin(this.elapsed * 2.4 + c.x) * 0.12;
      for (const [px, pz, pr] of [
        [-1.3, 0.2, 1.45],
        [0, -0.5, 1.85],
        [1.4, 0.15, 1.4],
        [-0.3, 0.65, 1.35],
        [0.8, 0.55, 1.25],
      ]) {
        ctx.beginPath();
        ctx.arc(px * cloudScale, pz * cloudScale + bob, pr * cloudScale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = inside ? '#b45309' : '#0369a1';
      ctx.font = `bold ${(0.42 * Math.max(1, cloudScale * 0.9)).toFixed(2)}px Outfit, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`☁️ %100⚡ (${(rem / 1000).toFixed(1)}s)`, 0, 0.15 + bob);
      ctx.restore();
    }

    // 12. Road Lanterns & Trees (Canopy above ground)
    for (const l of this.lanterns) {
      if (l.x < minX - 2 || l.x > maxX + 2 || l.z < minZ - 2 || l.z > maxZ + 2) continue;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
      ctx.beginPath();
      ctx.arc(l.x, l.z, 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(l.x, l.z, 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(l.x, l.z, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const t of this.trees) {
      if (t.x < minX - 4 || t.x > maxX + 4 || t.z < minZ - 4 || t.z > maxZ + 4) continue;
      const sz = 4.4 * t.scale;
      const sprite = t.kind === 'oak' ? this.oakSprite : this.treeSprite;
      ctx.drawImage(sprite, t.x - sz / 2, t.z - sz / 2, sz, sz);
    }

    ctx.restore();

    // 13. Minimap (desktop / large tablet screens with room)
    if (w >= 900 && h >= 520 && this.minimapBgCanvas) {
      this.drawMinimap(ctx, w, h);
    }
  }

  private drawPathNetwork(ctx: CanvasRenderingContext2D) {
    const strokeRoad = (points: Array<[number, number]>, width: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      points.forEach(([px, pz], idx) => {
        if (idx === 0) ctx.moveTo(px, pz);
        else ctx.lineTo(px, pz);
      });
      ctx.stroke();
    };

    const segments: Array<Array<[number, number]>> = [
      // Zone 0 Plaza branching out to fields and looping cleanly beside shops & Bear
      [[-24, 15], [-11, 9.5], [0, 3], [11, 9.5], [24, 15]],
      [[0, 0], [-10, -4], [-12.5, -13.5], [-6, -19], [0, -23]],
      [[0, 0], [10, -4], [12.5, -13.5], [6, -19], [0, -23]],
      // Spurs out to West 5-Bee Gate & East 10-Bee Gate (passing beside Pro & Advanced shops)
      [[-12.5, -13.5], [-24, -6], [-39, -6], [-52, -8]],
      [[12.5, -13.5], [24, -6], [39, -6], [52, -8]],
      // Zone 5 West Canyon winding spine (in front of Pro Shop)
      [[-57, 15], [-52, 0], [-52, -16], [-57, -36]],
      // Zone 10 East Valley winding spine (in front of Advanced Shop)
      [[57, 15], [52, 0], [52, -16], [57, -36]],
      // Zone 15 North Highland branching to Lavender, Mushroom & 20-Bee Gate
      [[0, -23], [0, -39], [-21, -44]],
      [[0, -39], [21, -44]],
      [[0, -39], [0, -65]],
      // Zone 20 Alpine Summit & Coast branching to Tree, Ocean & 25-Bee Gate (Master Shop sits aside to the left)
      [[0, -65], [0, -78], [-38, -81]],
      [[0, -78], [38, -81]],
      [[0, -78], [0, -97]],
      // Zone 25 Sky Citadel path up to Cloud Field (Wand Shop sits aside to the right)
      [[0, -97], [0, -119]],
      // Zone 30 Peak Citadel main road (Rose <-> Orchid) + side spurs to Peak Shop, Berry Machine, Rainbow Tree & Color Bear
      [[0, -119], [0, -152]],
      [[-48, -152], [48, -152]],
      [[-13.5, -152], [-13.5, -161.5]],
      [[13.5, -152], [13.5, -161.5]],
      [[0, -152], [0, -162.5]],
      [[-13.5, -152], [-13.5, -142.5]],
    ];

    // Road curb shadow
    for (const seg of segments) strokeRoad(seg, 4.2, '#9a7b50');

    // Cobblestone plaza outer rim
    ctx.fillStyle = '#9a7b50';
    ctx.beginPath();
    ctx.arc(0, 0.5, 13.5, 0, Math.PI * 2);
    ctx.fill();

    // Master Shop alpine terrace (placed at -13.5, -86.5 off the main road)
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.roundRect(-19.2, -89.4, 11.4, 5.8, 1.4);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(-18.7, -88.9, 10.4, 4.8, 1.1);
    ctx.fill();

    // Hive Selecter terrace (placed at +13.5, -86.5 opposite Master Shop in 20-Bee Zone)
    ctx.fillStyle = '#312e81';
    ctx.beginPath();
    ctx.roundRect(7.8, -89.4, 11.4, 5.8, 1.4);
    ctx.fill();
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.roundRect(8.3, -88.9, 10.4, 4.8, 1.1);
    ctx.fill();

    // 25 Bee Wand Shop summit terrace (placed at +13.5, -103.5 off the main road)
    ctx.fillStyle = '#4c1d95';
    ctx.beginPath();
    ctx.roundRect(7.8, -106.4, 11.4, 5.8, 1.4);
    ctx.fill();
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath();
    ctx.roundRect(8.3, -105.9, 10.4, 4.8, 1.1);
    ctx.fill();

    // 30 Bee Peak Shop golden crimson terrace (placed off-road at -13.5, -161.5)
    ctx.fillStyle = '#881337';
    ctx.beginPath();
    ctx.roundRect(-19.2, -164.5, 11.4, 6.0, 1.5);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(-18.7, -164.0, 10.4, 5.0, 1.2);
    ctx.fill();

    // 30 Bee Berry Machine terrace (placed off-road at +13.5, -161.5)
    ctx.fillStyle = '#4c1d95';
    ctx.beginPath();
    ctx.roundRect(7.8, -164.5, 11.4, 6.0, 1.5);
    ctx.fill();
    ctx.fillStyle = '#9333ea';
    ctx.beginPath();
    ctx.roundRect(8.3, -164.0, 10.4, 5.0, 1.2);
    ctx.fill();

    // Gezgin Arıcı (15 Bee Zone west lawn pad at -23.5, -28.5)
    ctx.fillStyle = '#065f46';
    ctx.beginPath();
    ctx.roundRect(-27.0, -31.5, 7.0, 5.6, 1.3);
    ctx.fill();
    ctx.fillStyle = '#047857';
    ctx.beginPath();
    ctx.roundRect(-26.5, -31.0, 6.0, 4.6, 1.0);
    ctx.fill();

    // Slot Upgrade Machine (15 Bee Zone north-east terrace at 23.5, -58.5)
    ctx.fillStyle = '#713f12';
    ctx.beginPath();
    ctx.roundRect(19.2, -61.5, 8.6, 5.8, 1.4);
    ctx.fill();
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.roundRect(19.7, -61.0, 7.6, 4.8, 1.1);
    ctx.fill();

    // Color Bee (25 Bee Zone west wing sanctuary at -24.5, -119.5)
    ctx.fillStyle = '#581c87';
    ctx.beginPath();
    ctx.roundRect(-28.3, -122.5, 7.6, 6.0, 1.5);
    ctx.fill();
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath();
    ctx.roundRect(-27.8, -122.0, 6.6, 5.0, 1.2);
    ctx.fill();

    // Instant Converter Crafter (25 Bee Zone east wing pad at +24.5, -119.5)
    ctx.fillStyle = '#164e63';
    ctx.beginPath();
    ctx.roundRect(20.2, -122.5, 8.6, 6.0, 1.5);
    ctx.fill();
    ctx.fillStyle = '#0891b2';
    ctx.beginPath();
    ctx.roundRect(20.7, -122.0, 7.6, 5.0, 1.2);
    ctx.fill();

    // Warm paved path inner fill
    for (const seg of segments) strokeRoad(seg, 3.2, '#dbc092');
    ctx.fillStyle = '#dbc092';
    ctx.beginPath();
    ctx.arc(0, 0.5, 12.8, 0, Math.PI * 2);
    ctx.fill();

    // Decorative Plaza Stone Ring & Honey Emblem
    ctx.strokeStyle = 'rgba(146, 64, 14, 0.25)';
    ctx.lineWidth = 0.22;
    ctx.beginPath();
    ctx.arc(0, 0.5, 9.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(0, 5.6, 1.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 5.6, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(0, 5.6, 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawCliffWalls(ctx: CanvasRenderingContext2D) {
    for (const w of CLIFF_WALLS) {
      const width = w.x2 - w.x1;
      const depth = w.z2 - w.z1;
      // Drop shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.fillRect(w.x1 + 0.3, w.z1 + 0.4, width, depth + 0.7);
      // Dark rocky cliff face
      ctx.fillStyle = '#334155';
      ctx.fillRect(w.x1, w.z1, width, depth);
      // Stone upper ridge highlight
      ctx.fillStyle = '#64748b';
      if (width > depth) {
        ctx.fillRect(w.x1, w.z1, width, Math.min(0.95, depth * 0.36));
      } else {
        ctx.fillRect(w.x1 + 0.25, w.z1, Math.min(0.95, width * 0.36), depth);
      }
    }
  }

  private drawGateWall(ctx: CanvasRenderingContext2D, g: GateDef) {
    ctx.save();
    ctx.translate(g.x, g.z);
    if (g.orientation === 'vertical') {
      ctx.rotate(Math.PI / 2);
    }

    // Stone steps in doorway
    ctx.fillStyle = '#94a3b8';
    for (let s = 0; s < 4; s++) {
      ctx.fillRect(-3.2, -1.2 + s * 0.65, 6.4, 0.45);
    }

    // Gate Arch Pillars
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-g.halfSpan - 1.2, -1.4, 1.5, 2.8);
    ctx.fillRect(g.halfSpan - 0.3, -1.4, 1.5, 2.8);
    ctx.fillStyle = g.color;
    ctx.fillRect(-g.halfSpan - 0.95, -1.15, 1.0, 2.3);
    ctx.fillRect(g.halfSpan - 0.05, -1.15, 1.0, 2.3);

    if (this.saveState.bees.length < g.req) {
      // Translucent locked gate barrier
      ctx.fillStyle = `${g.color}44`;
      ctx.fillRect(-g.halfSpan + 0.1, -0.32, g.halfSpan * 2 - 0.2, 0.64);
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 0.12;
      ctx.strokeRect(-g.halfSpan + 0.1, -0.32, g.halfSpan * 2 - 0.2, 0.64);

      if (g.orientation === 'vertical') {
        ctx.rotate(-Math.PI / 2);
      }

      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx.beginPath();
      ctx.roundRect(-3.7, -0.62, 7.4, 1.24, 0.3);
      ctx.fill();
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 0.14;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 0.62px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${g.label} (${this.saveState.bees.length}/${g.req})`, 0, 0);
      ctx.textBaseline = 'alphabetic';
    }
    ctx.restore();
  }

  private drawHive(ctx: CanvasRenderingContext2D) {
    const hiveTheme = this.saveState.hiveColor
      ? HIVE_COLOR_CATALOG.find((c) => c.id === this.saveState.hiveColor)
      : undefined;

    const { visibleSlots: totalVisibleSlots, extraHeight } = this.getHiveLayoutMetrics();

    // 1. Grand Stone & Timber Hive Deck (themed when Hive Color is selected, expands with slots)
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.roundRect(-5.2, HIVE_POS.z - 3.6 - extraHeight, 10.6, 10.6 + extraHeight, 1.4);
    ctx.fill();

    ctx.fillStyle = hiveTheme ? hiveTheme.deckOuter : '#92400e';
    ctx.beginPath();
    ctx.roundRect(-5.2, HIVE_POS.z - 3.75 - extraHeight, 10.4, 10.4 + extraHeight, 1.35);
    ctx.fill();

    ctx.fillStyle = hiveTheme ? hiveTheme.deckInner : '#b45309';
    ctx.beginPath();
    ctx.roundRect(-4.85, HIVE_POS.z - 3.4 - extraHeight, 9.7, 9.7 + extraHeight, 1.05);
    ctx.fill();
    ctx.restore();

    // 2. BSS Convert Pad (Hex-bordered Glowing Pad)
    ctx.save();
    ctx.translate(CONVERT_PAD_POS.x, CONVERT_PAD_POS.z);
    const pulse = this.isConverting ? 0.15 * Math.sin(this.elapsed * 8) : 0;
    ctx.fillStyle = this.isConverting ? 'rgba(250, 204, 21, 0.26)' : 'rgba(245, 158, 11, 0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, 2.75 + pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = this.isConverting
      ? '#fde047'
      : hiveTheme
        ? hiveTheme.roofCap
        : '#d97706';
    ctx.beginPath();
    ctx.arc(0, 0, 2.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 0.16;
    ctx.strokeStyle = hiveTheme ? hiveTheme.roofHighlight : '#fef3c7';
    ctx.stroke();

    ctx.fillStyle = hiveTheme ? hiveTheme.chassisOuter : '#451a03';
    ctx.beginPath();
    ctx.arc(0, 0, 1.72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = this.isConverting
      ? '#fde047'
      : hiveTheme
        ? hiveTheme.roofHighlight
        : '#fef3c7';
    ctx.font = 'bold 0.56px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.isConverting ? 'ÜRETİLİYOR' : 'BAL ÜRET', 0, 0);
    ctx.restore();

    // 3. Golden Honey Conversion Streams while converting
    if (this.isConverting) {
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
      ctx.lineWidth = 0.12;
      for (const bee of this.bees) {
        if (bee.state === 'convert_to_hive') {
          ctx.beginPath();
          ctx.moveTo(this.playerX, this.playerZ);
          ctx.lineTo(bee.x, bee.z);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 4. BSS-Style Staggered Honeycomb Rack (25 base, dynamically expands up to 40)

    ctx.save();
    ctx.translate(HIVE_POS.x, HIVE_POS.z);

    // Outer Chassis (expands upwards as slots > 25 unlock)
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.roundRect(-4.2, -3.2 - extraHeight, 8.6, 6.2 + extraHeight, 0.8);
    ctx.fill();

    ctx.fillStyle = hiveTheme ? hiveTheme.chassisOuter : '#451a03';
    ctx.beginPath();
    ctx.roundRect(-4.2, -3.35 - extraHeight, 8.4, 6.1 + extraHeight, 0.75);
    ctx.fill();

    ctx.fillStyle = hiveTheme ? hiveTheme.chassisInner : '#78350f';
    ctx.beginPath();
    ctx.roundRect(-3.9, -3.05 - extraHeight, 7.8, 5.5 + extraHeight, 0.55);
    ctx.fill();

    // Top Roof Cap
    ctx.fillStyle = hiveTheme ? hiveTheme.roofCap : '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(-4.35, -3.55 - extraHeight, 8.7, 0.72, 0.35);
    ctx.fill();
    ctx.fillStyle = hiveTheme ? hiveTheme.roofHighlight : '#fef3c7';
    ctx.fillRect(-3.9, -3.45 - extraHeight, 7.8, 0.14);

    // Staggered Hexagonal Cells (25..40)
    const hexR = 0.64;
    for (let idx = 0; idx < totalVisibleSlots; idx++) {
      const { x: sx, z: sz } = this.getHiveCellLocalPos(idx);
      const bee = this.saveState.bees.find((b) => b.slotIndex === idx);
      const unlocked = idx < this.saveState.unlockedSlots;
      const sp = bee ? BEE_CATALOG[bee.speciesId] : null;
      const engineBee = bee ? this.bees.find((b) => b.owned.uid === bee.uid) : null;

      // Outer Hex Bevel
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const hx = sx + Math.cos(a) * hexR;
        const hz = sz + Math.sin(a) * hexR * 0.82;
        if (k === 0) ctx.moveTo(hx, hz);
        else ctx.lineTo(hx, hz);
      }
      ctx.closePath();

      if (bee && sp) {
        ctx.fillStyle = sp.bodyColor;
      } else if (unlocked) {
        ctx.fillStyle = hiveTheme ? hiveTheme.emptyCell : '#5c2808';
      } else {
        ctx.fillStyle = '#1c1917';
      }
      ctx.fill();

      const isDragTarget = this.dragHoverSlot === idx;
      const isHoverNormal = this.dragHoverItem === null && this.hoverHiveSlot === idx;
      const eligiblePulse =
        this.dragHoverItem !== null && !isDragTarget && this.evaluateHiveDrop(this.dragHoverItem, idx).valid;

      if (isDragTarget) {
        ctx.lineWidth = 0.2;
        ctx.strokeStyle = this.dragHoverValid ? '#4ade80' : '#f43f5e';
      } else if (eligiblePulse) {
        ctx.lineWidth = 0.14;
        ctx.strokeStyle = `rgba(250, 204, 21, ${0.55 + 0.35 * Math.sin(this.elapsed * 7)})`;
      } else if (isHoverNormal) {
        ctx.lineWidth = 0.15;
        ctx.strokeStyle = '#ffffff';
      } else {
        ctx.lineWidth = bee?.gifted ? 0.13 : 0.08;
        ctx.strokeStyle = bee?.gifted
          ? '#fef08a'
          : unlocked
            ? hiveTheme
              ? hiveTheme.unlockedBorder
              : '#f59e0b'
            : '#292524';
      }
      ctx.stroke();

      // Inner Honeycomb detail
      if (bee && sp) {
        // Bee stripes inside hex
        ctx.fillStyle = sp.stripeColor;
        ctx.fillRect(sx - 0.32, sz - 0.16, 0.64, 0.1);
        ctx.fillRect(sx - 0.28, sz + 0.04, 0.56, 0.09);

        // Cute bee eyes
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(sx - 0.15, sz - 0.24, 0.06, 0, Math.PI * 2);
        ctx.arc(sx + 0.15, sz - 0.24, 0.06, 0, Math.PI * 2);
        ctx.fill();

        // Level Badge at bottom of hex
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath();
        ctx.roundRect(sx - 0.24, sz + 0.16, 0.48, 0.28, 0.08);
        ctx.fill();
        ctx.fillStyle = bee.gifted ? '#fef08a' : '#ffffff';
        ctx.font = 'bold 0.22px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${bee.level}`, sx, sz + 0.31);

        if (bee.gifted) {
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 0.26px Outfit, sans-serif';
          ctx.fillText('★', sx + 0.32, sz - 0.25);
        }
        if (engineBee?.state === 'sleep') {
          ctx.fillStyle = '#bae6fd';
          ctx.font = 'bold 0.24px Outfit, sans-serif';
          ctx.fillText('zZ', sx - 0.3, sz - 0.26);
        }
      } else if (unlocked) {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const hx = sx + Math.cos(a) * (hexR * 0.66);
          const hz = sz + Math.sin(a) * (hexR * 0.66 * 0.82);
          if (k === 0) ctx.moveTo(hx, hz);
          else ctx.lineTo(hx, hz);
        }
        ctx.closePath();
        ctx.fillStyle = '#451a03';
        ctx.fill();
      }
    }

    // Floating tooltip for hovered or drag-targeted honeycomb slot
    const tipSlot = this.dragHoverSlot ?? this.hoverHiveSlot;
    if (tipSlot !== null && tipSlot >= 0 && tipSlot < totalVisibleSlots) {
      const { x: tx, z: tz } = this.getHiveCellLocalPos(tipSlot);
      let tipText = '';
      let tipColor = '#fef08a';
      if (this.dragHoverItem !== null && this.dragHoverSlot === tipSlot) {
        tipText = this.dragHoverReason;
        tipColor = this.dragHoverValid ? '#4ade80' : '#fda4af';
      } else {
        const bee = this.saveState.bees.find((b) => b.slotIndex === tipSlot);
        const sp = bee ? BEE_CATALOG[bee.speciesId] : null;
        if (bee && sp) {
          tipText = `${bee.gifted ? '★ ' : ''}${sp.name} · Sv.${bee.level}`;
          tipColor = bee.gifted ? '#fde047' : '#ffffff';
        } else if (tipSlot < this.saveState.unlockedSlots) {
          tipText = `Boş Petek #${tipSlot + 1}`;
          tipColor = '#fcd34d';
        } else {
          tipText = `Kilitli Yuva #${tipSlot + 1}`;
          tipColor = '#94a3b8';
        }
      }

      if (tipText) {
        ctx.font = 'bold 0.32px Outfit, sans-serif';
        const tw = Math.max(2.1, ctx.measureText(tipText).width + 0.5);
        ctx.fillStyle = 'rgba(20, 16, 12, 0.92)';
        ctx.beginPath();
        ctx.roundRect(tx - tw / 2, tz - 1.15, tw, 0.56, 0.14);
        ctx.fill();
        ctx.lineWidth = 0.06;
        ctx.strokeStyle = tipColor;
        ctx.stroke();
        ctx.fillStyle = tipColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tipText, tx, tz - 0.87);
      }
    }

    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 0.42px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `KOVANIN (${this.saveState.bees.length}/${this.saveState.unlockedSlots}) · Eşya Sürükle`,
      0,
      -3.18 - extraHeight,
    );
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  private isActiveQuestComplete(): boolean {
    if (!this.saveState.questAccepted) return false;
    const q = getQuestAt(this.saveState.questIndex);
    if (!q) return false;
    return q.objectives.every((obj) => {
      const cur =
        obj.type === 'own_bees'
          ? this.saveState.bees.length
          : Math.floor(this.saveState.questProgress[obj.id] ?? 0);
      return cur >= obj.required;
    });
  }

  private drawBearNpc(ctx: CanvasRenderingContext2D) {
    const allDone = !getQuestAt(this.saveState.questIndex);
    const accepted = Boolean(this.saveState.questAccepted) && !allDone;
    const readyToTurnIn = this.isActiveQuestComplete();

    ctx.save();
    ctx.translate(BEAR_POS.x, BEAR_POS.z);

    // Bear Stone & Wood Terrace Platform
    ctx.fillStyle = '#472c12';
    ctx.beginPath();
    ctx.roundRect(-2.2, -1.85, 4.7, 3.85, 0.75);
    ctx.fill();
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.roundRect(-1.95, -1.6, 4.2, 3.35, 0.55);
    ctx.fill();
    ctx.strokeStyle = readyToTurnIn ? '#4ade80' : !accepted ? '#fbbf24' : '#78350f';
    ctx.lineWidth = 0.1;
    ctx.stroke();

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.arc(0.15, 0.2, 1.32, 0, Math.PI * 2);
    ctx.fill();

    // Honey Jar next to Siyah Ayı
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(1.42, 0.42, 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(1.42, 0.42, 0.38, 0, Math.PI * 2);
    ctx.fill();

    // Siyah Ayı (Black Bear) Torso + Collar
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(0, 0.05, 1.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 0.07;
    ctx.stroke();

    // Red/Amber Scarf Accent
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-0.68, 0.25, 1.36, 0.34, 0.15);
    ctx.fill();

    // Black Bear Ears
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(-0.58, -0.45, 0.28, 0, Math.PI * 2);
    ctx.arc(0.58, -0.45, 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#52525b';
    ctx.beginPath();
    ctx.arc(-0.58, -0.45, 0.14, 0, Math.PI * 2);
    ctx.arc(0.58, -0.45, 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Black Bear Head
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(0, 0.02, 0.75, 0, Math.PI * 2);
    ctx.fill();

    // Muzzle & Nose
    ctx.fillStyle = '#d6b08c';
    ctx.beginPath();
    ctx.ellipse(0, 0.46, 0.36, 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(0, 0.56, 0.11, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-0.23, 0.12, 0.09, 0, Math.PI * 2);
    ctx.arc(0.23, 0.12, 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(-0.23, 0.14, 0.05, 0, Math.PI * 2);
    ctx.arc(0.23, 0.14, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Quest Status Indicator above head
    const bob = Math.sin(this.elapsed * 3.5) * 0.13;
    const badgeColor = allDone || readyToTurnIn ? '#4ade80' : !accepted ? '#facc15' : '#94a3b8';
    const badgeSymbol = allDone ? '✓' : readyToTurnIn ? '?' : !accepted ? '!' : '…';

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.arc(0, -1.62 + bob, 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 0.09;
    ctx.stroke();

    ctx.fillStyle = badgeColor;
    ctx.font = 'bold 0.72px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeSymbol, 0, -1.6 + bob);

    // Nameplate
    ctx.fillStyle = 'rgba(9, 9, 11, 0.82)';
    ctx.beginPath();
    ctx.roundRect(-1.55, 2.02, 3.1, 0.7, 0.2);
    ctx.fill();
    ctx.font = 'bold 0.46px Outfit, sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.fillText('Siyah Ayı', 0, 2.38);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  private isHighlandQuestComplete(): boolean {
    if (!this.saveState.highlandQuestAccepted || this.saveState.highlandQuestCompleted) return false;
    const progress = this.saveState.highlandQuestProgress ?? {};
    return HIGHLAND_QUEST_FIELDS.every(
      (f) => Math.floor(progress[f.id] ?? 0) >= HIGHLAND_QUEST_TARGET,
    );
  }

  private drawHighlandNpc(ctx: CanvasRenderingContext2D) {
    const accepted = Boolean(this.saveState.highlandQuestAccepted);
    const completed = Boolean(this.saveState.highlandQuestCompleted);
    const readyToTurnIn = this.isHighlandQuestComplete();

    ctx.save();
    ctx.translate(HIGHLAND_NPC_POS.x, HIGHLAND_NPC_POS.z);

    // Explorer Timber & Emerald Terrace Platform
    ctx.fillStyle = '#064e3b';
    ctx.beginPath();
    ctx.roundRect(-2.3, -1.85, 4.6, 3.85, 0.75);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-2.05, -1.6, 4.1, 3.35, 0.55);
    ctx.fill();
    ctx.strokeStyle = completed
      ? '#facc15'
      : readyToTurnIn
        ? '#4ade80'
        : !accepted
          ? '#fbbf24'
          : '#38bdf8';
    ctx.lineWidth = 0.11;
    ctx.stroke();

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.arc(0.12, 0.22, 1.18, 0, Math.PI * 2);
    ctx.fill();

    // Display Crate with Front Pouch sample beside him
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(1.05, -0.05, 0.9, 0.9, 0.16);
    ctx.fill();
    ctx.fillStyle = '#0ea5e9';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 0.06;
    ctx.beginPath();
    ctx.roundRect(1.2, 0.12, 0.6, 0.52, 0.12);
    ctx.fill();
    ctx.stroke();

    // Human Explorer Torso & Emerald Jacket
    ctx.fillStyle = '#047857';
    ctx.beginPath();
    ctx.ellipse(0, 0.12, 0.94, 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 0.08;
    ctx.stroke();

    // Front Pouch worn on Explorer's chest
    ctx.fillStyle = '#0284c7';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 0.07;
    ctx.beginPath();
    ctx.roundRect(-0.48, 0.26, 0.96, 0.52, 0.14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-0.14, 0.34, 0.28, 0.12);

    // Head
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, -0.04, 0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 0.06;
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-0.18, 0.08, 0.065, 0, Math.PI * 2);
    ctx.arc(0.18, 0.08, 0.065, 0, Math.PI * 2);
    ctx.fill();

    // Explorer Wide-Brimmed Hat
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(0, -0.26, 0.86, 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 0.06;
    ctx.stroke();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(0, -0.34, 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 0.07;
    ctx.stroke();

    // Overhead Quest Status Badge
    const bob = Math.sin(this.elapsed * 3.5 + 1.1) * 0.13;
    const badgeColor = completed
      ? '#facc15'
      : readyToTurnIn
        ? '#4ade80'
        : !accepted
          ? '#facc15'
          : '#38bdf8';
    const badgeSymbol = completed ? '✓' : readyToTurnIn ? '?' : !accepted ? '!' : '…';

    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.arc(0, -1.65 + bob, 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 0.09;
    ctx.stroke();

    ctx.fillStyle = badgeColor;
    ctx.font = 'bold 0.72px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeSymbol, 0, -1.63 + bob);

    // Nameplate
    ctx.fillStyle = 'rgba(9, 9, 11, 0.84)';
    ctx.beginPath();
    ctx.roundRect(-2.1, 2.02, 4.2, 0.7, 0.2);
    ctx.fill();
    ctx.font = 'bold 0.43px Outfit, sans-serif';
    ctx.fillStyle = '#a7f3d0';
    ctx.fillText('Gezgin Arıcı (15 Arı)', 0, 2.38);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  private drawColorBeeNpc(ctx: CanvasRenderingContext2D) {
    const chosen = this.saveState.colorBeeChosenColor ?? null;
    const completed = Boolean(chosen && isColorBeeColorDone(this.saveState, chosen));
    const stepIdx = chosen ? getColorBeeStepForColor(this.saveState, chosen) : 0;
    const prog = chosen ? getColorBeeProgressForColor(this.saveState, chosen) : 0;
    const quest = COLOR_BEE_QUESTS[stepIdx];
    const readyToClaim = Boolean(
      chosen &&
        !completed &&
        quest &&
        prog >= quest.targetPollen,
    );

    const colorMap: Record<string, string> = {
      blue: '#3b82f6',
      red: '#ef4444',
      black: '#a855f7',
      green: '#22c55e',
      white: '#f8fafc',
    };
    const palette = ['#3b82f6', '#ef4444', '#22c55e', '#f8fafc', '#a855f7'];
    const auraColor = chosen
      ? colorMap[chosen] ?? '#ec4899'
      : palette[Math.floor(this.elapsed * 2.5) % palette.length];

    ctx.save();
    ctx.translate(COLOR_BEE_POS.x, COLOR_BEE_POS.z);

    // Rainbow / Chosen Color Pedestal
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.roundRect(-2.4, -1.9, 4.8, 3.9, 0.75);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-2.1, -1.65, 4.2, 3.4, 0.55);
    ctx.fill();
    ctx.strokeStyle = auraColor;
    ctx.lineWidth = 0.14;
    ctx.stroke();

    // Floating Color Bee Body
    const bob = Math.sin(this.elapsed * 4.2) * 0.14;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(0.08, 0.45, 1.05, 0.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wings
    ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.beginPath();
    ctx.ellipse(-0.65, -0.5 + bob, 0.55, 0.34, -0.4, 0, Math.PI * 2);
    ctx.ellipse(0.65, -0.5 + bob, 0.55, 0.34, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Striped Bee Body (multicolor or chosen color)
    ctx.fillStyle = auraColor;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 0.09;
    ctx.beginPath();
    ctx.ellipse(0, -0.1 + bob, 0.9, 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rainbow / Dark Stripes
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-0.52, -0.35 + bob, 1.04, 0.14);
    ctx.fillRect(-0.56, 0.02 + bob, 1.12, 0.14);

    // Eyes & Crown
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-0.32, -0.38 + bob, 0.16, 0, Math.PI * 2);
    ctx.arc(0.32, -0.38 + bob, 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(-0.3, -0.38 + bob, 0.09, 0, Math.PI * 2);
    ctx.arc(0.3, -0.38 + bob, 0.09, 0, Math.PI * 2);
    ctx.fill();

    // Quest Status Badge (! or ?)
    if (!completed) {
      ctx.fillStyle = readyToClaim ? '#4ade80' : !chosen ? '#facc15' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, -1.35 + bob, 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.06;
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 0.46px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(readyToClaim ? '✓' : !chosen ? '!' : '?', 0, -1.33 + bob);
    }

    // Nameplate
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.roundRect(-2.1, 2.02, 4.2, 0.72, 0.22);
    ctx.fill();
    ctx.font = 'bold 0.43px Outfit, sans-serif';
    ctx.fillStyle = auraColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Color Bee (25 Arı)', 0, 2.38);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  private drawColorBearNpc(ctx: CanvasRenderingContext2D) {
    const unlocked = Boolean(this.saveState.colorBeeCompleted);
    const activeColor = this.saveState.colorBearActiveColor ?? null;
    const stepIdx = activeColor
      ? Math.max(0, Math.floor(this.saveState.colorBearSteps?.[activeColor] ?? 0))
      : 0;
    const activeQuest = getColorBearQuest(activeColor, stepIdx);
    const colorCompleted = Boolean(activeColor && stepIdx >= COLOR_BEAR_QUEST_COUNT);
    const readyToTurnIn = isColorBearQuestReady(this.saveState);

    const colorMap: Record<string, string> = {
      blue: '#3b82f6',
      red: '#ef4444',
      black: '#a855f7',
      green: '#22c55e',
      white: '#f8fafc',
    };
    const palette = ['#ef4444', '#3b82f6', '#22c55e', '#f8fafc', '#a855f7'];
    const auraColor = activeColor
      ? colorMap[activeColor] ?? '#ec4899'
      : palette[Math.floor(this.elapsed * 2.2) % palette.length];

    ctx.save();
    ctx.translate(COLOR_BEAR_POS.x, COLOR_BEAR_POS.z);

    // Prismatic Stone Terrace Platform
    ctx.fillStyle = '#1e1b2e';
    ctx.beginPath();
    ctx.roundRect(-2.35, -1.9, 4.7, 3.9, 0.75);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.roundRect(-2.05, -1.65, 4.1, 3.4, 0.55);
    ctx.fill();
    ctx.strokeStyle = auraColor;
    ctx.lineWidth = 0.13;
    ctx.stroke();

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.arc(0.14, 0.22, 1.34, 0, Math.PI * 2);
    ctx.fill();

    // Colorful Paint/Pollen Pots beside Color Bear
    const potColors = ['#ef4444', '#3b82f6', '#22c55e'];
    for (let i = 0; i < potColors.length; i++) {
      const px = 1.35 + (i % 2) * 0.35;
      const py = -0.35 + i * 0.48;
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(px, py, 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = potColors[i];
      ctx.beginPath();
      ctx.arc(px, py, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Color Bear Torso (rich indigo-violet base + prismatic scarf)
    ctx.fillStyle = activeColor ? auraColor : '#4c1d95';
    ctx.beginPath();
    ctx.arc(0, 0.06, 1.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 0.08;
    ctx.stroke();

    // Rainbow Scarf / Sash
    const sashColors = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
    for (let i = 0; i < sashColors.length; i++) {
      ctx.fillStyle = sashColors[i];
      ctx.fillRect(-0.68 + i * 0.272, 0.26, 0.28, 0.3);
    }

    // Bear Ears (two-tone colorful)
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-0.58, -0.45, 0.29, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(0.58, -0.45, 0.29, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-0.58, -0.45, 0.14, 0, Math.PI * 2);
    ctx.arc(0.58, -0.45, 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Color Bear Head
    ctx.fillStyle = activeColor === 'white' ? '#cbd5e1' : activeColor ? auraColor : '#7c3aed';
    ctx.beginPath();
    ctx.arc(0, 0.02, 0.76, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 0.06;
    ctx.stroke();

    // Muzzle & Nose
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(0, 0.45, 0.36, 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0.55, 0.11, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-0.23, 0.12, 0.095, 0, Math.PI * 2);
    ctx.arc(0.23, 0.12, 0.095, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-0.23, 0.14, 0.052, 0, Math.PI * 2);
    ctx.arc(0.23, 0.14, 0.052, 0, Math.PI * 2);
    ctx.fill();

    // Quest Status Indicator above head
    const bob = Math.sin(this.elapsed * 3.5 + 0.6) * 0.13;
    const badgeColor = !unlocked
      ? '#f43f5e'
      : readyToTurnIn || colorCompleted
        ? '#4ade80'
        : !activeColor || !activeQuest
          ? '#facc15'
          : '#38bdf8';
    const badgeSymbol = !unlocked
      ? '🔒'
      : colorCompleted
        ? '✓'
        : readyToTurnIn
          ? '?'
          : !activeColor
            ? '!'
            : '…';

    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.arc(0, -1.65 + bob, 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 0.09;
    ctx.stroke();

    ctx.fillStyle = badgeColor;
    ctx.font = 'bold 0.64px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeSymbol, 0, -1.63 + bob);

    // Nameplate
    ctx.fillStyle = 'rgba(9, 9, 11, 0.86)';
    ctx.beginPath();
    ctx.roundRect(-2.4, 2.02, 4.8, 0.72, 0.22);
    ctx.fill();
    ctx.font = 'bold 0.41px Outfit, sans-serif';
    ctx.fillStyle = auraColor;
    ctx.fillText('Color Bear (30 Arı)', 0, 2.38);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  private drawRainbowTree(ctx: CanvasRenderingContext2D) {
    const activated = Boolean(this.saveState.rainbowTreeActivated);
    const hasRainbowBee = this.saveState.bees.some((b) => b.speciesId === 'rainbow');
    const starBees = this.saveState.bees.filter((b) => b.gifted).length;
    const allColorBeeDone = areAllColorBeeColorsCompleted(this.saveState);
    const anyColorBearDone = areAnyColorBearColorsCompleted(this.saveState);
    const readyToActivate =
      !activated &&
      this.saveState.bees.length >= RAINBOW_TREE_REQ_BEES &&
      starBees >= RAINBOW_TREE_REQ_STAR_BEES &&
      this.saveState.honey >= RAINBOW_TREE_ACTIVATION_HONEY;
    const readyForBee =
      activated &&
      !hasRainbowBee &&
      allColorBeeDone &&
      anyColorBearDone &&
      this.saveState.honey >= RAINBOW_BEE_COST_HONEY;

    ctx.save();
    ctx.translate(RAINBOW_TREE_POS.x, RAINBOW_TREE_POS.z);

    // Ancient Rainbow Stone Sanctuary Pad
    const padGrad = ctx.createLinearGradient(-4.2, -3.5, 4.2, 3.5);
    padGrad.addColorStop(0, activated ? '#ec4899' : '#475569');
    padGrad.addColorStop(0.25, activated ? '#facc15' : '#64748b');
    padGrad.addColorStop(0.5, activated ? '#22c55e' : '#475569');
    padGrad.addColorStop(0.75, activated ? '#38bdf8' : '#64748b');
    padGrad.addColorStop(1, activated ? '#a855f7' : '#475569');
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0.4, 4.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = padGrad;
    ctx.lineWidth = activated ? 0.24 : 0.14;
    ctx.stroke();

    // Inner glowing rings
    ctx.fillStyle = activated ? 'rgba(236, 72, 153, 0.14)' : 'rgba(148, 163, 184, 0.08)';
    ctx.beginPath();
    ctx.arc(0, 0.4, 3.4, 0, Math.PI * 2);
    ctx.fill();

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0.3, 1.0, 2.9, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Roots & Trunk
    ctx.fillStyle = activated ? '#78350f' : '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 0.12;
    ctx.beginPath();
    ctx.moveTo(-1.15, 1.3);
    ctx.quadraticCurveTo(-0.55, 0.2, -0.5, -1.2);
    ctx.lineTo(0.5, -1.2);
    ctx.quadraticCurveTo(0.55, 0.2, 1.15, 1.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rainbow Tree Layered Canopy
    const palette = ['#f43f5e', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a855f7'];
    const shift = activated ? Math.floor(this.elapsed * 2.5) : 0;
    const puffs: Array<[number, number, number]> = [
      [-1.7, -1.45, 1.35],
      [1.7, -1.45, 1.35],
      [-1.05, -2.55, 1.45],
      [1.05, -2.55, 1.45],
      [0, -1.65, 1.65],
      [0, -2.95, 1.55],
    ];
    puffs.forEach(([px, pz, pr], idx) => {
      const col = activated ? palette[(idx + shift) % palette.length] : '#64748b';
      ctx.fillStyle = col;
      ctx.globalAlpha = activated ? 0.94 : 0.72;
      ctx.beginPath();
      ctx.arc(px, pz, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = activated ? '#fef08a' : '#334155';
      ctx.lineWidth = 0.08;
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Orbiting Prism Orbs when activated
    if (activated) {
      for (let i = 0; i < 6; i++) {
        const ang = this.elapsed * 1.4 + (i * Math.PI * 2) / 6;
        const ox = Math.cos(ang) * 2.95;
        const oz = -1.9 + Math.sin(ang) * 1.65;
        ctx.fillStyle = palette[i % palette.length];
        ctx.beginPath();
        ctx.arc(ox, oz, 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Status Bubble above Rainbow Tree
    const bob = Math.sin(this.elapsed * 3.2) * 0.14;
    const badgeColor = hasRainbowBee
      ? '#4ade80'
      : readyForBee || readyToActivate
        ? '#facc15'
        : activated
          ? '#38bdf8'
          : '#f43f5e';
    const badgeText = hasRainbowBee
      ? '✓'
      : readyForBee
        ? '🌈!'
        : readyToActivate
          ? '!'
          : activated
            ? '★'
            : '🔒';

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.arc(0, -4.85 + bob, 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 0.11;
    ctx.stroke();
    ctx.fillStyle = badgeColor;
    ctx.font = 'bold 0.58px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, 0, -4.83 + bob);

    // Nameplate
    ctx.fillStyle = 'rgba(9, 9, 11, 0.88)';
    ctx.beginPath();
    ctx.roundRect(-2.7, 2.3, 5.4, 0.78, 0.24);
    ctx.fill();
    ctx.strokeStyle = activated ? '#f472b6' : '#64748b';
    ctx.lineWidth = 0.08;
    ctx.stroke();
    ctx.font = 'bold 0.44px Outfit, sans-serif';
    ctx.fillStyle = activated ? '#fde047' : '#cbd5e1';
    ctx.fillText(activated ? '🌈 Gökkuşağı Ağacı' : 'Gökkuşağı Ağacı (30 Arı)', 0, 2.69);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  private drawWorldShopBooth(ctx: CanvasRenderingContext2D, shop: WorldShopDef) {
    const locked = this.saveState.bees.length < shop.requiredBees;
    ctx.save();
    ctx.translate(shop.x, shop.z);

    if (shop.id === 'potions') {
      // Dedicated Alchemy Stone Pad
      ctx.fillStyle = '#064e3b';
      ctx.beginPath();
      ctx.roundRect(-3.0, -1.8, 6.0, 4.0, 0.55);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-2.8, -1.6, 5.6, 3.6, 0.45);
      ctx.fill();

      // Machine Chassis
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 0.12;
      ctx.beginPath();
      ctx.roundRect(-2.4, -1.3, 4.8, 2.4, 0.35);
      ctx.fill();
      ctx.stroke();

      // Glowing Alchemy Cauldron
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(-0.9, -0.15, 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 0.1;
      ctx.stroke();

      const pulse = 0.52 + 0.08 * Math.sin(this.elapsed * 4.5);
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(-0.9, -0.15, pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a7f3d0';
      ctx.beginPath();
      ctx.arc(-1.05, -0.3, 0.16, 0, Math.PI * 2);
      ctx.arc(-0.7, 0.02, 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Potion Flask Rack on Right
      const flaskColors = ['#e11d48', '#2563eb', '#9333ea', '#e2e8f0', '#16a34a'];
      for (let i = 0; i < flaskColors.length; i++) {
        const fx = 0.25 + i * 0.42;
        ctx.fillStyle = flaskColors[i];
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 0.06;
        ctx.beginPath();
        ctx.arc(fx, -0.15, 0.19, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Copper Pipes connecting Cauldron & Rack
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 0.12;
      ctx.beginPath();
      ctx.moveTo(-0.15, -0.6);
      ctx.lineTo(1.1, -0.6);
      ctx.lineTo(1.1, -0.36);
      ctx.stroke();

      // Floating Nameplate
      const tag = locked ? `${shop.name} (${shop.requiredBees} Arı)` : shop.name;
      ctx.font = 'bold 0.56px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(tag).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(-tw / 2 - 0.4, 1.35, tw + 0.8, 0.85, 0.25);
      ctx.fill();

      ctx.fillStyle = locked ? '#94a3b8' : '#a7f3d0';
      ctx.fillText(tag, 0, 1.78);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
      return;
    }

    if (shop.id === 'hive_selecter') {
      const selectedTheme = this.saveState.hiveColor
        ? HIVE_COLOR_CATALOG.find((c) => c.id === this.saveState.hiveColor)
        : undefined;
      const swatchColors = ['#3b82f6', '#ef4444', '#22c55e', '#f8fafc', '#a855f7'];
      const pulseIdx = Math.floor(this.elapsed * 2) % swatchColors.length;
      const coreColor = selectedTheme ? selectedTheme.primaryColor : swatchColors[pulseIdx];

      // Dark Chroma Console Pad
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = selectedTheme ? selectedTheme.secondaryColor : '#f472b6';
      ctx.lineWidth = 0.14;
      ctx.beginPath();
      ctx.roundRect(-2.6, -1.45, 5.2, 2.7, 0.45);
      ctx.fill();
      ctx.stroke();

      // Central Hex Core displaying chosen hive color (or cycling 5 colors)
      ctx.fillStyle = coreColor;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.1;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 - Math.PI / 2;
        const hx = -1.15 + Math.cos(a) * 0.72;
        const hz = -0.1 + Math.sin(a) * 0.72;
        if (k === 0) ctx.moveTo(hx, hz);
        else ctx.lineTo(hx, hz);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 5 Color Selector Orbs on the right console panel
      for (let i = 0; i < swatchColors.length; i++) {
        const sx = -0.05 + i * 0.52;
        const sy = i % 2 === 0 ? -0.32 : 0.14;
        ctx.fillStyle = swatchColors[i];
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 0.06;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.21, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Floating Nameplate
      const tag = locked ? `${shop.name} (${shop.requiredBees} Arı)` : shop.name;
      ctx.font = 'bold 0.56px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(tag).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(-tw / 2 - 0.4, 1.35, tw + 0.8, 0.85, 0.25);
      ctx.fill();

      ctx.fillStyle = locked ? '#94a3b8' : '#fde047';
      ctx.fillText(tag, 0, 1.78);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
      return;
    }

    if (shop.id === 'slot_machine') {
      ctx.fillStyle = '#422006';
      ctx.beginPath();
      ctx.roundRect(-2.6, -1.6, 5.2, 3.6, 0.5);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 0.12;
      ctx.beginPath();
      ctx.roundRect(-2.2, -1.3, 4.4, 2.5, 0.35);
      ctx.fill();
      ctx.stroke();

      // Honeycomb slot icons on machine
      for (let i = 0; i < 3; i++) {
        const hx = -1.1 + i * 1.1;
        ctx.fillStyle = i < 2 ? '#facc15' : '#4ade80';
        ctx.beginPath();
        ctx.arc(hx, -0.05, 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 0.08;
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 0.4px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', hx, -0.04);
      }

      const tag = locked ? `${shop.name} (${shop.requiredBees} Arı)` : `${shop.name} (${this.saveState.unlockedSlots}/40)`;
      ctx.font = 'bold 0.52px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(tag).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(-tw / 2 - 0.4, 1.35, tw + 0.8, 0.85, 0.25);
      ctx.fill();
      ctx.fillStyle = locked ? '#94a3b8' : '#fef08a';
      ctx.fillText(tag, 0, 1.78);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
      return;
    }

    if (shop.id === 'instant_converter') {
      ctx.fillStyle = '#083344';
      ctx.beginPath();
      ctx.roundRect(-2.6, -1.6, 5.2, 3.6, 0.5);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 0.14;
      ctx.beginPath();
      ctx.roundRect(-2.2, -1.3, 4.4, 2.5, 0.35);
      ctx.fill();
      ctx.stroke();

      // Lightning Core
      const pulse = 0.62 + 0.1 * Math.sin(this.elapsed * 5);
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(0, -0.05, pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 0.7px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡', 0, -0.02);

      const tag = locked ? `${shop.name} (${shop.requiredBees} Arı)` : shop.name;
      ctx.font = 'bold 0.52px Outfit, sans-serif';
      const tw = ctx.measureText(tag).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(-tw / 2 - 0.4, 1.35, tw + 0.8, 0.85, 0.25);
      ctx.fill();
      ctx.fillStyle = locked ? '#94a3b8' : '#67e8f9';
      ctx.fillText(tag, 0, 1.78);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
      return;
    }

    if (shop.id === 'berry_machine') {
      ctx.fillStyle = '#2e1065';
      ctx.beginPath();
      ctx.roundRect(-2.8, -1.6, 5.6, 3.6, 0.5);
      ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 0.14;
      ctx.beginPath();
      ctx.roundRect(-2.4, -1.3, 4.8, 2.5, 0.35);
      ctx.fill();
      ctx.stroke();

      // Central Mixer Chamber + 5 Berry Nodes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, -0.05, 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 0.08;
      ctx.stroke();

      const berryDots = ['#fb7185', '#3b82f6', '#22c55e', '#a855f7', '#f8fafc'];
      for (let i = 0; i < berryDots.length; i++) {
        const bx = -1.65 + (i >= 3 ? i - 3 : i) * (i >= 3 ? 0.65 : 0.45) + (i >= 3 ? 0.9 : 0);
        const by = i >= 3 ? 0.35 : -0.45;
        ctx.fillStyle = berryDots[i];
        ctx.beginPath();
        ctx.arc(bx, by, 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 0.56px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⇄', 0, -0.04);

      const tag = locked ? `${shop.name} (${shop.requiredBees} Arı)` : shop.name;
      ctx.font = 'bold 0.52px Outfit, sans-serif';
      const tw = ctx.measureText(tag).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(-tw / 2 - 0.4, 1.35, tw + 0.8, 0.85, 0.25);
      ctx.fill();
      ctx.fillStyle = locked ? '#94a3b8' : '#e9d5ff';
      ctx.fillText(tag, 0, 1.78);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
      return;
    }

    // Dedicated Stone & Wood Foundation Pad under Booth
    ctx.fillStyle = '#573a1b';
    ctx.beginPath();
    ctx.roundRect(-3.1, -1.8, 6.2, 4.0, 0.55);
    ctx.fill();
    ctx.fillStyle = '#7c5329';
    ctx.beginPath();
    ctx.roundRect(-2.9, -1.6, 5.8, 3.6, 0.45);
    ctx.fill();

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.roundRect(-2.6, -1.2, 5.4, 2.75, 0.5);
    ctx.fill();

    // Canopy / Awning
    const stripes = 6;
    const stripeW = 5.2 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? shop.primaryColor : shop.accentColor;
      ctx.fillRect(-2.6 + i * stripeW, -1.35, stripeW + 0.03, 2.5);
    }

    ctx.lineWidth = shop.id === 'master' || shop.id === 'peak' ? 0.18 : 0.12;
    ctx.strokeStyle = shop.id === 'peak' ? '#facc15' : shop.id === 'master' ? '#38bdf8' : '#451a03';
    ctx.beginPath();
    ctx.roundRect(-2.6, -1.35, 5.2, 2.5, 0.3);
    ctx.stroke();

    // Center Sign Medallion
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -0.1, 0.64, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = shop.accentColor;
    ctx.lineWidth = 0.09;
    ctx.stroke();

    const icon =
      shop.id === 'noob'
        ? '⛏'
        : shop.id === 'boots'
          ? '🥾'
          : shop.id === 'dispenser'
            ? '◈'
            : shop.id === 'masks'
              ? '🎭'
              : shop.id === 'pro'
                ? '★'
                : shop.id === 'advanced'
                  ? '♛'
                  : shop.id === 'wand'
                    ? '🪄'
                    : shop.id === 'peak'
                      ? '♦'
                      : '✦';
    ctx.fillStyle = shop.accentColor;
    ctx.font = 'bold 0.68px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, 0, -0.08);

    // Floating Nameplate
    const tag = locked ? `${shop.name} (${shop.requiredBees} Arı)` : shop.name;
    ctx.font = 'bold 0.6px Outfit, sans-serif';
    const tw = ctx.measureText(tag).width;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.beginPath();
    ctx.roundRect(-tw / 2 - 0.4, 1.35, tw + 0.8, 0.85, 0.25);
    ctx.fill();

    ctx.fillStyle = locked ? '#94a3b8' : '#fef3c7';
    ctx.fillText(tag, 0, 1.78);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  private drawBugRespawnMarker(ctx: CanvasRenderingContext2D, bug: Bug2D) {
    const sec = Math.max(1, Math.ceil(bug.respawnTimer));
    const countdown =
      sec >= 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : `${sec}sn`;

    ctx.save();
    ctx.translate(bug.homeX, bug.homeZ);

    // Subtle spawn ring
    ctx.fillStyle = 'rgba(20, 14, 9, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, 0.56, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 0.06;
    ctx.setLineDash([0.16, 0.14]);
    ctx.beginPath();
    ctx.arc(0, 0, 0.56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small compact spawn timer tag
    ctx.fillStyle = 'rgba(20, 14, 9, 0.8)';
    ctx.strokeStyle = '#14100c';
    ctx.lineWidth = 0.05;
    ctx.beginPath();
    ctx.roundRect(-0.74, -0.21, 1.48, 0.42, 0.14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 0.23px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⏳ ${countdown}`, 0, 0.01);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  private drawBug(ctx: CanvasRenderingContext2D, bug: Bug2D) {
    ctx.save();
    ctx.translate(bug.x, bug.z);

    const sizeMult =
      bug.type === 'vine_monster'
        ? 1.9
        : bug.type === 'orchid_bird' || bug.type === 'cloud_monster'
          ? 1.85
          : bug.type === 'forest_dwarf'
            ? 1.55
            : bug.type === 'fish_beetle'
              ? 1.25
              : bug.type === 'bird'
                ? 1.15
                : bug.level >= 7
                  ? 1.12
                  : 1.0;

    if (bug.aggro) {
      const pulse = 0.3 + Math.sin(this.elapsed * 9) * 0.14;
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, 1.32 * sizeMult, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (bug.burnTimer > 0) {
      const flamePulse = 0.45 + 0.25 * Math.sin(this.elapsed * 14);
      ctx.fillStyle = `rgba(249, 115, 22, ${flamePulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, 0, 1.24 * sizeMult, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0.1, 0.18, 1.08 * sizeMult, 0.82 * sizeMult, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.rotate(bug.angle);
    const sc = (bug.hitFlash > 0 ? 1.14 : 1.0) * sizeMult;
    ctx.scale(sc, sc);

    if (bug.type === 'ladybug') {
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 0.14;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 0.45, -1.0);
        ctx.lineTo(i * 0.45, 1.0);
        ctx.stroke();
      }
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.05, 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(0.95, 0, 0.36, 0, Math.PI * 2);
      ctx.fill();
      for (const [sx, sz] of [[-0.3, -0.35], [-0.3, 0.35], [0.25, -0.35], [0.25, 0.35], [0, 0]]) {
        ctx.beginPath();
        ctx.arc(sx, sz, 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (bug.type === 'spider') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.13;
      for (let i = -1.5; i <= 1.5; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 0.35, -0.4);
        ctx.lineTo(i * 0.55, -1.25);
        ctx.moveTo(i * 0.35, 0.4);
        ctx.lineTo(i * 0.55, 1.25);
        ctx.stroke();
      }
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-0.35, 0, 0.72, 0, Math.PI * 2);
      ctx.arc(0.5, 0, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0.78, -0.16, 0.09, 0, Math.PI * 2);
      ctx.arc(0.78, 0.16, 0.09, 0, Math.PI * 2);
      ctx.fill();
    } else if (bug.type === 'larva') {
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(-0.85, 0, 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(-0.25, 0, 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(0.42, 0, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.arc(0.98, 0, 0.44, 0, Math.PI * 2);
      ctx.fill();
      // Mandibles & eyes
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.arc(1.18, -0.18, 0.09, 0, Math.PI * 2);
      ctx.arc(1.18, 0.18, 0.09, 0, Math.PI * 2);
      ctx.fill();
    } else if (bug.type === 'bird') {
      const wingFlap = Math.sin(this.elapsed * 12 + bug.patrolAngle) * 0.35;
      // Wings
      ctx.fillStyle = bug.level >= 7 ? '#6d28d9' : '#0284c7';
      ctx.beginPath();
      ctx.ellipse(-0.1, -0.82 + wingFlap, 0.46, 0.72, -0.25, 0, Math.PI * 2);
      ctx.ellipse(-0.1, 0.82 - wingFlap, 0.46, 0.72, 0.25, 0, Math.PI * 2);
      ctx.fill();
      // Body & tail
      ctx.fillStyle = bug.level >= 7 ? '#4c1d95' : '#0369a1';
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.92, 0.54, 0, 0, Math.PI * 2);
      ctx.fill();
      // Beak
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(0.85, -0.16);
      ctx.lineTo(1.38, 0);
      ctx.lineTo(0.85, 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0.58, -0.18, 0.09, 0, Math.PI * 2);
      ctx.arc(0.58, 0.18, 0.09, 0, Math.PI * 2);
      ctx.fill();
    } else if (bug.type === 'fish_beetle') {
      const finWave = Math.sin(this.elapsed * 9 + bug.patrolAngle) * 0.18;
      // Aquatic side fins & tail fin
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(-0.95, 0, 0.42, 0.55 + finWave * 0.3, 0, 0, Math.PI * 2);
      ctx.ellipse(-0.05, -0.88 + finWave, 0.32, 0.55, -0.35, 0, Math.PI * 2);
      ctx.ellipse(-0.05, 0.88 - finWave, 0.32, 0.55, 0.35, 0, Math.PI * 2);
      ctx.fill();
      // Armored ocean carapace
      ctx.fillStyle = '#0369a1';
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.02, 0.76, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.ellipse(0.08, 0, 0.72, 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
      // Dorsal cyan scales & glowing golden eyes
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 0.09;
      ctx.beginPath();
      ctx.moveTo(-0.45, 0);
      ctx.lineTo(0.62, 0);
      ctx.stroke();
      ctx.fillStyle = '#0c4a6e';
      ctx.beginPath();
      ctx.arc(0.86, 0, 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(1.0, -0.15, 0.1, 0, Math.PI * 2);
      ctx.arc(1.0, 0.15, 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (bug.type === 'cloud_monster') {
      // Radiant sky aura
      ctx.fillStyle = 'rgba(224, 242, 254, 0.32)';
      ctx.beginPath();
      ctx.arc(0, 0, 1.48, 0, Math.PI * 2);
      ctx.fill();
      // Fluffy multi-puff storm cloud body
      ctx.fillStyle = '#cbd5e1';
      for (const [cx, cz, cr] of [
        [-0.55, -0.45, 0.58],
        [-0.55, 0.45, 0.58],
        [0.45, -0.48, 0.56],
        [0.45, 0.48, 0.56],
        [-0.78, 0, 0.54],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cz, cr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f8fafc';
      for (const [cx, cz, cr] of [
        [0, 0, 0.84],
        [0.52, 0, 0.54],
        [-0.25, -0.36, 0.5],
        [-0.25, 0.36, 0.5],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cz, cr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Storm lightning crest & glowing cyan eyes
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0.62, -0.22, 0.13, 0, Math.PI * 2);
      ctx.arc(0.62, 0.22, 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-0.05, -0.22);
      ctx.lineTo(0.24, -0.02);
      ctx.lineTo(0.04, 0.02);
      ctx.lineTo(0.18, 0.24);
      ctx.lineTo(-0.14, 0.03);
      ctx.lineTo(0.02, -0.02);
      ctx.closePath();
      ctx.fill();
    } else if (bug.type === 'vine_monster') {
      // Thorny Crimson Vine Aura
      ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
      ctx.beginPath();
      ctx.arc(0, 0, 1.48, 0, Math.PI * 2);
      ctx.fill();
      // Writhing thorny vine tentacles
      const sway = Math.sin(this.elapsed * 5.2 + bug.patrolAngle) * 0.16;
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 0.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + sway * (i % 2 === 0 ? 1 : -1);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(
          Math.cos(a + 0.3) * 0.72,
          Math.sin(a + 0.3) * 0.72,
          Math.cos(a) * 1.25,
          Math.sin(a) * 1.25,
        );
        ctx.stroke();
        // Crimson rose thorn tips
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 1.22, Math.sin(a) * 1.22, 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
      // Core thorny stalk & crimson rose crown
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.arc(0, 0, 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#be123c';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(0, 0, 0.34, 0, Math.PI * 2);
      ctx.fill();
      // Glowing fierce yellow eyes
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0.42, -0.22, 0.11, 0, Math.PI * 2);
      ctx.arc(0.42, 0.22, 0.11, 0, Math.PI * 2);
      ctx.fill();
    } else if (bug.type === 'orchid_bird') {
      const wingFlap = Math.sin(this.elapsed * 13 + bug.patrolAngle) * 0.38;
      // Dark amethyst sky aura
      ctx.fillStyle = 'rgba(168, 85, 247, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, 1.45, 0, Math.PI * 2);
      ctx.fill();
      // Sweeping obsidian-orchid wings
      ctx.fillStyle = '#581c87';
      ctx.beginPath();
      ctx.ellipse(-0.08, -0.92 + wingFlap, 0.56, 0.85, -0.28, 0, Math.PI * 2);
      ctx.ellipse(-0.08, 0.92 - wingFlap, 0.56, 0.85, 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.ellipse(-0.12, -0.82 + wingFlap, 0.34, 0.52, -0.28, 0, Math.PI * 2);
      ctx.ellipse(-0.12, 0.82 - wingFlap, 0.34, 0.52, 0.28, 0, Math.PI * 2);
      ctx.fill();
      // Long forked orchid tail plumes
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 0.16;
      ctx.beginPath();
      ctx.moveTo(-0.7, -0.1);
      ctx.lineTo(-1.42, -0.34);
      ctx.moveTo(-0.7, 0.1);
      ctx.lineTo(-1.42, 0.34);
      ctx.stroke();
      // Sleek body & crest
      ctx.fillStyle = '#1e1b2e';
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.96, 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      ctx.ellipse(-0.1, 0, 0.48, 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sharp gold-magenta beak & glowing eyes
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(0.88, -0.18);
      ctx.lineTo(1.48, 0);
      ctx.lineTo(0.88, 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(0.62, -0.2, 0.11, 0, Math.PI * 2);
      ctx.arc(0.62, 0.2, 0.11, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Forest Dwarf Boss
      ctx.fillStyle = 'rgba(34, 197, 94, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, 1.35, 0, Math.PI * 2);
      ctx.fill();
      // Mossy Cloak
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.arc(-0.15, 0, 0.96, 0, Math.PI * 2);
      ctx.fill();
      // Beard
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(0.42, 0, 0.56, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.fill();
      // Pointed Forest Hat
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(0, 0, 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-0.15, 0, 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Level badge & HP bar above mob
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(-1.25, -1.78 * sizeMult, 2.5, 0.34, 0.08);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 0.26px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Lv.${bug.level} ${bug.name}`, 0, -1.61 * sizeMult);

    if (bug.hp < bug.maxHp) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(-1.25, -1.4 * sizeMult, 2.5, 0.26);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(-1.2, -1.35 * sizeMult, 2.4 * (bug.hp / bug.maxHp), 0.16);
    }
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  private drawPlayer(ctx: CanvasRenderingContext2D) {
    this.drawPlayerAt(
      ctx,
      this.playerX,
      this.playerZ,
      this.playerAngle,
      this.saveState.toolId ?? undefined,
      this.saveState.bagId ?? undefined,
      this.saveState.maskId ?? undefined,
      this.saveState.bootsId ?? undefined,
      this.saveState.jumperId ?? undefined,
      undefined,
      true,
    );
  }

  private drawPlayerAt(
    ctx: CanvasRenderingContext2D,
    px: number,
    pz: number,
    angle: number,
    toolId?: string,
    bagId?: string,
    maskId?: string,
    bootsId?: string,
    jumperId?: string,
    username?: string,
    isLocal = false,
  ) {
    const bagDef = BAG_CATALOG.find((b) => b.id === bagId) ?? BAG_CATALOG[0];
    const tool = TOOL_CATALOG.find((t) => t.id === toolId) ?? TOOL_CATALOG[0];
    const boots = bootsId ? BOOTS_CATALOG.find((b) => b.id === bootsId) : undefined;
    const hopOffset = isLocal && this.hopTimer > 0 ? Math.sin((this.hopTimer / 0.28) * Math.PI) * 0.45 : 0;

    ctx.save();
    ctx.translate(px, pz);

    if (isLocal) {
      const completedShieldColor =
        this.saveState.colorBeeCompletedColors?.[0] ??
        (this.saveState.colorBeeCompleted ? this.saveState.colorBeeChosenColor : null);
      if (areAllColorBeeColorsCompleted(this.saveState)) {
        const shieldR = 1.28 + Math.sin(this.elapsed * 3.8) * 0.05;
        const rGrad = ctx.createLinearGradient(-shieldR, -shieldR, shieldR, shieldR);
        rGrad.addColorStop(0, 'rgba(244, 63, 94, 0.92)');
        rGrad.addColorStop(0.25, 'rgba(250, 204, 21, 0.92)');
        rGrad.addColorStop(0.5, 'rgba(74, 222, 128, 0.92)');
        rGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.92)');
        rGrad.addColorStop(1, 'rgba(168, 85, 247, 0.92)');
        ctx.fillStyle = 'rgba(236, 72, 153, 0.14)';
        ctx.beginPath();
        ctx.arc(0, 0, shieldR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rGrad;
        ctx.lineWidth = 0.12;
        ctx.setLineDash([0.38, 0.14]);
        ctx.lineDashOffset = -this.elapsed * 1.8;
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (completedShieldColor) {
        const shieldColors: Record<string, { stroke: string; fill: string }> = {
          blue: { stroke: 'rgba(56, 189, 248, 0.88)', fill: 'rgba(37, 99, 235, 0.18)' },
          red: { stroke: 'rgba(251, 113, 133, 0.88)', fill: 'rgba(220, 38, 38, 0.18)' },
          black: { stroke: 'rgba(192, 132, 252, 0.9)', fill: 'rgba(109, 40, 217, 0.22)' },
          green: { stroke: 'rgba(74, 222, 128, 0.88)', fill: 'rgba(22, 163, 74, 0.18)' },
          white: { stroke: 'rgba(255, 255, 255, 0.92)', fill: 'rgba(226, 232, 240, 0.2)' },
        };
        const sc = shieldColors[completedShieldColor] ?? shieldColors.white;
        const shieldR = 1.24 + Math.sin(this.elapsed * 3.5) * 0.05;
        ctx.fillStyle = sc.fill;
        ctx.beginPath();
        ctx.arc(0, 0, shieldR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = sc.stroke;
        ctx.lineWidth = 0.1;
        ctx.setLineDash([0.36, 0.16]);
        ctx.lineDashOffset = -this.elapsed * 1.4;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (this.playerHitFlash > 0) {
        ctx.strokeStyle = `rgba(239, 68, 68, ${Math.min(1, this.playerHitFlash * 2.8).toFixed(2)})`;
        ctx.lineWidth = 0.16;
        ctx.beginPath();
        ctx.arc(0, 0, 0.98, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (this.playerInvulnTimer > 0 && Math.floor(this.elapsed * 16) % 2 === 0) {
        ctx.globalAlpha = 0.65;
      }
    }

    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0.08, 0.14, 0.78, 0.65, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -hopOffset);
    ctx.rotate(angle);

    this.renderPlayerBoots(ctx, boots);

    const pollenRatio = isLocal ? Math.min(1, this.getTotalPollen() / this.getBagCapacity()) : 0.4;
    this.renderPlayerBackpack(ctx, bagDef, pollenRatio);

    const swingAngle = isLocal && this.swingTimer > 0 ? Math.sin((this.swingTimer / 0.22) * Math.PI) * 0.9 * this.swingDir : 0;
    this.renderPlayerTool(ctx, tool, swingAngle);

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.44, 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isLocal && this.saveState.hasFrontPouch) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 0.06;
      ctx.beginPath();
      ctx.moveTo(0.08, -0.44);
      ctx.lineTo(0.45, -0.32);
      ctx.moveTo(0.08, 0.44);
      ctx.lineTo(0.45, 0.32);
      ctx.stroke();

      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.roundRect(0.36, -0.36, 0.34, 0.72, 0.11);
      ctx.fill();
      ctx.stroke();

      if (pollenRatio > 0.02) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(0.42, -0.28, 0.22 * pollenRatio, 0.56);
      }
      ctx.fillStyle = '#fde047';
      ctx.fillRect(0.56, -0.1, 0.08, 0.2);
    }

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(0, 0, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 0.06;
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(0, 0, 0.38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(0, 0, 0.32, 0, Math.PI * 2);
    ctx.fill();

    const maskDef = maskId ? MASK_CATALOG.find((m) => m.id === maskId) : undefined;
    this.renderPlayerMask(ctx, maskDef);

    ctx.restore();

    if (!isLocal && username) {
      ctx.save();
      ctx.translate(px, pz - 1.5);
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = '#000000';
      ctx.fillText(username, 1, 1);
      ctx.fillStyle = '#ffe259';
      ctx.fillText(username, 0, 0);
      ctx.restore();
    }
  }

  private renderPlayerBoots(
    ctx: CanvasRenderingContext2D,
    boots?: BootsDef,
  ) {
    const moveSpeed = Math.hypot(this.playerVx, this.playerVz);
    const stride = moveSpeed > 0.25 ? Math.sin(this.elapsed * 14) * 0.2 : 0;

    if (!boots) {
      // Bare/default shoes slightly tucked under brim
      ctx.fillStyle = '#44403c';
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 0.05;
      for (const side of [-1, 1]) {
        const sx = 0.22 + (side === -1 ? stride : -stride);
        ctx.beginPath();
        ctx.roundRect(sx, side * 0.42 - 0.14, 0.36, 0.28, 0.12);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }

    const palette: Record<
      string,
      { main: string; outline: string; cuff: string; sole: string; accent: string }
    > = {
      old_boots: {
        main: '#78350f',
        outline: '#292524',
        cuff: '#57534e',
        sole: '#44403c',
        accent: '#d6d3d1',
      },
      beekeeper_boots: {
        main: '#d97706',
        outline: '#451a03',
        cuff: '#fef08a',
        sole: '#78350f',
        accent: '#fef3c7',
      },
      pollen_boots: {
        main: '#eab308',
        outline: '#713f12',
        cuff: '#fef9c3',
        sole: '#854d0e',
        accent: '#fef08a',
      },
      red_boots: {
        main: '#dc2626',
        outline: '#450a0a',
        cuff: '#fca5a5',
        sole: '#7f1d1d',
        accent: '#fef08a',
      },
      blue_boots: {
        main: '#2563eb',
        outline: '#172554',
        cuff: '#7dd3fc',
        sole: '#1e3a8a',
        accent: '#bae6fd',
      },
      green_boots: {
        main: '#16a34a',
        outline: '#052e16',
        cuff: '#86efac',
        sole: '#14532d',
        accent: '#bbf7d0',
      },
      white_boots: {
        main: '#f8fafc',
        outline: '#64748b',
        cuff: '#e2e8f0',
        sole: '#94a3b8',
        accent: '#facc15',
      },
      black_boots: {
        main: '#18181b',
        outline: '#9333ea',
        cuff: '#581c87',
        sole: '#3b0764',
        accent: '#d8b4fe',
      },
      shiny_boots: {
        main: '#fde047',
        outline: '#b45309',
        cuff: '#ffffff',
        sole: '#ca8a04',
        accent: '#ffffff',
      },
      peak_jumper: {
        main: '#e11d48',
        outline: '#4c0519',
        cuff: '#fde047',
        sole: '#18181b',
        accent: '#fef08a',
      },
    };
    const p = palette[boots.id] ?? {
      main: boots.color,
      outline: '#14100c',
      cuff: '#fef3c7',
      sole: '#18181b',
      accent: '#ffffff',
    };

    for (const side of [-1, 1]) {
      const sx = 0.08 + (side === -1 ? stride : -stride);
      const sy = side * 0.56;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(side * 0.14);

      // Thick dark sole around toe
      ctx.fillStyle = p.sole;
      ctx.beginPath();
      ctx.roundRect(0.02, -0.17, 0.72, 0.34, 0.14);
      ctx.fill();

      // Main boot upper extending well past the 0.60 hat brim
      if (boots.id === 'rainbow_boots') {
        ctx.fillStyle = this.createDynamicRainbowGradient(ctx, 0.0, -0.15, 0.66, 0.15, side * 70, 200);
        ctx.strokeStyle = '#ffffff';
      } else {
        ctx.fillStyle = p.main;
        ctx.strokeStyle = p.outline;
      }
      ctx.lineWidth = 0.055;
      ctx.beginPath();
      ctx.roundRect(0.0, -0.15, 0.66, 0.3, 0.13);
      ctx.fill();
      ctx.stroke();

      // Top cuff band near ankle
      ctx.fillStyle = boots.id === 'rainbow_boots' ? this.getRainbowColor(side * 60 + 90, 180) : p.cuff;
      ctx.strokeStyle = boots.id === 'rainbow_boots' ? '#ffffff' : p.outline;
      ctx.lineWidth = 0.04;
      ctx.beginPath();
      ctx.roundRect(0.02, -0.16, 0.2, 0.32, 0.06);
      ctx.fill();
      ctx.stroke();

      // Boot-specific shop emblem on vamp/toe
      ctx.fillStyle = p.accent;
      if (boots.id === 'old_boots') {
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 0.04;
        ctx.beginPath();
        ctx.moveTo(0.28, -0.06);
        ctx.lineTo(0.42, 0.06);
        ctx.moveTo(0.42, -0.06);
        ctx.lineTo(0.28, 0.06);
        ctx.stroke();
      } else if (boots.id === 'beekeeper_boots') {
        ctx.fillRect(0.32, -0.08, 0.08, 0.16);
        ctx.fillRect(0.46, -0.06, 0.07, 0.12);
      } else if (boots.id === 'pollen_boots') {
        ctx.beginPath();
        ctx.arc(0.42, 0, 0.075, 0, Math.PI * 2);
        ctx.arc(0.56, 0, 0.04, 0, Math.PI * 2);
        ctx.fill();
      } else if (boots.id === 'red_boots') {
        ctx.beginPath();
        ctx.moveTo(0.3, 0);
        ctx.lineTo(0.5, -0.09);
        ctx.lineTo(0.44, 0);
        ctx.lineTo(0.58, 0.08);
        ctx.closePath();
        ctx.fill();
      } else if (boots.id === 'blue_boots') {
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 0.05;
        ctx.beginPath();
        ctx.moveTo(0.26, -0.05);
        ctx.quadraticCurveTo(0.4, 0.08, 0.56, -0.03);
        ctx.stroke();
      } else if (boots.id === 'green_boots') {
        ctx.beginPath();
        ctx.ellipse(0.42, 0, 0.12, 0.06, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (boots.id === 'white_boots' || boots.id === 'shiny_boots') {
        ctx.beginPath();
        ctx.moveTo(0.54, 0);
        ctx.lineTo(0.44, -0.03);
        ctx.lineTo(0.41, -0.11);
        ctx.lineTo(0.38, -0.03);
        ctx.lineTo(0.28, 0);
        ctx.lineTo(0.38, 0.03);
        ctx.lineTo(0.41, 0.11);
        ctx.lineTo(0.44, 0.03);
        ctx.closePath();
        ctx.fill();
        if (boots.id === 'shiny_boots') {
          const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 8 + side);
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.55 + pulse * 0.45).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(0.62, -0.06 * side, 0.045, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (boots.id === 'black_boots') {
        ctx.beginPath();
        ctx.moveTo(0.54, 0);
        ctx.lineTo(0.41, -0.08);
        ctx.lineTo(0.28, 0);
        ctx.lineTo(0.41, 0.08);
        ctx.closePath();
        ctx.fill();
      } else if (boots.id === 'rainbow_boots') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.04;
        ctx.beginPath();
        ctx.moveTo(0.28, -0.09);
        ctx.lineTo(0.42, 0);
        ctx.lineTo(0.28, 0.09);
        ctx.moveTo(0.42, -0.09);
        ctx.lineTo(0.56, 0);
        ctx.lineTo(0.42, 0.09);
        ctx.stroke();
        ctx.fillStyle = this.getRainbowColor(side * 120, 240);
        ctx.beginPath();
        ctx.arc(0.6, -0.05 * side, 0.055, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.02;
        ctx.stroke();
      }

      ctx.restore();
    }

    // Jumper rendering on player (Separate gear from boots)
    const jumper = this.saveState.jumperId
      ? JUMPER_CATALOG.find((j) => j.id === this.saveState.jumperId)
      : undefined;
    if (jumper) {
      ctx.save();
      if (jumper.id === 'rainbow_jumper') {
        const wingPulse = Math.sin(this.elapsed * 4) * 0.08;
        const jGrad = this.createDynamicRainbowGradient(ctx, -0.8, -0.9, 0.8, 0.9, 0, 220);
        ctx.fillStyle = jGrad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.04;
        ctx.beginPath();
        ctx.moveTo(-0.2, -0.45);
        ctx.lineTo(-0.75 - wingPulse, -0.85);
        ctx.lineTo(-0.4, -0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-0.2, 0.45);
        ctx.lineTo(-0.75 - wingPulse, 0.85);
        ctx.lineTo(-0.4, 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pulsing rainbow jet thrusters
        const trailHue = (this.elapsed * 240) % 360;
        ctx.fillStyle = `hsla(${trailHue}, 100%, 65%, 0.8)`;
        ctx.beginPath();
        ctx.arc(-0.6, -0.45, 0.09, 0, Math.PI * 2);
        ctx.arc(-0.6, 0.45, 0.09, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#e11d48';
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 0.04;
        ctx.beginPath();
        ctx.moveTo(-0.2, -0.4);
        ctx.lineTo(-0.65, -0.7);
        ctx.lineTo(-0.35, -0.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-0.2, 0.4);
        ctx.lineTo(-0.65, 0.7);
        ctx.lineTo(-0.35, 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private renderPlayerBackpack(
    ctx: CanvasRenderingContext2D,
    bagDef: BagDef,
    pollenRatio: number,
  ) {
    ctx.save();
    // Orient shop 32x32 BagVisualIcon onto player's back (-X outer top, +Y/-Y symmetrical)
    ctx.translate(-0.7, 0);
    ctx.rotate(-Math.PI / 2);
    ctx.scale(0.038, 0.038);
    ctx.translate(-16, -16);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const id = bagDef.id;
    switch (id) {
      case 'starter_bag':
        ctx.fillStyle = '#a16207';
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(7, 9, 18, 18, 4);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(11, 9);
        ctx.lineTo(11, 6);
        ctx.quadraticCurveTo(11, 4, 13, 4);
        ctx.lineTo(19, 4);
        ctx.quadraticCurveTo(21, 4, 21, 6);
        ctx.lineTo(21, 9);
        ctx.stroke();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(11, 9);
        ctx.lineTo(11, 27);
        ctx.moveTo(21, 9);
        ctx.lineTo(21, 27);
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(13, 14, 6, 5, 1);
        ctx.fill();
        ctx.stroke();
        break;

      case 'old_bag':
        ctx.fillStyle = '#78716c';
        ctx.strokeStyle = '#292524';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(8, 8, 16, 19, 3);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(12, 7);
        ctx.lineTo(12, 5);
        ctx.lineTo(20, 5);
        ctx.lineTo(20, 7);
        ctx.stroke();
        ctx.strokeStyle = '#e7e5e4';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(14, 16);
        ctx.lineTo(18, 20);
        ctx.moveTo(18, 16);
        ctx.lineTo(14, 20);
        ctx.stroke();
        break;

      case 'basic_bag':
        ctx.fillStyle = '#16a34a';
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(9, 8, 14, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(11, 5, 10, 3, 1.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#bbf7d0';
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(14, 11, 4, 13, 2);
        ctx.fill();
        ctx.stroke();
        break;

      case 'super_bag':
        ctx.fillStyle = '#2563eb';
        ctx.strokeStyle = '#1e3a8a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(8, 8, 16, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(12, 5, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(20, 5, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#60a5fa';
        ctx.beginPath();
        ctx.roundRect(11, 12, 10, 12, 2);
        ctx.fill();
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(8, 17);
        ctx.lineTo(24, 17);
        ctx.stroke();
        break;

      case 'strong_bag':
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(7, 8, 18, 19, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.fillRect(5, 6, 5, 5);
        ctx.fillRect(22, 6, 5, 5);
        ctx.fillRect(5, 24, 5, 5);
        ctx.fillRect(22, 24, 5, 5);
        ctx.strokeStyle = '#fecaca';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(10, 14);
        ctx.lineTo(22, 14);
        ctx.moveTo(10, 20);
        ctx.lineTo(22, 20);
        ctx.stroke();
        break;

      case 'reinforced_bag':
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(16, 6);
        ctx.lineTo(25, 11);
        ctx.lineTo(25, 23);
        ctx.lineTo(16, 28);
        ctx.lineTo(7, 23);
        ctx.lineTo(7, 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(16, 17, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(16, 17, 2, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'golden_bag':
        ctx.fillStyle = '#eab308';
        ctx.strokeStyle = '#713f12';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(8, 7, 16, 21, 4);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(8, 12);
        ctx.lineTo(24, 12);
        ctx.moveTo(8, 22);
        ctx.lineTo(24, 22);
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(16, 14);
        ctx.lineTo(19, 16);
        ctx.lineTo(19, 19);
        ctx.lineTo(16, 21);
        ctx.lineTo(13, 19);
        ctx.lineTo(13, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;

      case 'elite_bag':
        ctx.fillStyle = '#9333ea';
        ctx.strokeStyle = '#3b0764';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(10, 4, 12, 24, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d8b4fe';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(16, 10);
        ctx.lineTo(20, 16);
        ctx.lineTo(16, 22);
        ctx.lineTo(12, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;

      case 'royal_bag':
        ctx.fillStyle = '#be123c';
        ctx.strokeStyle = '#4c0519';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(7, 10, 18, 17, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(7, 10);
        ctx.bezierCurveTo(7, 7, 10, 5, 16, 5);
        ctx.bezierCurveTo(22, 5, 25, 7, 25, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(13, 15, 6, 6, 1);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#881337';
        ctx.beginPath();
        ctx.arc(16, 18, 1.2, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'celestial_bag':
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(9, 13);
        ctx.bezierCurveTo(4, 11, 3, 17, 8, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(23, 13);
        ctx.bezierCurveTo(28, 11, 29, 17, 24, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(10, 7, 12, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(16, 16, 3.5, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'squize_bag':
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(9, 8, 14, 20, 3);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fdba74';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(7, 12);
        ctx.quadraticCurveTo(6, 17, 7, 22);
        ctx.stroke();
        ctx.fillStyle = '#ffedd5';
        ctx.strokeStyle = '#c2410c';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(16, 17, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(16, 17);
        ctx.lineTo(18, 15);
        ctx.stroke();
        break;

      case 'super_bag_25':
        ctx.fillStyle = '#0284c7';
        ctx.strokeStyle = '#0c4a6e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(6, 8, 9, 19, 3);
        ctx.roundRect(17, 8, 9, 19, 3);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(13, 13);
        ctx.lineTo(19, 13);
        ctx.moveTo(13, 21);
        ctx.lineTo(19, 21);
        ctx.stroke();
        break;

      case 'spirit_bag':
        ctx.fillStyle = '#ec4899';
        ctx.strokeStyle = '#831843';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(16, 5);
        ctx.bezierCurveTo(11, 8, 8, 14, 8, 20);
        ctx.bezierCurveTo(8, 25, 11, 27, 16, 27);
        ctx.bezierCurveTo(21, 27, 24, 25, 24, 20);
        ctx.bezierCurveTo(24, 14, 21, 8, 16, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fbcfe8';
        ctx.strokeStyle = '#db2777';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(16, 11);
        ctx.quadraticCurveTo(13, 15, 16, 21);
        ctx.quadraticCurveTo(19, 15, 16, 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(16, 16, 2, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'cloud_bag':
        ctx.fillStyle = '#bae6fd';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(11, 19, 5, 0, Math.PI * 2);
        ctx.arc(16, 15, 6, 0, Math.PI * 2);
        ctx.arc(20, 19, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.arc(15.5, 17.5, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(14, 17, 1.5, 0, Math.PI * 2);
        ctx.arc(19, 19, 1.5, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'mythic_bag':
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(8, 12);
        ctx.bezierCurveTo(3, 9, 2, 17, 7, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(24, 12);
        ctx.bezierCurveTo(29, 9, 30, 17, 25, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#8b5cf6';
        ctx.strokeStyle = '#3b0764';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(9, 7, 14, 20, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2e1065';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(16, 16, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(16, 13);
        ctx.lineTo(17, 15.5);
        ctx.lineTo(19.5, 16);
        ctx.lineTo(17, 16.5);
        ctx.lineTo(16, 19);
        ctx.lineTo(15, 16.5);
        ctx.lineTo(12.5, 16);
        ctx.lineTo(15, 15.5);
        ctx.closePath();
        ctx.fill();
        break;

      case 'rainbow_bag': {
        const wingGrad = this.createDynamicRainbowGradient(ctx, 4, 9, 28, 22, 60, 180);
        ctx.fillStyle = wingGrad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(7, 11);
        ctx.lineTo(2, 8);
        ctx.lineTo(2, 18);
        ctx.lineTo(7, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(25, 11);
        ctx.lineTo(30, 8);
        ctx.lineTo(30, 18);
        ctx.lineTo(25, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const bagGrad = this.createDynamicRainbowGradient(ctx, 8, 6, 24, 27, 0, 200);
        ctx.fillStyle = bagGrad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(8, 6, 16, 21, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(11, 9, 10, 13, 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(16, 11);
        ctx.lineTo(18, 14.5);
        ctx.lineTo(21, 15);
        ctx.lineTo(18.5, 17);
        ctx.lineTo(19, 20);
        ctx.lineTo(16, 18);
        ctx.lineTo(13, 20);
        ctx.lineTo(13.5, 17);
        ctx.lineTo(11, 15);
        ctx.lineTo(14, 14.5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(12, 6);
        ctx.lineTo(12, 4);
        ctx.lineTo(20, 4);
        ctx.lineTo(20, 6);
        ctx.stroke();
        break;
      }

      case 'peak_bag':
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#881337';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(7, 12);
        ctx.lineTo(4, 9);
        ctx.lineTo(4, 19);
        ctx.lineTo(7, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(25, 12);
        ctx.lineTo(28, 9);
        ctx.lineTo(28, 19);
        ctx.lineTo(25, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(8, 6, 16, 21, 3.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#881337';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(16, 10);
        ctx.lineTo(19, 16);
        ctx.lineTo(16, 22);
        ctx.lineTo(13, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(12, 6);
        ctx.lineTo(12, 4);
        ctx.lineTo(20, 4);
        ctx.lineTo(20, 6);
        ctx.stroke();
        break;

      default:
        ctx.fillStyle = bagDef.primaryColor;
        ctx.strokeStyle = bagDef.accentColor;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(8, 8, 16, 19, 3);
        ctx.fill();
        ctx.stroke();
        break;
    }

    // Subtle pollen capacity meter strip along lower back rim
    if (pollenRatio > 0.02) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(10, 23, 12, 2.8);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(10.5, 23.4, 11 * pollenRatio, 2);
    }

    ctx.restore();
  }

  private renderPlayerTool(
    ctx: CanvasRenderingContext2D,
    tool: ToolDef,
    swingAngle: number,
  ) {
    ctx.save();
    ctx.translate(0.16, 0.44);
    ctx.rotate(swingAngle);
    // Align Shop 32x32 ToolVisualIcon (-45deg handle->tip) directly forward along +X
    ctx.rotate(Math.PI / 4);
    ctx.scale(0.056, 0.056);
    ctx.translate(-6, -26);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const id = tool.id;
    switch (id) {
      case 'starter_shovel':
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(7, 25);
        ctx.lineTo(20, 12);
        ctx.stroke();
        ctx.strokeStyle = '#5c3308';
        ctx.beginPath();
        ctx.moveTo(5, 27);
        ctx.lineTo(9, 23);
        ctx.stroke();
        ctx.save();
        ctx.translate(18, 10);
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, 0, 3, 3);
        ctx.restore();
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(19, 13);
        ctx.lineTo(26, 6);
        ctx.bezierCurveTo(28, 4, 30, 6, 28, 8);
        ctx.lineTo(21, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(22, 10);
        ctx.lineTo(25, 7);
        ctx.stroke();
        break;

      case 'old_shovel':
        ctx.strokeStyle = '#52525b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(7, 25);
        ctx.lineTo(19, 13);
        ctx.stroke();
        ctx.strokeStyle = '#d4d4d8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(10, 22);
        ctx.lineTo(13, 19);
        ctx.stroke();
        ctx.fillStyle = '#78716c';
        ctx.strokeStyle = '#292524';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(18, 14);
        ctx.lineTo(25, 7);
        ctx.bezierCurveTo(27, 5, 29, 7, 27, 9);
        ctx.lineTo(23, 13);
        ctx.lineTo(22, 15);
        ctx.lineTo(20, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(24, 9, 1, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'basic_shovel':
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(7, 25);
        ctx.lineTo(19, 13);
        ctx.stroke();
        ctx.fillStyle = '#16a34a';
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(18, 14);
        ctx.lineTo(22, 10);
        ctx.bezierCurveTo(24, 8, 28, 7, 28, 11);
        ctx.bezierCurveTo(28, 15, 25, 18, 21, 17);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(20, 15);
        ctx.lineTo(26, 9);
        ctx.stroke();
        break;

      case 'super_shovel':
        ctx.strokeStyle = '#0369a1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(18, 14);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(12, 20, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2563eb';
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(17, 15);
        ctx.lineTo(22, 10);
        ctx.lineTo(27, 6);
        ctx.quadraticCurveTo(28, 9, 25, 12);
        ctx.lineTo(28, 15);
        ctx.quadraticCurveTo(25, 17, 21, 15);
        ctx.lineTo(17, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(23, 12, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;

      case 'strong_shovel':
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(17, 15);
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(16, 16);
        ctx.lineTo(21, 11);
        ctx.lineTo(24, 13);
        ctx.lineTo(26, 9);
        ctx.lineTo(29, 12);
        ctx.lineTo(25, 16);
        ctx.lineTo(27, 18);
        ctx.lineTo(21, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fca5a5';
        ctx.beginPath();
        ctx.moveTo(20, 15);
        ctx.lineTo(25, 11);
        ctx.stroke();
        break;

      case 'reinforced_shovel':
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(17, 15);
        ctx.stroke();
        ctx.save();
        ctx.translate(15, 7);
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(0, 0, 12, 12, 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(23.5, 8.5, 1.2, 0, Math.PI * 2);
        ctx.arc(27.5, 12.5, 1.2, 0, Math.PI * 2);
        ctx.arc(19.5, 12.5, 1.2, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'golden_shovel':
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(18, 14);
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(17, 15);
        ctx.lineTo(23, 9);
        ctx.bezierCurveTo(26, 6, 30, 7, 29, 11);
        ctx.lineTo(25, 16);
        ctx.bezierCurveTo(24, 19, 20, 19, 18, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(24, 9);
        ctx.lineTo(25.5, 12);
        ctx.lineTo(28.5, 12);
        ctx.lineTo(26, 14);
        ctx.lineTo(27, 17);
        ctx.lineTo(24, 15);
        ctx.lineTo(21, 17);
        ctx.lineTo(22, 14);
        ctx.lineTo(19.5, 12);
        ctx.lineTo(22.5, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;

      case 'elite_shovel':
        ctx.strokeStyle = '#3b0764';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(18, 14);
        ctx.stroke();
        ctx.fillStyle = '#9333ea';
        ctx.strokeStyle = '#581c87';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(17, 15);
        ctx.bezierCurveTo(19, 11, 23, 8, 28, 6);
        ctx.bezierCurveTo(27, 12, 25, 16, 20, 19);
        ctx.bezierCurveTo(18, 20, 16, 18, 17, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#f3e8ff';
        ctx.beginPath();
        ctx.moveTo(21, 14);
        ctx.lineTo(25, 10);
        ctx.stroke();
        ctx.fillStyle = '#d8b4fe';
        ctx.beginPath();
        ctx.arc(23, 12, 1.8, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'royal_shovel':
        ctx.strokeStyle = '#881337';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(18, 14);
        ctx.stroke();
        ctx.fillStyle = '#be123c';
        ctx.strokeStyle = '#4c0519';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(17, 15);
        ctx.lineTo(22, 10);
        ctx.lineTo(24, 7);
        ctx.lineTo(26, 10);
        ctx.lineTo(29, 7);
        ctx.lineTo(29, 13);
        ctx.lineTo(26, 16);
        ctx.lineTo(22, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(23, 5);
        ctx.lineTo(24.5, 8);
        ctx.lineTo(26.5, 5);
        ctx.lineTo(28.5, 8);
        ctx.lineTo(30, 5);
        ctx.lineTo(29, 11);
        ctx.lineTo(23, 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f43f5e';
        ctx.strokeStyle = '#ffe4e6';
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.arc(26, 12, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;

      case 'celestial_shovel':
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(5, 27);
        ctx.lineTo(18, 14);
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(17, 15);
        ctx.lineTo(23, 8);
        ctx.lineTo(30, 3);
        ctx.lineTo(25, 10);
        ctx.lineTo(27, 15);
        ctx.lineTo(21, 17);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(24, 9, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.arc(16, 12, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(27, 6, 1.2, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'squize_wand':
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(19, 13);
        ctx.stroke();
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(23, 9, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(23, 9);
        ctx.rotate(this.elapsed * 3.6);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 3.6, -Math.PI * 0.5, Math.PI * 1.1);
        ctx.stroke();
        ctx.restore();
        break;

      case 'super_wand':
        ctx.strokeStyle = '#075985';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(19, 13);
        ctx.stroke();
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(18, 14);
        ctx.lineTo(22, 8);
        ctx.lineTo(25, 5);
        ctx.moveTo(21, 16);
        ctx.lineTo(26, 12);
        ctx.lineTo(29, 9);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(24, 8, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(22, 8);
        ctx.lineTo(24, 6);
        ctx.lineTo(23, 9);
        ctx.lineTo(26, 8);
        ctx.stroke();
        break;

      case 'spirit_wand':
        ctx.strokeStyle = '#831843';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(18, 14);
        ctx.stroke();
        ctx.fillStyle = 'rgba(244, 114, 182, 0.92)';
        for (const [cx, cy] of [
          [24, 6],
          [28, 10],
          [26, 15],
          [20, 13],
          [19, 8],
        ]) {
          ctx.beginPath();
          ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#db2777';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(24, 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;

      case 'red_wand':
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(19, 13);
        ctx.stroke();
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(16, 15);
        ctx.lineTo(23, 8);
        ctx.lineTo(30, 3);
        ctx.moveTo(19, 17);
        ctx.lineTo(27, 12);
        ctx.lineTo(29, 17);
        ctx.stroke();
        ctx.fillStyle = '#b91c1c';
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(24, 9, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(23, 7);
        ctx.quadraticCurveTo(24.5, 6, 26, 9);
        ctx.quadraticCurveTo(23, 10, 23, 7);
        ctx.fill();
        break;

      case 'blue_wand':
        ctx.strokeStyle = '#172554';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(19, 13);
        ctx.stroke();
        ctx.fillStyle = '#1d4ed8';
        ctx.beginPath();
        ctx.moveTo(17, 15);
        ctx.quadraticCurveTo(20, 10, 27, 7);
        ctx.quadraticCurveTo(25, 13, 22, 17);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.moveTo(20, 18);
        ctx.quadraticCurveTo(24, 16, 30, 14);
        ctx.quadraticCurveTo(27, 20, 21, 19);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#60a5fa';
        ctx.strokeStyle = '#dbeafe';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(24, 5);
        ctx.bezierCurveTo(26, 7, 28, 10, 27, 12);
        ctx.bezierCurveTo(25, 14, 22, 13, 22, 11);
        ctx.bezierCurveTo(22, 9, 24, 5, 24, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;

      case 'green_wand':
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(19, 13);
        ctx.stroke();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(21, 7, 3, 0, Math.PI * 2);
        ctx.arc(27, 7, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(21, 13, 3, 0, Math.PI * 2);
        ctx.arc(27, 13, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.arc(24, 10, 1.8, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'white_wand':
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(19, 13);
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(18, 12);
        ctx.bezierCurveTo(16, 8, 18, 5, 22, 5);
        ctx.bezierCurveTo(21, 8, 20, 11, 18, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(27, 15);
        ctx.bezierCurveTo(29, 11, 29, 7, 26, 7);
        ctx.bezierCurveTo(25, 10, 25, 13, 27, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(24, 4);
        ctx.lineTo(26, 8);
        ctx.lineTo(30, 10);
        ctx.lineTo(26, 12);
        ctx.lineTo(24, 16);
        ctx.lineTo(22, 12);
        ctx.lineTo(18, 10);
        ctx.lineTo(22, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;

      case 'black_wand':
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(19, 13);
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#7e22ce';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(18, 14);
        ctx.bezierCurveTo(20, 9, 24, 5, 30, 4);
        ctx.bezierCurveTo(27, 10, 25, 15, 19, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#581c87';
        ctx.beginPath();
        ctx.arc(22, 11, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(22, 11, 1.6, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'rainbow_shovel': {
        const staffGrad = this.createDynamicRainbowGradient(ctx, 6, 26, 18, 14, 0, 160);
        ctx.strokeStyle = staffGrad;
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(18, 14);
        ctx.stroke();

        const bladeGrad = this.createDynamicRainbowGradient(ctx, 16, 14, 30, 3, 120, 200);
        ctx.fillStyle = bladeGrad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(16, 14);
        ctx.lineTo(23, 6);
        ctx.lineTo(30, 3);
        ctx.lineTo(27, 12);
        ctx.lineTo(19, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(24, 7);
        ctx.lineTo(26, 10);
        ctx.lineTo(23, 12);
        ctx.lineTo(21, 9);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = this.getRainbowColor(180, 240);
        ctx.beginPath();
        ctx.arc(8, 24, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        break;
      }

      case 'peak_shovel':
        ctx.strokeStyle = '#881337';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(6, 26);
        ctx.lineTo(18, 14);
        ctx.stroke();
        ctx.fillStyle = '#f43f5e';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(16, 14);
        ctx.lineTo(22, 5);
        ctx.lineTo(29, 3);
        ctx.lineTo(27, 10);
        ctx.lineTo(18, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(23, 7);
        ctx.lineTo(25, 9);
        ctx.lineTo(23, 11);
        ctx.lineTo(21, 9);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(24, 2);
        ctx.lineTo(25, 4);
        ctx.lineTo(27, 5);
        ctx.lineTo(25, 6);
        ctx.lineTo(24, 8);
        ctx.lineTo(23, 6);
        ctx.lineTo(21, 5);
        ctx.lineTo(23, 4);
        ctx.closePath();
        ctx.fill();
        break;

      default:
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(7, 25);
        ctx.lineTo(20, 12);
        ctx.stroke();
        ctx.fillStyle = tool.primaryColor;
        ctx.strokeStyle = tool.accentColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(23, 9, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
    }

    ctx.restore();
  }

  private renderPlayerMask(
    ctx: CanvasRenderingContext2D,
    maskDef?: MaskDef,
  ) {
    if (!maskDef) {
      // Standard beekeeper mesh hood / visor eyes
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0.32, -0.14, 0.075, 0, Math.PI * 2);
      ctx.arc(0.32, 0.14, 0.075, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    ctx.save();
    // Exact 1:1 coordinate map of 32x32 MaskVisualIcon onto head front/crown
    ctx.translate(0.22, 0);
    ctx.rotate(-Math.PI / 2);
    ctx.scale(0.034, 0.034);
    ctx.translate(-16, -16);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const id = maskDef.id;
    switch (id) {
      case 'blue_mask':
        ctx.fillStyle = '#1d4ed8';
        ctx.beginPath();
        ctx.moveTo(5, 12);
        ctx.lineTo(8, 10);
        ctx.lineTo(8, 16);
        ctx.lineTo(5, 18);
        ctx.closePath();
        ctx.moveTo(27, 12);
        ctx.lineTo(24, 10);
        ctx.lineTo(24, 16);
        ctx.lineTo(27, 18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2563eb';
        ctx.strokeStyle = '#172554';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(7, 11);
        ctx.lineTo(11, 8);
        ctx.lineTo(21, 8);
        ctx.lineTo(25, 11);
        ctx.lineTo(24, 21);
        ctx.lineTo(16, 27);
        ctx.lineTo(8, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.roundRect(11, 13, 3.5, 2.5, 1);
        ctx.roundRect(17.5, 13, 3.5, 2.5, 1);
        ctx.fill();
        ctx.fillStyle = '#93c5fd';
        ctx.beginPath();
        ctx.moveTo(16, 8);
        ctx.lineTo(18, 11);
        ctx.lineTo(14, 11);
        ctx.closePath();
        ctx.fill();
        break;

      case 'red_mask':
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(6, 5);
        ctx.bezierCurveTo(7, 8, 8, 11, 9, 13);
        ctx.lineTo(8, 21);
        ctx.lineTo(16, 27);
        ctx.lineTo(24, 21);
        ctx.lineTo(23, 13);
        ctx.bezierCurveTo(24, 11, 25, 8, 26, 5);
        ctx.bezierCurveTo(24, 7, 22, 9, 20, 10);
        ctx.lineTo(12, 10);
        ctx.bezierCurveTo(10, 9, 8, 7, 6, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(10, 13);
        ctx.lineTo(14, 15);
        ctx.lineTo(11, 17);
        ctx.closePath();
        ctx.moveTo(22, 13);
        ctx.lineTo(18, 15);
        ctx.lineTo(21, 17);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(14, 21);
        ctx.lineTo(16, 23);
        ctx.lineTo(18, 21);
        ctx.stroke();
        break;

      case 'black_mask':
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#6b21a8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(5, 6);
        ctx.lineTo(9, 11);
        ctx.lineTo(7, 16);
        ctx.lineTo(9, 22);
        ctx.lineTo(16, 27);
        ctx.lineTo(23, 22);
        ctx.lineTo(25, 16);
        ctx.lineTo(23, 11);
        ctx.lineTo(27, 6);
        ctx.lineTo(21, 9);
        ctx.lineTo(16, 6);
        ctx.lineTo(11, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(10, 15);
        ctx.lineTo(14, 14);
        ctx.moveTo(22, 15);
        ctx.lineTo(18, 14);
        ctx.stroke();
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(16, 11, 1.5, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'green_mask':
        ctx.fillStyle = '#16a34a';
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(7, 6);
        ctx.bezierCurveTo(8, 9, 9, 11, 10, 12);
        ctx.lineTo(8, 20);
        ctx.lineTo(16, 26);
        ctx.lineTo(24, 20);
        ctx.lineTo(22, 12);
        ctx.bezierCurveTo(23, 11, 24, 9, 25, 6);
        ctx.bezierCurveTo(23, 7, 21, 8, 19, 9);
        ctx.lineTo(13, 9);
        ctx.bezierCurveTo(11, 8, 9, 7, 7, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.ellipse(12, 14.5, 2.2, 1.4, 0.15, 0, Math.PI * 2);
        ctx.ellipse(20, 14.5, 2.2, 1.4, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(16, 10);
        ctx.lineTo(16, 18);
        ctx.stroke();
        break;

      case 'white_mask':
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(11, 6);
        ctx.lineTo(13, 9);
        ctx.lineTo(16, 4);
        ctx.lineTo(19, 9);
        ctx.lineTo(21, 6);
        ctx.lineTo(21, 10);
        ctx.lineTo(11, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(9, 10);
        ctx.lineTo(23, 10);
        ctx.lineTo(24, 20);
        ctx.lineTo(16, 26);
        ctx.lineTo(8, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(12.5, 15, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(19.5, 15, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(16, 11);
        ctx.lineTo(17, 13);
        ctx.lineTo(19, 13.5);
        ctx.lineTo(17, 14);
        ctx.lineTo(16, 16);
        ctx.lineTo(15, 14);
        ctx.lineTo(13, 13.5);
        ctx.lineTo(15, 13);
        ctx.closePath();
        ctx.fill();
        break;

      case 'ocean_mask':
        ctx.fillStyle = '#0284c7';
        ctx.strokeStyle = '#082f49';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(6, 10);
        ctx.lineTo(10, 6);
        ctx.lineTo(22, 6);
        ctx.lineTo(26, 10);
        ctx.lineTo(24, 22);
        ctx.lineTo(16, 28);
        ctx.lineTo(8, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(10, 11);
        ctx.lineTo(16, 7);
        ctx.lineTo(22, 11);
        ctx.stroke();
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(10, 14);
        ctx.lineTo(14.5, 15.5);
        ctx.lineTo(11.5, 17.5);
        ctx.closePath();
        ctx.moveTo(22, 14);
        ctx.lineTo(17.5, 15.5);
        ctx.lineTo(20.5, 17.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(12, 21);
        ctx.quadraticCurveTo(16, 24, 20, 21);
        ctx.stroke();
        break;

      case 'demon_mask':
        ctx.fillStyle = '#991b1b';
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(5, 4);
        ctx.bezierCurveTo(7, 8, 8, 10, 9, 12);
        ctx.lineTo(7, 21);
        ctx.lineTo(16, 28);
        ctx.lineTo(25, 21);
        ctx.lineTo(23, 12);
        ctx.bezierCurveTo(24, 10, 25, 8, 27, 4);
        ctx.bezierCurveTo(24, 6, 22, 8, 19, 9);
        ctx.lineTo(13, 9);
        ctx.bezierCurveTo(10, 8, 8, 6, 5, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(10, 13);
        ctx.lineTo(14.5, 15.5);
        ctx.lineTo(11, 17.5);
        ctx.closePath();
        ctx.moveTo(22, 13);
        ctx.lineTo(17.5, 15.5);
        ctx.lineTo(21, 17.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fca5a5';
        ctx.beginPath();
        ctx.moveTo(13, 21);
        ctx.lineTo(16, 24);
        ctx.lineTo(19, 21);
        ctx.stroke();
        break;

      case 'ginger_mask':
        ctx.fillStyle = '#15803d';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(7, 7);
        ctx.lineTo(11, 5);
        ctx.lineTo(16, 8);
        ctx.lineTo(21, 5);
        ctx.lineTo(25, 7);
        ctx.lineTo(24, 21);
        ctx.lineTo(16, 27);
        ctx.lineTo(8, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#bef264';
        ctx.beginPath();
        ctx.arc(12, 14.5, 2.2, 0, Math.PI * 2);
        ctx.arc(20, 14.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(13, 20);
        ctx.lineTo(19, 20);
        ctx.stroke();
        break;

      case 'obsidian_mask':
        ctx.fillStyle = '#09090b';
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(5, 7);
        ctx.lineTo(10, 10);
        ctx.lineTo(16, 5);
        ctx.lineTo(22, 10);
        ctx.lineTo(27, 7);
        ctx.lineTo(24, 22);
        ctx.lineTo(16, 28);
        ctx.lineTo(8, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d8b4fe';
        ctx.beginPath();
        ctx.moveTo(10, 14);
        ctx.lineTo(14.5, 15);
        ctx.lineTo(11.5, 17);
        ctx.closePath();
        ctx.moveTo(22, 14);
        ctx.lineTo(17.5, 15);
        ctx.lineTo(20.5, 17);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#9333ea';
        ctx.beginPath();
        ctx.moveTo(16, 10);
        ctx.lineTo(18, 13);
        ctx.lineTo(16, 16);
        ctx.lineTo(14, 13);
        ctx.closePath();
        ctx.fill();
        break;

      case 'cloud_mask':
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(10, 8);
        ctx.lineTo(13, 5);
        ctx.lineTo(16, 3);
        ctx.lineTo(19, 5);
        ctx.lineTo(22, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(7, 11);
        ctx.quadraticCurveTo(7, 8, 11, 8);
        ctx.lineTo(21, 8);
        ctx.quadraticCurveTo(25, 8, 25, 11);
        ctx.lineTo(24, 21);
        ctx.lineTo(16, 27);
        ctx.lineTo(8, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.arc(12.5, 15, 2, 0, Math.PI * 2);
        ctx.arc(19.5, 15, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(13, 20.5);
        ctx.quadraticCurveTo(16, 22.5, 19, 20.5);
        ctx.stroke();
        break;

      case 'rainbow_mask': {
        ctx.fillStyle = this.getRainbowColor(180, 180, 65, 95);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(9, 8);
        ctx.lineTo(12.5, 4.5);
        ctx.lineTo(16, 2.5);
        ctx.lineTo(19.5, 4.5);
        ctx.lineTo(23, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const rbGrad = this.createDynamicRainbowGradient(ctx, 6, 8, 26, 28, 0, 180);
        ctx.fillStyle = rbGrad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(6, 10);
        ctx.lineTo(11, 8);
        ctx.lineTo(21, 8);
        ctx.lineTo(26, 10);
        ctx.lineTo(24, 22);
        ctx.lineTo(16, 28.5);
        ctx.lineTo(8, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(10.5, 14.5);
        ctx.lineTo(14.5, 15.5);
        ctx.lineTo(11.5, 17.5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(21.5, 14.5);
        ctx.lineTo(17.5, 15.5);
        ctx.lineTo(20.5, 17.5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(16, 10.5);
        ctx.lineTo(18, 13.5);
        ctx.lineTo(16, 16.5);
        ctx.lineTo(14, 13.5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(12.5, 21);
        ctx.quadraticCurveTo(16, 23.5, 19.5, 21);
        ctx.stroke();
        break;
      }

      default:
        ctx.fillStyle = maskDef.primaryColor;
        ctx.strokeStyle = maskDef.accentColor;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(8, 10);
        ctx.lineTo(24, 10);
        ctx.lineTo(24, 21);
        ctx.lineTo(16, 27);
        ctx.lineTo(8, 21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
    }

    ctx.restore();
  }

  private drawBee(ctx: CanvasRenderingContext2D, bee: Bee2D) {
    const sp = BEE_CATALOG[bee.owned.speciesId] ?? BEE_CATALOG.basic;
    const hover = Math.sin(this.elapsed * 6 + bee.hoverSeed) * 0.08;

    if (bee.state === 'gather' && bee.gatherOrbiting) {
      const fl = this.flowers[bee.targetFlowerIdx];
      if (fl) {
        const pct = Math.min(1, bee.gatherOrbitTimer / 4.5);
        ctx.save();
        ctx.translate(fl.x, fl.z);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.78)';
        ctx.lineWidth = 0.08;
        ctx.beginPath();
        ctx.arc(0, 0, 0.44, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(bee.x, bee.z + hover);

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 0.46 - hover, 0.3, 0.15, 0, 0, Math.PI * 2);
    ctx.fill();

    if (bee.tokenFlashTimer > 0) {
      const ft = bee.tokenFlashTimer / 0.65;
      ctx.save();
      ctx.globalAlpha = ft * 0.75;
      ctx.strokeStyle = bee.tokenFlashColor;
      ctx.lineWidth = 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, 0.64 + (1 - ft) * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (bee.owned.gifted) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 0.09;
      ctx.beginPath();
      ctx.arc(0, 0, 0.54, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.rotate(bee.angle);

    if (bee.dashTimer > 0) {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.88)';
      ctx.lineWidth = 0.14;
      ctx.beginPath();
      ctx.moveTo(-0.35, -0.16);
      ctx.lineTo(-1.35, -0.16);
      ctx.moveTo(-0.35, 0.16);
      ctx.lineTo(-1.35, 0.16);
      ctx.stroke();
    }

    if (sp.rarity === 'Rainbow') {
      const hue = (this.elapsed * 120) % 360;
      ctx.fillStyle = `hsla(${hue}, 95%, 65%, 0.34)`;
      ctx.beginPath();
      ctx.arc(0, 0, 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `hsla(${(hue + 90) % 360}, 95%, 70%, 0.9)`;
      ctx.lineWidth = 0.085;
      ctx.beginPath();
      ctx.arc(0, 0, 0.65, 0, Math.PI * 2);
      ctx.stroke();
    } else if (sp.rarity === 'Super') {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.34)';
      ctx.beginPath();
      ctx.arc(0, 0, 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.arc(0, 0, 0.62, 0, Math.PI * 2);
      ctx.stroke();
    } else if (sp.rarity === 'Mythic') {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
      ctx.beginPath();
      ctx.arc(0, 0, 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    if (sp.rarity === 'Rainbow') {
      const rGrad = this.createDynamicRainbowGradient(ctx, -0.38, -0.28, 0.38, 0.28, 0, 180);
      ctx.fillStyle = rGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.4, 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-0.18, -0.25, 0.1, 0.5);
      ctx.fillRect(0.02, -0.26, 0.1, 0.52);
    } else {
      if (sp.colorless) {
        ctx.globalAlpha = 0.72;
      }
      ctx.fillStyle = sp.bodyColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.38, 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = sp.stripeColor;
      ctx.fillRect(-0.18, -0.25, 0.11, 0.5);
      ctx.fillRect(0.02, -0.26, 0.1, 0.52);
    }

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0.24, -0.1, 0.06, 0, Math.PI * 2);
    ctx.arc(0.24, 0.1, 0.06, 0, Math.PI * 2);
    ctx.fill();

    const flap = Math.sin(bee.wingPhase) * 0.35;
    ctx.fillStyle = 'rgba(226, 243, 255, 0.78)';
    ctx.save();
    ctx.rotate(flap);
    ctx.beginPath();
    ctx.ellipse(-0.04, -0.34, 0.16, 0.28, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.rotate(-flap);
    ctx.beginPath();
    ctx.ellipse(-0.04, 0.34, 0.16, 0.28, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  private drawMinimap(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const size = w < 1100 ? 124 : 152;
    const pad = 16;
    const isCoarseTouch =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);
    const bottomReserve = isCoarseTouch ? 136 : pad;
    const mx = w - size - pad;
    const my = h - size - bottomReserve;

    if (!this.minimapBgCanvas) return;
    ctx.drawImage(this.minimapBgCanvas, mx, my, size, size);

    const px = mx + ((this.playerX - MINIMAP_MIN_X) / MINIMAP_SPAN_X) * size;
    const pz = my + ((this.playerZ - MINIMAP_MIN_Z) / MINIMAP_SPAN_Z) * size;

    ctx.save();
    ctx.translate(px, pz);
    ctx.rotate(this.playerAngle);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-2.5, 0);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private emitHudSnapshot() {
    const curField = this.getCurrentField();

    let nearby: NearbyInteractable | null = null;
    if (Math.hypot(this.playerX - CONVERT_PAD_POS.x, this.playerZ - CONVERT_PAD_POS.z) <= 4.6) {
      nearby = {
        type: 'hive',
        label: this.isConverting ? 'Bal Üretiliyor...' : '[E] Balı Dönüştür',
        sublabel:
          this.getTotalPollen() > 0
            ? 'Arıların bal üretiyor · Eşyalar’dan (📦) Jöle/Yumurta sürükle!'
            : 'Eşyalar’dan (📦) Yumurta, Jöle veya Bisküviyi peteğe sürükle!',
      };
    } else if (Math.hypot(this.playerX - BEAR_POS.x, this.playerZ - BEAR_POS.z) <= 5.0) {
      const allDone = !getQuestAt(this.saveState.questIndex);
      const accepted = Boolean(this.saveState.questAccepted) && !allDone;
      const ready = this.isActiveQuestComplete();
      nearby = {
        type: 'bear',
        label: '[E] Siyah Ayı ile Konuş',
        sublabel: allDone
          ? 'Tüm Siyah Ayı görevlerini (60/60) tamamladın!'
          : !accepted
            ? 'Yeni görev almak için Siyah Ayı ile konuş'
            : ready
              ? 'Görev tamamlandı! Ödülünü teslim al'
              : 'Aktif görev ilerlemesini konuş',
      };
    } else if (
      Math.hypot(this.playerX - HIGHLAND_NPC_POS.x, this.playerZ - HIGHLAND_NPC_POS.z) <= 5.0
    ) {
      const accepted = Boolean(this.saveState.highlandQuestAccepted);
      const completed = Boolean(this.saveState.highlandQuestCompleted);
      const ready = this.isHighlandQuestComplete();
      nearby = {
        type: 'highland_npc',
        label: '[E] Gezgin Arıcı ile Konuş',
        sublabel: completed
          ? 'Öne Takılan Çanta (1.5x Kapasite) ödülünü aldın!'
          : !accepted
            ? '15 Arı Bölgesi Özel Görevi · Ödül: Öne Takılan Çanta!'
            : ready
              ? '8 Tarla 1M tamamlandı! Öne Takılan Çantayı al!'
              : '15 Arı Bölgesine kadar her tarladan 1M polen topla',
      };
    } else if (
      Math.hypot(this.playerX - COLOR_BEE_POS.x, this.playerZ - COLOR_BEE_POS.z) <= 5.0
    ) {
      const chosen = this.saveState.colorBeeChosenColor ?? null;
      const completed = Boolean(chosen && isColorBeeColorDone(this.saveState, chosen));
      const step = chosen ? getColorBeeStepForColor(this.saveState, chosen) : 0;
      const blackBearDone = this.saveState.questIndex >= BLACK_BEAR_STORY_QUEST_COUNT;
      nearby = {
        type: 'color_bee',
        label: '[E] Color Bee ile Konuş',
        sublabel: completed
          ? this.saveState.rainbowTreeActivated
            ? 'Bu renk bitti! Gökkuşağı Ağacı açık olduğu için diğer renkleri seçebilirsin'
            : 'Renk Kalkanı ve kalıcı Kovan Boost aktif!'
          : !chosen
            ? !blackBearDone
              ? `Önce Siyah Ayı görevlerini bitir (${Math.min(this.saveState.questIndex, BLACK_BEAR_STORY_QUEST_COUNT)}/${BLACK_BEAR_STORY_QUEST_COUNT})`
              : '25 Arı Bölgesi · Kalıcı Kovan Rengi & 10 Görev Seç!'
            : `Görev ${step + 1}/10 · Saf Renk Poleni Topla`,
      };
    } else if (
      Math.hypot(this.playerX - COLOR_BEAR_POS.x, this.playerZ - COLOR_BEAR_POS.z) <= 5.0
    ) {
      const unlocked = Boolean(this.saveState.colorBeeCompleted);
      const activeColor = this.saveState.colorBearActiveColor ?? null;
      const stepIdx = activeColor
        ? Math.max(0, Math.floor(this.saveState.colorBearSteps?.[activeColor] ?? 0))
        : 0;
      const colorDef = activeColor ? HIVE_COLOR_CATALOG.find((c) => c.id === activeColor) : null;
      const ready = isColorBearQuestReady(this.saveState);
      nearby = {
        type: 'color_bear',
        label: '[E] Color Bear ile Konuş (30 Arı Bölgesi)',
        sublabel: !unlocked
          ? 'Kilitli: Önce Color Bee görevlerini (10/10) bitir!'
          : !activeColor
            ? 'Seçtiğin renk için 44 görev! (Diğer renkler Gökkuşağı Ağacından açılır)'
            : stepIdx >= COLOR_BEAR_QUEST_COUNT
              ? this.saveState.rainbowTreeActivated
                ? `${colorDef?.name ?? activeColor} (44/44) Tamamlandı! Başka renk seçebilirsin`
                : `${colorDef?.name ?? activeColor} (44/44) Tamamlandı! Diğer renkler için Gökkuşağı Ağacını aç`
              : ready
                ? `${colorDef?.label ?? activeColor} Görev ${stepIdx + 1}/44 Hazır! Ödülünü al`
                : `${colorDef?.label ?? activeColor} · Görev ${stepIdx + 1}/${COLOR_BEAR_QUEST_COUNT}`,
      };
    } else if (
      Math.hypot(this.playerX - RAINBOW_TREE_POS.x, this.playerZ - RAINBOW_TREE_POS.z) <= 5.6
    ) {
      const activated = Boolean(this.saveState.rainbowTreeActivated);
      const hasRainbowBee = this.saveState.bees.some((b) => b.speciesId === 'rainbow');
      const allDone =
        areAllColorBeeColorsCompleted(this.saveState) &&
        areAnyColorBearColorsCompleted(this.saveState);
      nearby = {
        type: 'rainbow_tree',
        label: '[E] Gökkuşağı Ağacı Dükkanı (Rainbow Tree Shop)',
        sublabel: !activated
          ? 'Çalıştır: 40 Arı, 10 ★ Star Bee, 99.9T Bal · Mağaza: Rainbow Bee & Tüm Rainbow Ekipmanlar'
          : hasRainbowBee
            ? 'Gökkuşağı Ağacı Aktif · Rainbow Shovel, Bag, Boots, Jumper & Mask'
            : allDone
              ? 'Rainbow Bee (100T Bal) ve Tüm Rainbow Ekipmanlar seni bekliyor!'
              : 'Aktif! Rainbow Bee & Tüm Rainbow Ekipmanlar Dükkanını Aç',
      };
    } else {
      const shop = this.findNearestShop();
      if (shop) {
        nearby = {
          type: 'shop',
          label: `[E] ${shop.name}`,
          sublabel: shop.subtitle,
          shopTab: shop.tab,
        };
      } else {
        for (const g of ZONE_GATES) {
          if (
            this.saveState.bees.length < g.req &&
            Math.hypot(this.playerX - g.x, this.playerZ - g.z) < 5.5
          ) {
            nearby = {
              type: 'gate',
              label: `${g.label} Kilitli`,
              sublabel: `Bu bölgeye geçmek için ${g.req - this.saveState.bees.length} arı daha gerekli`,
            };
            break;
          }
        }
      }
    }

    const now = performance.now();
    const activeBuffs: ActiveBuff[] = [];
    for (const [key, b] of this.buffs.entries()) {
      if (b.expiresAt <= now) {
        this.buffs.delete(key);
      } else {
        activeBuffs.push({ ...b });
      }
    }
    if (this.isPlayerInsideCloud()) {
      const maxExp = this.activeClouds.reduce(
        (acc, c) =>
          c.expiresAt > now && Math.hypot(this.playerX - c.x, this.playerZ - c.z) <= c.radius
            ? Math.max(acc, c.expiresAt)
            : acc,
        now + 1000,
      );
      activeBuffs.push({
        id: 'cloud_instant',
        label: 'Bulut (%100 Dönüşüm)',
        color: '#38bdf8',
        stacks: 1,
        maxStacks: 1,
        expiresAt: maxExp,
      });
    }

    let bugStatus: BugStatus | null = null;
    if (curField) {
      const fieldBugs = this.bugs.filter((b) => b.fieldIdx === curField.index);
      if (fieldBugs.length > 0) {
        const aliveList = fieldBugs.filter((b) => b.alive);
        const primary = aliveList[0] ?? fieldBugs[0];
        const minRespawn = Math.min(...fieldBugs.map((b) => b.respawnTimer));
        const iceActive = this.getBuffMultiplier('ice_token') > 0;
        const baseDmg = primary.level * 5;
        bugStatus = {
          id: primary.id,
          name: primary.name,
          level: primary.level,
          damage: iceActive ? Math.max(1, Math.round(baseDmg * 0.7)) : baseDmg,
          hp: aliveList.reduce((acc, b) => acc + b.hp, 0),
          maxHp: fieldBugs.reduce((acc, b) => acc + b.maxHp, 0),
          alive: aliveList.length > 0,
          aliveCount: aliveList.length,
          totalCount: fieldBugs.length,
          respawnIn: Math.max(1, Math.ceil(minRespawn)),
        };
      }
    }

    this.callbacks.onHudTick({
      currentField: curField?.field ?? null,
      nearby,
      converting: this.isConverting,
      buffs: activeBuffs,
      bugStatus,
      playerHp: Math.ceil(this.playerHp),
      playerMaxHp: this.playerMaxHp,
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    this.flushBatches();
    this.cleanupFns.forEach((fn) => fn());
    if (this.canvas.parentNode === this.container) {
      this.container.removeChild(this.canvas);
    }
  }
}
