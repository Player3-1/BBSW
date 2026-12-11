export type PollenColor = 'white' | 'red' | 'blue' | 'black' | 'green';

export type PollenCounts = Record<PollenColor, number>;

export type BeeRarity = 'Basic' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Super' | 'Rainbow';

export type ShopTier = 'noob' | 'pro' | 'advanced' | 'master' | 'wand' | 'peak';

export type TokenType =
  | 'red_boost'
  | 'blue_boost'
  | 'white_boost'
  | 'black_boost'
  | 'green_boost'
  | 'attack_boost'
  | 'focus'
  | 'melody'
  | 'zap'
  | 'eye'
  | 'dash'
  | 'bomb'
  | 'dino_love'
  | 'ice_token'
  | 'dark_token'
  | 'hallucination'
  | 'gama'
  | 'demon_token'
  | 'flower_token'
  | 'demon_bomb'
  | 'flower_ulti'
  | 'rainbow_token'
  | 'rainbow_bomb'
  | 'cloud_token'
  | 'tsunami_token';

export const TOKEN_DETAILS: Record<
  TokenType,
  { name: string; symbol: string; bg: string; fg?: string; effect: string }
> = {
  red_boost: {
    name: 'Red Boost',
    symbol: '▲',
    bg: '#e11d48',
    effect: '+%16 Kırmızı Polen (10 sn, maks. 10x stack)',
  },
  blue_boost: {
    name: 'Blue Boost',
    symbol: '▲',
    bg: '#0284c7',
    effect: '+%16 Mavi Polen (10 sn, maks. 10x stack)',
  },
  white_boost: {
    name: 'White Boost',
    symbol: '▲',
    bg: '#e2e8f0',
    fg: '#0f172a',
    effect: '+%16 Beyaz Polen (10 sn, maks. 10x stack)',
  },
  black_boost: {
    name: 'Black Boost',
    symbol: '▲',
    bg: '#18181b',
    fg: '#c084fc',
    effect: '+%16 Siyah Polen (10 sn, maks. 10x stack)',
  },
  green_boost: {
    name: 'Green Boost',
    symbol: '▲',
    bg: '#16a34a',
    effect: '+%16 Yeşil Polen (10 sn, maks. 10x stack)',
  },
  attack_boost: {
    name: 'Attack Boost',
    symbol: '⚔',
    bg: '#dc2626',
    effect: '+1 Arı Saldırısı (20 sn, maks. 5x stack)',
  },
  focus: {
    name: 'Focus',
    symbol: '◎',
    bg: '#10b981',
    effect: '+%5 Kritik Şans (25 sn, maks. 20x stack)',
  },
  melody: {
    name: 'Melody',
    symbol: '♫',
    bg: '#9333ea',
    effect: '+%100 Kritik Hasar (30 sn)',
  },
  zap: {
    name: 'Zap',
    symbol: '⚡',
    bg: '#eab308',
    fg: '#0f172a',
    effect: 'Alandaki tüm aktif tokenleri anında toplar',
  },
  eye: {
    name: 'Eye Token',
    symbol: '◉',
    bg: '#0ea5e9',
    effect: 'Tüm polenleri x1.3 katlar (15 sn, maks. 4x stack)',
  },
  dash: {
    name: 'Dash Token',
    symbol: '»',
    bg: '#06b6d4',
    fg: '#ffffff',
    effect: 'Arı tarlada ileri atılıp hat üzerindeki çiçeklerden %50 polen toplar',
  },
  bomb: {
    name: 'Bomb Token',
    symbol: '💣',
    bg: '#f97316',
    fg: '#0f172a',
    effect: '4×4 çiçek alanında patlama oluşturur, polenlerin %35’ini (seviye başı +%3) toplar',
  },
  dino_love: {
    name: 'Dino Love',
    symbol: '🦖',
    bg: '#16a34a',
    fg: '#fef08a',
    effect: 'Stacklenemez. 30 sn boyunca +%25 Yeşil Polen ve +%10 Tüm Polen verir',
  },
  ice_token: {
    name: 'Ice Token',
    symbol: '❄️',
    bg: '#0ea5e9',
    fg: '#f8fafc',
    effect: '15 sn boyunca +%33 Mavi & Beyaz Polen verir; yakındaki mob hasarını ve hızını %30 düşürür',
  },
  dark_token: {
    name: 'Dark Token',
    symbol: '🌑',
    bg: '#18181b',
    fg: '#d8b4fe',
    effect: '12 sn boyunca +%50 Siyah Polen ve +%12 Anında Dönüşüm verir',
  },
  hallucination: {
    name: 'Hallucination Token',
    symbol: '🌀',
    bg: '#9333ea',
    fg: '#f5d0fe',
    effect: '14 sn (★25 sn) boyunca polenin %50’si bala dönüşür, +%50 Polen verir ve token süresi 2x yavaş azalır',
  },
  gama: {
    name: 'Gama Token',
    symbol: '⚡',
    bg: '#7e22ce',
    fg: '#fef08a',
    effect: 'TV Bee baktığı yöne mor ışık saçar ve alandaki TÜM çiçek polenlerini anında toplar',
  },
  demon_token: {
    name: 'Demon Token',
    symbol: '🔥',
    bg: '#dc2626',
    fg: '#fef08a',
    effect: '17 sn boyunca moblara %5/sn yanma efekti uygular, tüm arıların hasarını +%50 ve kırmızı poleni +%75 artırır',
  },
  demon_bomb: {
    name: 'Demon Bomb',
    symbol: '💥',
    bg: '#dc2626',
    fg: '#fef08a',
    effect: '6×6 alandaki polenlerin %50’sini (seviye başı +%2) toplar; kırmızı polenleri %100 patlatır',
  },
  flower_token: {
    name: 'Flower Boost',
    symbol: '🌸',
    bg: '#ec4899',
    fg: '#fdf2f8',
    effect: '11 sn boyunca çiçeklerden +%50 fazla polen ve ekipmandan 2x polen kazancı sağlar',
  },
  flower_ulti: {
    name: 'Flower Ulti',
    symbol: '🌺',
    bg: '#db2777',
    fg: '#fef08a',
    effect: 'Tarladaki TÜM çiçeklerde patlama yaratır ve hepsinden %30 polen toplar',
  },
  rainbow_token: {
    name: 'Rainbow Token',
    symbol: '🌈',
    bg: '#ec4899',
    fg: '#fef08a',
    effect: 'Stacklenemez. 15 sn boyunca %100 Anında Dönüşüm ve +%100 Tüm Polen verir (35 sn CD)',
  },
  rainbow_bomb: {
    name: 'Rainbow Bomb',
    symbol: '☄️',
    bg: '#8b5cf6',
    fg: '#fef08a',
    effect: 'Gökyüzünden 4×4 alana 3 gökkuşağı bombası düşer ve düştüğü yerdeki TÜM polenleri toplar (20 sn CD)',
  },
  cloud_token: {
    name: 'Cloud Token',
    symbol: '☁️',
    bg: '#38bdf8',
    fg: '#f8fafc',
    effect: '11 sn duran bir bulut çıkartır; bulutun içinde kalarak toplarken %100 Anında Dönüşüm sağlar (35 sn CD)',
  },
  tsunami_token: {
    name: 'Tsunami Token',
    symbol: '🌊',
    bg: '#0284c7',
    fg: '#e0f2fe',
    effect: 'Tarladaki çiçekleri büyüten güçlü bir tsunami dalgası gönderir',
  },
};

export type HiveDraggableItem =
  | 'basicEgg'
  | 'silverEgg'
  | 'goldEgg'
  | 'diamondEgg'
  | 'superEgg'
  | 'royalJelly'
  | 'treat'
  | 'starTreat'
  | 'redberry'
  | 'blueberry'
  | 'blackberry'
  | 'whiteberry'
  | 'greenberry';

export type BerryFeedKind = 'redberry' | 'blueberry' | 'blackberry' | 'whiteberry' | 'greenberry';

const FAVORITE_BERRY_SPECIES: Record<BerryFeedKind, string[]> = {
  redberry: ['red', 'spicey'],
  blueberry: ['blue', 'ice', 'tsunami_bee'],
  blackberry: ['dash', 'blax', 'vordoculus', 'darkness'],
  whiteberry: ['white', 'music', 'eye', 'wooo', 'bomber', 'flower', 'cloud_bee'],
  greenberry: ['green', 'greenbutch', 'dino'],
};

const CUSTOM_BERRY_GIFTED_ODDS: Record<string, { berry: BerryFeedKind; chance: number } | 'star_treat_only'> = {
  basic: 'star_treat_only',
  red: { berry: 'redberry', chance: 0.0097 },
  blue: { berry: 'blueberry', chance: 0.01 },
  green: { berry: 'greenberry', chance: 0.0093 },
  white: { berry: 'whiteberry', chance: 0.0113 },
  greenbutch: { berry: 'greenberry', chance: 0.0053 },
  dash: { berry: 'blackberry', chance: 0.0073 },
  blax: { berry: 'blackberry', chance: 0.0033 },
  music: { berry: 'whiteberry', chance: 0.013 },
  attacker: 'star_treat_only',
  vordoculus: { berry: 'blackberry', chance: 0.0041 },
  spicey: { berry: 'redberry', chance: 0.0006 },
  eye: { berry: 'whiteberry', chance: 0.0006 },
  wooo: { berry: 'whiteberry', chance: 0.0006 },
  honey: 'star_treat_only',
  bomber: { berry: 'whiteberry', chance: 0.006 },
  dino: { berry: 'greenberry', chance: 0.0009 },
  ice: { berry: 'blueberry', chance: 0.00023 },
  darkness: { berry: 'blackberry', chance: 0.00008 },
  tv: 'star_treat_only',
  demon: 'star_treat_only',
  flower: { berry: 'whiteberry', chance: 0.0006 },
  cloud_bee: { berry: 'whiteberry', chance: 0.0045 },
  tsunami_bee: { berry: 'blueberry', chance: 0.006 },
  rainbow: 'star_treat_only',
};

export function getBerryFeedReward(
  berry: BerryFeedKind,
  speciesId: string,
): { xpPerBerry: number; giftedChance: number; favorite: boolean } {
  const favorite = FAVORITE_BERRY_SPECIES[berry]?.includes(speciesId) ?? false;
  const custom = CUSTOM_BERRY_GIFTED_ODDS[speciesId];
  if (custom === 'star_treat_only') {
    return { xpPerBerry: 20, giftedChance: 0, favorite: false };
  }
  if (custom) {
    return {
      xpPerBerry: custom.berry === berry ? 35 : 20,
      giftedChance: custom.berry === berry ? custom.chance : 0,
      favorite: custom.berry === berry,
    };
  }
  return {
    xpPerBerry: favorite ? 35 : 20,
    giftedChance: favorite ? 0.015 : 0.005,
    favorite,
  };
}

export type GiftedBonusEffect = {
  type:
    | 'white_pollen'
    | 'red_pollen'
    | 'blue_pollen'
    | 'black_pollen'
    | 'green_pollen'
    | 'all_pollen'
    | 'instant_convert'
    | 'red_instant_convert'
    | 'blue_instant_convert'
    | 'green_instant_convert'
    | 'white_instant_convert'
    | 'black_instant_convert'
    | 'convert_rate'
    | 'convert_rate_mult'
    | 'bee_speed'
    | 'attack'
    | 'attack_mult'
    | 'crit_chance'
    | 'crit_damage'
    | 'treat_xp'
    | 'bomb_power'
    | 'dino_love_cd'
    | 'capacity'
    | 'black_boost_upgrade'
    | 'tv_mastery'
    | 'flower_boost'
    | 'tsunami_power';
  value: number;
};

export interface BeeSpecies {
  id: string;
  name: string;
  rarity: BeeRarity;
  bodyColor: string;
  stripeColor: string;
  wingTint: string;
  colorless?: boolean;
  starTreatRequired?: boolean;
  maxCount?: number;
  gatherAmount: number;
  convertAmount: number; // Lv.1 Bal / saniye
  speed: number;
  attack: number; // Lv.1 Saldırı
  maxEnergy: number;
  tokens: TokenType[];
  abilityLabel: string;
  giftedBonusLabel: string;
  giftedBonus: GiftedBonusEffect;
  secondaryGiftedBonus?: GiftedBonusEffect;
  description: string;
}

export interface OwnedBee {
  uid: string;
  slotIndex: number;
  speciesId: string;
  level: number;
  xp: number;
  gifted?: boolean;
}

export type BerryInventoryKey =
  | 'redberries'
  | 'blueberries'
  | 'blackberries'
  | 'whiteberries'
  | 'greenberries';

export type BootMaterialKey = 'treats' | 'royalJellies' | BerryInventoryKey;

export interface ToolDef {
  id: string;
  name: string;
  shopTier: ShopTier;
  price: number;
  materials?: Partial<Record<BootMaterialKey, number>>;
  materialLabel?: string;
  maxFlowers: number;
  pollenPerFlower: number;
  flowerPollenPct?: number;
  flowerOutputMult?: number;
  radius: number;
  cooldown: number;
  specialStrikeEvery?: number;
  specialMaxFlowers?: number;
  specialFlowerPollenPct?: number;
  eggs?: {
    superEggs?: number;
    diamondEggs?: number;
    goldEggs?: number;
    starTreats?: number;
  };
  bonuses?: {
    allPollen?: number;
    redPollen?: number;
    bluePollen?: number;
    greenPollen?: number;
    whitePollen?: number;
    blackPollen?: number;
  };
  shopTab?: 'masks' | 'peak' | 'rainbow_tree';
  primaryColor: string;
  accentColor: string;
  description: string;
}

export interface BagDef {
  id: string;
  name: string;
  shopTier: ShopTier;
  price: number;
  materials?: Partial<Record<BootMaterialKey, number>>;
  materialLabel?: string;
  capacity: number;
  instantConvert?: number;
  bonuses?: {
    allPollen?: number;
    backpack?: number;
    critChanceBonus?: number;
  };
  shopTab?: 'masks' | 'peak' | 'rainbow_tree';
  primaryColor: string;
  accentColor: string;
  description: string;
}

export interface JumperDef {
  id: string;
  name: string;
  shopTier?: ShopTier;
  shopTab?: 'masks' | 'peak' | 'rainbow_tree';
  price: number;
  materials?: Partial<Record<string, number>>;
  materialLabel?: string;
  speedBonus?: number;
  jumpPollenPct?: number;
  bonuses: {
    allPollen?: number;
    backpack?: number;
    capacityMult?: number;
    critDamageBonus?: number;
    critChanceBonus?: number;
    beeGatherMult?: number;
  };
  color: string;
  description: string;
}

export interface BootsDef {
  id: string;
  name: string;
  shopTier: ShopTier;
  price: number;
  materials?: Partial<Record<BootMaterialKey, number>>;
  materialLabel?: string;
  speedBonus: number;
  jumpPollenPct?: number;
  bonuses: {
    allPollen?: number;
    redPollen?: number;
    bluePollen?: number;
    greenPollen?: number;
    whitePollen?: number;
    blackPollen?: number;
    backpack?: number;
    critDamageBonus?: number;
    critChanceBonus?: number;
    capacityMult?: number;
    beeGatherMult?: number;
  };
  color: string;
  shopTab?: 'masks' | 'peak' | 'rainbow_tree';
  description: string;
}

export interface MaskDef {
  id: string;
  name: string;
  shopTab?: 'masks' | 'peak' | 'rainbow_tree';
  priceHoney: number;
  berries: Partial<Record<BerryInventoryKey, number>>;
  treats?: number;
  royalJellies?: number;
  eggs?: {
    superEggs?: number;
    diamondEggs?: number;
    goldEggs?: number;
  };
  requireRainbowBee?: boolean;
  berryLabel: string;
  primaryColor: string;
  accentColor: string;
  bonuses: {
    allPollen?: number;
    redPollen?: number;
    bluePollen?: number;
    blackPollen?: number;
    whitePollen?: number;
    greenPollen?: number;
    capacityMult?: number;
    damageMult?: number;
    walkSpeedMult?: number;
    critChanceMult?: number;
    critDamageMult?: number;
    critChanceBonus?: number;
    critDamageBonus?: number;
    instantConvert?: number;
    rainbowBeeDamageMult?: number;
    rainbowBeeConvertMult?: number;
    luckMult?: number;
    toolPollenMult?: number;
    backpack?: number;
  };
  description: string;
}

export type MobType =
  | 'ladybug'
  | 'spider'
  | 'larva'
  | 'bird'
  | 'forest_dwarf'
  | 'fish_beetle'
  | 'cloud_monster'
  | 'vine_monster'
  | 'orchid_bird';

export interface DensityWeight {
  level: number;
  weight: number;
}

export interface FieldMobDef {
  type: MobType;
  name: string;
  count: number;
  level: number;
  hp: number;
  respawnSeconds: number;
  drops: {
    berryKind?: 'redberry' | 'whiteberry' | 'greenberry' | 'blueberry' | 'blackberry';
    berryMin: number;
    berryMax: number;
    extraBerryKind?: 'redberry' | 'whiteberry' | 'greenberry' | 'blueberry' | 'blackberry';
    extraBerryMin?: number;
    extraBerryMax?: number;
    treatMin: number;
    treatMax: number;
    starTreatChance?: number;
    silverEggChance?: number;
    goldEggChance?: number;
    diamondEggChance?: number;
    dwarfBoostMs?: number;
  };
}

export interface FieldDef {
  id: string;
  name: string;
  subtitle: string;
  centerX: number;
  centerZ: number;
  width: number;
  depth: number;
  weights: PollenCounts;
  densityWeights: DensityWeight[];
  pollenMultiplier: number;
  requiredBees: number;
  accentColor: string;
  mob?: FieldMobDef;
}

export interface QuestObjective {
  id: string;
  label: string;
  type:
    | 'pollen_total'
    | 'pollen_field'
    | 'pollen_color'
    | 'convert_honey'
    | 'defeat_bug'
    | 'own_bees'
    | 'collect_tokens';
  targetKey?: string;
  required: number;
}

export interface QuestDef {
  id: string;
  title: string;
  giver: string;
  dialogue: string;
  introLines: string[];
  completionText: string;
  completionLines: string[];
  objectives: QuestObjective[];
  rewards: {
    honey?: number;
    basicEggs?: number;
    silverEggs?: number;
    goldEggs?: number;
    diamondEggs?: number;
    superEggs?: number;
    royalJellies?: number;
    treats?: number;
    starTreats?: number;
    tickets?: number;
  };
}

export interface BadgeDef {
  id: string;
  name: string;
  statKey: 'totalPollenCollected' | 'totalHoneyEarned' | 'bugsDefeated' | 'tokensCollected';
  tiers: number[];
  tierNames: string[];
  bonusType: 'pollen' | 'capacity' | 'convert' | 'attack';
  bonusPerTier: number;
  bonusLabel: string;
}

export interface ActiveBuff {
  id: string;
  label: string;
  color: string;
  stacks: number;
  maxStacks: number;
  expiresAt: number;
}

export interface FloatingPopup {
  id: number;
  text: string;
  color: string;
  x: number;
  y: number;
}

export interface LootLogEntry {
  id: number;
  icon: string;
  text: string;
  color: string;
}

export type ShopTabId =
  | ShopTier
  | 'dispenser'
  | 'boots'
  | 'masks'
  | 'potions'
  | 'hive_selecter'
  | 'tickets'
  | 'slot_machine'
  | 'instant_converter'
  | 'berry_machine';

export type HiveColorId = 'blue' | 'red' | 'green' | 'white' | 'black';

export const HIVE_COLOR_CHANGE_TICKETS = 250;

export interface HiveColorDef {
  id: HiveColorId;
  name: string;
  label: string;
  bonusLabel: string;
  primaryColor: string;
  secondaryColor: string;
  deckOuter: string;
  deckInner: string;
  chassisOuter: string;
  chassisInner: string;
  roofCap: string;
  roofHighlight: string;
  emptyCell: string;
  unlockedBorder: string;
}

export const HIVE_COLOR_CATALOG: HiveColorDef[] = [
  {
    id: 'blue',
    name: 'Blue Hive',
    label: 'Blue (Mavi)',
    bonusLabel: '+%50 Blue Polen · +%20 Depolama',
    primaryColor: '#2563eb',
    secondaryColor: '#38bdf8',
    deckOuter: '#1e3a8a',
    deckInner: '#1d4ed8',
    chassisOuter: '#0f172a',
    chassisInner: '#1e40af',
    roofCap: '#38bdf8',
    roofHighlight: '#e0f2fe',
    emptyCell: '#172554',
    unlockedBorder: '#60a5fa',
  },
  {
    id: 'red',
    name: 'Red Hive',
    label: 'Red (Kırmızı)',
    bonusLabel: '+%50 Red Polen · +%30 Hasar',
    primaryColor: '#dc2626',
    secondaryColor: '#fb7185',
    deckOuter: '#7f1d1d',
    deckInner: '#991b1b',
    chassisOuter: '#450a0a',
    chassisInner: '#b91c1c',
    roofCap: '#fb7185',
    roofHighlight: '#ffe4e6',
    emptyCell: '#7f1d1d',
    unlockedBorder: '#f87171',
  },
  {
    id: 'green',
    name: 'Green Hive',
    label: 'Green (Yeşil)',
    bonusLabel: '+%50 Green Polen · +%15 Şans (Luck)',
    primaryColor: '#16a34a',
    secondaryColor: '#4ade80',
    deckOuter: '#14532d',
    deckInner: '#166534',
    chassisOuter: '#052e16',
    chassisInner: '#15803d',
    roofCap: '#4ade80',
    roofHighlight: '#dcfce7',
    emptyCell: '#14532d',
    unlockedBorder: '#4ade80',
  },
  {
    id: 'white',
    name: 'White Hive',
    label: 'White (Beyaz)',
    bonusLabel: '+%50 White Polen · +%10 Anında Dönüşüm',
    primaryColor: '#e2e8f0',
    secondaryColor: '#ffffff',
    deckOuter: '#64748b',
    deckInner: '#94a3b8',
    chassisOuter: '#334155',
    chassisInner: '#cbd5e1',
    roofCap: '#f8fafc',
    roofHighlight: '#ffffff',
    emptyCell: '#94a3b8',
    unlockedBorder: '#ffffff',
  },
  {
    id: 'black',
    name: 'Black Hive',
    label: 'Black (Siyah)',
    bonusLabel: '+%50 Black Polen · +%20 Eşya Poleni',
    primaryColor: '#18181b',
    secondaryColor: '#a855f7',
    deckOuter: '#09090b',
    deckInner: '#27272a',
    chassisOuter: '#09090b',
    chassisInner: '#18181b',
    roofCap: '#7e22ce',
    roofHighlight: '#e9d5ff',
    emptyCell: '#27272a',
    unlockedBorder: '#c084fc',
  },
];

export type PotionInventoryKey =
  | 'redPotions'
  | 'bluePotions'
  | 'blackPotions'
  | 'whitePotions'
  | 'greenPotions'
  | 'superPotions';

export interface PotionDef {
  id: 'red_potion' | 'blue_potion' | 'black_potion' | 'white_potion' | 'green_potion' | 'super_potion';
  invKey: PotionInventoryKey;
  buffId: string;
  color: PollenColor | 'rainbow';
  name: string;
  colorLabel: string;
  berryKey?: BerryInventoryKey;
  berryLabel?: string;
  berryCount: number;
  royalJellyCount: number;
  durationMs: number;
  pollenMult: number;
  capacityMult?: number;
  primaryColor: string;
  accentColor: string;
  description: string;
  isSuper?: boolean;
}

export interface WorldShopDef {
  id:
    | 'noob'
    | 'pro'
    | 'advanced'
    | 'master'
    | 'dispenser'
    | 'masks'
    | 'boots'
    | 'wand'
    | 'potions'
    | 'hive_selecter'
    | 'slot_machine'
    | 'instant_converter'
    | 'peak'
    | 'berry_machine';
  tab: ShopTabId;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  requiredBees: number;
  primaryColor: string;
  accentColor: string;
}

export interface NearbyInteractable {
  type:
    | 'hive'
    | 'bear'
    | 'highland_npc'
    | 'color_bee'
    | 'color_bear'
    | 'rainbow_tree'
    | 'slot_machine'
    | 'instant_converter'
    | 'shop'
    | 'gate';
  label: string;
  sublabel?: string;
  shopTab?: ShopTabId;
}

export interface BugStatus {
  id: string;
  name: string;
  level: number;
  damage: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  aliveCount: number;
  totalCount: number;
  respawnIn: number;
}

export interface AutoJellySettings {
  untilSuper: boolean;
  untilMythic: boolean;
  untilLegendary: boolean;
  untilEpic: boolean;
  untilBeeType: boolean;
  targetBeeSpeciesId: string;
}

export const DEFAULT_AUTO_JELLY_SETTINGS: AutoJellySettings = {
  untilSuper: false,
  untilMythic: false,
  untilLegendary: false,
  untilEpic: false,
  untilBeeType: false,
  targetBeeSpeciesId: 'red',
};

export interface SaveState {
  honey: number;
  totalHoneyEarned: number;
  pollen: PollenCounts;
  toolId: string;
  bagId: string;
  bootsId: string | null;
  jumperId: string | null;
  maskId: string | null;
  ownedTools: string[];
  ownedBags: string[];
  ownedBoots: string[];
  ownedJumpers: string[];
  ownedMasks: string[];
  unlockedSlots: number;
  bees: OwnedBee[];
  inventory: {
    basicEggs: number;
    silverEggs: number;
    goldEggs: number;
    diamondEggs: number;
    superEggs: number;
    royalJellies: number;
    treats: number;
    starTreats: number;
    tickets: number;
    redberries: number;
    blueberries: number;
    blackberries: number;
    whiteberries: number;
    greenberries: number;
    redPotions: number;
    bluePotions: number;
    blackPotions: number;
    whitePotions: number;
    greenPotions: number;
    superPotions: number;
    instantConverters: number;
  };
  eggsBoughtCount: number;
  jelliesBoughtCount: number;
  treatsBoughtCount: number;
  instantConvertersCraftedCount?: number;
  questIndex: number;
  questAccepted: boolean;
  questProgress: Record<string, number>;
  completedQuestIds: string[];
  hiveUpgradeLevel?: number;
  peakShovelLevel?: number;
  peakShovelXp?: number;
  rainbowShovelLevel?: number;
  rainbowShovelXp?: number;
  highlandQuestAccepted?: boolean;
  highlandQuestCompleted?: boolean;
  highlandQuestProgress?: Record<string, number>;
  hasFrontPouch?: boolean;
  autoJelly?: AutoJellySettings;
  autoConverter?: boolean;
  hiveColor?: HiveColorId | null;
  colorBeeChosenColor?: HiveColorId | null;
  colorBeeQuestStep?: number;
  colorBeeProgress?: number;
  colorBeeCompleted?: boolean;
  colorBeeStepsByColor?: Partial<Record<HiveColorId, number>>;
  colorBeeProgressByColor?: Partial<Record<HiveColorId, number>>;
  colorBeeCompletedColors?: HiveColorId[];
  colorBearActiveColor?: HiveColorId | null;
  colorBearSteps?: Partial<Record<HiveColorId, number>>;
  colorBearProgressByColor?: Partial<Record<HiveColorId, Record<string, number>>>;
  colorBearCompletedColors?: HiveColorId[];
  rainbowTreeActivated?: boolean;
  stats: {
    totalPollenCollected: number;
    bugsDefeated: number;
    tokensCollected: number;
  };
}

export const BEE_CATALOG: Record<string, BeeSpecies> = {
  basic: {
    id: 'basic',
    name: 'Basic Bee',
    rarity: 'Basic',
    bodyColor: '#facc15',
    stripeColor: '#1c1917',
    wingTint: '#e2f3ff',
    gatherAmount: 8,
    convertAmount: 10,
    speed: 12.5,
    attack: 1,
    maxEnergy: 22,
    tokens: [],
    abilityLabel: 'Token Yok',
    giftedBonusLabel: '+%25 Tüm Polen',
    giftedBonus: { type: 'all_pollen', value: 0.25 },
    description: 'Başlangıç arısı. 10 bal/sn, 1 Saldırı. Token üretmez.',
  },
  red: {
    id: 'red',
    name: 'Red Bee',
    rarity: 'Rare',
    bodyColor: '#ef4444',
    stripeColor: '#450a0a',
    wingTint: '#fee2e2',
    gatherAmount: 13,
    convertAmount: 18,
    speed: 14,
    attack: 3,
    maxEnergy: 26,
    tokens: ['red_boost'],
    abilityLabel: 'Red Boost',
    giftedBonusLabel: '+%15 Kırmızı Polen',
    giftedBonus: { type: 'red_pollen', value: 0.15 },
    description: 'Kırmızı arı. 18 bal/sn, 3 Saldırı. Red Boost Token çıkartır. (Redberry ile %0.97 ★ şansı)',
  },
  blue: {
    id: 'blue',
    name: 'Blue Bee',
    rarity: 'Rare',
    bodyColor: '#3b82f6',
    stripeColor: '#172554',
    wingTint: '#dbeafe',
    gatherAmount: 14,
    convertAmount: 25,
    speed: 14,
    attack: 1,
    maxEnergy: 26,
    tokens: ['blue_boost'],
    abilityLabel: 'Blue Boost',
    giftedBonusLabel: '+%20 Mavi Polen',
    giftedBonus: { type: 'blue_pollen', value: 0.2 },
    description: 'Mavi arı. 25 bal/sn, 1 Saldırı. Blue Boost Token çıkartır. (Blueberry ile %1 ★ şansı)',
  },
  green: {
    id: 'green',
    name: 'Green Bee',
    rarity: 'Rare',
    bodyColor: '#22c55e',
    stripeColor: '#052e16',
    wingTint: '#dcfce7',
    gatherAmount: 15,
    convertAmount: 30,
    speed: 14.5,
    attack: 2,
    maxEnergy: 28,
    tokens: ['green_boost'],
    abilityLabel: 'Green Boost',
    giftedBonusLabel: '+%15 Yeşil Polen',
    giftedBonus: { type: 'green_pollen', value: 0.15 },
    description: 'Yeşil arı. 30 bal/sn, 2 Saldırı. Green Boost Token çıkartır. (Greenberry ile %0.93 ★ şansı)',
  },
  white: {
    id: 'white',
    name: 'White Bee',
    rarity: 'Rare',
    bodyColor: '#f8fafc',
    stripeColor: '#475569',
    wingTint: '#ffffff',
    gatherAmount: 18,
    convertAmount: 70,
    speed: 15,
    attack: 1,
    maxEnergy: 30,
    tokens: ['white_boost'],
    abilityLabel: 'White Boost',
    giftedBonusLabel: '+%10 Beyaz Polen',
    giftedBonus: { type: 'white_pollen', value: 0.1 },
    description: 'Beyaz arı. 70 bal/sn, 1 Saldırı. White Boost Token çıkartır. (Whiteberry ile %1.13 ★ şansı)',
  },
  greenbutch: {
    id: 'greenbutch',
    name: 'Greenbutch Bee',
    rarity: 'Epic',
    bodyColor: '#16a34a',
    stripeColor: '#052e16',
    wingTint: '#bbf7d0',
    gatherAmount: 20,
    convertAmount: 88,
    speed: 15.5,
    attack: 1,
    maxEnergy: 32,
    tokens: ['green_boost', 'focus'],
    abilityLabel: 'Green Boost + Focus',
    giftedBonusLabel: '+%10 Yeşil Anında Bal',
    giftedBonus: { type: 'green_instant_convert', value: 0.1 },
    description: 'Yeşil Epik arı. 88 bal/sn, 1 Saldırı. Green Boost ve Focus tokeni çıkartır. (Greenberry ile %0.53 ★ şansı)',
  },
  dash: {
    id: 'dash',
    name: 'Dash Bee',
    rarity: 'Epic',
    bodyColor: '#cbd5e1',
    stripeColor: '#0891b2',
    wingTint: '#ecfeff',
    colorless: true,
    gatherAmount: 22,
    convertAmount: 67,
    speed: 18,
    attack: 4,
    maxEnergy: 36,
    tokens: ['dash'],
    abilityLabel: 'Dash Token',
    giftedBonusLabel: '+%5 Anında Bal',
    giftedBonus: { type: 'instant_convert', value: 0.05 },
    description: 'Renksiz Epik arı. 67 bal/sn, 4 Saldırı. Dash Token çıkartır. (Blackberry ile %0.73 ★ şansı)',
  },
  blax: {
    id: 'blax',
    name: 'Blax Bee',
    rarity: 'Epic',
    bodyColor: '#09090b',
    stripeColor: '#e2e8f0',
    wingTint: '#cbd5e1',
    gatherAmount: 21,
    convertAmount: 104,
    speed: 15.5,
    attack: 1,
    maxEnergy: 34,
    tokens: ['black_boost', 'white_boost'],
    abilityLabel: 'Black + White Boost',
    giftedBonusLabel: '+%15 Siyah Anında Bal',
    giftedBonus: { type: 'black_instant_convert', value: 0.15 },
    description: 'Siyah Epik arı. 104 bal/sn, 1 Saldırı. Black Boost ve White Boost tokenleri çıkartır. (Blackberry ile %0.33 ★ şansı)',
  },
  music: {
    id: 'music',
    name: 'Music Bee',
    rarity: 'Legendary',
    bodyColor: '#cbd5e1',
    stripeColor: '#475569',
    wingTint: '#f8fafc',
    colorless: true,
    gatherAmount: 24,
    convertAmount: 27,
    speed: 16.5,
    attack: 4,
    maxEnergy: 40,
    tokens: ['focus', 'melody'],
    abilityLabel: 'Focus + Melody',
    giftedBonusLabel: '+%25 Kritik Hasar',
    giftedBonus: { type: 'crit_damage', value: 0.25 },
    description: 'Renksiz efsanevi arı. 27 bal/sn, 4 Saldırı. Focus ve Melody tokenleri çıkartır. (Whiteberry ile %1.3 ★ şansı)',
  },
  attacker: {
    id: 'attacker',
    name: 'Attacker Bee',
    rarity: 'Legendary',
    bodyColor: '#dc2626',
    stripeColor: '#18181b',
    wingTint: '#fecaca',
    starTreatRequired: true,
    gatherAmount: 18,
    convertAmount: 11,
    speed: 17,
    attack: 15,
    maxEnergy: 45,
    tokens: ['attack_boost'],
    abilityLabel: 'Attack Boost',
    giftedBonusLabel: '+%15 Hasar (Star Treat Zorunlu)',
    giftedBonus: { type: 'attack_mult', value: 0.15 },
    description: 'Kırmızı savaşçı arı. 11 bal/sn, 15 Saldırı! Attack Boost tokeni çıkartır. (Sadece Star Treat ile ★ olur)',
  },
  vordoculus: {
    id: 'vordoculus',
    name: 'Vordoculus Bee',
    rarity: 'Legendary',
    bodyColor: '#18181b',
    stripeColor: '#7e22ce',
    wingTint: '#d8b4fe',
    gatherAmount: 32,
    convertAmount: 90,
    speed: 17.5,
    attack: 2,
    maxEnergy: 45,
    tokens: ['black_boost', 'zap'],
    abilityLabel: 'Black Boost + Zap',
    giftedBonusLabel: '+%20 Siyah Polen',
    giftedBonus: { type: 'black_pollen', value: 0.2 },
    description: 'Siyah efsanevi arı. 90 bal/sn, 2 Saldırı. Black Boost ve Zap tokeni çıkartır. (Blackberry ile %0.41 ★ şansı)',
  },
  spicey: {
    id: 'spicey',
    name: 'Spicey Bee',
    rarity: 'Mythic',
    bodyColor: '#ea580c',
    stripeColor: '#450a0a',
    wingTint: '#fed7aa',
    gatherAmount: 42,
    convertAmount: 96,
    speed: 18.5,
    attack: 7,
    maxEnergy: 60,
    tokens: ['attack_boost', 'red_boost', 'focus'],
    abilityLabel: 'Attack + Red + Focus',
    giftedBonusLabel: '+%10 Kırmızı Anında Bal',
    giftedBonus: { type: 'red_instant_convert', value: 0.1 },
    description: 'Kırmızı Mitik arı. 96 bal/sn, 7 Saldırı. Attack Boost, Red Boost ve Focus çıkartır. (Redberry ile %0.06 ★ şansı)',
  },
  eye: {
    id: 'eye',
    name: 'Eye Bee',
    rarity: 'Mythic',
    bodyColor: '#e2e8f0',
    stripeColor: '#0f172a',
    wingTint: '#ffffff',
    colorless: true,
    gatherAmount: 55,
    convertAmount: 70,
    speed: 20,
    attack: 4,
    maxEnergy: 75,
    tokens: ['eye'],
    abilityLabel: 'Eye Token (1.3x)',
    giftedBonusLabel: '+%15 Treat XP',
    giftedBonus: { type: 'treat_xp', value: 0.15 },
    description: 'Renksiz Mitik arı. 70 bal/sn, 4 Saldırı. Tüm polenleri 1.3x yapan Eye Token çıkartır. (Whiteberry ile %0.06 ★ şansı)',
  },
  wooo: {
    id: 'wooo',
    name: 'Wooo Bee',
    rarity: 'Mythic',
    bodyColor: '#f1f5f9',
    stripeColor: '#64748b',
    wingTint: '#ffffff',
    colorless: true,
    gatherAmount: 65,
    convertAmount: 110,
    speed: 22,
    attack: 3,
    maxEnergy: 999,
    tokens: ['white_boost', 'zap', 'focus'],
    abilityLabel: 'White + Zap + Focus',
    giftedBonusLabel: '+%11 Beyaz Anında Bal',
    giftedBonus: { type: 'white_instant_convert', value: 0.11 },
    description: 'Renksiz Mitik arı. 110 bal/sn, 3 Saldırı! White Boost, Zap ve Focus çıkartır. (Whiteberry ile %0.06 ★ şansı)',
  },
  bomber: {
    id: 'bomber',
    name: 'Bomber Bee',
    rarity: 'Rare',
    bodyColor: '#475569',
    stripeColor: '#f97316',
    wingTint: '#e2e8f0',
    colorless: true,
    gatherAmount: 14,
    convertAmount: 16,
    speed: 14.5,
    attack: 3,
    maxEnergy: 28,
    tokens: ['bomb'],
    abilityLabel: 'Bomb Token',
    giftedBonusLabel: '+%30 Bomb Token Gücü',
    giftedBonus: { type: 'bomb_power', value: 0.3 },
    description: 'Renksiz nadir arı. 16 bal/sn, 3 Saldırı. 4×4 alanda patlayan Bomb Token çıkartır. (Whiteberry ile %0.6 ★ şansı)',
  },
  honey: {
    id: 'honey',
    name: 'Honey Bee',
    rarity: 'Legendary',
    bodyColor: '#f59e0b',
    stripeColor: '#78350f',
    wingTint: '#fef3c7',
    colorless: true,
    starTreatRequired: true,
    gatherAmount: 20,
    convertAmount: 500,
    speed: 16,
    attack: 1,
    maxEnergy: 42,
    tokens: [],
    abilityLabel: 'Token Yok',
    giftedBonusLabel: 'Kendi Bal/sn 2x · Tüm Kovan 1.25x Bal/sn (Star Treat Zorunlu)',
    giftedBonus: { type: 'convert_rate_mult', value: 1.25 },
    description: 'Renksiz efsanevi bal ustası. 500 bal/sn, 1 Saldırı. Token çıkartmaz; ★ olunca kendi dönüşümü 2x ve kovandaki tüm arıların dönüşümü 1.25x olur.',
  },
  dino: {
    id: 'dino',
    name: 'Dino Bee',
    rarity: 'Mythic',
    bodyColor: '#15803d',
    stripeColor: '#84cc16',
    wingTint: '#bbf7d0',
    gatherAmount: 45,
    convertAmount: 130,
    speed: 18.5,
    attack: 6,
    maxEnergy: 65,
    tokens: ['green_boost', 'focus', 'dino_love'],
    abilityLabel: 'Green + Focus + Dino Love',
    giftedBonusLabel: 'Dino Love Süresi 40-60sn',
    giftedBonus: { type: 'dino_love_cd', value: 20 },
    description: 'Yeşil Mitik arı. 130 bal/sn, 6 Saldırı! Green Boost, Focus ve 60-80sn aralığında Dino Love çıkartır. (Greenberry ile %0.09 ★ şansı)',
  },
  ice: {
    id: 'ice',
    name: 'Ice Bee',
    rarity: 'Mythic',
    bodyColor: '#0ea5e9',
    stripeColor: '#e0f2fe',
    wingTint: '#f0f9ff',
    gatherAmount: 48,
    convertAmount: 150,
    speed: 19.5,
    attack: 2,
    maxEnergy: 70,
    tokens: ['blue_boost', 'ice_token'],
    abilityLabel: 'Blue Boost + Ice Token',
    giftedBonusLabel: '+%20 Mavi Polen & +%10 Depolama',
    giftedBonus: { type: 'blue_pollen', value: 0.2 },
    secondaryGiftedBonus: { type: 'capacity', value: 0.1 },
    description: 'Mavi Mitik arı. 150 bal/sn, 2 Saldırı. Blue Boost ve mobları zayıflatıp yavaşlatan Ice Token çıkartır. (Blueberry ile %0.023 ★ şansı)',
  },
  darkness: {
    id: 'darkness',
    name: 'Darkness Bee',
    rarity: 'Mythic',
    bodyColor: '#09090b',
    stripeColor: '#6d28d9',
    wingTint: '#c4b5fd',
    gatherAmount: 46,
    convertAmount: 100,
    speed: 19,
    attack: 3,
    maxEnergy: 68,
    tokens: ['black_boost', 'dark_token'],
    abilityLabel: 'Black Boost + Dark Token',
    giftedBonusLabel: 'Black Boost 1.28x & +%10 Siyah Polen',
    giftedBonus: { type: 'black_pollen', value: 0.1 },
    secondaryGiftedBonus: { type: 'black_boost_upgrade', value: 0.28 },
    description: 'Siyah Mitik arı. 100 bal/sn, 3 Saldırı. Black Boost ve Dark Token çıkartır. (Blackberry ile %0.008 ★ şansı)',
  },
  tv: {
    id: 'tv',
    name: 'TV Bee',
    rarity: 'Super',
    bodyColor: '#312e81',
    stripeColor: '#a855f7',
    wingTint: '#e9d5ff',
    colorless: true,
    starTreatRequired: true,
    gatherAmount: 65,
    convertAmount: 746,
    speed: 20.5,
    attack: 11,
    maxEnergy: 80,
    tokens: ['hallucination', 'gama'],
    abilityLabel: 'Hallucination + Gama + Dupe',
    giftedBonusLabel: 'Hallucination 25sn & 25-35sn · Dupe 7sn (Star Treat Zorunlu)',
    giftedBonus: { type: 'tv_mastery', value: 1 },
    description: 'Renksiz Super arı. 746 bal/sn, 11 Saldırı. Hallucination (30-50sn) ve Gama (50-75sn) tokenleri çıkarır, en yakındaki tokeni 12sn’de bir dupelar.',
  },
  demon: {
    id: 'demon',
    name: 'Demon Bee',
    rarity: 'Super',
    bodyColor: '#991b1b',
    stripeColor: '#09090b',
    wingTint: '#fca5a5',
    starTreatRequired: true,
    gatherAmount: 60,
    convertAmount: 510,
    speed: 21,
    attack: 96,
    maxEnergy: 85,
    tokens: ['demon_token', 'demon_bomb'],
    abilityLabel: 'Demon Token + Demon Bomb',
    giftedBonusLabel: '+%333 Kritik Vuruş Hasarı (Star Treat Zorunlu)',
    giftedBonus: { type: 'crit_damage', value: 3.33 },
    description: 'Kırmızı Super arı. 510 bal/sn, 96 Saldırı! Demon Token (35-45sn) ve Demon Bomb (10-16sn) çıkartır. (Star Treat Zorunlu)',
  },
  flower: {
    id: 'flower',
    name: 'Flower Bee',
    rarity: 'Super',
    bodyColor: '#fce7f3',
    stripeColor: '#ec4899',
    wingTint: '#fbcfe8',
    colorless: true,
    gatherAmount: 72,
    convertAmount: 6730,
    speed: 20,
    attack: 1,
    maxEnergy: 90,
    tokens: ['flower_token', 'flower_ulti'],
    abilityLabel: 'Flower Boost + Flower Ulti',
    giftedBonusLabel: '+%50 Flower Token Gücü',
    giftedBonus: { type: 'flower_boost', value: 0.5 },
    description: 'Renksiz Super arı. 6.730 bal/sn, 1 Saldırı! Flower Boost (11-22sn) ve Flower Ulti (34-43sn) çıkartır. (Whiteberry ile %0.06 ★ şansı)',
  },
  rainbow: {
    id: 'rainbow',
    name: 'Rainbow Bee',
    rarity: 'Rainbow',
    bodyColor: '#f472b6',
    stripeColor: '#38bdf8',
    wingTint: '#e0f2fe',
    colorless: true,
    starTreatRequired: true,
    gatherAmount: 240,
    convertAmount: 999_999,
    speed: 25,
    attack: 333,
    maxEnergy: 999,
    tokens: ['rainbow_token', 'rainbow_bomb', 'cloud_token', 'tsunami_token'],
    abilityLabel: 'Rainbow Token + Rainbow Bomb + Cloud + Tsunami',
    giftedBonusLabel: '+%33 Tüm Polen · +%3 Anında Bal · %15 Daha Hızlı Yetenekler (Star Treat Zorunlu)',
    giftedBonus: { type: 'all_pollen', value: 0.33 },
    secondaryGiftedBonus: { type: 'instant_convert', value: 0.03 },
    description:
      'Gökkuşağı Ağacından kazanılan eşsiz Rainbow arı! 999.999 bal/sn, 333 Saldırı! Rainbow Token (35sn), Rainbow Bomb (20sn), Cloud Token (35sn) ve Tsunami Token (25sn) çıkartır.',
  },
  cloud_bee: {
    id: 'cloud_bee',
    name: 'Cloud Bee',
    rarity: 'Mythic',
    bodyColor: '#f0f9ff',
    stripeColor: '#38bdf8',
    wingTint: '#ffffff',
    colorless: true,
    gatherAmount: 52,
    convertAmount: 327,
    speed: 20,
    attack: 3,
    maxEnergy: 75,
    tokens: ['cloud_token'],
    abilityLabel: 'Cloud Token (40-50sn)',
    giftedBonusLabel: 'Cloud Token Süresi 30-35sn (Whiteberry %0.45 ★)',
    giftedBonus: { type: 'instant_convert', value: 0.05 },
    description:
      'Bulut ustası Mitik arı. 327 bal/sn, 3 Saldırı. 40-50sn aralığında Cloud Token çıkartır; bulut içinde kalınca %100 Anında Bal sağlar. (Whiteberry ile %0.45 ★ şansı)',
  },
  tsunami_bee: {
    id: 'tsunami_bee',
    name: 'Tsunami Bee',
    rarity: 'Mythic',
    bodyColor: '#0284c7',
    stripeColor: '#0c4a6e',
    wingTint: '#bae6fd',
    gatherAmount: 50,
    convertAmount: 257,
    speed: 21,
    attack: 7,
    maxEnergy: 75,
    tokens: ['tsunami_token'],
    abilityLabel: 'Tsunami Token (15-30sn · 1 Dalga)',
    giftedBonusLabel: '+%15 Tsunami Power · Tsunami büyüttüğü kadar da polen toplar (Blueberry %0.6 ★)',
    giftedBonus: { type: 'tsunami_power', value: 0.15 },
    description:
      'Okyanus dalgaları taşıyan Mitik arı. 257 bal/sn, 7 Saldırı. 15-30sn aralığında 1 adet Tsunami Token çıkartır; çiçekleri %30 büyütür (level başı +%1). Star Bee bonusu: +%15 Tsunami Power ve büyüttüğü kadar polen toplar. (Blueberry ile %0.6 ★)',
  },
};

export const SHOP_TIERS: Array<{ id: ShopTier; name: string; subtitle: string; requiredBees: number }> = [
  { id: 'noob', name: '1. Noob Shop', subtitle: '0 Arı Bölgesi · Başlangıç Ekipmanları', requiredBees: 0 },
  { id: 'pro', name: '2. Pro Shop', subtitle: '5 Arı Bölgesi · Orta Seviye Ekipmanlar', requiredBees: 5 },
  { id: 'advanced', name: '3. Advanced Shop', subtitle: '10 Arı Bölgesi · İleri Seviye Ekipmanlar', requiredBees: 10 },
  { id: 'master', name: '4. Master Shop', subtitle: '20 Arı Zirvesi · Endgame Celestial Ekipmanları', requiredBees: 20 },
  { id: 'wand', name: '5. Wand & Bag Shop', subtitle: '25 Arı Bölgesi · Asalar, Özel Vuruşlar & Çantalar', requiredBees: 25 },
  { id: 'peak', name: '6. Peak Shop', subtitle: '30 Arı Zirvesi · Peak Shovel, Peak Bag, Peak Jumper & 5 Zirve Maskesi', requiredBees: 30 },
];

export const WORLD_SHOPS: WorldShopDef[] = [
  {
    id: 'noob',
    tab: 'noob',
    name: '1. Noob Shop',
    subtitle: 'Başlangıç kürekleri ve çantaları',
    x: 16.5,
    z: 2.2,
    requiredBees: 0,
    primaryColor: '#dc2626',
    accentColor: '#fef3c7',
  },
  {
    id: 'boots',
    tab: 'boots',
    name: 'Ayakkabı Dükkanı',
    subtitle: 'Hız, renkli polen ve kapasite artıran tüm botlar',
    x: 0,
    z: 18.5,
    requiredBees: 0,
    primaryColor: '#ea580c',
    accentColor: '#fef08a',
  },
  {
    id: 'dispenser',
    tab: 'dispenser',
    name: 'Jöle & Bilet Çadırı',
    subtitle: 'Royal Jelly, yumurtalar, bisküviler ve Bilet Çadırı',
    x: 19.5,
    z: -16.5,
    requiredBees: 0,
    primaryColor: '#7e22ce',
    accentColor: '#fde047',
  },
  {
    id: 'masks',
    tab: 'masks',
    name: 'Maske Dükkanı',
    subtitle: 'Blue, Red, Black, Green & White Mask üretimi',
    x: -19.5,
    z: -16.5,
    requiredBees: 0,
    primaryColor: '#0284c7',
    accentColor: '#fde047',
  },
  {
    id: 'pro',
    tab: 'pro',
    name: '2. Pro Shop',
    subtitle: 'Strong, Reinforced & Golden kürek ve çantalar',
    x: -64.5,
    z: -8,
    requiredBees: 5,
    primaryColor: '#2563eb',
    accentColor: '#fde047',
  },
  {
    id: 'advanced',
    tab: 'advanced',
    name: '3. Advanced Shop',
    subtitle: 'Elite & Royal Shovel / Bag',
    x: 64.5,
    z: -8,
    requiredBees: 10,
    primaryColor: '#9333ea',
    accentColor: '#fda4af',
  },
  {
    id: 'potions',
    tab: 'potions',
    name: 'Potion Crafter Machine',
    subtitle: '15 Arı Bölgesi · 25 Royal Jelly + 35 Meyve ile 1.2x İksir Üret',
    x: 15.5,
    z: -28.5,
    requiredBees: 15,
    primaryColor: '#059669',
    accentColor: '#a7f3d0',
  },
  {
    id: 'slot_machine',
    tab: 'slot_machine',
    name: 'Slot Yükseltme Makinesi',
    subtitle: '15 Arı Bölgesi · 25\'den 40\'a Ekstra Kovan Yuvası Aç',
    x: 23.5,
    z: -58.5,
    requiredBees: 15,
    primaryColor: '#eab308',
    accentColor: '#fef08a',
  },
  {
    id: 'master',
    tab: 'master',
    name: '4. Master Shop',
    subtitle: 'Celestial kürek ve çanta (Endgame)',
    x: -13.5,
    z: -86.5,
    requiredBees: 20,
    primaryColor: '#0284c7',
    accentColor: '#f8fafc',
  },
  {
    id: 'hive_selecter',
    tab: 'hive_selecter',
    name: 'Hive Selecter',
    subtitle: '20 Arı Bölgesi · Kovan Rengini Seç (+%50 Renk Poleni)',
    x: 13.5,
    z: -86.5,
    requiredBees: 20,
    primaryColor: '#db2777',
    accentColor: '#fde047',
  },
  {
    id: 'wand',
    tab: 'wand',
    name: '5. Wand & Bag Shop',
    subtitle: '25 Arı Bölgesi · Asalar, Özel Vuruşlar & Instant Convert Çantaları',
    x: 13.5,
    z: -103.5,
    requiredBees: 25,
    primaryColor: '#7c3aed',
    accentColor: '#fde047',
  },
  {
    id: 'instant_converter',
    tab: 'instant_converter',
    name: 'Instant Converter Crafter',
    subtitle: '25 Arı Bölgesi · Craftladıkça Artan Royal Jelly & Treat Maliyeti',
    x: 24.5,
    z: -119.5,
    requiredBees: 25,
    primaryColor: '#06b6d4',
    accentColor: '#67e8f9',
  },
  {
    id: 'peak',
    tab: 'peak',
    name: '6. Peak Shop',
    subtitle: '30 Arı Bölgesi · Peak Shovel, Peak Bag, Peak Jumper & 5 Zirve Maskesi',
    x: -13.5,
    z: -161.5,
    requiredBees: 30,
    primaryColor: '#e11d48',
    accentColor: '#fde047',
  },
  {
    id: 'berry_machine',
    tab: 'berry_machine',
    name: 'Berry Machine',
    subtitle: '30 Arı Bölgesi · 5 Bilet ile 1.000 adete kadar Meyve Dönüştür',
    x: 13.5,
    z: -161.5,
    requiredBees: 30,
    primaryColor: '#16a34a',
    accentColor: '#facc15',
  },
];

export const POTION_CATALOG: PotionDef[] = [
  {
    id: 'red_potion',
    invKey: 'redPotions',
    buffId: 'red_potion',
    color: 'red',
    name: 'Red Potion',
    colorLabel: 'Kırmızı Polen',
    berryKey: 'redberries',
    berryLabel: 'Redberry',
    berryCount: 35,
    royalJellyCount: 25,
    durationMs: 10 * 60 * 1000,
    pollenMult: 1.2,
    primaryColor: '#e11d48',
    accentColor: '#fda4af',
    description: '10 dakika boyunca tüm Kırmızı Polen kazancını 1.20x artırır.',
  },
  {
    id: 'blue_potion',
    invKey: 'bluePotions',
    buffId: 'blue_potion',
    color: 'blue',
    name: 'Blue Potion',
    colorLabel: 'Mavi Polen',
    berryKey: 'blueberries',
    berryLabel: 'Blueberry',
    berryCount: 35,
    royalJellyCount: 25,
    durationMs: 10 * 60 * 1000,
    pollenMult: 1.2,
    primaryColor: '#2563eb',
    accentColor: '#93c5fd',
    description: '10 dakika boyunca tüm Mavi Polen kazancını 1.20x artırır.',
  },
  {
    id: 'black_potion',
    invKey: 'blackPotions',
    buffId: 'black_potion',
    color: 'black',
    name: 'Black Potion',
    colorLabel: 'Siyah Polen',
    berryKey: 'blackberries',
    berryLabel: 'Blackberry',
    berryCount: 35,
    royalJellyCount: 25,
    durationMs: 10 * 60 * 1000,
    pollenMult: 1.2,
    primaryColor: '#6d28d9',
    accentColor: '#d8b4fe',
    description: '10 dakika boyunca tüm Siyah Polen kazancını 1.20x artırır.',
  },
  {
    id: 'white_potion',
    invKey: 'whitePotions',
    buffId: 'white_potion',
    color: 'white',
    name: 'White Potion',
    colorLabel: 'Beyaz Polen',
    berryKey: 'whiteberries',
    berryLabel: 'Whiteberry',
    berryCount: 35,
    royalJellyCount: 25,
    durationMs: 10 * 60 * 1000,
    pollenMult: 1.2,
    primaryColor: '#e2e8f0',
    accentColor: '#ffffff',
    description: '10 dakika boyunca tüm Beyaz Polen kazancını 1.20x artırır.',
  },
  {
    id: 'green_potion',
    invKey: 'greenPotions',
    buffId: 'green_potion',
    color: 'green',
    name: 'Green Potion',
    colorLabel: 'Yeşil Polen',
    berryKey: 'greenberries',
    berryLabel: 'Greenberry',
    berryCount: 35,
    royalJellyCount: 25,
    durationMs: 10 * 60 * 1000,
    pollenMult: 1.2,
    primaryColor: '#16a34a',
    accentColor: '#86efac',
    description: '10 dakika boyunca tüm Yeşil Polen kazancını 1.20x artırır.',
  },
  {
    id: 'super_potion',
    invKey: 'superPotions',
    buffId: 'super_potion',
    color: 'rainbow',
    name: 'Super Potion',
    colorLabel: '1.65x Polen & 1.75x Depolama',
    berryCount: 200,
    royalJellyCount: 2500,
    durationMs: 20 * 60 * 1000,
    pollenMult: 1.65,
    capacityMult: 1.75,
    primaryColor: '#ec4899',
    accentColor: '#f472b6',
    description: '20 dakika boyunca TÜM polen kazancını 1.65x ve Çanta Depolama Kapasitesini 1.75x artırır!',
    isSuper: true,
  },
];

export const TOOL_CATALOG: ToolDef[] = [
  {
    id: 'starter_shovel',
    name: 'Starter Shovel',
    shopTier: 'noob',
    price: 0,
    maxFlowers: 1,
    pollenPerFlower: 1,
    radius: 1.75,
    cooldown: 0.7,
    primaryColor: '#a16207',
    accentColor: '#fef3c7',
    description: '1 × 1 (1 çiçekten 1 polen). Başlangıç küreği.',
  },
  {
    id: 'old_shovel',
    name: 'Old Shovel',
    shopTier: 'noob',
    price: 500,
    maxFlowers: 2,
    pollenPerFlower: 2,
    radius: 2.0,
    cooldown: 0.7,
    primaryColor: '#78716c',
    accentColor: '#fde68a',
    description: '2 × 2 (2 çiçekten 2’şer polen = 4/vuruş).',
  },
  {
    id: 'basic_shovel',
    name: 'Basic Shovel',
    shopTier: 'noob',
    price: 1600,
    maxFlowers: 3,
    pollenPerFlower: 3,
    radius: 2.25,
    cooldown: 0.7,
    primaryColor: '#16a34a',
    accentColor: '#bbf7d0',
    description: '3 × 3 (3 çiçekten 3’er polen = 9/vuruş).',
  },
  {
    id: 'super_shovel',
    name: 'Super Shovel',
    shopTier: 'noob',
    price: 10000,
    maxFlowers: 6,
    pollenPerFlower: 7,
    radius: 2.65,
    cooldown: 0.7,
    primaryColor: '#2563eb',
    accentColor: '#bfdbfe',
    description: '6 × 7 (6 çiçekten 7’şer polen = 42/vuruş).',
  },
  {
    id: 'strong_shovel',
    name: 'Strong Shovel',
    shopTier: 'pro',
    price: 25000,
    maxFlowers: 8,
    pollenPerFlower: 9,
    radius: 2.95,
    cooldown: 0.7,
    primaryColor: '#dc2626',
    accentColor: '#fecaca',
    description: '8 × 9 (8 çiçekten 9’ar polen = 72/vuruş).',
  },
  {
    id: 'reinforced_shovel',
    name: 'Reinforced Shovel',
    shopTier: 'pro',
    price: 65000,
    maxFlowers: 9,
    pollenPerFlower: 12,
    radius: 3.15,
    cooldown: 0.7,
    primaryColor: '#475569',
    accentColor: '#cbd5e1',
    description: '9 × 12 (9 çiçekten 12’şer polen = 108/vuruş).',
  },
  {
    id: 'golden_shovel',
    name: 'Golden Shovel',
    shopTier: 'pro',
    price: 150000,
    maxFlowers: 10,
    pollenPerFlower: 15,
    radius: 3.35,
    cooldown: 0.7,
    primaryColor: '#eab308',
    accentColor: '#fef08a',
    description: '10 × 15 (10 çiçekten 15’er polen = 150/vuruş).',
  },
  {
    id: 'elite_shovel',
    name: 'Elite Shovel',
    shopTier: 'advanced',
    price: 400000,
    maxFlowers: 12,
    pollenPerFlower: 20,
    radius: 3.65,
    cooldown: 0.7,
    primaryColor: '#9333ea',
    accentColor: '#e9d5ff',
    description: '12 × 20 (12 çiçekten 20’şer polen = 240/vuruş).',
  },
  {
    id: 'royal_shovel',
    name: 'Royal Shovel',
    shopTier: 'advanced',
    price: 1200000,
    maxFlowers: 14,
    pollenPerFlower: 25,
    radius: 3.95,
    cooldown: 0.7,
    primaryColor: '#be123c',
    accentColor: '#fde047',
    description: '14 × 25 (14 çiçekten 25’er polen = 350/vuruş).',
  },
  {
    id: 'celestial_shovel',
    name: 'Celestial Shovel',
    shopTier: 'master',
    price: 12000000,
    maxFlowers: 16,
    pollenPerFlower: 40,
    radius: 4.4,
    cooldown: 0.7,
    primaryColor: '#f8fafc',
    accentColor: '#38bdf8',
    description: '16 çiçekten 40’ar polen = 640 polen / kullanım! Endgame ekipmanı.',
  },
  {
    id: 'squize_wand',
    name: 'Squize Wand',
    shopTier: 'wand',
    price: 85_000_000,
    materials: { treats: 45_000 },
    materialLabel: '45,000 Treat',
    maxFlowers: 16,
    pollenPerFlower: 48,
    radius: 4.5,
    cooldown: 0.7,
    specialStrikeEvery: 8,
    bonuses: { allPollen: 0.10 },
    primaryColor: '#ea580c',
    accentColor: '#fed7aa',
    description: '16 çiçekten 48 polen toplar. Her 8. vuruşta devasa Özel Vuruş yapar! +%10 Polen.',
  },
  {
    id: 'super_wand',
    name: 'Super Wand',
    shopTier: 'wand',
    price: 240_000_000,
    materials: { treats: 110_000 },
    materialLabel: '110,000 Treat',
    maxFlowers: 20,
    pollenPerFlower: 52,
    radius: 4.7,
    cooldown: 0.7,
    specialStrikeEvery: 6,
    bonuses: { allPollen: 0.20 },
    primaryColor: '#0284c7',
    accentColor: '#bae6fd',
    description: '20 çiçekten 52 polen toplar. Her 6. vuruşta devasa Özel Vuruş yapar! +%20 Polen.',
  },
  {
    id: 'spirit_wand',
    name: 'Spirit Wand',
    shopTier: 'wand',
    price: 1_200_000_000,
    materials: { treats: 250_000 },
    materialLabel: '250,000 Treat',
    maxFlowers: 26,
    pollenPerFlower: 65,
    radius: 5.0,
    cooldown: 0.7,
    specialStrikeEvery: 3,
    bonuses: { allPollen: 0.45 },
    primaryColor: '#ec4899',
    accentColor: '#fbcfe8',
    description: '26 çiçekten 65 polen toplar. Her 3. vuruşta efsanevi Özel Vuruş yapar! +%45 Polen.',
  },
  {
    id: 'red_wand',
    name: 'Red Wand',
    shopTier: 'wand',
    price: 650_000_000,
    materials: { redberries: 450 },
    materialLabel: '450 Redberry',
    maxFlowers: 22,
    pollenPerFlower: 48,
    radius: 4.7,
    cooldown: 0.7,
    specialStrikeEvery: 6,
    bonuses: { redPollen: 0.75, allPollen: 0.10 },
    primaryColor: '#dc2626',
    accentColor: '#fca5a5',
    description: '22 çiçekten 48 polen toplar. Her 6. vuruşta Özel Vuruş yapar! +%75 Kırmızı Polen, +%10 Polen.',
  },
  {
    id: 'blue_wand',
    name: 'Blue Wand',
    shopTier: 'wand',
    price: 800_000_000,
    materials: { blueberries: 900 },
    materialLabel: '900 Blueberry',
    maxFlowers: 26,
    pollenPerFlower: 44,
    radius: 4.8,
    cooldown: 0.7,
    specialStrikeEvery: 6,
    bonuses: { bluePollen: 1.10, allPollen: 0.12 },
    primaryColor: '#2563eb',
    accentColor: '#93c5fd',
    description: '26 çiçekten 44 polen toplar. Her 6. vuruşta Özel Vuruş yapar! +%110 Mavi Polen, +%12 Polen.',
  },
  {
    id: 'green_wand',
    name: 'Green Wand',
    shopTier: 'wand',
    price: 600_000_000,
    materials: { greenberries: 450 },
    materialLabel: '450 Greenberry',
    maxFlowers: 22,
    pollenPerFlower: 48,
    radius: 4.7,
    cooldown: 0.7,
    specialStrikeEvery: 6,
    bonuses: { greenPollen: 0.75, allPollen: 0.12 },
    primaryColor: '#16a34a',
    accentColor: '#86efac',
    description: '22 çiçekten 48 polen toplar. Her 6. vuruşta Özel Vuruş yapar! +%75 Yeşil Polen, +%12 Polen.',
  },
  {
    id: 'white_wand',
    name: 'White Wand',
    shopTier: 'wand',
    price: 1_100_000_000,
    materials: { whiteberries: 500 },
    materialLabel: '500 Whiteberry',
    maxFlowers: 20,
    pollenPerFlower: 58,
    radius: 4.6,
    cooldown: 0.7,
    specialStrikeEvery: 4,
    bonuses: { whitePollen: 1.20 },
    primaryColor: '#f8fafc',
    accentColor: '#cbd5e1',
    description: '20 çiçekten 58 polen toplar. Her 4. vuruşta Özel Vuruş yapar! +%120 Beyaz Polen.',
  },
  {
    id: 'black_wand',
    name: 'Black Wand',
    shopTier: 'wand',
    price: 900_000_000,
    materials: { blackberries: 550 },
    materialLabel: '550 Blackberry',
    maxFlowers: 22,
    pollenPerFlower: 48,
    radius: 4.7,
    cooldown: 0.7,
    specialStrikeEvery: 6,
    bonuses: { blackPollen: 0.80 },
    primaryColor: '#09090b',
    accentColor: '#a855f7',
    description: '22 çiçekten 48 polen toplar. Her 6. vuruşta Özel Vuruş yapar! +%80 Siyah Polen.',
  },
  {
    id: 'peak_shovel',
    name: 'Peak Shovel',
    shopTier: 'peak',
    price: 1_000_000_000_000,
    materials: { treats: 16_000_000, royalJellies: 1_000_000 },
    materialLabel: '16.000.000 Treat, 1.000.000 Royal Jelly',
    maxFlowers: 36,
    pollenPerFlower: 120,
    flowerPollenPct: 0.15,
    flowerOutputMult: 2,
    radius: 5.6,
    cooldown: 0.7,
    specialStrikeEvery: 5,
    specialMaxFlowers: 64,
    specialFlowerPollenPct: 0.30,
    primaryColor: '#f43f5e',
    accentColor: '#fde047',
    description: '36 çiçekten %15 polen toplar ve 2x ile çarpar! Her 5. vuruşta 64 çiçekten %30 özel vuruş yapar. Lv.1–20 arası her seviye +%4 polen verir (Her vuruş 1 XP).',
  },
  {
    id: 'rainbow_shovel',
    name: 'Rainbow Shovel',
    shopTier: 'peak',
    shopTab: 'rainbow_tree',
    price: 777_777_777_777_777,
    materials: {
      redberries: 2500,
      blueberries: 2500,
      blackberries: 2500,
      whiteberries: 2500,
      greenberries: 2500,
      treats: 1_000_000_000_000,
    },
    eggs: {
      superEggs: 1,
      diamondEggs: 7,
      starTreats: 1,
    },
    materialLabel: '2.500 Tüm Berryler · 1T Treat · 1 Star Treat · 7 Diamond Egg · 1 Super Egg · 777T Bal',
    maxFlowers: 47,
    pollenPerFlower: 347,
    radius: 6.2,
    cooldown: 0.65,
    specialStrikeEvery: 2,
    specialMaxFlowers: 36,
    bonuses: {
      allPollen: 3.47,
    },
    primaryColor: '#ec4899',
    accentColor: '#38bdf8',
    description: 'Normal vuruşta 47 çiçekten 347 polen toplar. 2. vuruş özel vuruştur (36 çiçekten 999 polen). +%347 All Pollen (levelden bağımsız). Lv.1–99 arası her seviye +%3 polen verir (100 XP / vuruş). 99. seviyede Rainbow Bee ile 7.777 XP kasılarak 100. Lv (+%500 All Pollen & +%175 Depolama) olunur.',
  },
];

export const BAG_CATALOG: BagDef[] = [
  {
    id: 'starter_bag',
    name: 'Starter Bag',
    shopTier: 'noob',
    price: 0,
    capacity: 200,
    primaryColor: '#a16207',
    accentColor: '#fde68a',
    description: '200 kapasiteli başlangıç çantası.',
  },
  {
    id: 'old_bag',
    name: 'Old Bag',
    shopTier: 'noob',
    price: 250,
    capacity: 400,
    primaryColor: '#78716c',
    accentColor: '#e7e5e4',
    description: '400 polen alabilen eski çanta.',
  },
  {
    id: 'basic_bag',
    name: 'Basic Bag',
    shopTier: 'noob',
    price: 750,
    capacity: 2000,
    primaryColor: '#16a34a',
    accentColor: '#bbf7d0',
    description: '2.000 polen kapasiteli temel çanta.',
  },
  {
    id: 'super_bag',
    name: 'Super Bag',
    shopTier: 'noob',
    price: 5000,
    capacity: 10000,
    primaryColor: '#2563eb',
    accentColor: '#bfdbfe',
    description: '10.000 polen kapasiteli süper çanta.',
  },
  {
    id: 'strong_bag',
    name: 'Strong Bag',
    shopTier: 'pro',
    price: 20000,
    capacity: 30000,
    primaryColor: '#dc2626',
    accentColor: '#fecaca',
    description: '30.000 kapasiteli sağlam Pro Shop çantası.',
  },
  {
    id: 'reinforced_bag',
    name: 'Reinforced Bag',
    shopTier: 'pro',
    price: 65000,
    capacity: 65000,
    primaryColor: '#475569',
    accentColor: '#cbd5e1',
    description: '65.000 kapasiteli güçlendirilmiş çanta.',
  },
  {
    id: 'golden_bag',
    name: 'Golden Bag',
    shopTier: 'pro',
    price: 150000,
    capacity: 125000,
    primaryColor: '#eab308',
    accentColor: '#fef08a',
    description: '125.000 kapasiteli altın kaplama çanta.',
  },
  {
    id: 'elite_bag',
    name: 'Elite Bag',
    shopTier: 'advanced',
    price: 350000,
    capacity: 400000,
    primaryColor: '#9333ea',
    accentColor: '#e9d5ff',
    description: '400.000 kapasiteli Elite çanta.',
  },
  {
    id: 'royal_bag',
    name: 'Royal Bag',
    shopTier: 'advanced',
    price: 900000,
    capacity: 1000000,
    primaryColor: '#be123c',
    accentColor: '#fde047',
    description: '1.000.000 kapasiteli kraliyet çantası.',
  },
  {
    id: 'celestial_bag',
    name: 'Celestial Bag',
    shopTier: 'master',
    price: 8000000,
    capacity: 2500000,
    primaryColor: '#f8fafc',
    accentColor: '#38bdf8',
    description: '2.500.000 kapasiteli endgame Celestial çantası.',
  },
  {
    id: 'squize_bag',
    name: 'Squize Bag',
    shopTier: 'wand',
    price: 45_000_000,
    materials: { treats: 2_500 },
    materialLabel: '2,500 Treat',
    capacity: 7_000_000,
    instantConvert: 0.05,
    primaryColor: '#ea580c',
    accentColor: '#fed7aa',
    description: '7.000.000 Kapasite. %5 Instant Convert (Gelen polenin %5’ini anında bala çevirir).',
  },
  {
    id: 'super_bag_25',
    name: 'Super Bag',
    shopTier: 'wand',
    price: 120_000_000,
    materials: { treats: 10_000 },
    materialLabel: '10,000 Treat',
    capacity: 12_000_000,
    instantConvert: 0.10,
    primaryColor: '#0284c7',
    accentColor: '#bae6fd',
    description: '12.000.000 Kapasite. %10 Instant Convert (Gelen polenin %10’unu anında bala çevirir).',
  },
  {
    id: 'spirit_bag',
    name: 'Spirit Bag',
    shopTier: 'wand',
    price: 350_000_000,
    materials: { treats: 35_000 },
    materialLabel: '35,000 Treat',
    capacity: 22_000_000,
    instantConvert: 0.12,
    primaryColor: '#ec4899',
    accentColor: '#fbcfe8',
    description: '22.000.000 Kapasite. %12 Instant Convert (Gelen polenin %12’sini anında bala çevirir).',
  },
  {
    id: 'cloud_bag',
    name: 'Cloudbag',
    shopTier: 'wand',
    price: 500_000_000,
    materials: {
      redberries: 450,
      blueberries: 450,
      blackberries: 450,
      whiteberries: 450,
      greenberries: 450,
    },
    materialLabel: '450 Redberry, 450 Blueberry, 450 Blackberry, 450 Whiteberry, 450 Greenberry',
    capacity: 30_000_000,
    instantConvert: 0.16,
    bonuses: { allPollen: 0.15 },
    primaryColor: '#bae6fd',
    accentColor: '#ffffff',
    description: '30.000.000 Kapasite. %16 Instant Convert & +%15 Polen (450’şer meyve).',
  },
  {
    id: 'mythic_bag',
    name: 'Mythic Bag',
    shopTier: 'wand',
    price: 1_500_000_000,
    materials: {
      treats: 150_000,
      redberries: 750,
      blueberries: 750,
      blackberries: 750,
      whiteberries: 750,
      greenberries: 750,
    },
    materialLabel: '150.000 Treat, 750 Redberry, 750 Blueberry, 750 Blackberry, 750 Whiteberry, 750 Greenberry',
    capacity: 75_000_000,
    instantConvert: 0.15,
    bonuses: { allPollen: 0.35 },
    primaryColor: '#8b5cf6',
    accentColor: '#fde047',
    description: '75.000.000 Kapasite. %15 Instant Convert & +%35 Polen (150.000 Treat, 750’şer meyve).',
  },
  {
    id: 'peak_bag',
    name: 'Peak Bag',
    shopTier: 'peak',
    price: 85_000_000_000,
    materials: { treats: 12_000_000, royalJellies: 850_000 },
    materialLabel: '850.000 Royal Jelly, 12.000.000 Treat',
    capacity: 3_500_000_000,
    instantConvert: 0.18,
    primaryColor: '#e11d48',
    accentColor: '#fde047',
    description: '3.500.000.000 (3.5B) Zirve Kapasitesi & %18 Instant Convert! (850.000 Royal Jelly, 12.000.000 Treat)',
  },
  {
    id: 'rainbow_bag',
    name: 'Rainbow Bag',
    shopTier: 'peak',
    shopTab: 'rainbow_tree',
    price: 657_871_283_959_020,
    materials: {
      redberries: 1444,
      blueberries: 1444,
      blackberries: 1444,
      whiteberries: 1444,
      greenberries: 1444,
      treats: 812_125_744_792_912,
      royalJellies: 841_457_216_093,
    },
    materialLabel: '1.444 Tüm Berryler · 812T Treat · 841B Royal Jelly · 657T Bal',
    capacity: 128_256_512_024_048,
    instantConvert: 0.25,
    bonuses: {
      backpack: 0.44,
      critChanceBonus: 0.04,
    },
    primaryColor: '#a855f7',
    accentColor: '#fde047',
    description: '128.256.512.024.048 Kapasite · +%44 Depolama · +%4 Kritik Şansı (Rainbow Tree Shop).',
  },
];

export const BOOTS_CATALOG: BootsDef[] = [
  {
    id: 'old_boots',
    name: 'Old Boots',
    shopTier: 'noob',
    price: 100,
    speedBonus: 1,
    bonuses: {},
    color: '#78350f',
    description: '+1 Hız. Başlangıç ayakkabısı.',
  },
  {
    id: 'beekeeper_boots',
    name: 'Beekeeper Boots',
    shopTier: 'noob',
    price: 10_000,
    materials: { treats: 50 },
    materialLabel: '50 Treat',
    speedBonus: 3,
    bonuses: { allPollen: 0.05 },
    color: '#d97706',
    description: '+3 Hız, +%5 Polen.',
  },
  {
    id: 'pollen_boots',
    name: 'Pollen Boots',
    shopTier: 'pro',
    price: 100_000,
    materials: { treats: 250 },
    materialLabel: '250 Treat',
    speedBonus: 3,
    bonuses: { allPollen: 0.30 },
    color: '#eab308',
    description: '+3 Hız, +%30 Polen.',
  },
  {
    id: 'red_boots',
    name: 'Red Boots',
    shopTier: 'master',
    price: 10_000_000,
    materials: { redberries: 100 },
    materialLabel: '100 Redberry',
    speedBonus: 4,
    bonuses: { redPollen: 0.75, allPollen: 0.10 },
    color: '#dc2626',
    description: '+4 Hız, +%75 Red Polen, +%10 Polen.',
  },
  {
    id: 'blue_boots',
    name: 'Blue Boots',
    shopTier: 'master',
    price: 15_000_000,
    materials: { blueberries: 150 },
    materialLabel: '150 Blueberry',
    speedBonus: 5,
    bonuses: { bluePollen: 1.25, allPollen: 0.45 },
    color: '#2563eb',
    description: '+5 Hız, +%125 Blue Polen, +%45 Polen.',
  },
  {
    id: 'green_boots',
    name: 'Green Boots',
    shopTier: 'master',
    price: 10_000_000,
    materials: { greenberries: 100 },
    materialLabel: '100 Greenberry',
    speedBonus: 4,
    bonuses: { greenPollen: 0.70, allPollen: 0.15 },
    color: '#16a34a',
    description: '+4 Hız, +%70 Green Polen, +%15 Polen.',
  },
  {
    id: 'white_boots',
    name: 'White Boots',
    shopTier: 'master',
    price: 11_000_000,
    materials: { whiteberries: 110 },
    materialLabel: '110 Whiteberry',
    speedBonus: 2,
    bonuses: { whitePollen: 1.50 },
    color: '#e2e8f0',
    description: '+2 Hız, +%150 White Polen.',
  },
  {
    id: 'black_boots',
    name: 'Black Boots',
    shopTier: 'master',
    price: 10_000_000,
    materials: { blackberries: 100 },
    materialLabel: '100 Blackberry',
    speedBonus: 4,
    bonuses: { blackPollen: 0.75, allPollen: 0.10 },
    color: '#18181b',
    description: '+4 Hız, +%75 Black Polen, +%10 Polen.',
  },
  {
    id: 'shiny_boots',
    name: 'Shiny Boots',
    shopTier: 'wand',
    price: 5_000_000_000,
    speedBonus: 4,
    bonuses: {
      bluePollen: 1.1,
      whitePollen: 1.1,
      redPollen: 1.1,
      blackPollen: 1.1,
      greenPollen: 1.1,
      backpack: 0.15,
    },
    color: '#fde047',
    description: '+4 Hız, +%110 Blue/White/Red/Black/Green Polen, +%15 Çanta Kapasitesi.',
  },
  {
    id: 'rainbow_boots',
    name: 'Rainbow Boots',
    shopTier: 'peak',
    shopTab: 'rainbow_tree',
    price: 99_999_999_999_999,
    materials: {
      redberries: 999,
      blueberries: 999,
      blackberries: 999,
      whiteberries: 999,
      greenberries: 999,
    },
    materialLabel: '999 Tüm Berryler · 99.999.999.999.999 Bal',
    speedBonus: 6,
    bonuses: {
      allPollen: 0.99,
      backpack: 0.33,
      critChanceBonus: 0.06,
    },
    color: '#ec4899',
    description: '+%99 Polen · +6 Hız · +%33 Depolama · +%6 Kritik Şansı · Pasif: Her 37saniyede bir 4 saniyeliğine tüm vuruşların kritik olur (Rainbow Tree Shop).',
  },
];

export const JUMPER_CATALOG: JumperDef[] = [
  {
    id: 'peak_jumper',
    name: 'Peak Jumper',
    shopTier: 'peak',
    shopTab: 'peak',
    price: 40_000_000_000,
    speedBonus: 0,
    jumpPollenPct: 0.08,
    bonuses: {
      allPollen: 0.45,
      backpack: 0.30,
    },
    color: '#f43f5e',
    description: '+%45 Tüm Polen, +%30 Kapasite · Zıpladığında zıpladığın yerdeki çiçeklerden %8 polen toplar (Hız vermez).',
  },
  {
    id: 'rainbow_jumper',
    name: 'Rainbow Jumper',
    shopTier: 'peak',
    shopTab: 'rainbow_tree',
    price: 7_777_777_777_777,
    materials: {
      redberries: 777,
      blueberries: 777,
      blackberries: 777,
      whiteberries: 777,
      greenberries: 777,
      treats: 777_777_777_777,
      royalJellies: 777_777_777_777,
    },
    materialLabel: '777 Tüm Berryler · 777B Treat · 777B Royal Jelly · 7.7T Bal',
    speedBonus: 0,
    jumpPollenPct: 0.15,
    bonuses: {
      allPollen: 1.0,
      backpack: 0.50,
      critDamageBonus: 1.5,
      beeGatherMult: 0.30,
    },
    color: '#38bdf8',
    description: '+%100 Polen · +%50 Depolama · +%150 Kritik Gücü · +%30 Arıların Topladığı Polen (Hız vermez).',
  },
];

export const MASK_CATALOG: MaskDef[] = [
  {
    id: 'blue_mask',
    name: 'Blue Mask',
    priceHoney: 200_000_000,
    berries: { blueberries: 500 },
    berryLabel: '500 Blueberry',
    primaryColor: '#2563eb',
    accentColor: '#7dd3fc',
    bonuses: {
      bluePollen: 1.5,
      allPollen: 1.2,
      capacityMult: 1.25,
      damageMult: 1.1,
      walkSpeedMult: 1.1,
    },
    description: '1.5x Blue Polen · 1.2x Tüm Polen · 1.25x Çanta · 1.1x Hasar · 1.1x Yürüme Hızı',
  },
  {
    id: 'red_mask',
    name: 'Red Mask',
    priceHoney: 200_000_000,
    berries: { blueberries: 500 },
    berryLabel: '500 Blueberry',
    primaryColor: '#dc2626',
    accentColor: '#fda4af',
    bonuses: {
      redPollen: 1.75,
      allPollen: 1.2,
      capacityMult: 1.25,
      walkSpeedMult: 1.1,
    },
    description: '1.75x Red Polen · 1.2x Tüm Polen · 1.25x Çanta · 1.1x Yürüme Hızı',
  },
  {
    id: 'black_mask',
    name: 'Black Mask',
    priceHoney: 350_000_000,
    berries: { blackberries: 150 },
    berryLabel: '150 Blackberry',
    primaryColor: '#18181b',
    accentColor: '#c084fc',
    bonuses: {
      blackPollen: 1.5,
      allPollen: 1.1,
      capacityMult: 1.5,
      damageMult: 1.1,
      walkSpeedMult: 1.1,
    },
    description: '1.5x Black Polen · 1.1x Tüm Polen · 1.5x Çanta · 1.1x Hasar · 1.1x Yürüme Hızı',
  },
  {
    id: 'green_mask',
    name: 'Green Mask',
    priceHoney: 300_000_000,
    berries: { greenberries: 500 },
    berryLabel: '500 Greenberry',
    primaryColor: '#16a34a',
    accentColor: '#86efac',
    bonuses: {
      greenPollen: 1.5,
      allPollen: 1.5,
      capacityMult: 1.5,
      damageMult: 1.1,
      walkSpeedMult: 1.1,
    },
    description: '1.5x Green Polen · 1.5x Tüm Polen · 1.5x Çanta · 1.1x Hasar · 1.1x Yürüme Hızı',
  },
  {
    id: 'white_mask',
    name: 'White Mask',
    shopTab: 'masks',
    priceHoney: 500_000_000,
    berries: { whiteberries: 500 },
    berryLabel: '500 Whiteberry',
    primaryColor: '#f1f5f9',
    accentColor: '#fde047',
    bonuses: {
      whitePollen: 2.0,
      allPollen: 1.5,
      capacityMult: 1.5,
    },
    description: '2x White Polen · 1.5x Tüm Polen · 1.5x Çanta',
  },
  {
    id: 'ocean_mask',
    name: 'Ocean Mask',
    shopTab: 'peak',
    priceHoney: 65_000_000_000,
    berries: { blueberries: 3500 },
    treats: 5_000_000,
    berryLabel: '3.500 Blueberry · 5.000.000 Treat',
    primaryColor: '#0284c7',
    accentColor: '#38bdf8',
    bonuses: {
      bluePollen: 2.0,
      allPollen: 1.55,
      capacityMult: 1.85,
      walkSpeedMult: 1.1,
      damageMult: 1.2,
      critChanceMult: 1.1,
      critDamageMult: 1.5,
    },
    description: '2x Blue Polen · 1.55x Tüm Polen · 1.85x Depolama · 1.1x Hız · 1.2x Hasar · 1.1x Kritik Şans · 1.5x Kritik Hasar',
  },
  {
    id: 'demon_mask',
    name: 'Demon Mask',
    shopTab: 'peak',
    priceHoney: 45_000_000_000,
    berries: { redberries: 3500 },
    treats: 10_000_000,
    berryLabel: '3.500 Redberry · 10.000.000 Treat',
    primaryColor: '#b91c1c',
    accentColor: '#facc15',
    bonuses: {
      redPollen: 2.0,
      allPollen: 1.45,
      capacityMult: 1.35,
      walkSpeedMult: 1.1,
      damageMult: 2.4,
      critChanceMult: 1.7,
      critDamageMult: 2.0,
    },
    description: '2x Red Polen · 1.45x Tüm Polen · 1.35x Depolama · 1.1x Hız · 2.4x Hasar · 1.7x Kritik Şans · 2x Kritik Hasar',
  },
  {
    id: 'ginger_mask',
    name: 'Ginger Mask',
    shopTab: 'peak',
    priceHoney: 55_000_000_000,
    berries: { greenberries: 3500 },
    treats: 6_000_000,
    berryLabel: '3.500 Greenberry · 6.000.000 Treat',
    primaryColor: '#15803d',
    accentColor: '#fde047',
    bonuses: {
      greenPollen: 2.0,
      allPollen: 1.5,
      capacityMult: 1.35,
      walkSpeedMult: 1.1,
      damageMult: 1.1,
      critChanceMult: 1.5,
      critDamageMult: 2.0,
      luckMult: 1.65,
    },
    description: '2x Green Polen · 1.5x Tüm Polen · 1.35x Depolama · 1.1x Hız · 1.1x Hasar · 1.5x Kritik Şans · 2x Kritik Hasar · 1.65x Şans',
  },
  {
    id: 'obsidian_mask',
    name: 'Obsidian Mask',
    shopTab: 'peak',
    priceHoney: 90_000_000_000,
    berries: { blackberries: 3500 },
    treats: 18_000_000,
    berryLabel: '3.500 Blackberry · 18.000.000 Treat',
    primaryColor: '#18181b',
    accentColor: '#a855f7',
    bonuses: {
      blackPollen: 2.0,
      allPollen: 1.45,
      capacityMult: 1.65,
      walkSpeedMult: 1.1,
      damageMult: 1.3,
      critChanceMult: 1.3,
      critDamageMult: 1.7,
      toolPollenMult: 1.2,
    },
    description: '2x Black Polen · 1.45x Tüm Polen · 1.65x Depolama · 1.1x Hız · 1.3x Hasar · 1.3x Kritik Şans · 1.7x Kritik Hasar · 1.2x Tool Poleni',
  },
  {
    id: 'cloud_mask',
    name: 'Cloud Mask',
    shopTab: 'peak',
    priceHoney: 220_000_000_000,
    berries: { whiteberries: 4000 },
    treats: 85_000_000,
    berryLabel: '4.000 Whiteberry · 85.000.000 Treat',
    primaryColor: '#e2e8f0',
    accentColor: '#38bdf8',
    bonuses: {
      whitePollen: 2.3,
      allPollen: 1.65,
      capacityMult: 1.9,
      walkSpeedMult: 1.1,
      damageMult: 1.4,
      critChanceMult: 1.4,
      critDamageMult: 1.4,
      toolPollenMult: 1.1,
    },
    description: '2.3x White Polen · 1.65x Tüm Polen · 1.9x Depolama · 1.1x Hız · 1.4x Hasar · 1.4x Kritik Şans · 1.4x Kritik Hasar · 1.1x Tool Poleni',
  },
  {
    id: 'rainbow_mask',
    name: 'Rainbow Mask',
    shopTab: 'rainbow_tree',
    priceHoney: 7_000_000_000_000_000,
    berries: {
      redberries: 10_000,
      blueberries: 10_000,
      blackberries: 10_000,
      whiteberries: 10_000,
      greenberries: 10_000,
    },
    eggs: {
      superEggs: 7,
      diamondEggs: 7,
      goldEggs: 7,
    },
    requireRainbowBee: true,
    berryLabel: '10.000 Tüm Berryler · 7 Super/Diamond/Gold Egg · Rainbow Bee',
    primaryColor: '#ec4899',
    accentColor: '#38bdf8',
    bonuses: {
      allPollen: 4.0,
      capacityMult: 4.0,
      critDamageBonus: 3.0,
      critChanceBonus: 0.03,
      instantConvert: 0.03,
      rainbowBeeDamageMult: 1.3,
      rainbowBeeConvertMult: 1.3,
      walkSpeedMult: 1.03,
    },
    description:
      '+%300 Polen · +%300 Depolama · +%300 Kritik Gücü · +%3 Kritik Şansı · +%3 Anında Bal · +%30 Rainbow Bee Hasar/Dönüşüm · +%3 Hız · Pasif (Tarladayken): Her 12sn Tsunami, 17sn Flower Ulti, 23sn Rainbow Bombs',
  },
];

export const FIELD_DEFINITIONS: FieldDef[] = [
  // 0 Bee Zone (Central-South Meadow)
  {
    id: 'daisy',
    name: 'Daisy Field',
    subtitle: '0 Arı · %90 Beyaz · Yoğunluk 1-2 · Mob Yok',
    centerX: -24,
    centerZ: 15,
    width: 20,
    depth: 18,
    weights: { white: 0.9, red: 0.0, blue: 0.05, black: 0.0, green: 0.05 },
    densityWeights: [
      { level: 1, weight: 0.95 },
      { level: 2, weight: 0.05 },
    ],
    pollenMultiplier: 1.0,
    requiredBees: 0,
    accentColor: '#f8fafc',
  },
  {
    id: 'daisy_red',
    name: 'Red Flower Field',
    subtitle: '0 Arı · %90 Kırmızı · Yoğunluk 1-2 · 1x Ladybug (Lv.1)',
    centerX: 24,
    centerZ: 15,
    width: 20,
    depth: 18,
    weights: { white: 0.05, red: 0.9, blue: 0.0, black: 0.05, green: 0.0 },
    densityWeights: [
      { level: 1, weight: 0.9 },
      { level: 2, weight: 0.1 },
    ],
    pollenMultiplier: 1.15,
    requiredBees: 0,
    accentColor: '#fb7185',
    mob: {
      type: 'ladybug',
      name: 'Ladybug',
      count: 1,
      level: 1,
      hp: 20,
      respawnSeconds: 45,
      drops: { berryKind: 'redberry', berryMin: 1, berryMax: 5, treatMin: 1, treatMax: 5 },
    },
  },
  // 5 Bee Zone (West Canyon)
  {
    id: 'strawberry',
    name: 'Strawberry Field',
    subtitle: '5 Arı · %85 Kırmızı · Yoğunluk 2-3 · 2x Ladybug (Lv.2)',
    centerX: -57,
    centerZ: 15,
    width: 22,
    depth: 20,
    weights: { white: 0.01, red: 0.85, blue: 0.0, black: 0.14, green: 0.0 },
    densityWeights: [
      { level: 2, weight: 0.9 },
      { level: 3, weight: 0.1 },
    ],
    pollenMultiplier: 1.6,
    requiredBees: 5,
    accentColor: '#f43f5e',
    mob: {
      type: 'ladybug',
      name: 'Ladybug',
      count: 2,
      level: 2,
      hp: 25,
      respawnSeconds: 60,
      drops: { berryKind: 'redberry', berryMin: 1, berryMax: 7, treatMin: 2, treatMax: 5 },
    },
  },
  {
    id: 'spider',
    name: 'Spider Field',
    subtitle: '5 Arı · %100 Siyah · Yoğunluk 2-3 · 1x Spider (Lv.3)',
    centerX: -57,
    centerZ: -36,
    width: 22,
    depth: 20,
    weights: { white: 0.0, red: 0.0, blue: 0.0, black: 1.0, green: 0.0 },
    densityWeights: [
      { level: 3, weight: 0.9 },
      { level: 2, weight: 0.1 },
    ],
    pollenMultiplier: 2.1,
    requiredBees: 5,
    accentColor: '#a855f7',
    mob: {
      type: 'spider',
      name: 'Spider',
      count: 1,
      level: 3,
      hp: 100,
      respawnSeconds: 90,
      drops: { berryKind: 'whiteberry', berryMin: 10, berryMax: 20, treatMin: 10, treatMax: 70 },
    },
  },
  // 10 Bee Zone (East Valley)
  {
    id: 'leaf',
    name: 'Leaf Field',
    subtitle: '10 Arı · %95 Yeşil · Yoğunluk 4-5 · 1x Larva (Lv.5)',
    centerX: 57,
    centerZ: 15,
    width: 22,
    depth: 20,
    weights: { white: 0.05, red: 0.0, blue: 0.0, black: 0.0, green: 0.95 },
    densityWeights: [
      { level: 4, weight: 0.95 },
      { level: 5, weight: 0.05 },
    ],
    pollenMultiplier: 2.8,
    requiredBees: 10,
    accentColor: '#4ade80',
    mob: {
      type: 'larva',
      name: 'Larva',
      count: 1,
      level: 5,
      hp: 300,
      respawnSeconds: 120,
      drops: { berryKind: 'greenberry', berryMin: 25, berryMax: 25, treatMin: 50, treatMax: 150 },
    },
  },
  {
    id: 'pine',
    name: 'Pine Field',
    subtitle: '10 Arı · %90 Mavi · Yoğunluk 4-5 · 1x Bird (Lv.5)',
    centerX: 57,
    centerZ: -36,
    width: 22,
    depth: 20,
    weights: { white: 0.05, red: 0.0, blue: 0.9, black: 0.05, green: 0.0 },
    densityWeights: [
      { level: 5, weight: 0.8 },
      { level: 4, weight: 0.2 },
    ],
    pollenMultiplier: 3.2,
    requiredBees: 10,
    accentColor: '#38bdf8',
    mob: {
      type: 'bird',
      name: 'Bird',
      count: 1,
      level: 5,
      hp: 500,
      respawnSeconds: 120,
      drops: { berryKind: 'blueberry', berryMin: 30, berryMax: 30, treatMin: 100, treatMax: 100 },
    },
  },
  // 15 Bee Zone (North Highland)
  {
    id: 'lavender',
    name: 'Lavender Field',
    subtitle: '15 Arı · %90 Siyah · Yoğunluk 6-8 · 2x Bird (Lv.7)',
    centerX: -21,
    centerZ: -44,
    width: 22,
    depth: 20,
    weights: { white: 0.05, red: 0.0, blue: 0.05, black: 0.9, green: 0.0 },
    densityWeights: [
      { level: 8, weight: 0.8 },
      { level: 7, weight: 0.15 },
      { level: 6, weight: 0.05 },
    ],
    pollenMultiplier: 4.4,
    requiredBees: 15,
    accentColor: '#c084fc',
    mob: {
      type: 'bird',
      name: 'Bird',
      count: 2,
      level: 7,
      hp: 750,
      respawnSeconds: 150,
      drops: { berryKind: 'blackberry', berryMin: 30, berryMax: 30, treatMin: 100, treatMax: 200 },
    },
  },
  {
    id: 'mushroom',
    name: 'Mushroom Field',
    subtitle: '15 Arı · %90 Kırmızı · Yoğunluk 7-8 · 3x Ladybug (Lv.7)',
    centerX: 21,
    centerZ: -44,
    width: 22,
    depth: 20,
    weights: { white: 0.1, red: 0.9, blue: 0.0, black: 0.0, green: 0.0 },
    densityWeights: [
      { level: 7, weight: 0.9 },
      { level: 8, weight: 0.1 },
    ],
    pollenMultiplier: 4.8,
    requiredBees: 15,
    accentColor: '#ef4444',
    mob: {
      type: 'ladybug',
      name: 'Ladybug',
      count: 3,
      level: 7,
      hp: 1000,
      respawnSeconds: 150,
      drops: { berryKind: 'redberry', berryMin: 25, berryMax: 40, treatMin: 25, treatMax: 250 },
    },
  },
  // 20 Bee Zone (Alpine & Coastal Summit)
  {
    id: 'tree',
    name: 'Tree Field',
    subtitle: '20 Arı · %100 Yeşil · Yoğunluk 8 · Forest Dwarf (Lv.10)',
    centerX: -38,
    centerZ: -81,
    width: 24,
    depth: 20,
    weights: { white: 0.0, red: 0.0, blue: 0.0, black: 0.0, green: 1.0 },
    densityWeights: [{ level: 8, weight: 1.0 }],
    pollenMultiplier: 5.2,
    requiredBees: 20,
    accentColor: '#22c55e',
    mob: {
      type: 'forest_dwarf',
      name: 'Forest Dwarf',
      count: 1,
      level: 10,
      hp: 65000,
      respawnSeconds: 900,
      drops: {
        berryKind: 'greenberry',
        berryMin: 10,
        berryMax: 100,
        treatMin: 100,
        treatMax: 500,
        dwarfBoostMs: 15 * 60 * 1000,
      },
    },
  },
  {
    id: 'ocean',
    name: 'Ocean Field',
    subtitle: '20 Arı · %93 Mavi, %7 Beyaz · Yoğunluk 6-8 · Fish Beetle (Lv.8)',
    centerX: 38,
    centerZ: -81,
    width: 24,
    depth: 20,
    weights: { white: 0.07, red: 0.0, blue: 0.93, black: 0.0, green: 0.0 },
    densityWeights: [
      { level: 8, weight: 0.92 },
      { level: 7, weight: 0.07 },
      { level: 6, weight: 0.01 },
    ],
    pollenMultiplier: 5.5,
    requiredBees: 20,
    accentColor: '#0ea5e9',
    mob: {
      type: 'fish_beetle',
      name: 'Fish Beetle',
      count: 1,
      level: 8,
      hp: 5000,
      respawnSeconds: 150,
      drops: {
        berryKind: 'blueberry',
        berryMin: 16,
        berryMax: 42,
        extraBerryKind: 'whiteberry',
        extraBerryMin: 10,
        extraBerryMax: 20,
        treatMin: 0,
        treatMax: 0,
      },
    },
  },
  // 25 Bee Zone (Sky Cloud Citadel)
  {
    id: 'cloud',
    name: 'Cloud Field',
    subtitle: '25 Arı · %100 Beyaz · Yoğunluk 8-9 · Cloud Monster (Lv.11)',
    centerX: 0,
    centerZ: -119,
    width: 30,
    depth: 18,
    weights: { white: 1.0, red: 0.0, blue: 0.0, black: 0.0, green: 0.0 },
    densityWeights: [
      { level: 8, weight: 0.8 },
      { level: 9, weight: 0.2 },
    ],
    pollenMultiplier: 7.0,
    requiredBees: 25,
    accentColor: '#e0f2fe',
    mob: {
      type: 'cloud_monster',
      name: 'Cloud Monster',
      count: 1,
      level: 11,
      hp: 130000,
      respawnSeconds: 900,
      drops: {
        berryKind: 'whiteberry',
        berryMin: 100,
        berryMax: 200,
        treatMin: 1000,
        treatMax: 6000,
        starTreatChance: 0.01,
      },
    },
  },
  // 30 Bee Zone (Peak Citadel Wings)
  {
    id: 'rose',
    name: 'Rose Field',
    subtitle: '30 Arı · %100 Kırmızı · Yoğunluk 9 · Vine Monster (Lv.16)',
    centerX: -48,
    centerZ: -154,
    width: 24,
    depth: 20,
    weights: { white: 0.0, red: 1.0, blue: 0.0, black: 0.0, green: 0.0 },
    densityWeights: [{ level: 9, weight: 1.0 }],
    pollenMultiplier: 8.5,
    requiredBees: 30,
    accentColor: '#f43f5e',
    mob: {
      type: 'vine_monster',
      name: 'Vine Monster',
      count: 1,
      level: 16,
      hp: 600000,
      respawnSeconds: 900,
      drops: {
        berryKind: 'redberry',
        berryMin: 100,
        berryMax: 300,
        treatMin: 10000,
        treatMax: 100000,
        diamondEggChance: 0.04,
        goldEggChance: 0.06,
        silverEggChance: 0.09,
      },
    },
  },
  {
    id: 'orchid',
    name: 'Orchid Field',
    subtitle: '30 Arı · %100 Siyah · Yoğunluk 10 · Orchid Bird (Lv.18)',
    centerX: 48,
    centerZ: -154,
    width: 24,
    depth: 20,
    weights: { white: 0.0, red: 0.0, blue: 0.0, black: 1.0, green: 0.0 },
    densityWeights: [{ level: 10, weight: 1.0 }],
    pollenMultiplier: 10.0,
    requiredBees: 30,
    accentColor: '#a855f7',
    mob: {
      type: 'orchid_bird',
      name: 'Orchid Bird',
      count: 1,
      level: 18,
      hp: 1200000,
      respawnSeconds: 1200,
      drops: {
        berryKind: 'blackberry',
        berryMin: 250,
        berryMax: 500,
        treatMin: 0,
        treatMax: 0,
        diamondEggChance: 0.1,
        starTreatChance: 0.01,
      },
    },
  },
];

export const BADGES: BadgeDef[] = [
  {
    id: 'pollen_badge',
    name: 'Polen Koleksiyoncusu',
    statKey: 'totalPollenCollected',
    tiers: [2500, 25000, 250000, 15000000, 300000000],
    tierNames: ['Bronz', 'Gümüş', 'Altın', 'Elmas', 'Usta'],
    bonusType: 'pollen',
    bonusPerTier: 0.08,
    bonusLabel: 'Tüm Polen',
  },
  {
    id: 'honey_badge',
    name: 'Bal İmparatoru',
    statKey: 'totalHoneyEarned',
    tiers: [3000, 35000, 350000, 20000000, 500000000],
    tierNames: ['Bronz', 'Gümüş', 'Altın', 'Elmas', 'Usta'],
    bonusType: 'convert',
    bonusPerTier: 0.1,
    bonusLabel: 'Bal Dönüşüm Hızı',
  },
  {
    id: 'capacity_badge',
    name: 'Jeton Avcısı',
    statKey: 'tokensCollected',
    tiers: [25, 120, 450, 1500, 5000],
    tierNames: ['Bronz', 'Gümüş', 'Altın', 'Elmas', 'Usta'],
    bonusType: 'capacity',
    bonusPerTier: 0.12,
    bonusLabel: 'Çanta Kapasitesi',
  },
  {
    id: 'battle_badge',
    name: 'Savaşçı Arıcı',
    statKey: 'bugsDefeated',
    tiers: [3, 15, 50, 150, 400],
    tierNames: ['Bronz', 'Gümüş', 'Altın', 'Elmas', 'Usta'],
    bonusType: 'attack',
    bonusPerTier: 0.12,
    bonusLabel: 'Arı Saldırısı',
  },
];

export const HIGHLAND_QUEST_TARGET = 2_500_000;
export const HIGHLAND_QUEST_FIELDS: FieldDef[] = FIELD_DEFINITIONS.filter(
  (f) => f.requiredBees <= 15,
);

export const QUEST_LINE: QuestDef[] = [
  // 0 Arı Bölgesi (Q1 - Q8): Hızlı başlangıç, 1 -> 5 arı
  {
    id: 'q1',
    title: 'İlk Damla Bal',
    giver: 'Siyah Ayı',
    dialogue:
      'Çayıra hoş geldin arıcı! Solundaki Daisy Field’dan 80 polen topla ve kovanında 60 bal üret.',
    introLines: [
      'Selam genç arıcı! Ben Siyah Ayı. Çayırın tüm tatlı bal sırları benden sorulur.',
      'Önce başlangıç küreğini dene: Daisy Field’dan 80 polen toplayıp kovanında 60 bal üret. Döndüğünde ilk ödülün hazır!',
    ],
    completionText: 'Harika başlangıç! İlk balını ürettin.',
    completionLines: [
      'Vay canına, ilk balın mis gibi kokuyor!',
      'Bu 300 Bal, 5 Ödül Bisküvisi ve 1 Bilet senin. 1. Noob Shop’tan ilk çanta veya küreğini alabilirsin!',
    ],
    objectives: [
      { id: 'q1_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 80 },
      { id: 'q1_h', label: 'Bal Üret', type: 'convert_honey', required: 60 },
    ],
    rewards: { honey: 300, treats: 5, tickets: 1 },
  },
  {
    id: 'q2',
    title: 'Kırmızı Çiçekler & İlk Böcek',
    giver: 'Siyah Ayı',
    dialogue:
      'Sağdaki Red Flower Field (0 Arı)’da 220 polen topla, Lv.1 Ladybug’ı yen ve 180 bal üret.',
    introLines: [
      'Şimdi biraz renk katalım! Sağ taraftaki Red Flower Field (0 Arı)’da tatlı kırmızı çiçekler açtı.',
      'Oradan 220 polen topla, tarladaki Lv.1 Ladybug’ı yen ve kovanında 180 bal üret.',
    ],
    completionText: 'Süper iş! İlk böceğini alt ettin.',
    completionLines: [
      'Lv.1 Ladybug’ı alt ettin ve taze kırmızı polen getirdin!',
      'İşte sana 650 Bal, 6 Bisküvi ve 1 Bilet. Artık yeni bir arı yumurtasına çok yakınsın!',
    ],
    objectives: [
      { id: 'q2_r', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 220 },
      { id: 'q2_bug', label: 'Ladybug Yen', type: 'defeat_bug', required: 1 },
      { id: 'q2_h', label: 'Bal Üret', type: 'convert_honey', required: 180 },
    ],
    rewards: { honey: 650, treats: 6, tickets: 1 },
  },
  {
    id: 'q3',
    title: 'İki Tarlanın Dengesi',
    giver: 'Siyah Ayı',
    dialogue:
      'Daisy Field ve Red Flower Field (0 Arı)’dan 450’şer polen topla, tarladan düşen 4 tokeni yakala.',
    introLines: [
      'Arıların çalışırken yere düşen parlayan tokenleri mutlaka topla; sana güçlendirme veya eşya verirler!',
      'İki 0 Arı tarlasından da 450’şer polen toplayıp 4 token yakala.',
    ],
    completionText: 'Harika! Tokenleri toplama alışkanlığını kaptın.',
    completionLines: [
      '1.200 Bal, 8 Bisküvi ve 2 Bilet senin!',
      'Jöle & Bilet Çadırından 1.000 Bal ile ilk Basic Egg yumurtanı alıp kovanına yeni bir arı ekleyebilirsin.',
    ],
    objectives: [
      { id: 'q3_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 450 },
      { id: 'q3_r', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 450 },
      { id: 'q3_tok', label: 'Token Topla', type: 'collect_tokens', required: 4 },
    ],
    rewards: { honey: 1200, treats: 8, tickets: 2 },
  },
  {
    id: 'q4',
    title: 'Renkli Polen Tadımı',
    giver: 'Siyah Ayı',
    dialogue:
      '800 Beyaz ve 800 Kırmızı polen toplayıp 900 bal üret, ayrıca 1 mob alt et.',
    introLines: [
      'Çanta kapasiteni ve küreğini 1. Noob Shop’tan yükseltmeyi unutma!',
      'Şimdi 800 Beyaz, 800 Kırmızı polen topla, 1 mob yen ve 900 bal üret.',
    ],
    completionText: 'Kırmızı ve beyaz polenin uyumu bir harika!',
    completionLines: [
      '2.200 Bal, 10 Bisküvi ve 2 Bilet kazandın!',
      'Bisküvileri kovandaki arılarına sürükleyip seviye atlatabilirsin.',
    ],
    objectives: [
      { id: 'q4_w', label: 'Beyaz Polen Topla', type: 'pollen_color', targetKey: 'white', required: 800 },
      { id: 'q4_r', label: 'Kırmızı Polen Topla', type: 'pollen_color', targetKey: 'red', required: 800 },
      { id: 'q4_bug', label: 'Mob Yen', type: 'defeat_bug', required: 1 },
      { id: 'q4_h', label: 'Bal Üret', type: 'convert_honey', required: 900 },
    ],
    rewards: { honey: 2200, treats: 10, tickets: 2 },
  },
  {
    id: 'q5',
    title: 'Üçlü Sürü & Çayır Mesaisi',
    giver: 'Siyah Ayı',
    dialogue:
      '3 arıya ulaş! Daisy Field ve Red Flower Field (0 Arı)’dan 1.400’er polen toplayıp 1.800 bal üret.',
    introLines: [
      'Sürünü büyütme zamanı! Jöle & Bilet Çadırından Basic Egg alıp kovanındaki boş peteklere bırak.',
      '3 arıya ulaş, başlangıç tarlalarından 1.400’er polen topla ve 1.800 bal üret.',
    ],
    completionText: 'Sürün büyüdükçe işler hızlanıyor!',
    completionLines: [
      '3.800 Bal, 12 Bisküvi ve 2 Bilet senin!',
      '1. Noob Shop’ta Super Shovel & Super Bag seni bekliyor.',
    ],
    objectives: [
      { id: 'q5_bees', label: '3 Arı Sahibi Ol', type: 'own_bees', required: 3 },
      { id: 'q5_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 1400 },
      { id: 'q5_r', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 1400 },
      { id: 'q5_h', label: 'Bal Üret', type: 'convert_honey', required: 1800 },
    ],
    rewards: { honey: 3800, treats: 12, tickets: 2 },
  },
  {
    id: 'q6',
    title: 'Çayırda Tempo Artıyor',
    giver: 'Siyah Ayı',
    dialogue:
      '2.200 Beyaz ve 2.200 Kırmızı polen topla, 8 token yakala ve 2 mob yen.',
    introLines: [
      'Yeni arıların ve yükseltilmiş küreğinle artık polenler çok daha hızlı doluyor!',
      '2.200 Beyaz, 2.200 Kırmızı polen topla, 8 token yakala ve 2 mob yen.',
    ],
    completionText: 'Harika tempo! 5 Arı Kapısı’na çok az kaldı.',
    completionLines: [
      '6.000 Bal, 15 Bisküvi ve 3 Bilet kazandın!',
      'Bir sonraki görevde ilk Kraliyet Jöleni alacaksın.',
    ],
    objectives: [
      { id: 'q6_w', label: 'Beyaz Polen Topla', type: 'pollen_color', targetKey: 'white', required: 2200 },
      { id: 'q6_r', label: 'Kırmızı Polen Topla', type: 'pollen_color', targetKey: 'red', required: 2200 },
      { id: 'q6_tok', label: 'Token Topla', type: 'collect_tokens', required: 8 },
      { id: 'q6_bug', label: 'Mob Yen', type: 'defeat_bug', required: 2 },
    ],
    rewards: { honey: 6000, treats: 15, tickets: 3 },
  },
  {
    id: 'q7',
    title: 'İlk Kraliyet Jölesi Yolunda',
    giver: 'Siyah Ayı',
    dialogue:
      '4 arıya ulaş! Daisy ve Red Flower Field (0 Arı)’dan 3.200’er polen topla, 4.500 bal üret.',
    introLines: [
      'Royal Jelly ile Basic Bee arılarını nadir türlere dönüştürebilirsin!',
      '4 arıya sahip ol, iki tarladan 3.200’er polen topla ve 4.500 bal üret!',
    ],
    completionText: 'İlk Kraliyet Jölen hayırlı olsun!',
    completionLines: [
      '9.000 Bal, 1 Kraliyet Jölesi, 18 Bisküvi ve 3 Bilet senin!',
      'Jöleyi kovandaki bir arının üzerine sürükleyerek türünü değiştirebilirsin.',
    ],
    objectives: [
      { id: 'q7_bees', label: '4 Arı Sahibi Ol', type: 'own_bees', required: 4 },
      { id: 'q7_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 3200 },
      { id: 'q7_r', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 3200 },
      { id: 'q7_h', label: 'Bal Üret', type: 'convert_honey', required: 4500 },
    ],
    rewards: { honey: 9000, royalJellies: 1, treats: 18, tickets: 3 },
  },
  {
    id: 'q8',
    title: '5 Arı Kapısı Açılıyor!',
    giver: 'Siyah Ayı',
    dialogue:
      '5 arıya ulaş! 5.500 toplam polen topla, 5.000 bal üret ve 2 mob yen.',
    introLines: [
      'Batıdaki 5 Arı Kapısı’nın kilidini açma vakti geldi!',
      '5 arıya sahip ol, 5.500 polen toplayıp 5.000 bal üret ve 2 mob alt et.',
    ],
    completionText: '5 Arı Kapısı artık açık! Batı Kanyonu seni bekliyor.',
    completionLines: [
      'Tebrikler! Strawberry Field (5 Arı), Spider Field ve 2. Pro Shop artık erişilebilir!',
      '12.000 Bal, 1 Kraliyet Jölesi, 22 Bisküvi ve 4 Bilet senin.',
    ],
    objectives: [
      { id: 'q8_bees', label: '5 Arı Sahibi Ol', type: 'own_bees', required: 5 },
      { id: 'q8_p', label: 'Toplam Polen Topla', type: 'pollen_total', required: 5500 },
      { id: 'q8_h', label: 'Bal Üret', type: 'convert_honey', required: 5000 },
      { id: 'q8_bug', label: 'Mob Yen', type: 'defeat_bug', required: 2 },
    ],
    rewards: { honey: 12000, royalJellies: 1, treats: 22, tickets: 4 },
  },

  // 5 Arı Bölgesi + 0 Arı Bölgesi Tekrarları (Q9 - Q18): 5 -> 10 arı
  {
    id: 'q9',
    title: 'Çilek Tarlası Keşfi',
    giver: 'Siyah Ayı',
    dialogue:
      '5 Arı Bölgesindeki Strawberry Field’dan 4.500 polen, 0 Arı Red Flower Field’dan 2.500 polen topla ve 6.000 bal üret.',
    introLines: [
      'Batıdaki 5 Arı Kapısı’nın ardındaki Strawberry Field kırmızı polenle parlıyor!',
      'Strawberry Field (5 Arı)’dan 4.500, Red Flower Field (0 Arı)’dan 2.500 polen getir ve 6.000 bal üret.',
    ],
    completionText: 'Kırmızı polen kavanozun ağzına kadar doldu!',
    completionLines: [
      '15.000 Bal, 25 Bisküvi ve 4 Bilet senin!',
      'Şimdi sırada kanyonun kuzeyindeki örümcekli tarla var.',
    ],
    objectives: [
      { id: 'q9_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 4500 },
      { id: 'q9_dr', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 2500 },
      { id: 'q9_h', label: 'Bal Üret', type: 'convert_honey', required: 6000 },
    ],
    rewards: { honey: 15000, treats: 25, tickets: 4 },
  },
  {
    id: 'q10',
    title: 'Siyah Polen & Beyaz Çayır',
    giver: 'Siyah Ayı',
    dialogue:
      'Spider Field’dan 6.000, Daisy Field’dan 3.000 polen topla; 2 mob yen ve 8.000 bal üret.',
    introLines: [
      'Adımdan da anlayacağın üzere Spider Field’daki %100 Siyah Polen benim favorimdir! Lv.3 Spider’a dikkat et.',
      'Spider Field’dan 6.000 ve Daisy Field’dan 3.000 polen topla, 2 mob alt et.',
    ],
    completionText: 'Siyah polenin aroması muhteşem!',
    completionLines: [
      '19.000 Bal, 1 Kraliyet Jölesi, 28 Bisküvi ve 4 Bilet kazandın!',
      '2. Pro Shop batı kanyonunda seni bekliyor — yeni kürek ve çantalara mutlaka göz at!',
    ],
    objectives: [
      { id: 'q10_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 6000 },
      { id: 'q10_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 3000 },
      { id: 'q10_bug', label: 'Mob Yen', type: 'defeat_bug', required: 2 },
      { id: 'q10_h', label: 'Bal Üret', type: 'convert_honey', required: 8000 },
    ],
    rewards: { honey: 19000, royalJellies: 1, treats: 28, tickets: 4 },
  },
  {
    id: 'q11',
    title: 'Altı Arılı Sürü',
    giver: 'Siyah Ayı',
    dialogue:
      '6 arıya ulaş! Strawberry Field (5 Arı) ve Spider Field’dan 8.000’er polen topla, 14 token yakala.',
    introLines: [
      'Sürünü yavaş yavaş 10 Arı Kapısı’na hazırlamalıyız.',
      '6 arıya sahip ol, iki 5 Arı tarlasından da 8.000’er polen topla ve 14 token yakala!',
    ],
    completionText: 'Sürün gitgide güçleniyor!',
    completionLines: [
      '24.000 Bal, 30 Bisküvi ve 5 Bilet senin!',
      'Kanyon tarlalarından düşen meyveler arılarına ekstra TP kazandırır.',
    ],
    objectives: [
      { id: 'q11_bees', label: '6 Arı Sahibi Ol', type: 'own_bees', required: 6 },
      { id: 'q11_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 8000 },
      { id: 'q11_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 8000 },
      { id: 'q11_tok', label: 'Token Topla', type: 'collect_tokens', required: 14 },
    ],
    rewards: { honey: 24000, treats: 30, tickets: 5 },
  },
  {
    id: 'q12',
    title: 'Üç Renk Polen Karması',
    giver: 'Siyah Ayı',
    dialogue:
      '10.000 Siyah, 9.000 Kırmızı ve 4.500 Beyaz polen topla; ayrıca 3 mob yen.',
    introLines: [
      'Bugün özel bir bal tarifi deniyorum: Siyah, Kırmızı ve Beyaz polenlerin kusursuz karışımı!',
      'Gerekli renkleri uygun tarlalardan topla ve 3 mobu temizle.',
    ],
    completionText: 'Bu karışımın tadı eşsiz oldu!',
    completionLines: [
      '30.000 Bal, 1 Kraliyet Jölesi, 35 Bisküvi ve 5 Bilet senin!',
      'Bir sonraki görevde seni harika bir Gümüş Yumurta bekliyor.',
    ],
    objectives: [
      { id: 'q12_bk', label: 'Siyah Polen Topla', type: 'pollen_color', targetKey: 'black', required: 10000 },
      { id: 'q12_r', label: 'Kırmızı Polen Topla', type: 'pollen_color', targetKey: 'red', required: 9000 },
      { id: 'q12_w', label: 'Beyaz Polen Topla', type: 'pollen_color', targetKey: 'white', required: 4500 },
      { id: 'q12_bug', label: 'Mob Yen', type: 'defeat_bug', required: 3 },
    ],
    rewards: { honey: 30000, royalJellies: 1, treats: 35, tickets: 5 },
  },
  {
    id: 'q13',
    title: 'Gümüş Yumurta Ödülü',
    giver: 'Siyah Ayı',
    dialogue:
      '7 arıya ulaş! Strawberry ve Spider Field’dan 12.000’er, Red Flower Field (0 Arı)’dan 5.000 polen topla.',
    introLines: [
      'Elimde parıldayan bir Gümüş Yumurta var — garantili Nadir veya üstü arı çıkarır!',
      '7 arıya sahip ol, 5 Arı tarlalarından 12.000’er ve Red Flower Field (0 Arı)’dan 5.000 polen getir!',
    ],
    completionText: 'Gümüş Yumurta artık senin!',
    completionLines: [
      '38.000 Bal, 1 Gümüş Yumurta, 38 Bisküvi ve 6 Bilet kazandın!',
      'Gümüş Yumurtayı boş bir kovan peteğine bırakmayı unutma.',
    ],
    objectives: [
      { id: 'q13_bees', label: '7 Arı Sahibi Ol', type: 'own_bees', required: 7 },
      { id: 'q13_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 12000 },
      { id: 'q13_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 12000 },
      { id: 'q13_dr', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 5000 },
    ],
    rewards: { honey: 38000, silverEggs: 1, treats: 38, tickets: 6 },
  },
  {
    id: 'q14',
    title: 'Örümcek Ağı & Papatyalar',
    giver: 'Siyah Ayı',
    dialogue:
      'Spider Field’dan 15.000, Daisy Field’dan 6.000 polen topla; 18 token yakala ve 20.000 bal üret.',
    introLines: [
      'Spider Field’ın yoğun çiçekleri ile başlangıçtaki Daisy Field arasında kısa bir tur zamanı!',
      'İki tarladan polenleri topla, 18 token yakala ve 20.000 bal üret.',
    ],
    completionText: 'Çayırlar senden soruluyor!',
    completionLines: [
      '46.000 Bal, 1 Kraliyet Jölesi, 42 Bisküvi ve 6 Bilet senin!',
      'Adım adım doğudaki 10 Arı Kapısı’na yaklaşıyoruz.',
    ],
    objectives: [
      { id: 'q14_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 15000 },
      { id: 'q14_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 6000 },
      { id: 'q14_tok', label: 'Token Topla', type: 'collect_tokens', required: 18 },
      { id: 'q14_h', label: 'Bal Üret', type: 'convert_honey', required: 20000 },
    ],
    rewards: { honey: 46000, royalJellies: 1, treats: 42, tickets: 6 },
  },
  {
    id: 'q15',
    title: 'Sekiz Arı & Kırmızı Dalga',
    giver: 'Siyah Ayı',
    dialogue:
      '8 arıya ulaş! Strawberry Field (5 Arı)’dan 18.000, Red Flower Field (0 Arı)’dan 7.000 polen topla ve 3 mob yen.',
    introLines: [
      'Kırmızı çiçek tarlalarımız bugün rekor seviyede polen veriyor!',
      '8 arıya ulaş, iki kırmızı tarladan polenleri getir ve 3 mobu alt et.',
    ],
    completionText: 'Kırmızı polen fırtınası gibi estin!',
    completionLines: [
      '55.000 Bal, 45 Bisküvi ve 6 Bilet kazandın!',
      '2. Pro Shop’taki Reinforced ve Golden ekipmanlar işini çok hızlandıracaktır.',
    ],
    objectives: [
      { id: 'q15_bees', label: '8 Arı Sahibi Ol', type: 'own_bees', required: 8 },
      { id: 'q15_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 18000 },
      { id: 'q15_dr', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 7000 },
      { id: 'q15_bug', label: 'Mob Yen', type: 'defeat_bug', required: 3 },
    ],
    rewards: { honey: 55000, treats: 45, tickets: 6 },
  },
  {
    id: 'q16',
    title: 'Batı Kanyonu Ustalığı',
    giver: 'Siyah Ayı',
    dialogue:
      'Spider Field ve Strawberry Field’dan 22.000’er polen toplayıp 32.000 bal üret.',
    introLines: [
      '5 Arı Bölgesini tamamen fethettiğini gösterme vakti!',
      'İki tarladan da 22.000’er polen topla ve 32.000 bal üret.',
    ],
    completionText: 'Kanyonu adeta süpürdün!',
    completionLines: [
      '65.000 Bal, 2 Kraliyet Jölesi, 50 Bisküvi ve 7 Bilet senin!',
      '10 Arı Kapısı’na yalnızca 2 arı kaldı!',
    ],
    objectives: [
      { id: 'q16_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 22000 },
      { id: 'q16_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 22000 },
      { id: 'q16_h', label: 'Bal Üret', type: 'convert_honey', required: 32000 },
    ],
    rewards: { honey: 65000, royalJellies: 2, treats: 50, tickets: 7 },
  },
  {
    id: 'q17',
    title: 'Dokuz Arının Maratonu',
    giver: 'Siyah Ayı',
    dialogue:
      '9 arıya ulaş, 35.000 toplam polen ve Daisy Field’dan 8.000 polen topla, 22 token yakala, 4 mob yen.',
    introLines: [
      '10 Arı Kapısı öncesindeki son büyük hazırlık!',
      '9 arıya ulaş, Daisy Field’a da uğrayıp toplam 35.000 polen, 22 token ve 4 mob tamamla.',
    ],
    completionText: 'Muazzam tempo!',
    completionLines: [
      '78.000 Bal, 55 Bisküvi ve 7 Bilet senin!',
      'Şimdi 10. arını alıp doğudaki büyük kapıyı açalım!',
    ],
    objectives: [
      { id: 'q17_bees', label: '9 Arı Sahibi Ol', type: 'own_bees', required: 9 },
      { id: 'q17_p', label: 'Toplam Polen Topla', type: 'pollen_total', required: 35000 },
      { id: 'q17_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 8000 },
      { id: 'q17_tok', label: 'Token Topla', type: 'collect_tokens', required: 22 },
      { id: 'q17_bug', label: 'Mob Yen', type: 'defeat_bug', required: 4 },
    ],
    rewards: { honey: 78000, treats: 55, tickets: 7 },
  },
  {
    id: 'q18',
    title: '10 Arı Kapısı’na Giriş',
    giver: 'Siyah Ayı',
    dialogue:
      '10 arıya ulaş! Spider ve Strawberry Field’dan 28.000’er polen toplayıp 50.000 bal üret.',
    introLines: [
      'Doğudaki 10 Arı Kapısı’nın ardında Yeşil Leaf Field, Mavi Pine Field ve 3. Advanced Shop seni bekliyor!',
      '10 arıya ulaş, 5 Arı tarlalarından 28.000’er polen getir ve 50.000 bal üret.',
    ],
    completionText: '10 Arı Kapısı açıldı! Doğu Vadisine hoş geldin!',
    completionLines: [
      '95.000 Bal, 2 Kraliyet Jölesi, 60 Bisküvi ve 8 Bilet senin!',
      'Leaf Field’da Lv.5 Larva, Pine Field’da ise Lv.5 Bird var — dikkatli ol!',
    ],
    objectives: [
      { id: 'q18_bees', label: '10 Arı Sahibi Ol', type: 'own_bees', required: 10 },
      { id: 'q18_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 28000 },
      { id: 'q18_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 28000 },
      { id: 'q18_h', label: 'Bal Üret', type: 'convert_honey', required: 50000 },
    ],
    rewards: { honey: 95000, royalJellies: 2, treats: 60, tickets: 8 },
  },

  // 10 Arı Bölgesi + 0 & 5 Arı Tekrarları (Q19 - Q28): 10 -> 15 arı (18'den sonra zorluk artışı!)
  {
    id: 'q19',
    title: 'Yeşil Yaprak & Papatya Esintisi',
    giver: 'Siyah Ayı',
    dialogue:
      'Leaf Field’dan 80.000, Daisy Field’dan 25.000 polen topla, 25 token yakala ve 90.000 bal üret.',
    introLines: [
      '10 Arı Bölgesine geçtin, artık görevler çok daha ciddi ve bol ödüllü olacak!',
      'Leaf Field’dan 80.000 ve Daisy Field’dan 25.000 polen topla, 25 token yakala ve 90.000 bal üret.',
    ],
    completionText: 'Zorlu yeni etaba harika giriş yaptın!',
    completionLines: [
      '180.000 Bal, 80 Bisküvi ve 10 Bilet senin!',
      'Şimdi çam ormanına çıkma vakti.',
    ],
    objectives: [
      { id: 'q19_lf', label: 'Leaf Field Poleni', type: 'pollen_field', targetKey: 'leaf', required: 80000 },
      { id: 'q19_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 25000 },
      { id: 'q19_tok', label: 'Token Topla', type: 'collect_tokens', required: 25 },
      { id: 'q19_h', label: 'Bal Üret', type: 'convert_honey', required: 90000 },
    ],
    rewards: { honey: 180000, treats: 80, tickets: 10 },
  },
  {
    id: 'q20',
    title: 'Çam Ormanı & Örümcek Mağarası',
    giver: 'Siyah Ayı',
    dialogue:
      'Pine Field’dan 110.000, Spider Field’dan 45.000 polen topla, 5 mob yen ve 135.000 bal üret.',
    introLines: [
      'Pine Field çayırın ilk yoğun Mavi polen tarlasıdır; ama Lv.5 Bird dikkat ister!',
      'Pine Field’dan 110.000, Spider Field’dan 45.000 polen getir, 5 mob alt et ve 135.000 bal üret.',
    ],
    completionText: 'Mavi polenin ferahlığı kovanı sardı!',
    completionLines: [
      '250.000 Bal, 2 Kraliyet Jölesi, 95 Bisküvi ve 10 Bilet senin!',
      '3. Advanced Shop’tan Elite ekipmanları almaya başla!',
    ],
    objectives: [
      { id: 'q20_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 110000 },
      { id: 'q20_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 45000 },
      { id: 'q20_bug', label: 'Mob Yen', type: 'defeat_bug', required: 5 },
      { id: 'q20_h', label: 'Bal Üret', type: 'convert_honey', required: 135000 },
    ],
    rewards: { honey: 250000, royalJellies: 2, treats: 95, tickets: 10 },
  },
  {
    id: 'q21',
    title: 'On Bir Arılı Hasat',
    giver: 'Siyah Ayı',
    dialogue:
      '11 arıya ulaş! Leaf ve Pine Field’dan 140.000’er, Strawberry Field (5 Arı)’dan 65.000 polen topla ve 220.000 bal üret.',
    introLines: [
      'Sürünü büyütmeye devam et; Doğu Vadisinin yoğun çiçekleri seni hızla güçlendirecek!',
      '11 arıya sahip ol, Leaf & Pine tarlalarından 140.000’er, Strawberry’den 65.000 polen topla ve 220.000 bal üret.',
    ],
    completionText: 'Sürün büyüdükçe büyük siparişleri eritiyorsun!',
    completionLines: [
      '340.000 Bal, 110 Bisküvi ve 11 Bilet senin!',
      'Arılarına Ayakkabı Dükkanından hızlandırıcı botlar almayı unutma.',
    ],
    objectives: [
      { id: 'q21_bees', label: '11 Arı Sahibi Ol', type: 'own_bees', required: 11 },
      { id: 'q21_lf', label: 'Leaf Field Poleni', type: 'pollen_field', targetKey: 'leaf', required: 140000 },
      { id: 'q21_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 140000 },
      { id: 'q21_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 65000 },
      { id: 'q21_h', label: 'Bal Üret', type: 'convert_honey', required: 220000 },
    ],
    rewards: { honey: 340000, treats: 110, tickets: 11 },
  },
  {
    id: 'q22',
    title: 'Orman Nektarı & Jetonlar',
    giver: 'Siyah Ayı',
    dialogue:
      '180.000 Yeşil ve 180.000 Mavi polen topla, 42 token yakala ve 6 mob yen.',
    introLines: [
      'Yeşil ve Mavi polenlerden dev bir yaz şerbeti hazırlıyorum!',
      '180.000 Yeşil, 180.000 Mavi polen topla, 42 token yakala ve 6 mob yen.',
    ],
    completionText: 'Mükemmel şerbet malzemeleri!',
    completionLines: [
      '450.000 Bal, 3 Kraliyet Jölesi, 125 Bisküvi ve 12 Bilet senin!',
      'Bir sonraki görevde seni yeni bir Gümüş Yumurta bekliyor.',
    ],
    objectives: [
      { id: 'q22_g', label: 'Yeşil Polen Topla', type: 'pollen_color', targetKey: 'green', required: 180000 },
      { id: 'q22_b', label: 'Mavi Polen Topla', type: 'pollen_color', targetKey: 'blue', required: 180000 },
      { id: 'q22_tok', label: 'Token Topla', type: 'collect_tokens', required: 42 },
      { id: 'q22_bug', label: 'Mob Yen', type: 'defeat_bug', required: 6 },
    ],
    rewards: { honey: 450000, royalJellies: 3, treats: 125, tickets: 12 },
  },
  {
    id: 'q23',
    title: 'On İki Arı & Gümüş Ödül',
    giver: 'Siyah Ayı',
    dialogue:
      '12 arıya ulaş! Leaf Field’dan 240.000, Red Flower Field (0 Arı)’dan 50.000 polen toplayıp 350.000 bal üret.',
    introLines: [
      'Elimdeki son Gümüş Yumurtalardan biri için ter dökmeye hazır mısın?',
      '12 arıya ulaş, Leaf Field ile Red Flower Field (0 Arı)’dan polenleri topla ve 350.000 bal üret!',
    ],
    completionText: 'Gümüş Yumurta senin oldu!',
    completionLines: [
      '580.000 Bal, 1 Gümüş Yumurta, 140 Bisküvi ve 12 Bilet kazandın!',
      '15 Arı Kapısı’na sadece 3 arı kaldı.',
    ],
    objectives: [
      { id: 'q23_bees', label: '12 Arı Sahibi Ol', type: 'own_bees', required: 12 },
      { id: 'q23_lf', label: 'Leaf Field Poleni', type: 'pollen_field', targetKey: 'leaf', required: 240000 },
      { id: 'q23_dr', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 50000 },
      { id: 'q23_h', label: 'Bal Üret', type: 'convert_honey', required: 350000 },
    ],
    rewards: { honey: 580000, silverEggs: 1, treats: 140, tickets: 12 },
  },
  {
    id: 'q24',
    title: 'Doğu & Batı Rüzgarları',
    giver: 'Siyah Ayı',
    dialogue:
      'Pine Field’dan 300.000, Spider Field’dan 110.000 polen topla; 50 token yakala, 7 mob yen ve 420.000 bal üret.',
    introLines: [
      'Pine Field’ın serin rüzgarı ve Spider Field’ın gizemi bugün ağır bir siparişle seni çağırıyor.',
      'İki tarladan polenleri getir, 50 token yakala, 7 mobu alt et ve 420.000 bal üret.',
    ],
    completionText: 'Rüzgar gibi hızlıydın!',
    completionLines: [
      '750.000 Bal, 3 Kraliyet Jölesi, 160 Bisküvi ve 13 Bilet senin!',
      'Süründeki arıları Royal Jelly ile çeşitlendirmeye devam et.',
    ],
    objectives: [
      { id: 'q24_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 300000 },
      { id: 'q24_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 110000 },
      { id: 'q24_tok', label: 'Token Topla', type: 'collect_tokens', required: 50 },
      { id: 'q24_bug', label: 'Mob Yen', type: 'defeat_bug', required: 7 },
      { id: 'q24_h', label: 'Bal Üret', type: 'convert_honey', required: 420000 },
    ],
    rewards: { honey: 750000, royalJellies: 3, treats: 160, tickets: 13 },
  },
  {
    id: 'q25',
    title: 'Yolun Yarısı: Üç Bölge Turu',
    giver: 'Siyah Ayı',
    dialogue:
      '13 arıya ulaş! Leaf ve Pine Field’dan 360.000’er, Daisy Field’dan 65.000 polen topla ve 600.000 bal üret.',
    introLines: [
      '50 görevlik büyük maratonun tam yarısındasın — şimdi gerçek bir hasat zamanı!',
      '13 arıya sahip ol, Leaf & Pine’dan 360.000’er, Daisy’den 65.000 polen topla ve 600.000 bal üret.',
    ],
    completionText: 'Yarı yol zaferi! Üç tarlayı da kusursuz temizledin!',
    completionLines: [
      '950.000 Bal, 180 Bisküvi ve 14 Bilet senin!',
      'Kuzeydeki 15 Arı Kapısı artık çok yakın!',
    ],
    objectives: [
      { id: 'q25_bees', label: '13 Arı Sahibi Ol', type: 'own_bees', required: 13 },
      { id: 'q25_lf', label: 'Leaf Field Poleni', type: 'pollen_field', targetKey: 'leaf', required: 360000 },
      { id: 'q25_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 360000 },
      { id: 'q25_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 65000 },
      { id: 'q25_h', label: 'Bal Üret', type: 'convert_honey', required: 600000 },
    ],
    rewards: { honey: 950000, treats: 180, tickets: 14 },
  },
  {
    id: 'q26',
    title: 'Saf Renk Patlaması',
    giver: 'Siyah Ayı',
    dialogue:
      '450.000 Mavi ve 450.000 Yeşil polen, Strawberry Field (5 Arı)’dan 150.000 polen topla ve 850.000 bal üret.',
    introLines: [
      'Renk boost tokenlerini koruyarak polen kazancını zirveye taşıma vakti!',
      'Mavi, Yeşil ve Çilek tarlasından polenleri toplayıp 850.000 bal üret.',
    ],
    completionText: 'Boostların gücünü konuşturmuşsun!',
    completionLines: [
      '1.200.000 Bal, 4 Kraliyet Jölesi, 200 Bisküvi ve 15 Bilet senin!',
      'Milyonluk ödüllere adım adım yaklaştın.',
    ],
    objectives: [
      { id: 'q26_b', label: 'Mavi Polen Topla', type: 'pollen_color', targetKey: 'blue', required: 450000 },
      { id: 'q26_g', label: 'Yeşil Polen Topla', type: 'pollen_color', targetKey: 'green', required: 450000 },
      { id: 'q26_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 150000 },
      { id: 'q26_h', label: 'Bal Üret', type: 'convert_honey', required: 850000 },
    ],
    rewards: { honey: 1200000, royalJellies: 4, treats: 200, tickets: 15 },
  },
  {
    id: 'q27',
    title: 'On Dört Arı Kuşatması',
    giver: 'Siyah Ayı',
    dialogue:
      '14 arıya ulaş! Leaf ve Pine Field’dan 520.000’er, Spider Field’dan 180.000 polen topla ve 8 mob yen.',
    introLines: [
      '15 Arı Kapısı öncesindeki son büyük sınav!',
      '14 arıya ulaş, Leaf, Pine ve Spider tarlalarındaki siparişi tamamlayıp 8 mob alt et.',
    ],
    completionText: 'Harika! Son bir arı kaldı!',
    completionLines: [
      '1.500.000 Bal, 220 Bisküvi ve 16 Bilet kazandın!',
      'Bir sonraki görevde Altın Yumurta seni bekliyor!',
    ],
    objectives: [
      { id: 'q27_bees', label: '14 Arı Sahibi Ol', type: 'own_bees', required: 14 },
      { id: 'q27_lf', label: 'Leaf Field Poleni', type: 'pollen_field', targetKey: 'leaf', required: 520000 },
      { id: 'q27_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 520000 },
      { id: 'q27_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 180000 },
      { id: 'q27_bug', label: 'Mob Yen', type: 'defeat_bug', required: 8 },
    ],
    rewards: { honey: 1500000, treats: 220, tickets: 16 },
  },
  {
    id: 'q28',
    title: '15 Arı Kapısı & Altın Ödül',
    giver: 'Siyah Ayı',
    dialogue:
      '15 arıya ulaş! 1.400.000 toplam polen topla, 65 token yakala ve 1.250.000 bal üret.',
    introLines: [
      'Kuzey Yaylasındaki 15 Arı Kapısı’nın ardında Lv.7 mobların koruduğu Lavender ve Mushroom Field bulunuyor!',
      '15 arıya ulaş, 1.400.000 polen topla, 65 token yakala ve 1.250.000 bal üret.',
    ],
    completionText: '15 Arı Kapısı açıldı! Altın Yumurta senin!',
    completionLines: [
      '1.900.000 Bal, 1 Altın Yumurta, 4 Kraliyet Jölesi, 250 Bisküvi ve 17 Bilet kazandın!',
      'Lavender ve Mushroom Field’daki 7-8 yoğunluklu devasa çiçeklere hazır ol!',
    ],
    objectives: [
      { id: 'q28_bees', label: '15 Arı Sahibi Ol', type: 'own_bees', required: 15 },
      { id: 'q28_p', label: 'Toplam Polen Topla', type: 'pollen_total', required: 1400000 },
      { id: 'q28_tok', label: 'Token Topla', type: 'collect_tokens', required: 65 },
      { id: 'q28_h', label: 'Bal Üret', type: 'convert_honey', required: 1250000 },
    ],
    rewards: { honey: 1900000, goldEggs: 1, royalJellies: 4, treats: 250, tickets: 17 },
  },

  // 15 Arı Bölgesi + Önceki Bölgeler (Q29 - Q38): 15 -> 20 arı
  {
    id: 'q29',
    title: 'Lavanta Yaylası & Örümcek',
    giver: 'Siyah Ayı',
    dialogue:
      'Lavender Field’dan 800.000, Spider Field’dan 250.000 polen toplayıp 1.100.000 bal üret.',
    introLines: [
      'Lavender Field %90 Siyah polenle tam bir siyah bal cenneti!',
      'Lavender Field’dan 800.000 ve Spider Field’dan 250.000 polen topla, 1.100.000 bal üret.',
    ],
    completionText: 'Lavanta kokulu siyah balın eşi benzeri yok!',
    completionLines: [
      '2.400.000 Bal, 280 Bisküvi ve 18 Bilet senin!',
      'Sırada 3 adet Lv.7 Ladybug’ın koruduğu Mushroom Field var!',
    ],
    objectives: [
      { id: 'q29_lv', label: 'Lavender Field Poleni', type: 'pollen_field', targetKey: 'lavender', required: 800000 },
      { id: 'q29_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 250000 },
      { id: 'q29_h', label: 'Bal Üret', type: 'convert_honey', required: 1100000 },
    ],
    rewards: { honey: 2400000, treats: 280, tickets: 18 },
  },
  {
    id: 'q30',
    title: 'Mantar Tarlası & Çilek',
    giver: 'Siyah Ayı',
    dialogue:
      'Mushroom Field’dan 950.000, Strawberry Field (5 Arı)’dan 280.000 polen topla, 8 mob yen ve 1.400.000 bal üret.',
    introLines: [
      'Mushroom Field’daki dev kırmızı mantar çiçeklerini Lv.7 Ladybug sürüsü koruyor!',
      'Mushroom Field’dan 950.000, Strawberry Field’dan 280.000 polen topla, 8 mob yen ve 1.400.000 bal üret.',
    ],
    completionText: 'Üçlü Ladybug bile seni durduramadı!',
    completionLines: [
      '3.000.000 Bal, 5 Kraliyet Jölesi, 310 Bisküvi ve 18 Bilet kazandın!',
      '3. Advanced Shop’tan Royal Shovel & Royal Bag artık şart!',
    ],
    objectives: [
      { id: 'q30_ms', label: 'Mushroom Field Poleni', type: 'pollen_field', targetKey: 'mushroom', required: 950000 },
      { id: 'q30_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 280000 },
      { id: 'q30_bug', label: 'Mob Yen', type: 'defeat_bug', required: 8 },
      { id: 'q30_h', label: 'Bal Üret', type: 'convert_honey', required: 1400000 },
    ],
    rewards: { honey: 3000000, royalJellies: 5, treats: 310, tickets: 18 },
  },
  {
    id: 'q31',
    title: 'On Altı Arı Gücü',
    giver: 'Siyah Ayı',
    dialogue:
      '16 arıya ulaş! Lavender ve Mushroom Field’dan 1.250.000’er, Pine Field’dan 500.000 polen topla ve 2.200.000 bal üret.',
    introLines: [
      '15 Arı Bölgesinde ustalaşırken Pine Field’daki mavi çiçekleri de tazeleyelim.',
      '16 arıya ulaş, Lavender & Mushroom’dan 1.250.000’er, Pine’dan 500.000 polen getir ve 2.200.000 bal üret.',
    ],
    completionText: 'Bu üç tarla adeta parıldıyor!',
    completionLines: [
      '3.800.000 Bal, 340 Bisküvi ve 19 Bilet senin!',
      '20 Arı Kapısı’na 4 arı kaldı.',
    ],
    objectives: [
      { id: 'q31_bees', label: '16 Arı Sahibi Ol', type: 'own_bees', required: 16 },
      { id: 'q31_lv', label: 'Lavender Field Poleni', type: 'pollen_field', targetKey: 'lavender', required: 1250000 },
      { id: 'q31_ms', label: 'Mushroom Field Poleni', type: 'pollen_field', targetKey: 'mushroom', required: 1250000 },
      { id: 'q31_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 500000 },
      { id: 'q31_h', label: 'Bal Üret', type: 'convert_honey', required: 2200000 },
    ],
    rewards: { honey: 3800000, treats: 340, tickets: 19 },
  },
  {
    id: 'q32',
    title: 'Koyu & Kızıl Şölen',
    giver: 'Siyah Ayı',
    dialogue:
      '1.500.000 Siyah ve 1.500.000 Kırmızı polen, Daisy Field’dan 140.000 polen topla ve 75 token yakala.',
    introLines: [
      'Siyah ve Kırmızı polenlerin yüksek yoğunlukta toplanma zamanı — emektar Daisy Field’ı da ihmal etmeden!',
      '1.500.000 Siyah, 1.500.000 Kırmızı, 140.000 Daisy Field poleni topla ve 75 token yakala.',
    ],
    completionText: 'Müthiş bir hasat oldu!',
    completionLines: [
      '4.700.000 Bal, 6 Kraliyet Jölesi, 380 Bisküvi ve 20 Bilet senin!',
      'Bir sonraki görevde seni yeni bir Altın Yumurta bekliyor!',
    ],
    objectives: [
      { id: 'q32_bk', label: 'Siyah Polen Topla', type: 'pollen_color', targetKey: 'black', required: 1500000 },
      { id: 'q32_r', label: 'Kırmızı Polen Topla', type: 'pollen_color', targetKey: 'red', required: 1500000 },
      { id: 'q32_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 140000 },
      { id: 'q32_tok', label: 'Token Topla', type: 'collect_tokens', required: 75 },
    ],
    rewards: { honey: 4700000, royalJellies: 6, treats: 380, tickets: 20 },
  },
  {
    id: 'q33',
    title: 'Lavanta & Yaprak İttifakı',
    giver: 'Siyah Ayı',
    dialogue:
      '17 arıya ulaş! Lavender Field’dan 1.900.000, Leaf Field’dan 750.000 polen topla, 10 mob yen ve 2.800.000 bal üret.',
    introLines: [
      'Yeni bir Altın Yumurta için sıkı bir mücadeleye hazır mısın?',
      '17 arıya sahip ol, Lavender ve Leaf Field siparişini tamamla, 10 mob yen ve 2.800.000 bal üret!',
    ],
    completionText: 'Altın Yumurta senin oldu!',
    completionLines: [
      '5.800.000 Bal, 1 Altın Yumurta, 420 Bisküvi ve 21 Bilet kazandın!',
      'Arılarına seviye atlatmak için bisküvileri kullanmayı unutma!',
    ],
    objectives: [
      { id: 'q33_bees', label: '17 Arı Sahibi Ol', type: 'own_bees', required: 17 },
      { id: 'q33_lv', label: 'Lavender Field Poleni', type: 'pollen_field', targetKey: 'lavender', required: 1900000 },
      { id: 'q33_lf', label: 'Leaf Field Poleni', type: 'pollen_field', targetKey: 'leaf', required: 750000 },
      { id: 'q33_bug', label: 'Mob Yen', type: 'defeat_bug', required: 10 },
      { id: 'q33_h', label: 'Bal Üret', type: 'convert_honey', required: 2800000 },
    ],
    rewards: { honey: 5800000, goldEggs: 1, treats: 420, tickets: 21 },
  },
  {
    id: 'q34',
    title: 'Eski & Yeni Kırmızı Çiçekler',
    giver: 'Siyah Ayı',
    dialogue:
      'Mushroom Field’dan 2.300.000, Red Flower Field (0 Arı)’dan 200.000, Pine Field’dan 900.000 polen toplayıp 3.400.000 bal üret.',
    introLines: [
      'İlk kırmızı çiçek tarlan olan Red Flower Field (0 Arı)’ya dönüp yeni ekipmanlarının farkını göster!',
      'Mushroom, Red Flower (0 Arı) ve Pine Field’dan polenleri topla, 3.400.000 bal üret.',
    ],
    completionText: 'Eski tarlalar bile ekipmanlarınla şenlendi!',
    completionLines: [
      '7.200.000 Bal, 7 Kraliyet Jölesi, 460 Bisküvi ve 22 Bilet senin!',
      '20 Arı Zirvesine doğru büyük adımlarla ilerliyoruz.',
    ],
    objectives: [
      { id: 'q34_ms', label: 'Mushroom Field Poleni', type: 'pollen_field', targetKey: 'mushroom', required: 2300000 },
      { id: 'q34_dr', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 200000 },
      { id: 'q34_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 900000 },
      { id: 'q34_h', label: 'Bal Üret', type: 'convert_honey', required: 3400000 },
    ],
    rewards: { honey: 7200000, royalJellies: 7, treats: 460, tickets: 22 },
  },
  {
    id: 'q35',
    title: 'On Sekiz Arı Taarruzu',
    giver: 'Siyah Ayı',
    dialogue:
      '18 arıya ulaş! Lavender ve Mushroom Field’dan 2.800.000’er polen topla, 95 token yakala ve 11 mob yen.',
    introLines: [
      '15 Arı Bölgesindeki tüm moblara karşı tam taarruz zamanı!',
      '18 arıya sahip ol, Lavender & Mushroom tarlalarından 2.800.000’er polen topla, 95 token yakala ve 11 mob yen.',
    ],
    completionText: 'Arıların durdurulamaz bir orduya dönüştü!',
    completionLines: [
      '8.800.000 Bal, 500 Bisküvi ve 23 Bilet senin!',
      '20 Arı Kapısı’na sadece 2 arı kaldı.',
    ],
    objectives: [
      { id: 'q35_bees', label: '18 Arı Sahibi Ol', type: 'own_bees', required: 18 },
      { id: 'q35_lv', label: 'Lavender Field Poleni', type: 'pollen_field', targetKey: 'lavender', required: 2800000 },
      { id: 'q35_ms', label: 'Mushroom Field Poleni', type: 'pollen_field', targetKey: 'mushroom', required: 2800000 },
      { id: 'q35_tok', label: 'Token Topla', type: 'collect_tokens', required: 95 },
      { id: 'q35_bug', label: 'Mob Yen', type: 'defeat_bug', required: 11 },
    ],
    rewards: { honey: 8800000, treats: 500, tickets: 23 },
  },
  {
    id: 'q36',
    title: 'Kuzeyden Batıya Büyük Sevkiyat',
    giver: 'Siyah Ayı',
    dialogue:
      '6.500.000 toplam polen, Spider Field ve Strawberry Field (5 Arı)’dan 550.000’er polen toplayıp 5.200.000 bal üret.',
    introLines: [
      'Tüm çayırı kapsayan devasa bir bal sevkiyatı hazırlıyoruz!',
      'Spider ve Strawberry tarlalarına tekrar uğra, toplam 6.500.000 polen toplayıp 5.200.000 bal üret.',
    ],
    completionText: 'Tüm çayır senin emeğinle dolup taşıyor!',
    completionLines: [
      '10.800.000 Bal, 8 Kraliyet Jölesi, 550 Bisküvi ve 24 Bilet senin!',
      '4. Master Shop için dev birikim yapmaya başlıyorsun!',
    ],
    objectives: [
      { id: 'q36_p', label: 'Toplam Polen Topla', type: 'pollen_total', required: 6500000 },
      { id: 'q36_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 550000 },
      { id: 'q36_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 550000 },
      { id: 'q36_h', label: 'Bal Üret', type: 'convert_honey', required: 5200000 },
    ],
    rewards: { honey: 10800000, royalJellies: 8, treats: 550, tickets: 24 },
  },
  {
    id: 'q37',
    title: 'Zirveye Bir Adım Kala',
    giver: 'Siyah Ayı',
    dialogue:
      '19 arıya ulaş! Lavender ve Mushroom’dan 3.600.000’er, Leaf’ten 1.300.000 polen topla ve 12 mob yen.',
    introLines: [
      '20 Arı Kapısı’nın açılmasına sadece 1 arı kaldı!',
      '19 arıya ulaş, Lavender, Mushroom ve Leaf Field hedeflerini tamamlayıp 12 mob alt et.',
    ],
    completionText: 'Zirvenin eşiğindesin!',
    completionLines: [
      '13.000.000 Bal, 600 Bisküvi ve 25 Bilet senin!',
      '20. arını kovana ekle ve Tree ile Ocean Field’a çıkalım!',
    ],
    objectives: [
      { id: 'q37_bees', label: '19 Arı Sahibi Ol', type: 'own_bees', required: 19 },
      { id: 'q37_lv', label: 'Lavender Field Poleni', type: 'pollen_field', targetKey: 'lavender', required: 3600000 },
      { id: 'q37_ms', label: 'Mushroom Field Poleni', type: 'pollen_field', targetKey: 'mushroom', required: 3600000 },
      { id: 'q37_lf', label: 'Leaf Field Poleni', type: 'pollen_field', targetKey: 'leaf', required: 1300000 },
      { id: 'q37_bug', label: 'Mob Yen', type: 'defeat_bug', required: 12 },
    ],
    rewards: { honey: 13000000, treats: 600, tickets: 25 },
  },
  {
    id: 'q38',
    title: '20 Arı Kapısı Açılıyor!',
    giver: 'Siyah Ayı',
    dialogue:
      '20 arıya ulaş! 9.500.000 toplam polen topla, 110 token yakala ve 7.500.000 bal üret.',
    introLines: [
      'Kuzeydeki 20 Arı Kapısı’nın ardında %100 Yeşil Tree Field, Okyanus kıyısındaki Ocean Field ve 4. Master Shop seni bekliyor!',
      '20 arıya sahip ol, 9.500.000 polen toplayıp 110 token yakala ve 7.500.000 bal üret!',
    ],
    completionText: '20 Arı Kapısı açıldı! Altın Yumurta senin!',
    completionLines: [
      '16.000.000 Bal, 1 Altın Yumurta, 10 Kraliyet Jölesi, 650 Bisküvi ve 26 Bilet kazandın!',
      'Artık Tree Field ve Ocean Field’da dev polenlere hazırsın!',
    ],
    objectives: [
      { id: 'q38_bees', label: '20 Arı Sahibi Ol', type: 'own_bees', required: 20 },
      { id: 'q38_p', label: 'Toplam Polen Topla', type: 'pollen_total', required: 9500000 },
      { id: 'q38_tok', label: 'Token Topla', type: 'collect_tokens', required: 110 },
      { id: 'q38_h', label: 'Bal Üret', type: 'convert_honey', required: 7500000 },
    ],
    rewards: { honey: 16000000, goldEggs: 1, royalJellies: 10, treats: 650, tickets: 26 },
  },

  // 20 Arı Zirvesi (Tree & Ocean) + 25 Arı Bulut Kalesi (Q39 - Q50): 20 -> 25 arı
  {
    id: 'q39',
    title: 'Kadim Ağaç & Başlangıç Kökleri',
    giver: 'Siyah Ayı',
    dialogue:
      'Tree Field’dan 4.500.000, Leaf Field’dan 1.600.000, Daisy Field’dan 250.000 polen toplayıp 8.500.000 bal üret.',
    introLines: [
      'Zirvedeki Tree Field ile yolculuğa başladığın Daisy Field’ı aynı görevde buluşturalım!',
      'Tree, Leaf ve Daisy tarlalarından polenleri getir ve 8.500.000 bal üret.',
    ],
    completionText: 'Köklerinden zirveye mükemmel bir bağ kurdun!',
    completionLines: [
      '19.000.000 Bal, 700 Bisküvi ve 28 Bilet senin!',
      'Lv.10 Forest Dwarf’u yendiğinde 15 dakikalık +%25 Yeşil & +%20 Tüm Polen bonusu alırsın!',
    ],
    objectives: [
      { id: 'q39_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 4500000 },
      { id: 'q39_lf', label: 'Leaf Field Poleni', type: 'pollen_field', targetKey: 'leaf', required: 1600000 },
      { id: 'q39_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 250000 },
      { id: 'q39_h', label: 'Bal Üret', type: 'convert_honey', required: 8500000 },
    ],
    rewards: { honey: 19000000, treats: 700, tickets: 28 },
  },
  {
    id: 'q40',
    title: 'Okyanus Kıyısı Keşfi',
    giver: 'Siyah Ayı',
    dialogue:
      'Ocean Field’dan 5.500.000, Pine Field’dan 1.900.000 polen topla, 12 mob yen ve 10.500.000 bal üret.',
    introLines: [
      'Doğu zirvesindeki Ocean Field dalgalarıyla parlıyor! Oradaki Fish Beetle bolca Blueberry ve Whiteberry düşürür.',
      'Ocean Field’dan 5.500.000, Pine Field’dan 1.900.000 polen topla, 12 mob yen ve 10.500.000 bal üret.',
    ],
    completionText: 'Okyanus esintisiyle harika bir bal ürettin!',
    completionLines: [
      '23.000.000 Bal, 10 Kraliyet Jölesi, 760 Bisküvi ve 29 Bilet kazandın!',
      '4. Master Shop’taki Celestial ekipmanlar artık elinin altında!',
    ],
    objectives: [
      { id: 'q40_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 5500000 },
      { id: 'q40_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 1900000 },
      { id: 'q40_bug', label: 'Mob Yen', type: 'defeat_bug', required: 12 },
      { id: 'q40_h', label: 'Bal Üret', type: 'convert_honey', required: 10500000 },
    ],
    rewards: { honey: 23000000, royalJellies: 10, treats: 760, tickets: 29 },
  },
  {
    id: 'q41',
    title: 'Yirmi Bir Arı & Çifte Zirve',
    giver: 'Siyah Ayı',
    dialogue:
      '21 arıya ulaş! Tree ve Ocean Field’dan 7.500.000’er, Red Flower Field (0 Arı)’dan 300.000 polen topla ve 125 token yakala.',
    introLines: [
      '20 üzeri arı yuvaları artık gerçek bir sabır ve güç sınavı!',
      '21 arıya ulaş, Tree, Ocean ve Red Flower Field (0 Arı) hedeflerini tamamlayıp 125 token yakala.',
    ],
    completionText: '21 arılı sürünle zirveyi sallıyorsun!',
    completionLines: [
      '28.000.000 Bal, 820 Bisküvi ve 30 Bilet senin!',
      'Maske Dükkanındaki elemental maskeler üretimini katlayacaktır.',
    ],
    objectives: [
      { id: 'q41_bees', label: '21 Arı Sahibi Ol', type: 'own_bees', required: 21 },
      { id: 'q41_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 7500000 },
      { id: 'q41_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 7500000 },
      { id: 'q41_dr', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 300000 },
      { id: 'q41_tok', label: 'Token Topla', type: 'collect_tokens', required: 125 },
    ],
    rewards: { honey: 28000000, treats: 820, tickets: 30 },
  },
  {
    id: 'q42',
    title: 'Zümrüt Orman & Okyanus',
    giver: 'Siyah Ayı',
    dialogue:
      '9.500.000 Yeşil ve 9.500.000 Mavi polen, Spider ve Strawberry Field (5 Arı)’dan 1.000.000’ar polen toplayıp 16.000.000 bal üret.',
    introLines: [
      'Eski 5 Arı kanyonuna geri dönüp ne kadar güçlendiğini gösterme vakti!',
      'Yeşil ve Mavi polen hedeflerinin yanında Spider ve Strawberry’den 1.000.000’ar polen topla, 16.000.000 bal üret.',
    ],
    completionText: 'Büyük kanyon da zirve de senin!',
    completionLines: [
      '34.000.000 Bal, 12 Kraliyet Jölesi, 900 Bisküvi ve 32 Bilet kazandın!',
      'Bir sonraki görevde seni Elmas Yumurta bekliyor!',
    ],
    objectives: [
      { id: 'q42_g', label: 'Yeşil Polen Topla', type: 'pollen_color', targetKey: 'green', required: 9500000 },
      { id: 'q42_b', label: 'Mavi Polen Topla', type: 'pollen_color', targetKey: 'blue', required: 9500000 },
      { id: 'q42_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 1000000 },
      { id: 'q42_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 1000000 },
      { id: 'q42_h', label: 'Bal Üret', type: 'convert_honey', required: 16000000 },
    ],
    rewards: { honey: 34000000, royalJellies: 12, treats: 900, tickets: 32 },
  },
  {
    id: 'q43',
    title: 'Elmas Yumurta Sınavı',
    giver: 'Siyah Ayı',
    dialogue:
      '22 arıya ulaş! Tree’den 11.000.000, Lavender ve Mushroom Field’dan 4.200.000’er polen topla ve 14 mob yen.',
    introLines: [
      'Elmas Yumurta çok yüksek Efsanevi ve Mitik arı şansı taşır!',
      '22 arıya sahip ol, Tree, Lavender ve Mushroom siparişlerini tamamlayıp 14 mob alt et.',
    ],
    completionText: 'İlk Elmas Yumurtan hayırlı olsun!',
    completionLines: [
      '40.000.000 Bal, 1 Elmas Yumurta, 1.000 Bisküvi ve 34 Bilet kazandın!',
      '25 Arı Kapısı’na yalnızca 3 arı kaldı!',
    ],
    objectives: [
      { id: 'q43_bees', label: '22 Arı Sahibi Ol', type: 'own_bees', required: 22 },
      { id: 'q43_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 11000000 },
      { id: 'q43_lv', label: 'Lavender Field Poleni', type: 'pollen_field', targetKey: 'lavender', required: 4200000 },
      { id: 'q43_ms', label: 'Mushroom Field Poleni', type: 'pollen_field', targetKey: 'mushroom', required: 4200000 },
      { id: 'q43_bug', label: 'Mob Yen', type: 'defeat_bug', required: 14 },
    ],
    rewards: { honey: 40000000, diamondEggs: 1, treats: 1000, tickets: 34 },
  },
  {
    id: 'q44',
    title: 'Dalgalar & Papatya Çayırı',
    giver: 'Siyah Ayı',
    dialogue:
      'Ocean Field’dan 13.500.000, Pine Field’dan 4.800.000, Daisy Field’dan 500.000 polen topla, 145 token yakala ve 22.000.000 bal üret.',
    introLines: [
      'Okyanusun mavi dalgalarıyla başlangıç papatyalarını büyük ölçekte harmanlama zamanı!',
      'Ocean, Pine ve Daisy Field hedeflerini tamamla, 145 token yakala ve 22.000.000 bal üret.',
    ],
    completionText: 'Mükemmel bir mavi-beyaz harmoni!',
    completionLines: [
      '48.000.000 Bal, 14 Kraliyet Jölesi, 1.150 Bisküvi ve 36 Bilet kazandın!',
      'Celestial ekipmanları tamamlamaya çok yakınsın.',
    ],
    objectives: [
      { id: 'q44_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 13500000 },
      { id: 'q44_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 4800000 },
      { id: 'q44_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 500000 },
      { id: 'q44_tok', label: 'Token Topla', type: 'collect_tokens', required: 145 },
      { id: 'q44_h', label: 'Bal Üret', type: 'convert_honey', required: 22000000 },
    ],
    rewards: { honey: 48000000, royalJellies: 14, treats: 1150, tickets: 36 },
  },
  {
    id: 'q45',
    title: 'Yirmi Üç Arı İle Zirve',
    giver: 'Siyah Ayı',
    dialogue:
      '23 arıya ulaş! Tree ve Ocean Field’dan 16.000.000’ar, Mushroom Field’dan 5.500.000 polen topla ve 16 mob yen.',
    introLines: [
      'Sürün artık durdurulamaz bir dev ordu!',
      '23 arıya ulaş, Tree, Ocean ve Mushroom hedeflerini tamamla ve 16 mob yen.',
    ],
    completionText: 'Zirve senin kontrolünde!',
    completionLines: [
      '56.000.000 Bal, 1.300 Bisküvi ve 38 Bilet senin!',
      '25 Arı Bulut Kalesine son 2 arı kaldı!',
    ],
    objectives: [
      { id: 'q45_bees', label: '23 Arı Sahibi Ol', type: 'own_bees', required: 23 },
      { id: 'q45_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 16000000 },
      { id: 'q45_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 16000000 },
      { id: 'q45_ms', label: 'Mushroom Field Poleni', type: 'pollen_field', targetKey: 'mushroom', required: 5500000 },
      { id: 'q45_bug', label: 'Mob Yen', type: 'defeat_bug', required: 16 },
    ],
    rewards: { honey: 56000000, treats: 1300, tickets: 38 },
  },
  {
    id: 'q46',
    title: 'Büyük Çayır Senfonisi',
    giver: 'Siyah Ayı',
    dialogue:
      '36.000.000 toplam polen, Lavender Field’dan 6.500.000, Strawberry Field (5 Arı)’dan 1.800.000 polen toplayıp 30.000.000 bal üret.',
    introLines: [
      'Arılarının token senfonisi tüm dağda yankılanıyor!',
      'Toplam 36.000.000 polen, Lavender & Strawberry siparişleri ve 30.000.000 bal tamamla.',
    ],
    completionText: 'Kusursuz bir senfoni!',
    completionLines: [
      '66.000.000 Bal, 16 Kraliyet Jölesi, 1.500 Bisküvi ve 40 Bilet senin!',
      '24. arıya geçip bir Elmas Yumurta daha kazanmaya hazır ol!',
    ],
    objectives: [
      { id: 'q46_p', label: 'Toplam Polen Topla', type: 'pollen_total', required: 36000000 },
      { id: 'q46_lv', label: 'Lavender Field Poleni', type: 'pollen_field', targetKey: 'lavender', required: 6500000 },
      { id: 'q46_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 1800000 },
      { id: 'q46_h', label: 'Bal Üret', type: 'convert_honey', required: 30000000 },
    ],
    rewards: { honey: 66000000, royalJellies: 16, treats: 1500, tickets: 40 },
  },
  {
    id: 'q47',
    title: 'Efsanevi Yirmi Dörtlü',
    giver: 'Siyah Ayı',
    dialogue:
      '24 arıya ulaş! Tree ve Ocean’dan 20.000.000’ar, Red Flower Field (0 Arı)’dan 650.000 polen topla ve 175 token yakala.',
    introLines: [
      'Bulut Kalesinin eşiğindeki son adımlardayız!',
      '24 arıya ulaş, Tree, Ocean ve emektar Red Flower Field (0 Arı) hedeflerini tamamla.',
    ],
    completionText: 'Bir Elmas Yumurta daha senin oldu!',
    completionLines: [
      '78.000.000 Bal, 1 Elmas Yumurta, 1.750 Bisküvi ve 44 Bilet senin!',
      '25. arıyı ekleyeceğimiz son aşamaya çok az kaldı!',
    ],
    objectives: [
      { id: 'q47_bees', label: '24 Arı Sahibi Ol', type: 'own_bees', required: 24 },
      { id: 'q47_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 20000000 },
      { id: 'q47_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 20000000 },
      { id: 'q47_dr', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 650000 },
      { id: 'q47_tok', label: 'Token Topla', type: 'collect_tokens', required: 175 },
    ],
    rewards: { honey: 78000000, diamondEggs: 1, treats: 1750, tickets: 44 },
  },
  {
    id: 'q48',
    title: 'İmparatorun Bal Kazanları',
    giver: 'Siyah Ayı',
    dialogue:
      'Tree ve Ocean’dan 25.000.000’ar, Leaf Field’dan 5.500.000 polen topla, 18 mob yen ve 42.000.000 bal üret.',
    introLines: [
      'Kışlık dev bal kazanlarını ağzına kadar doldurma zamanı!',
      'Tree, Ocean ve Leaf Field hedeflerini tamamlayıp 18 mob yen ve 42.000.000 bal üret.',
    ],
    completionText: 'Kazanlar altın gibi balla taştı!',
    completionLines: [
      '92.000.000 Bal, 20 Kraliyet Jölesi, 2.000 Bisküvi ve 48 Bilet senin!',
      'Şimdi 25 Arı Kapısı’nı açma vakti!',
    ],
    objectives: [
      { id: 'q48_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 25000000 },
      { id: 'q48_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 25000000 },
      { id: 'q48_lf', label: 'Leaf Field Poleni', type: 'pollen_field', targetKey: 'leaf', required: 5500000 },
      { id: 'q48_bug', label: 'Mob Yen', type: 'defeat_bug', required: 18 },
      { id: 'q48_h', label: 'Bal Üret', type: 'convert_honey', required: 42000000 },
    ],
    rewards: { honey: 92000000, royalJellies: 20, treats: 2000, tickets: 48 },
  },
  {
    id: 'q49',
    title: '25 Arı Kapısı Açılıyor!',
    giver: 'Siyah Ayı',
    dialogue:
      '25 arıya ulaş! Tree ve Ocean’dan 30.000.000’ar, Spider Field’dan 2.200.000 polen toplayıp 50.000.000 bal üret!',
    introLines: [
      'Gökyüzündeki 25 Arı Kapısı’nın ardında Cloud Field, Cloud Monster ve 5. Wand & Bag Shop seni bekliyor!',
      '25 arıya ulaş, Tree, Ocean ve Spider siparişlerini tamamlayıp 50.000.000 bal üret!',
    ],
    completionText: '25 Arı Kapısı açıldı! Bulut Kalesi senin!',
    completionLines: [
      '105.000.000 Bal, 1 Elmas Yumurta, 2.200 Bisküvi ve 55 Bilet senin!',
      '50. ve son hikaye görevi için Cloud Field’a çıkmaya hazırlan!',
    ],
    objectives: [
      { id: 'q49_bees', label: '25 Arı Sahibi Ol', type: 'own_bees', required: 25 },
      { id: 'q49_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 30000000 },
      { id: 'q49_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 30000000 },
      { id: 'q49_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 2200000 },
      { id: 'q49_h', label: 'Bal Üret', type: 'convert_honey', required: 50000000 },
    ],
    rewards: { honey: 105000000, diamondEggs: 1, treats: 2200, tickets: 55 },
  },
  {
    id: 'q50',
    title: '50. Görev: Bulut Kalesi Büyük Ustası',
    giver: 'Siyah Ayı',
    dialogue:
      'Cloud Field’dan 45.000.000, Tree ve Ocean Field’dan 25.000.000’er polen toplayıp 75.000.000 bal üret!',
    introLines: [
      'İşte 50. ve en büyük hikaye görevi! En tepedeki Cloud Field’da tüm ustalığını gösterme vakti.',
      'Cloud Field’dan 45.000.000, Tree & Ocean Field’dan 25.000.000’er polen toplayıp 75.000.000 bal üret!',
    ],
    completionText: '50 görevi tamamladın! Yıldız Bisküvisi, Elmas Yumurta ve 150M Bal senin!',
    completionLines: [
      'Sen bu çayırın gördüğü en büyük Arı Ustasısın! 150.000.000 Bal, 1 Elmas Yumurta, 1 Yıldız Bisküvisi, 25 Kraliyet Jölesi ve 80 Bilet senin!',
      'Şimdi önünde 10 bölümlük özel Siyah Ayı Ustalık Görevleri (51–60) ve ardından sonsuz Usta siparişleri seni bekliyor!',
    ],
    objectives: [
      { id: 'q50_cl', label: 'Cloud Field Poleni', type: 'pollen_field', targetKey: 'cloud', required: 45000000 },
      { id: 'q50_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 25000000 },
      { id: 'q50_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 25000000 },
      { id: 'q50_h', label: 'Bal Üret', type: 'convert_honey', required: 75000000 },
    ],
    rewards: { honey: 150000000, diamondEggs: 1, starTreats: 1, royalJellies: 25, treats: 3000, tickets: 80 },
  },

  // Siyah Ayı Ustalık Görevleri (Q51 - Q60): 10 Özel Ustalık Görevi
  {
    id: 'q51',
    title: 'Ustalık 1/10: Bulutların İlk İmtihanı',
    giver: 'Siyah Ayı',
    dialogue:
      '26 arıya ulaş! Cloud Field’dan 55.000.000, Pine Field’dan 14.000.000 polen topla, 200 token yakala ve 95.000.000 bal üret.',
    introLines: [
      'Siyah Ayı Ustalık Görevlerine hoş geldin şampiyon! Buradan itibaren sadece gerçek ustaların dayanabileceği 10 özel sınav var.',
      'İlk ustalık sınavında 26 arıya ulaş, Cloud ve Pine Field’dan polenleri getir, 200 token yakala ve 95.000.000 bal üret!',
    ],
    completionText: 'Ustalık 1/10 tamamlandı! Harika bir açılış!',
    completionLines: [
      '26 arılı sürünle Ustalık Serisine hızlı bir giriş yaptın!',
      '180.000.000 Bal, 28 Kraliyet Jölesi, 3.500 Bisküvi ve 85 Bilet senin!',
    ],
    objectives: [
      { id: 'q51_bees', label: '26 Arı Sahibi Ol', type: 'own_bees', required: 26 },
      { id: 'q51_cl', label: 'Cloud Field Poleni', type: 'pollen_field', targetKey: 'cloud', required: 55000000 },
      { id: 'q51_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 14000000 },
      { id: 'q51_tok', label: 'Token Topla', type: 'collect_tokens', required: 200 },
      { id: 'q51_h', label: 'Bal Üret', type: 'convert_honey', required: 95000000 },
    ],
    rewards: { honey: 180000000, royalJellies: 28, treats: 3500, tickets: 85 },
  },
  {
    id: 'q52',
    title: 'Ustalık 2/10: Zümrüt & Yakut Dalgası',
    giver: 'Siyah Ayı',
    dialogue:
      '45.000.000 Yeşil, 25.000.000 Kırmızı, 25.000.000 Siyah polen toplayıp 22 mob yen ve 120.000.000 bal üret.',
    introLines: [
      'Şimdi sürünün elemental uyumunu ölçeceğiz! Tek bir renge değil, üç zorlu renge birden hükmetmelisin.',
      'Yeşil, Kırmızı ve Siyah polen hedeflerini tamamla, 22 mob alt et ve 120.000.000 bal üret!',
    ],
    completionText: 'Üç rengin ustalığı da artık senin!',
    completionLines: [
      '215.000.000 Bal, 1 Elmas Yumurta, 32 Kraliyet Jölesi, 4.000 Bisküvi ve 90 Bilet kazandın!',
      'Sıradaki ustalık görevinde gökyüzüyle okyanusu birleştireceğiz.',
    ],
    objectives: [
      { id: 'q52_g', label: 'Yeşil Polen Topla', type: 'pollen_color', targetKey: 'green', required: 45000000 },
      { id: 'q52_r', label: 'Kırmızı Polen Topla', type: 'pollen_color', targetKey: 'red', required: 25000000 },
      { id: 'q52_bk', label: 'Siyah Polen Topla', type: 'pollen_color', targetKey: 'black', required: 25000000 },
      { id: 'q52_bug', label: 'Mob Yen', type: 'defeat_bug', required: 22 },
      { id: 'q52_h', label: 'Bal Üret', type: 'convert_honey', required: 120000000 },
    ],
    rewards: { honey: 215000000, diamondEggs: 1, royalJellies: 32, treats: 4000, tickets: 90 },
  },
  {
    id: 'q53',
    title: 'Ustalık 3/10: Okyanus Fırtınası',
    giver: 'Siyah Ayı',
    dialogue:
      '27 arıya ulaş! Ocean Field’dan 50.000.000, Cloud Field’dan 65.000.000, Lavender Field’dan 20.000.000 polen toplayıp 150.000.000 bal üret.',
    introLines: [
      'Okyanus dalgaları gökyüzündeki bulutlarla çarpışıyor! Fish Beetle ve Cloud Monster seni izliyor.',
      '27 arıya sahip ol; Ocean, Cloud ve Lavender Field siparişlerini toplayıp 150.000.000 bal üret.',
    ],
    completionText: 'Fırtınanın ortasında bile üretimin hiç yavaşlamadı!',
    completionLines: [
      '260.000.000 Bal, 36 Kraliyet Jölesi, 4.500 Bisküvi ve 95 Bilet senin!',
      'Yavaş yavaş dağın bütün tarlalarına hükmediyorsun.',
    ],
    objectives: [
      { id: 'q53_bees', label: '27 Arı Sahibi Ol', type: 'own_bees', required: 27 },
      { id: 'q53_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 50000000 },
      { id: 'q53_cl', label: 'Cloud Field Poleni', type: 'pollen_field', targetKey: 'cloud', required: 65000000 },
      { id: 'q53_lv', label: 'Lavender Field Poleni', type: 'pollen_field', targetKey: 'lavender', required: 20000000 },
      { id: 'q53_h', label: 'Bal Üret', type: 'convert_honey', required: 150000000 },
    ],
    rewards: { honey: 260000000, royalJellies: 36, treats: 4500, tickets: 95 },
  },
  {
    id: 'q54',
    title: 'Ustalık 4/10: Kadim Kökler & Zirve',
    giver: 'Siyah Ayı',
    dialogue:
      'Tree Field’dan 65.000.000, Leaf Field’dan 22.000.000, Daisy Field’dan 3.000.000 polen toplayıp 240 token yakala ve 185.000.000 bal üret.',
    introLines: [
      'Bir usta nereden başladığını asla unutmaz! Emektar Daisy Field ile devasa Tree Field’ı aynı siparişte buluşturuyoruz.',
      'Tree, Leaf ve Daisy hedeflerini tamamla, 240 token kap ve 185.000.000 bal üret.',
    ],
    completionText: 'Başlangıçtan zirveye eşsiz bir ustalık gösterisi!',
    completionLines: [
      '310.000.000 Bal, 1 Altın Yumurta, 40 Kraliyet Jölesi, 5.000 Bisküvi ve 100 Bilet senin!',
      'Sıradaki aşamada Yıldız Bisküvisi ödülü seni bekliyor!',
    ],
    objectives: [
      { id: 'q54_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 65000000 },
      { id: 'q54_lf', label: 'Leaf Field Poleni', type: 'pollen_field', targetKey: 'leaf', required: 22000000 },
      { id: 'q54_d', label: 'Daisy Field Poleni', type: 'pollen_field', targetKey: 'daisy', required: 3000000 },
      { id: 'q54_tok', label: 'Token Topla', type: 'collect_tokens', required: 240 },
      { id: 'q54_h', label: 'Bal Üret', type: 'convert_honey', required: 185000000 },
    ],
    rewards: { honey: 310000000, goldEggs: 1, royalJellies: 40, treats: 5000, tickets: 100 },
  },
  {
    id: 'q55',
    title: 'Ustalık 5/10: Yarı Yol Yıldızı',
    giver: 'Siyah Ayı',
    dialogue:
      '28 arıya ulaş! 190.000.000 toplam polen topla, Mushroom’dan 32.000.000, Red Flower (0 Arı)’dan 3.500.000 polen getir ve 26 mob yen.',
    introLines: [
      'Ustalık serisinin tam yarı yolundayız! Bu görevi tamamladığında 1 Yıldız Bisküvisi kazanacaksın.',
      '28 arıya ulaş, toplam 190.000.000 polen ile Mushroom & Red Flower siparişlerini bitir ve 26 mob yen!',
    ],
    completionText: 'Ustalığın yarı yolunu geçtin! Yıldız Bisküvisi senin!',
    completionLines: [
      '370.000.000 Bal, 1 Yıldız Bisküvisi, 45 Kraliyet Jölesi, 5.500 Bisküvi ve 110 Bilet kazandın!',
      'Kalan 5 ustalık görevinde sayılar daha da büyüyecek!',
    ],
    objectives: [
      { id: 'q55_bees', label: '28 Arı Sahibi Ol', type: 'own_bees', required: 28 },
      { id: 'q55_p', label: 'Toplam Polen Topla', type: 'pollen_total', required: 190000000 },
      { id: 'q55_ms', label: 'Mushroom Field Poleni', type: 'pollen_field', targetKey: 'mushroom', required: 32000000 },
      { id: 'q55_dr', label: 'Red Flower Field (0 Arı) Poleni', type: 'pollen_field', targetKey: 'daisy_red', required: 3500000 },
      { id: 'q55_bug', label: 'Mob Yen', type: 'defeat_bug', required: 26 },
    ],
    rewards: { honey: 370000000, starTreats: 1, royalJellies: 45, treats: 5500, tickets: 110 },
  },
  {
    id: 'q56',
    title: 'Ustalık 6/10: Gökkuşağı Spektrumu',
    giver: 'Siyah Ayı',
    dialogue:
      '100.000.000 Beyaz, 75.000.000 Mavi, 75.000.000 Yeşil polen topla ve 240.000.000 bal üret.',
    introLines: [
      'Bulutların beyazı, okyanusun mavisi ve ormanın yeşili... Üç ana zirve rengini dev ölçekte birleştir!',
      '100M Beyaz, 75M Mavi, 75M Yeşil polen topla ve 240.000.000 bal üret.',
    ],
    completionText: 'Gökkuşağı gibi parlayan bir bal hasadı!',
    completionLines: [
      '440.000.000 Bal, 50 Kraliyet Jölesi, 6.200 Bisküvi ve 120 Bilet senin!',
      'Bir sonraki görevde seni yeni bir Elmas Yumurta bekliyor!',
    ],
    objectives: [
      { id: 'q56_w', label: 'Beyaz Polen Topla', type: 'pollen_color', targetKey: 'white', required: 100000000 },
      { id: 'q56_b', label: 'Mavi Polen Topla', type: 'pollen_color', targetKey: 'blue', required: 75000000 },
      { id: 'q56_g', label: 'Yeşil Polen Topla', type: 'pollen_color', targetKey: 'green', required: 75000000 },
      { id: 'q56_h', label: 'Bal Üret', type: 'convert_honey', required: 240000000 },
    ],
    rewards: { honey: 440000000, royalJellies: 50, treats: 6200, tickets: 120 },
  },
  {
    id: 'q57',
    title: 'Ustalık 7/10: Yirmi Dokuz Arı Ordusu',
    giver: 'Siyah Ayı',
    dialogue:
      '29 arıya ulaş! Cloud Field’dan 110.000.000, Tree’den 85.000.000, Spider’dan 12.000.000 polen topla ve 280 token yakala.',
    introLines: [
      '29 arılı kovan artık tüm çayırı tek başına titretecek güçte!',
      '29 arıya ulaş; Cloud, Tree ve Spider Field siparişlerini tamamlayıp 280 token yakala.',
    ],
    completionText: '29 arıyla Cloud Kalesini fethettin!',
    completionLines: [
      '520.000.000 Bal, 1 Elmas Yumurta, 55 Kraliyet Jölesi, 7.000 Bisküvi ve 130 Bilet senin!',
      'Son 3 ustalık görevine hazır mısın?',
    ],
    objectives: [
      { id: 'q57_bees', label: '29 Arı Sahibi Ol', type: 'own_bees', required: 29 },
      { id: 'q57_cl', label: 'Cloud Field Poleni', type: 'pollen_field', targetKey: 'cloud', required: 110000000 },
      { id: 'q57_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 85000000 },
      { id: 'q57_sp', label: 'Spider Field Poleni', type: 'pollen_field', targetKey: 'spider', required: 12000000 },
      { id: 'q57_tok', label: 'Token Topla', type: 'collect_tokens', required: 280 },
    ],
    rewards: { honey: 520000000, diamondEggs: 1, royalJellies: 55, treats: 7000, tickets: 130 },
  },
  {
    id: 'q58',
    title: 'Ustalık 8/10: Kanyon & Highland Hakimiyeti',
    giver: 'Siyah Ayı',
    dialogue:
      'Ocean Field’dan 105.000.000, Lavender Field’dan 45.000.000, Strawberry (5 Arı)’dan 14.000.000 polen topla, 30 mob yen ve 310.000.000 bal üret.',
    introLines: [
      'Alt vadiden zirveye kadar bütün harita aynı anda senin arılarını bekliyor!',
      'Ocean, Lavender ve Strawberry hedeflerini topla, 30 mob alt et ve 310.000.000 bal üret.',
    ],
    completionText: 'Haritanın her katmanı önünde eğiliyor!',
    completionLines: [
      '640.000.000 Bal, 60 Kraliyet Jölesi, 8.000 Bisküvi ve 145 Bilet kazandın!',
      'Artık 30 arılı büyük finalin eşiğindesin!',
    ],
    objectives: [
      { id: 'q58_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 105000000 },
      { id: 'q58_lv', label: 'Lavender Field Poleni', type: 'pollen_field', targetKey: 'lavender', required: 45000000 },
      { id: 'q58_st', label: 'Strawberry Field (5 Arı) Poleni', type: 'pollen_field', targetKey: 'strawberry', required: 14000000 },
      { id: 'q58_bug', label: 'Mob Yen', type: 'defeat_bug', required: 30 },
      { id: 'q58_h', label: 'Bal Üret', type: 'convert_honey', required: 310000000 },
    ],
    rewards: { honey: 640000000, royalJellies: 60, treats: 8000, tickets: 145 },
  },
  {
    id: 'q59',
    title: 'Ustalık 9/10: Altın Kovan İmparatorluğu',
    giver: 'Siyah Ayı',
    dialogue:
      '30 arıya ulaş! Cloud’dan 150.000.000, Pine’dan 40.000.000, Mushroom’dan 50.000.000 polen toplayıp 380.000.000 bal üret.',
    introLines: [
      '30 arıya ulaştığın gün çayırda yeni bir imparatorluk çağını başlatacaksın!',
      '30 arıya sahip ol, Cloud, Pine ve Mushroom Field siparişlerini tamamlayıp 380.000.000 bal üret.',
    ],
    completionText: '30 arılı dev kovan kuruldu! Muhteşem başarı!',
    completionLines: [
      '780.000.000 Bal, 1 Elmas Yumurta, 70 Kraliyet Jölesi, 9.000 Bisküvi ve 160 Bilet senin!',
      'Şimdi Siyah Ayı Ustalık Serisinin 10. ve en efsanevi final görevine hazır ol!',
    ],
    objectives: [
      { id: 'q59_bees', label: '30 Arı Sahibi Ol', type: 'own_bees', required: 30 },
      { id: 'q59_cl', label: 'Cloud Field Poleni', type: 'pollen_field', targetKey: 'cloud', required: 150000000 },
      { id: 'q59_pn', label: 'Pine Field Poleni', type: 'pollen_field', targetKey: 'pine', required: 40000000 },
      { id: 'q59_ms', label: 'Mushroom Field Poleni', type: 'pollen_field', targetKey: 'mushroom', required: 50000000 },
      { id: 'q59_h', label: 'Bal Üret', type: 'convert_honey', required: 380000000 },
    ],
    rewards: { honey: 780000000, diamondEggs: 1, royalJellies: 70, treats: 9000, tickets: 160 },
  },
  {
    id: 'q60',
    title: 'Ustalık 10/10: Siyah Ayı Büyük Efsanesi',
    giver: 'Siyah Ayı',
    dialogue:
      'Cloud’dan 200.000.000, Tree ve Ocean’dan 130.000.000’ar polen toplayıp 350 token yakala ve 460.000.000 bal üret!',
    introLines: [
      'İşte Siyah Ayı Ustalık Görevlerinin 10. ve zirve sınavı! Tüm çayırdaki en yüksek rakamlar seni bekliyor.',
      'Cloud, Tree ve Ocean Field hedeflerini tamamla, 350 token yakala ve 460.000.000 bal üreterek adını altın harflerle yazdır!',
    ],
    completionText: '10/10 Ustalık Tamamlandı! 1.1B Bal, 1 Super Egg, 2 Elmas Yumurta ve 2 Yıldız Bisküvisi senin!',
    completionLines: [
      'İnanılmazsın! Siyah Ayı’nın tüm 60 görevini ve 10 Ustalık Sınavını eksiksiz tamamladın!',
      'İşte büyük ödülün: 1.100.000.000 Bal, 1 Super Egg, 2 Elmas Yumurta, 2 Yıldız Bisküvisi, 100 Kraliyet Jölesi, 12.000 Bisküvi ve 220 Bilet! Artık çayırdaki gerçek Büyük Usta Arıcısın.',
    ],
    objectives: [
      { id: 'q60_cl', label: 'Cloud Field Poleni', type: 'pollen_field', targetKey: 'cloud', required: 200000000 },
      { id: 'q60_tr', label: 'Tree Field Poleni', type: 'pollen_field', targetKey: 'tree', required: 130000000 },
      { id: 'q60_oc', label: 'Ocean Field Poleni', type: 'pollen_field', targetKey: 'ocean', required: 130000000 },
      { id: 'q60_tok', label: 'Token Topla', type: 'collect_tokens', required: 350 },
      { id: 'q60_h', label: 'Bal Üret', type: 'convert_honey', required: 460000000 },
    ],
    rewards: {
      honey: 1100000000,
      diamondEggs: 2,
      superEggs: 1,
      starTreats: 2,
      royalJellies: 100,
      treats: 12000,
      tickets: 220,
    },
  },
];

export const BLACK_BEAR_STORY_QUEST_COUNT = 50;

export function getQuestAt(index: number): QuestDef | null {
  return QUEST_LINE[index] ?? null;
}

const RARE_BEES = ['red', 'blue', 'green', 'white', 'bomber'];
const EPIC_BEES = ['greenbutch', 'dash', 'blax'];
const LEGENDARY_BEES = ['music', 'attacker', 'vordoculus', 'honey'];
const MYTHIC_BEES = ['spicey', 'eye', 'wooo', 'dino', 'ice', 'darkness', 'cloud_bee', 'tsunami_bee'];
const SUPER_BEES = ['tv', 'demon', 'flower'];

export const ROYAL_JELLY_BEE_IDS: string[] = [
  ...RARE_BEES,
  ...EPIC_BEES,
  ...LEGENDARY_BEES,
  ...MYTHIC_BEES,
  ...SUPER_BEES,
];

export function isAutoJellyActive(settings?: AutoJellySettings | null): boolean {
  if (!settings) return false;
  return Boolean(
    settings.untilSuper ||
      settings.untilMythic ||
      settings.untilLegendary ||
      settings.untilEpic ||
      (settings.untilBeeType && settings.targetBeeSpeciesId),
  );
}

export function matchesAutoJellyCondition(
  speciesId: string,
  settings?: AutoJellySettings | null,
): boolean {
  if (!settings) return false;
  const sp = BEE_CATALOG[speciesId];
  if (!sp) return false;
  if (settings.untilBeeType && settings.targetBeeSpeciesId === speciesId) return true;
  if (settings.untilSuper && sp.rarity === 'Super') return true;
  if (settings.untilMythic && (sp.rarity === 'Mythic' || sp.rarity === 'Super')) return true;
  if (
    settings.untilLegendary &&
    (sp.rarity === 'Legendary' || sp.rarity === 'Mythic' || sp.rarity === 'Super')
  ) {
    return true;
  }
  if (
    settings.untilEpic &&
    (sp.rarity === 'Epic' || sp.rarity === 'Legendary' || sp.rarity === 'Mythic' || sp.rarity === 'Super')
  ) {
    return true;
  }
  return false;
}

export function formatAutoJellySummary(settings?: AutoJellySettings | null): string | null {
  if (!settings || !isAutoJellyActive(settings)) return null;
  const parts: string[] = [];
  if (settings.untilBeeType && settings.targetBeeSpeciesId) {
    const sp = BEE_CATALOG[settings.targetBeeSpeciesId];
    parts.push(sp ? sp.name : settings.targetBeeSpeciesId);
  }
  if (settings.untilEpic) parts.push('Epic+');
  if (settings.untilLegendary) parts.push('Legendary+');
  if (settings.untilMythic) parts.push('Mythic+');
  if (settings.untilSuper) parts.push('Super');
  return parts.join(' / ');
}

export function rollSpeciesFromEgg(
  eggType: 'basic' | 'silver' | 'gold' | 'diamond' | 'super' | 'jelly',
  excludeSpeciesId?: string,
  luckMult = 1,
  starBeeChanceMult = 1,
  _ownedBeesOtherSlots?: OwnedBee[],
): { speciesId: string; gifted: boolean } {
  const r = Math.random();
  const starMult = luckMult * starBeeChanceMult;
  let gifted = Math.random() < 0.04 * starMult;

  const pickDifferent = (pool: string[]): string => {
    if (excludeSpeciesId && pool.length > 1) {
      const filtered = pool.filter((id) => id !== excludeSpeciesId);
      if (filtered.length > 0) return pick(filtered);
    }
    return pick(pool);
  };

  const finalize = (speciesId: string, isGifted: boolean) => ({
    speciesId,
    gifted: BEE_CATALOG[speciesId]?.starTreatRequired ? false : isGifted,
  });

  if (eggType === 'basic') {
    return finalize('basic', gifted);
  }
  if (eggType === 'super') {
    gifted = Math.random() < 0.35 * starMult;
    return finalize(pickDifferent(SUPER_BEES), gifted);
  }
  if (eggType === 'silver') {
    // Silver Egg: %90 Epic, %10 Legendary
    gifted = Math.random() < 0.08 * starMult;
    const lChance = Math.min(0.95, 0.1 * luckMult);
    if (r < lChance) return finalize(pickDifferent(LEGENDARY_BEES), gifted);
    return finalize(pickDifferent(EPIC_BEES), gifted);
  }
  if (eggType === 'gold') {
    // Gold Egg: %99.6 Legendary, %0.4 Mythic
    gifted = Math.random() < 0.14 * starMult;
    const mChance = Math.min(0.95, 0.004 * luckMult);
    if (r < mChance) return finalize(pickDifferent(MYTHIC_BEES), gifted);
    return finalize(pickDifferent(LEGENDARY_BEES), gifted);
  }
  if (eggType === 'diamond') {
    // Diamond Egg: %50 Mythic, %50 Legendary
    gifted = Math.random() < 0.25 * starMult;
    const mChance = Math.min(0.95, 0.5 * luckMult);
    if (r < mChance) return finalize(pickDifferent(MYTHIC_BEES), gifted);
    return finalize(pickDifferent(LEGENDARY_BEES), gifted);
  }
  // Royal Jelly exact rates: %0.002 Super, %0.05 Mythic, %2.5 Legendary, %9.45 Epic, ~%88 Rare, %1 Gifted
  gifted = Math.random() < 0.01 * starMult;
  const sChance = 0.00002 * luckMult;
  const mChance = 0.0005 * luckMult;
  const lChance = 0.025 * luckMult;
  const eChance = 0.0945 * luckMult;
  if (r < sChance) return finalize(pickDifferent(SUPER_BEES), gifted);
  if (r < sChance + mChance) return finalize(pickDifferent(MYTHIC_BEES), gifted);
  if (r < sChance + mChance + lChance) return finalize(pickDifferent(LEGENDARY_BEES), gifted);
  if (r < sChance + mChance + lChance + eChance) return finalize(pickDifferent(EPIC_BEES), gifted);
  return finalize(pickDifferent(RARE_BEES), gifted);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const MAX_BEE_LEVEL = 30;

export function getXpForNextLevel(level: number): number {
  const lvl = Math.max(1, Math.floor(level));
  if (lvl < 15) {
    return Math.floor(180 * Math.pow(2.15, lvl - 1));
  }
  // Endgame (Level 15 to 30) becomes extremely rigorous and slow, requiring treats and heavy investment
  return Math.floor(180 * Math.pow(2.15, 14) * Math.pow(3.6, lvl - 15));
}

export const BASIC_EGG_PRICE = 1000;
export const MAX_BASIC_EGG_PRICE = 1_000_000_000;

export function getEggPrice(boughtCount: number): number {
  const safeCount = Math.max(0, Math.floor(boughtCount));
  if (safeCount >= 35) return MAX_BASIC_EGG_PRICE;
  return Math.min(MAX_BASIC_EGG_PRICE, Math.floor(1000 * Math.pow(1.5, safeCount)));
}

export const MAX_PEAK_SHOVEL_LEVEL = 20;

export const PEAK_SHOVEL_XP_THRESHOLDS: number[] = [
  40, 80, 120, 160, 200,
  240, 280, 320, 360, 400,
  440, 480, 520, 560, 600,
  600, 600, 600, 600, 600,
];

export function getPeakShovelXpNeeded(level: number): number {
  const safe = Math.max(0, Math.floor(level));
  if (safe >= MAX_PEAK_SHOVEL_LEVEL) return Infinity;
  return PEAK_SHOVEL_XP_THRESHOLDS[safe] ?? 600;
}

export const TREAT_PRICE_CAP = 10_000;
const TREAT_CAP_INDEX = 96; // 10 * 1.075^96 > 10,000

export function getSingleTreatPrice(boughtCount: number): number {
  const safe = Math.max(0, Math.floor(boughtCount));
  if (safe >= TREAT_CAP_INDEX) return TREAT_PRICE_CAP;
  return Math.min(TREAT_PRICE_CAP, Math.floor(10 * Math.pow(1.075, safe)));
}

export function getBatchTreatPrice(boughtCount: number, qty: number): number {
  const safeQty = Math.max(0, Math.floor(qty));
  const bought = Math.max(0, Math.floor(boughtCount));
  if (safeQty === 0) return 0;
  if (bought >= TREAT_CAP_INDEX) {
    const total = safeQty * TREAT_PRICE_CAP;
    return Number.isFinite(total) ? total : Infinity;
  }
  const rampCount = Math.min(safeQty, TREAT_CAP_INDEX - bought);
  let total = 0;
  for (let i = 0; i < rampCount; i++) {
    total += getSingleTreatPrice(bought + i);
  }
  const capCount = safeQty - rampCount;
  if (capCount > 0) {
    total += capCount * TREAT_PRICE_CAP;
  }
  return Number.isFinite(total) ? total : Infinity;
}

export function getMaxTreatsAffordable(honey: number, boughtCount: number): number {
  let h = Math.max(0, Math.floor(honey));
  let idx = Math.max(0, Math.floor(boughtCount));
  let count = 0;
  while (idx < TREAT_CAP_INDEX) {
    const p = getSingleTreatPrice(idx);
    if (h < p) return Math.max(1, count);
    h -= p;
    count++;
    idx++;
  }
  if (h >= TREAT_PRICE_CAP) {
    count += Math.floor(h / TREAT_PRICE_CAP);
  }
  return Math.max(1, count);
}

export function addXpToAllBees(bees: OwnedBee[], xpGain: number): OwnedBee[] {
  if (!Array.isArray(bees) || bees.length === 0 || xpGain <= 0) return bees;
  return bees.map((b) => {
    let level = Math.min(MAX_BEE_LEVEL, Math.max(1, Number(b.level) || 1));
    if (level >= MAX_BEE_LEVEL) return { ...b, level: MAX_BEE_LEVEL, xp: 0 };
    let xp = Math.max(0, Number(b.xp) || 0) + xpGain;
    while (level < MAX_BEE_LEVEL && xp >= getXpForNextLevel(level)) {
      xp -= getXpForNextLevel(level);
      level++;
    }
    if (level >= MAX_BEE_LEVEL) xp = 0;
    return { ...b, level, xp };
  });
}

export const JELLY_PRICE_CAP = 1_000_000;
const JELLY_CAP_INDEX = 97; // 250 * 1.09^97 > 1,000,000

export function getJellyPrice(boughtCount: number): number {
  const safe = Math.max(0, Math.floor(boughtCount));
  if (safe >= JELLY_CAP_INDEX) return JELLY_PRICE_CAP;
  return Math.min(JELLY_PRICE_CAP, Math.floor(250 * Math.pow(1.09, safe)));
}

export function getBatchJellyPrice(boughtCount: number, qty: number): number {
  const safeQty = Math.max(0, Math.floor(qty));
  const bought = Math.max(0, Math.floor(boughtCount));
  if (safeQty === 0) return 0;
  if (bought >= JELLY_CAP_INDEX) {
    const total = safeQty * JELLY_PRICE_CAP;
    return Number.isFinite(total) ? total : Infinity;
  }
  const rampCount = Math.min(safeQty, JELLY_CAP_INDEX - bought);
  let total = 0;
  for (let i = 0; i < rampCount; i++) {
    total += getJellyPrice(bought + i);
  }
  const capCount = safeQty - rampCount;
  if (capCount > 0) {
    total += capCount * JELLY_PRICE_CAP;
  }
  return Number.isFinite(total) ? total : Infinity;
}

export function getMaxJellyAffordable(honey: number, boughtCount: number): number {
  let h = Math.max(0, Math.floor(honey));
  let idx = Math.max(0, Math.floor(boughtCount));
  let count = 0;
  while (idx < JELLY_CAP_INDEX) {
    const p = getJellyPrice(idx);
    if (h < p) return Math.max(1, count);
    h -= p;
    count++;
    idx++;
  }
  if (h >= JELLY_PRICE_CAP) {
    count += Math.floor(h / JELLY_PRICE_CAP);
  }
  return Math.max(1, count);
}

export const INSTANT_CONVERTER_BASE_JELLY = 1_500;
export const INSTANT_CONVERTER_BASE_TREATS = 25_000;
export const INSTANT_CONVERTER_CAP_COUNT = 100;
export const INSTANT_CONVERTER_CAP_JELLY = 10_000_000;
export const INSTANT_CONVERTER_CAP_TREATS = 100_000_000;

export function getInstantConverterSingleCost(craftedCount: number): {
  royalJellies: number;
  treats: number;
} {
  const safe = Math.max(0, Math.floor(craftedCount));
  if (safe >= INSTANT_CONVERTER_CAP_COUNT) {
    return {
      royalJellies: INSTANT_CONVERTER_CAP_JELLY,
      treats: INSTANT_CONVERTER_CAP_TREATS,
    };
  }
  const ratio = safe / INSTANT_CONVERTER_CAP_COUNT;
  const royalJellies = Math.min(
    INSTANT_CONVERTER_CAP_JELLY,
    Math.floor(
      INSTANT_CONVERTER_BASE_JELLY *
        Math.pow(INSTANT_CONVERTER_CAP_JELLY / INSTANT_CONVERTER_BASE_JELLY, ratio),
    ),
  );
  const treats = Math.min(
    INSTANT_CONVERTER_CAP_TREATS,
    Math.floor(
      INSTANT_CONVERTER_BASE_TREATS *
        Math.pow(INSTANT_CONVERTER_CAP_TREATS / INSTANT_CONVERTER_BASE_TREATS, ratio),
    ),
  );
  return { royalJellies, treats };
}

export function getInstantConverterBatchCost(
  craftedCount: number,
  qty: number,
): { royalJellies: number; treats: number } {
  const safeQty = Math.max(0, Math.floor(qty));
  const crafted = Math.max(0, Math.floor(craftedCount));
  if (safeQty === 0) return { royalJellies: 0, treats: 0 };
  if (crafted >= INSTANT_CONVERTER_CAP_COUNT) {
    const royalJellies = safeQty * INSTANT_CONVERTER_CAP_JELLY;
    const treats = safeQty * INSTANT_CONVERTER_CAP_TREATS;
    return {
      royalJellies: Number.isFinite(royalJellies) ? royalJellies : Infinity,
      treats: Number.isFinite(treats) ? treats : Infinity,
    };
  }
  const rampCount = Math.min(safeQty, INSTANT_CONVERTER_CAP_COUNT - crafted);
  let royalJellies = 0;
  let treats = 0;
  for (let i = 0; i < rampCount; i++) {
    const c = getInstantConverterSingleCost(crafted + i);
    royalJellies += c.royalJellies;
    treats += c.treats;
  }
  const capCount = safeQty - rampCount;
  if (capCount > 0) {
    royalJellies += capCount * INSTANT_CONVERTER_CAP_JELLY;
    treats += capCount * INSTANT_CONVERTER_CAP_TREATS;
  }
  return {
    royalJellies: Number.isFinite(royalJellies) ? royalJellies : Infinity,
    treats: Number.isFinite(treats) ? treats : Infinity,
  };
}

export function getMaxInstantConvertersAffordable(
  curJelly: number,
  curTreats: number,
  craftedCount: number,
): number {
  let j = Math.max(0, Math.floor(curJelly));
  let t = Math.max(0, Math.floor(curTreats));
  let idx = Math.max(0, Math.floor(craftedCount));
  let count = 0;
  while (idx < INSTANT_CONVERTER_CAP_COUNT) {
    const c = getInstantConverterSingleCost(idx);
    if (j < c.royalJellies || t < c.treats) return Math.max(1, count);
    j -= c.royalJellies;
    t -= c.treats;
    count++;
    idx++;
  }
  const tail = Math.min(
    Math.floor(j / INSTANT_CONVERTER_CAP_JELLY),
    Math.floor(t / INSTANT_CONVERTER_CAP_TREATS),
  );
  if (tail > 0) count += tail;
  return Math.max(1, count);
}

export const EXTRA_SLOT_PRICES: number[] = [
  50_000_000, // Slot 26
  120_000_000, // Slot 27
  250_000_000, // Slot 28
  500_000_000, // Slot 29
  950_000_000, // Slot 30
  1_800_000_000, // Slot 31
  3_200_000_000, // Slot 32
  5_500_000_000, // Slot 33
  9_000_000_000, // Slot 34
  15_000_000_000, // Slot 35
  25_000_000_000, // Slot 36
  42_000_000_000, // Slot 37
  70_000_000_000, // Slot 38
  115_000_000_000, // Slot 39
  190_000_000_000, // Slot 40
];

export const MAX_TOTAL_SLOTS = 40;

export function getExtraSlotPrice(unlockedSlots: number): number | null {
  if (unlockedSlots < 25) return null;
  const idx = unlockedSlots - 25;
  if (idx < 0 || idx >= EXTRA_SLOT_PRICES.length) return null;
  return EXTRA_SLOT_PRICES[idx];
}

export function getSlotPrice(unlockedSlots: number): number {
  if (unlockedSlots >= MAX_TOTAL_SLOTS) return Infinity;
  if (unlockedSlots >= 25) {
    return getExtraSlotPrice(unlockedSlots) ?? Infinity;
  }
  const extra = Math.max(0, unlockedSlots - 1);
  return Math.floor(1000 * Math.pow(1.15, extra));
}

export interface ColorBeeQuestDef {
  step: number; // 1..10
  targetPollen: number;
  title: string;
  dialogue: string;
  rewardHoney: number;
  rewardRoyalJelly: number;
  rewardTickets: number;
  rewardBerries: number;
  rewardStarTreat?: number;
  rewardSuperEgg?: number;
}

export const COLOR_BEE_QUESTS: ColorBeeQuestDef[] = [
  {
    step: 1,
    targetPollen: 50_000_000,
    title: 'Büyük Renk Uyanışı I',
    dialogue: 'Seçtiğin kovan renginin saf polenini toplayarak kadim renk uyanışını başlat!',
    rewardHoney: 50_000_000,
    rewardRoyalJelly: 25,
    rewardTickets: 10,
    rewardBerries: 50,
  },
  {
    step: 2,
    targetPollen: 100_000_000,
    title: 'Büyük Renk Uyanışı II',
    dialogue: 'Kovanının enerjisi renk titreşimleriyle yükseliyor! 100M renk poleni getir.',
    rewardHoney: 120_000_000,
    rewardRoyalJelly: 35,
    rewardTickets: 15,
    rewardBerries: 75,
  },
  {
    step: 3,
    targetPollen: 200_000_000,
    title: 'Büyük Renk Uyanışı III',
    dialogue: 'Çayırın çiçekleri senin rengine bürünüyor! 200M renk poleni topla.',
    rewardHoney: 250_000_000,
    rewardRoyalJelly: 50,
    rewardTickets: 20,
    rewardBerries: 100,
  },
  {
    step: 4,
    targetPollen: 400_000_000,
    title: 'Büyük Renk Uyanışı IV',
    dialogue: 'Fırtına yaklaşıyor! Renginin saf gücünü kanıtlamak için 400M polen topla.',
    rewardHoney: 500_000_000,
    rewardRoyalJelly: 75,
    rewardTickets: 25,
    rewardBerries: 150,
  },
  {
    step: 5,
    targetPollen: 750_000_000,
    title: 'Büyük Renk Uyanışı V',
    dialogue: 'Yarı yolu aştın usta arıcı! 750M renk poleni ile kovanını taçlandır.',
    rewardHoney: 1_000_000_000,
    rewardRoyalJelly: 100,
    rewardTickets: 30,
    rewardBerries: 200,
  },
  {
    step: 6,
    targetPollen: 2_000_000_000,
    title: 'Büyük Renk Uyanışı VI',
    dialogue: 'Renk auran titreşmeye başlıyor! 2 Milyar renk poleni getir.',
    rewardHoney: 2_500_000_000,
    rewardRoyalJelly: 150,
    rewardTickets: 40,
    rewardBerries: 250,
  },
  {
    step: 7,
    targetPollen: 4_000_000_000,
    title: 'Büyük Renk Uyanışı VII',
    dialogue: 'Çayırın sınırlarını aşıyorsun! 4 Milyar renk poleni topla.',
    rewardHoney: 4_500_000_000,
    rewardRoyalJelly: 200,
    rewardTickets: 50,
    rewardBerries: 300,
  },
  {
    step: 8,
    targetPollen: 8_000_000_000,
    title: 'Büyük Renk Uyanışı VIII',
    dialogue: 'Saf renk enerjisi damarlarında akıyor! 8 Milyar polen getir.',
    rewardHoney: 7_500_000_000,
    rewardRoyalJelly: 250,
    rewardTickets: 60,
    rewardBerries: 400,
  },
  {
    step: 9,
    targetPollen: 15_000_000_000,
    title: 'Büyük Renk Uyanışı IX',
    dialogue: 'Zirveden önceki son büyük eşik! 15 Milyar renk poleni toplayıp ustalığını mühürle.',
    rewardHoney: 12_000_000_000,
    rewardRoyalJelly: 350,
    rewardTickets: 80,
    rewardBerries: 500,
  },
  {
    step: 10,
    targetPollen: 30_000_000_000,
    title: 'Büyük Renk Uyanışı X (Büyük Final)',
    dialogue: 'Efsanevi zirve! 30 Milyar renk poleni getir; Renk Kalkanı, Super Egg ve ebedi kovan güçlendirmen açılsın!',
    rewardHoney: 25_000_000_000,
    rewardRoyalJelly: 500,
    rewardTickets: 100,
    rewardBerries: 1000,
    rewardStarTreat: 1,
    rewardSuperEgg: 1,
  },
];

export const COLOR_BEAR_QUEST_COUNT = 44;

export interface ColorBearObjective {
  id: string;
  label: string;
  type: 'pollen_color' | 'pollen_field' | 'convert_honey';
  targetKey: string;
  required: number;
}

export interface ColorBearQuestRewards {
  honey: number;
  treats?: number;
  royalJellies?: number;
  tickets?: number;
  berries?: number;
  allBerries?: number;
  potions?: number;
  superPotions?: number;
  instantConverters?: number;
  diamondEggs?: number;
  starTreats?: number;
  superEggs?: number;
}

export interface ColorBearQuestDef {
  step: number; // 1..44
  color: HiveColorId;
  title: string;
  dialogue: string;
  objectives: ColorBearObjective[];
  rewards: ColorBearQuestRewards;
}

export const COLOR_BEAR_MAJORITY_FIELDS: Record<
  HiveColorId,
  Array<{ id: string; name: string; pctLabel: string }>
> = {
  red: [
    { id: 'rose', name: 'Rose Field', pctLabel: '%100 Kırmızı' },
    { id: 'mushroom', name: 'Mushroom Field', pctLabel: '%90 Kırmızı' },
  ],
  blue: [
    { id: 'ocean', name: 'Ocean Field', pctLabel: '%93 Mavi' },
    { id: 'pine', name: 'Pine Field', pctLabel: '%90 Mavi' },
  ],
  black: [
    { id: 'orchid', name: 'Orchid Field', pctLabel: '%100 Siyah' },
    { id: 'lavender', name: 'Lavender Field', pctLabel: '%90 Siyah' },
  ],
  green: [
    { id: 'tree', name: 'Tree Field', pctLabel: '%100 Yeşil' },
    { id: 'leaf', name: 'Leaf Field', pctLabel: '%95 Yeşil' },
  ],
  white: [
    { id: 'cloud', name: 'Cloud Field', pctLabel: '%100 Beyaz' },
  ],
};

function roundNiceColorBearAmount(raw: number): number {
  if (raw >= 1_000_000_000_000) return Math.round(raw / 50_000_000_000) * 50_000_000_000;
  if (raw >= 100_000_000_000) return Math.round(raw / 5_000_000_000) * 5_000_000_000;
  if (raw >= 10_000_000_000) return Math.round(raw / 1_000_000_000) * 1_000_000_000;
  return Math.round(raw / 250_000_000) * 250_000_000;
}

const COLOR_BEAR_TITLES: Record<HiveColorId, string[]> = {
  red: ['Kızıl Çiğ', 'Alev Yaprağı', 'Yakut Fırtınası', 'Gül İmparatoru'],
  blue: ['Mavi Dalga', 'Buzul Akıntısı', 'Okyanus Derinliği', 'Safir Hükümdarı'],
  black: ['Gece Gölgesi', 'Mor Orkide', 'Hiçlik Fısıltısı', 'Karanlık Efsanesi'],
  green: ['Orman Filizi', 'Zümrüt Rüzgarı', 'Kadim Ağaçlar', 'Doğa Hükümdarı'],
  white: ['Bulut Tozu', 'Papatya Işığı', 'Gökyüzü Tahtı', 'Elmas Işıltısı'],
};

const COLOR_BEAR_LABELS: Record<HiveColorId, string> = {
  red: 'Kırmızı',
  blue: 'Mavi',
  black: 'Siyah',
  green: 'Yeşil',
  white: 'Beyaz',
};

function buildColorBearQuestsForColor(color: HiveColorId): ColorBearQuestDef[] {
  const fields = COLOR_BEAR_MAJORITY_FIELDS[color];
  const colorWord = COLOR_BEAR_LABELS[color];
  const tierNames = COLOR_BEAR_TITLES[color];
  const list: ColorBearQuestDef[] = [];

  for (let step = 1; step <= COLOR_BEAR_QUEST_COUNT; step++) {
    const colorTarget = roundNiceColorBearAmount(15_000_000_000 * Math.pow(1.178, step - 1));
    const tierIdx = step <= 11 ? 0 : step <= 22 ? 1 : step <= 33 ? 2 : 3;
    const tierStep = ((step - 1) % 11) + 1;
    const title =
      step === COLOR_BEAR_QUEST_COUNT
        ? `${colorWord} Zirve Ustası (44/44 Final)`
        : `${tierNames[tierIdx]} ${tierStep}`;

    const objectives: ColorBearObjective[] = [
      {
        id: `cb_${color}_${step}_color`,
        label: `${colorWord} Polen Topla`,
        type: 'pollen_color',
        targetKey: color,
        required: colorTarget,
      },
    ];

    // Majority fields (10+ Bee Zones only) — progressively include more fields & harsher amounts
    if (step <= 10 || fields.length <= 1) {
      const f = fields[(step - 1) % fields.length];
      objectives.push({
        id: `cb_${color}_${step}_f1`,
        label: `${f.name} Poleni (${f.pctLabel})`,
        type: 'pollen_field',
        targetKey: f.id,
        required: roundNiceColorBearAmount(
          colorTarget * (step <= 10 ? 0.55 + step * 0.015 : step <= 24 ? 0.78 : 0.85),
        ),
      });
      if (step > 24 && fields.length <= 1) {
        objectives.push({
          id: `cb_${color}_${step}_honey`,
          label: 'Bal Dönüştür',
          type: 'convert_honey',
          targetKey: 'honey',
          required: roundNiceColorBearAmount(colorTarget * (step <= 36 ? 0.8 : 0.95)),
        });
      }
    } else if (step <= 24) {
      const f1 = fields[0];
      const f2 = fields[1 + ((step - 1) % (fields.length - 1))];
      objectives.push({
        id: `cb_${color}_${step}_f1`,
        label: `${f1.name} Poleni (${f1.pctLabel})`,
        type: 'pollen_field',
        targetKey: f1.id,
        required: roundNiceColorBearAmount(colorTarget * 0.65),
      });
      objectives.push({
        id: `cb_${color}_${step}_f2`,
        label: `${f2.name} Poleni (${f2.pctLabel})`,
        type: 'pollen_field',
        targetKey: f2.id,
        required: roundNiceColorBearAmount(colorTarget * 0.4),
      });
    } else if (step <= 36) {
      fields.slice(0, Math.min(3, fields.length)).forEach((f, idx) => {
        const mult = idx === 0 ? 0.72 : idx === 1 ? 0.45 : 0.3;
        objectives.push({
          id: `cb_${color}_${step}_f${idx + 1}`,
          label: `${f.name} Poleni (${f.pctLabel})`,
          type: 'pollen_field',
          targetKey: f.id,
          required: roundNiceColorBearAmount(colorTarget * mult),
        });
      });
      objectives.push({
        id: `cb_${color}_${step}_honey`,
        label: 'Bal Dönüştür',
        type: 'convert_honey',
        targetKey: 'honey',
        required: roundNiceColorBearAmount(colorTarget * 0.8),
      });
    } else {
      fields.forEach((f, idx) => {
        const mult = idx === 0 ? 0.78 : idx === 1 ? 0.52 : idx === 2 ? 0.36 : 0.25;
        objectives.push({
          id: `cb_${color}_${step}_f${idx + 1}`,
          label: `${f.name} Poleni (${f.pctLabel})`,
          type: 'pollen_field',
          targetKey: f.id,
          required: roundNiceColorBearAmount(colorTarget * mult),
        });
      });
      objectives.push({
        id: `cb_${color}_${step}_honey`,
        label: 'Bal Dönüştür',
        type: 'convert_honey',
        targetKey: 'honey',
        required: roundNiceColorBearAmount(colorTarget * 0.95),
      });
    }

    const fieldSummary = objectives
      .filter((o) => o.type === 'pollen_field')
      .map((o) => o.label.replace(/ \(.*\)/, ''))
      .join(', ');

    const dialogue =
      step === COLOR_BEAR_QUEST_COUNT
        ? `${colorWord} renginin 44. ve son sınavı! ${fieldSummary} bölgelerinden dev polen toplayıp bala dönüştür — efsanevi hazine ve kalıcı ${colorWord} Ustalığı seni bekliyor!`
        : step >= 25
          ? `${colorWord} yolu giderek sertleşiyor! ${fieldSummary} tarlalarından yoğun ${colorWord} poleni topla ve bal dönüştür.`
          : `${colorWord} renginin çoğunlukta olduğu ${fieldSummary} bölgelerine git ve saf ${colorWord} poleni ile görevi tamamla!`;

    const rewards: ColorBearQuestRewards = {
      honey: roundNiceColorBearAmount(colorTarget * 1.25),
      royalJellies: Math.min(50_000, Math.round(250 * Math.pow(1.125, step - 1))),
      treats: Math.round((150_000 * Math.pow(1.135, step - 1)) / 10_000) * 10_000,
      tickets: Math.max(1, Math.round(1 + step * 0.45 + (step >= 40 ? 5 : 0))),
      berries: Math.round(180 * Math.pow(1.105, step - 1)),
    };

    if (step % 2 === 0 || step === COLOR_BEAR_QUEST_COUNT) {
      rewards.potions = Math.min(8, 1 + Math.floor(step / 8));
    }
    if (step % 3 === 0 || step === COLOR_BEAR_QUEST_COUNT) {
      rewards.instantConverters = 1 + Math.floor(step / 12);
    }
    if (step % 4 === 0 || step === COLOR_BEAR_QUEST_COUNT) {
      rewards.diamondEggs = step === COLOR_BEAR_QUEST_COUNT ? 5 : step >= 36 ? 3 : step >= 20 ? 2 : 1;
    }
    if (step % 5 === 0 || step === COLOR_BEAR_QUEST_COUNT) {
      rewards.allBerries = Math.round(300 * Math.pow(1.09, step - 1));
      rewards.superPotions = step === COLOR_BEAR_QUEST_COUNT ? 10 : step >= 30 ? 3 : step >= 15 ? 2 : 1;
    }
    // Star Treat nerf: ONLY 1 Star Treat at the ultimate 44th quest (no early/mid rewards)
    if (step === COLOR_BEAR_QUEST_COUNT) {
      rewards.starTreats = 1;
    }
    // Super egg: only at late milestones (40 and 44)
    if (step === 40 || step === COLOR_BEAR_QUEST_COUNT) {
      rewards.superEggs = 1;
    }

    list.push({
      step,
      color,
      title,
      dialogue,
      objectives,
      rewards,
    });
  }

  return list;
}

export const COLOR_BEAR_QUESTS: Record<HiveColorId, ColorBearQuestDef[]> = {
  red: buildColorBearQuestsForColor('red'),
  blue: buildColorBearQuestsForColor('blue'),
  black: buildColorBearQuestsForColor('black'),
  green: buildColorBearQuestsForColor('green'),
  white: buildColorBearQuestsForColor('white'),
};

export function getColorBearQuest(
  color: HiveColorId | null | undefined,
  stepIdx: number,
): ColorBearQuestDef | null {
  if (!color) return null;
  const list = COLOR_BEAR_QUESTS[color];
  if (!list || stepIdx < 0 || stepIdx >= list.length) return null;
  return list[stepIdx];
}

export function isColorBearQuestReady(save: SaveState): boolean {
  if (!save.colorBeeCompleted || !save.colorBearActiveColor) return false;
  const color = save.colorBearActiveColor;
  const stepIdx = Math.max(0, Math.floor(save.colorBearSteps?.[color] ?? 0));
  const quest = getColorBearQuest(color, stepIdx);
  if (!quest) return false;
  const prog = save.colorBearProgressByColor?.[color] ?? {};
  return quest.objectives.every((obj) => Math.floor(prog[obj.id] ?? 0) >= obj.required);
}

export const MAX_HIVE_UPGRADE_LEVEL = 10_000;

const HIVE_UPGRADE_BRACKETS: Array<{ end: number; cost: number }> = [
  { end: 150, cost: 1_500_000 },
  { end: 350, cost: 5_000_000 },
  { end: 750, cost: 25_000_000 },
  { end: 1_500, cost: 100_000_000 },
  { end: 3_000, cost: 350_000_000 },
  { end: 6_000, cost: 1_000_000_000 },
  { end: MAX_HIVE_UPGRADE_LEVEL, cost: 2_500_000_000 },
];

export function getHiveUpgradePrice(level: number): number {
  if (level >= MAX_HIVE_UPGRADE_LEVEL) return Infinity;
  if (level < 50) {
    return Math.min(1_000_000, Math.floor(1000 * Math.pow(1.145, Math.max(0, level))));
  }
  for (const br of HIVE_UPGRADE_BRACKETS) {
    if (level < br.end) return br.cost;
  }
  return 2_500_000_000;
}

export function getMaxHiveUpgradeAffordable(
  currentLevel: number,
  currentHoney: number,
  maxLevel = MAX_HIVE_UPGRADE_LEVEL,
): { count: number; totalCost: number; nextLevel: number } {
  let lvl = Math.max(0, Math.floor(currentLevel));
  let honeyLeft = Math.max(0, currentHoney);
  let count = 0;
  let totalCost = 0;

  while (lvl < 50 && lvl < maxLevel) {
    const price = getHiveUpgradePrice(lvl);
    if (honeyLeft < price) break;
    honeyLeft -= price;
    totalCost += price;
    lvl++;
    count++;
  }

  for (const br of HIVE_UPGRADE_BRACKETS) {
    const capEnd = Math.min(maxLevel, br.end);
    if (lvl >= capEnd || honeyLeft < br.cost) continue;
    const remainingInBracket = capEnd - lvl;
    const affordable = Math.min(remainingInBracket, Math.floor(honeyLeft / br.cost));
    if (affordable > 0) {
      const cost = affordable * br.cost;
      honeyLeft -= cost;
      totalCost += cost;
      lvl += affordable;
      count += affordable;
    }
    if (honeyLeft < br.cost) break;
  }

  return { count, totalCost, nextLevel: lvl };
}

export function getBadgeStat(save: SaveState, statKey: BadgeDef['statKey']): number {
  if (statKey === 'totalHoneyEarned') return save.totalHoneyEarned ?? 0;
  return save.stats?.[statKey] ?? 0;
}

export function computeGlobalBonuses(save: SaveState) {
  let allPollen = 1;
  let whitePollen = 1;
  let redPollen = 1;
  let bluePollen = 1;
  let blackPollen = 1;
  let greenPollen = 1;
  let convertRate = 1;
  let convertRateMult = 1;
  let beeSpeed = 1;
  let playerSpeed = 1;
  let flatPlayerSpeed = 0;
  let capacityMult = 1;
  let attackBonus = 0;
  let attackMult = 1;
  let critChanceBonus = 0;
  let critDamageBonus = 0;
  let critChanceMult = 1;
  let critDamageMult = 1;
  let instantConvert = 0;
  const colorInstantConvert: Record<PollenColor, number> = {
    white: 0,
    red: 0,
    blue: 0,
    black: 0,
    green: 0,
  };
  let treatXpMult = 1;
  let bombPower = 1;
  let dinoLoveFast = false;
  let blackBoost15x = false;
  let giftedTv = false;
  let giftedFlower = false;
  let giftedTsunami = false;
  let tsunamiPowerMult = 1;
  let luckMult = 1;
  let starBeeChanceMult = 1;
  let toolPollenMult = 1;
  let beeGatherMult = 1;
  let rainbowBeeDamageMult = 1;
  let rainbowBeeConvertMult = 1;

  // Tool bonus
  const tool = TOOL_CATALOG.find((t) => t.id === save.toolId);
  if (tool?.bonuses) {
    allPollen += tool.bonuses.allPollen ?? 0;
    redPollen += tool.bonuses.redPollen ?? 0;
    bluePollen += tool.bonuses.bluePollen ?? 0;
    greenPollen += tool.bonuses.greenPollen ?? 0;
    whitePollen += tool.bonuses.whitePollen ?? 0;
    blackPollen += tool.bonuses.blackPollen ?? 0;
  }

  // Bag bonus
  const bag = BAG_CATALOG.find((b) => b.id === save.bagId);
  if (bag) {
    if (bag.instantConvert) instantConvert += bag.instantConvert;
    if (bag.bonuses?.allPollen) allPollen += bag.bonuses.allPollen;
    if (bag.bonuses?.backpack) capacityMult += bag.bonuses.backpack;
    if (bag.bonuses?.critChanceBonus) critChanceBonus += bag.bonuses.critChanceBonus;
  }

  // Boots bonus
  const boots = save.bootsId ? BOOTS_CATALOG.find((b) => b.id === save.bootsId) : undefined;
  if (boots) {
    flatPlayerSpeed += boots.speedBonus;
    allPollen += boots.bonuses.allPollen ?? 0;
    redPollen += boots.bonuses.redPollen ?? 0;
    bluePollen += boots.bonuses.bluePollen ?? 0;
    greenPollen += boots.bonuses.greenPollen ?? 0;
    whitePollen += boots.bonuses.whitePollen ?? 0;
    blackPollen += boots.bonuses.blackPollen ?? 0;
    capacityMult += boots.bonuses.backpack ?? 0;
    critChanceBonus += boots.bonuses.critChanceBonus ?? 0;
    critDamageBonus += boots.bonuses.critDamageBonus ?? 0;
    beeGatherMult += boots.bonuses.beeGatherMult ?? 0;
  }

  // Jumper bonus (Separate gear from boots)
  const jumper = save.jumperId ? JUMPER_CATALOG.find((j) => j.id === save.jumperId) : undefined;
  if (jumper) {
    flatPlayerSpeed += jumper.speedBonus ?? 0;
    allPollen += jumper.bonuses.allPollen ?? 0;
    capacityMult += jumper.bonuses.backpack ?? jumper.bonuses.capacityMult ?? 0;
    critDamageBonus += jumper.bonuses.critDamageBonus ?? 0;
    critChanceBonus += jumper.bonuses.critChanceBonus ?? 0;
    beeGatherMult += jumper.bonuses.beeGatherMult ?? 0;
  }

  // Rainbow Shovel Level Bonus
  if (save.toolId === 'rainbow_shovel') {
    const rLvl = Math.min(100, Math.max(0, Math.floor(save.rainbowShovelLevel ?? 0)));
    if (rLvl >= 100) {
      allPollen += 5.0; // Lv.100 max: +500% pollen
      capacityMult += 1.75; // Lv.100 max: +175% capacity
    } else {
      allPollen += rLvl * 0.03; // +3% per level
    }
  }

  // Gifted Hive Bonuses (unique per species)
  const giftedSpeciesSeen = new Set<string>();
  for (const bee of save.bees ?? []) {
    if (!bee.gifted || giftedSpeciesSeen.has(bee.speciesId)) continue;
    giftedSpeciesSeen.add(bee.speciesId);
    const sp = BEE_CATALOG[bee.speciesId];
    if (!sp) continue;
    const bonusEntries = sp.secondaryGiftedBonus
      ? [sp.giftedBonus, sp.secondaryGiftedBonus]
      : [sp.giftedBonus];
    for (const bonus of bonusEntries) {
      const val = bonus.value;
      switch (bonus.type) {
        case 'all_pollen':
          allPollen += val;
          break;
        case 'instant_convert':
          instantConvert += val;
          break;
        case 'red_instant_convert':
          colorInstantConvert.red += val;
          break;
        case 'blue_instant_convert':
          colorInstantConvert.blue += val;
          break;
        case 'green_instant_convert':
          colorInstantConvert.green += val;
          break;
        case 'white_instant_convert':
          colorInstantConvert.white += val;
          break;
        case 'black_instant_convert':
          colorInstantConvert.black += val;
          break;
        case 'white_pollen':
          whitePollen += val;
          break;
        case 'red_pollen':
          redPollen += val;
          break;
        case 'blue_pollen':
          bluePollen += val;
          break;
        case 'black_pollen':
          blackPollen += val;
          break;
        case 'green_pollen':
          greenPollen += val;
          break;
        case 'convert_rate':
          convertRate += val;
          break;
        case 'convert_rate_mult':
          convertRateMult *= val;
          break;
        case 'bee_speed':
          beeSpeed += val;
          playerSpeed += val;
          break;
        case 'attack':
          attackBonus += val;
          break;
        case 'attack_mult':
          attackMult += val;
          break;
        case 'crit_chance':
          critChanceBonus += val;
          break;
        case 'crit_damage':
          critDamageBonus += val;
          break;
        case 'treat_xp':
          treatXpMult += val;
          break;
        case 'bomb_power':
          bombPower += val;
          break;
        case 'dino_love_cd':
          dinoLoveFast = true;
          break;
        case 'capacity':
          capacityMult += val;
          break;
        case 'black_boost_upgrade':
          blackBoost15x = true;
          break;
        case 'tv_mastery':
          giftedTv = true;
          break;
        case 'flower_boost':
          giftedFlower = true;
          break;
        case 'tsunami_power':
          tsunamiPowerMult += val;
          giftedTsunami = true;
          break;
      }
    }
  }

  // Badges Bonus
  for (const badge of BADGES) {
    const stat = getBadgeStat(save, badge.statKey);
    let tierCount = 0;
    for (const threshold of badge.tiers) {
      if (stat >= threshold) tierCount++;
    }
    const b = tierCount * badge.bonusPerTier;
    if (badge.bonusType === 'pollen') allPollen += b;
    else if (badge.bonusType === 'capacity') capacityMult += b;
    else if (badge.bonusType === 'convert') convertRate += b;
    else if (badge.bonusType === 'attack') attackMult += b;
  }

  // Equipped Mask Multipliers
  const mask = save.maskId ? MASK_CATALOG.find((m) => m.id === save.maskId) : undefined;
  if (mask) {
    if (mask.bonuses.allPollen) allPollen *= mask.bonuses.allPollen;
    if (mask.bonuses.redPollen) redPollen *= mask.bonuses.redPollen;
    if (mask.bonuses.bluePollen) bluePollen *= mask.bonuses.bluePollen;
    if (mask.bonuses.blackPollen) blackPollen *= mask.bonuses.blackPollen;
    if (mask.bonuses.whitePollen) whitePollen *= mask.bonuses.whitePollen;
    if (mask.bonuses.greenPollen) greenPollen *= mask.bonuses.greenPollen;
    if (mask.bonuses.capacityMult) capacityMult *= mask.bonuses.capacityMult;
    if (mask.bonuses.damageMult) attackMult *= mask.bonuses.damageMult;
    if (mask.bonuses.walkSpeedMult) playerSpeed *= mask.bonuses.walkSpeedMult;
    if (mask.bonuses.critChanceMult) critChanceMult *= mask.bonuses.critChanceMult;
    if (mask.bonuses.critDamageMult) critDamageMult *= mask.bonuses.critDamageMult;
    if (mask.bonuses.critChanceBonus) critChanceBonus += mask.bonuses.critChanceBonus;
    if (mask.bonuses.critDamageBonus) critDamageBonus += mask.bonuses.critDamageBonus;
    if (mask.bonuses.instantConvert) instantConvert += mask.bonuses.instantConvert;
    if (mask.bonuses.rainbowBeeDamageMult) rainbowBeeDamageMult *= mask.bonuses.rainbowBeeDamageMult;
    if (mask.bonuses.rainbowBeeConvertMult) rainbowBeeConvertMult *= mask.bonuses.rainbowBeeConvertMult;
    if (mask.bonuses.luckMult) luckMult *= mask.bonuses.luckMult;
    if (mask.bonuses.toolPollenMult) toolPollenMult *= mask.bonuses.toolPollenMult;
  }

  // Selected Hive Color (+50% matching color pollen + unique hive perk)
  if (save.hiveColor === 'blue') {
    bluePollen *= 1.5;
    capacityMult *= 1.2;
  } else if (save.hiveColor === 'red') {
    redPollen *= 1.5;
    attackMult *= 1.3;
  } else if (save.hiveColor === 'green') {
    greenPollen *= 1.5;
    luckMult *= 1.15;
  } else if (save.hiveColor === 'white') {
    whitePollen *= 1.5;
    instantConvert += 0.1;
  } else if (save.hiveColor === 'black') {
    blackPollen *= 1.5;
    toolPollenMult *= 1.2;
  }

  // Hive Upgrade (+15% Convert Rate per level, max Sv.10,000)
  const hiveUpgradeLvl = Math.min(MAX_HIVE_UPGRADE_LEVEL, Math.max(0, Math.floor(save.hiveUpgradeLevel ?? 0)));
  if (hiveUpgradeLvl > 0) {
    convertRate += hiveUpgradeLvl * 0.15;
  }

  // Front-worn Pouch (+1.5x Bag Capacity)
  if (save.hasFrontPouch) {
    capacityMult *= 1.5;
  }

  // Color Bee Endgame Hive Boosts (Permanently unlocked per completed color)
  const completedColorBeeSet = new Set<HiveColorId>(save.colorBeeCompletedColors ?? []);
  if (save.colorBeeCompleted && save.colorBeeChosenColor) {
    completedColorBeeSet.add(save.colorBeeChosenColor);
  }
  for (const cbColor of completedColorBeeSet) {
    if (cbColor === 'blue') {
      bluePollen *= 1.25;
      capacityMult *= 1.25;
    } else if (cbColor === 'red') {
      redPollen *= 1.35;
      attackMult *= 1.15;
    } else if (cbColor === 'black') {
      blackPollen *= 1.45;
      instantConvert += 0.1;
    } else if (cbColor === 'green') {
      greenPollen *= 1.4;
      starBeeChanceMult *= 1.5;
    } else if (cbColor === 'white') {
      whitePollen *= 1.77;
    }
  }

  // Color Bear Mastery Bonuses (+35% matching color pollen & +10% all pollen per 44/44 mastered color)
  const masteredColors = save.colorBearCompletedColors ?? [];
  for (const mc of masteredColors) {
    allPollen *= 1.1;
    if (mc === 'red') redPollen *= 1.35;
    else if (mc === 'blue') bluePollen *= 1.35;
    else if (mc === 'black') blackPollen *= 1.35;
    else if (mc === 'green') greenPollen *= 1.35;
    else if (mc === 'white') whitePollen *= 1.35;
  }

  convertRate *= convertRateMult;

  return {
    allPollen,
    whitePollen,
    redPollen,
    bluePollen,
    blackPollen,
    greenPollen,
    convertRate,
    beeSpeed,
    playerSpeed,
    flatPlayerSpeed,
    capacityMult,
    attackBonus,
    attackMult,
    critChanceBonus,
    critDamageBonus,
    critChanceMult,
    critDamageMult,
    instantConvert,
    colorInstantConvert,
    treatXpMult,
    bombPower,
    dinoLoveFast,
    blackBoost15x,
    giftedTv,
    giftedFlower,
    giftedTsunami,
    tsunamiPowerMult,
    luckMult,
    starBeeChanceMult,
    toolPollenMult,
    beeGatherMult,
    rainbowBeeDamageMult,
    rainbowBeeConvertMult,
  };
}

export function getEffectiveBagCapacity(save: SaveState): number {
  const base = BAG_CATALOG.find((b) => b.id === save.bagId)?.capacity ?? 200;
  const { capacityMult } = computeGlobalBonuses(save);
  return Math.round(base * capacityMult);
}

export const INITIAL_SAVE_STATE: SaveState = {
  honey: 50,
  totalHoneyEarned: 50,
  pollen: { white: 0, red: 0, blue: 0, black: 0, green: 0 },
  toolId: 'starter_shovel',
  bagId: 'starter_bag',
  bootsId: null,
  jumperId: null,
  maskId: null,
  ownedTools: ['starter_shovel'],
  ownedBags: ['starter_bag'],
  ownedBoots: [],
  ownedJumpers: [],
  ownedMasks: [],
  unlockedSlots: 25,
  bees: [
    {
      uid: 'bee_starter_1',
      slotIndex: 0,
      speciesId: 'basic',
      level: 1,
      xp: 0,
      gifted: false,
    },
  ],
  inventory: {
    basicEggs: 0,
    silverEggs: 0,
    goldEggs: 0,
    diamondEggs: 0,
    superEggs: 0,
    royalJellies: 0,
    treats: 5,
    starTreats: 0,
    tickets: 0,
    redberries: 0,
    blueberries: 0,
    blackberries: 0,
    whiteberries: 0,
    greenberries: 0,
    redPotions: 0,
    bluePotions: 0,
    blackPotions: 0,
    whitePotions: 0,
    greenPotions: 0,
    superPotions: 0,
    instantConverters: 0,
  },
  eggsBoughtCount: 0,
  jelliesBoughtCount: 0,
  treatsBoughtCount: 0,
  instantConvertersCraftedCount: 0,
  questIndex: 0,
  questAccepted: false,
  questProgress: {},
  completedQuestIds: [],
  hiveUpgradeLevel: 0,
  peakShovelLevel: 0,
  peakShovelXp: 0,
  rainbowShovelLevel: 0,
  rainbowShovelXp: 0,
  highlandQuestAccepted: false,
  highlandQuestCompleted: false,
  highlandQuestProgress: {},
  hasFrontPouch: false,
  autoJelly: DEFAULT_AUTO_JELLY_SETTINGS,
  autoConverter: false,
  hiveColor: null,
  colorBeeChosenColor: null,
  colorBeeQuestStep: 0,
  colorBeeProgress: 0,
  colorBeeCompleted: false,
  colorBeeStepsByColor: {},
  colorBeeProgressByColor: {},
  colorBeeCompletedColors: [],
  colorBearActiveColor: null,
  colorBearSteps: {},
  colorBearProgressByColor: {},
  colorBearCompletedColors: [],
  rainbowTreeActivated: false,
  stats: {
    totalPollenCollected: 0,
    bugsDefeated: 0,
    tokensCollected: 0,
  },
};

export const RAINBOW_TREE_ACTIVATION_HONEY = 99_999_999_999_999;
export const RAINBOW_BEE_COST_HONEY = 100_000_000_000_000;
export const RAINBOW_TREE_REQ_BEES = 40;
export const RAINBOW_TREE_REQ_STAR_BEES = 10;

export function getColorBeeStepForColor(save: SaveState, color: HiveColorId): number {
  const byColor = save.colorBeeStepsByColor?.[color];
  if (typeof byColor === 'number') {
    return Math.min(COLOR_BEE_QUESTS.length, Math.max(0, Math.floor(byColor)));
  }
  if (save.colorBeeChosenColor === color) {
    if (save.colorBeeCompleted) return COLOR_BEE_QUESTS.length;
    return Math.min(COLOR_BEE_QUESTS.length, Math.max(0, Math.floor(save.colorBeeQuestStep ?? 0)));
  }
  return (save.colorBeeCompletedColors ?? []).includes(color) ? COLOR_BEE_QUESTS.length : 0;
}

export function getColorBeeProgressForColor(save: SaveState, color: HiveColorId): number {
  const byColor = save.colorBeeProgressByColor?.[color];
  if (typeof byColor === 'number') return Math.max(0, byColor);
  if (save.colorBeeChosenColor === color) return Math.max(0, save.colorBeeProgress ?? 0);
  return 0;
}

export function isColorBeeColorDone(save: SaveState, color: HiveColorId): boolean {
  return (
    (save.colorBeeCompletedColors ?? []).includes(color) ||
    getColorBeeStepForColor(save, color) >= COLOR_BEE_QUESTS.length
  );
}

export function areAllColorBeeColorsCompleted(save: SaveState): boolean {
  return HIVE_COLOR_CATALOG.every((c) => isColorBeeColorDone(save, c.id));
}

export function areAllColorBearColorsCompleted(save: SaveState): boolean {
  return HIVE_COLOR_CATALOG.every(
    (c) =>
      (save.colorBearCompletedColors ?? []).includes(c.id) ||
      (save.colorBearSteps?.[c.id] ?? 0) >= COLOR_BEAR_QUEST_COUNT,
  );
}

export function areAnyColorBearColorsCompleted(save: SaveState): boolean {
  return HIVE_COLOR_CATALOG.some(
    (c) =>
      (save.colorBearCompletedColors ?? []).includes(c.id) ||
      (save.colorBearSteps?.[c.id] ?? 0) >= COLOR_BEAR_QUEST_COUNT,
  );
}

export function normalizeSaveState(parsed: Partial<SaveState> | null | undefined): SaveState {
  if (!parsed || typeof parsed !== 'object') return INITIAL_SAVE_STATE;
  const validTool = TOOL_CATALOG.some((t) => t.id === parsed.toolId)
    ? parsed.toolId!
    : INITIAL_SAVE_STATE.toolId;
  const validBag = BAG_CATALOG.some((b) => b.id === parsed.bagId)
    ? parsed.bagId!
    : INITIAL_SAVE_STATE.bagId;
  const validBoots =
    typeof parsed.bootsId === 'string' && BOOTS_CATALOG.some((b) => b.id === parsed.bootsId)
      ? parsed.bootsId
      : null;
  const rawInv = { ...INITIAL_SAVE_STATE.inventory, ...(parsed.inventory ?? {}) } as Record<string, unknown>;
  const safeNum = (v: unknown) => Math.max(0, Math.floor(Number(v) || 0));

  const normalizedBees: OwnedBee[] =
    Array.isArray(parsed.bees) && parsed.bees.length > 0
      ? parsed.bees.map((b, idx) => {
          const speciesId = BEE_CATALOG[b.speciesId] ? b.speciesId : 'basic';
          return {
            ...b,
            uid: typeof b.uid === 'string' && b.uid.length > 0 ? b.uid : `bee_loaded_${idx}_${Date.now()}`,
            slotIndex: Number.isFinite(Number(b.slotIndex)) ? Math.max(0, Math.floor(Number(b.slotIndex))) : idx,
            speciesId,
            level: Number.isFinite(Number(b.level))
              ? Math.min(MAX_BEE_LEVEL, Math.max(1, Math.floor(Number(b.level))))
              : 1,
            xp:
              (Number.isFinite(Number(b.level)) ? Math.floor(Number(b.level)) : 1) >= MAX_BEE_LEVEL
                ? 0
                : Number.isFinite(Number(b.xp))
                  ? Math.max(0, Math.floor(Number(b.xp)))
                  : 0,
            gifted: Boolean(b.gifted),
          };
        })
      : INITIAL_SAVE_STATE.bees;

  const rawPeakLvl = Math.min(MAX_PEAK_SHOVEL_LEVEL, safeNum(parsed.peakShovelLevel));
  const rawPeakXp = rawPeakLvl >= MAX_PEAK_SHOVEL_LEVEL ? 0 : safeNum(parsed.peakShovelXp);

  return {
    ...INITIAL_SAVE_STATE,
    ...parsed,
    honey: Math.max(0, Number(parsed.honey) || 0),
    totalHoneyEarned: Math.max(0, Number(parsed.totalHoneyEarned) || 0),
    toolId: validTool,
    bagId: validBag,
    bootsId: validBoots,
    treatsBoughtCount: safeNum(parsed.treatsBoughtCount),
    instantConvertersCraftedCount: safeNum(parsed.instantConvertersCraftedCount),
    pollen: {
      white: Math.max(0, Number(parsed.pollen?.white) || 0),
      red: Math.max(0, Number(parsed.pollen?.red) || 0),
      blue: Math.max(0, Number(parsed.pollen?.blue) || 0),
      black: Math.max(0, Number(parsed.pollen?.black) || 0),
      green: Math.max(0, Number(parsed.pollen?.green) || 0),
    },
    inventory: {
      basicEggs: safeNum(rawInv.basicEggs),
      silverEggs: safeNum(rawInv.silverEggs),
      goldEggs: safeNum(rawInv.goldEggs),
      diamondEggs: safeNum(rawInv.diamondEggs),
      superEggs: safeNum(rawInv.superEggs),
      royalJellies: safeNum(rawInv.royalJellies),
      treats: safeNum(rawInv.treats),
      starTreats: safeNum(rawInv.starTreats),
      tickets: safeNum(rawInv.tickets),
      redberries: safeNum(rawInv.redberries),
      blueberries: safeNum(rawInv.blueberries),
      blackberries: safeNum(rawInv.blackberries),
      whiteberries: safeNum(rawInv.whiteberries),
      greenberries: safeNum(rawInv.greenberries),
      redPotions: safeNum(rawInv.redPotions),
      bluePotions: safeNum(rawInv.bluePotions),
      blackPotions: safeNum(rawInv.blackPotions),
      whitePotions: safeNum(rawInv.whitePotions),
      greenPotions: safeNum(rawInv.greenPotions),
      superPotions: safeNum(rawInv.superPotions),
      instantConverters: safeNum(rawInv.instantConverters),
    },
    stats: { ...INITIAL_SAVE_STATE.stats, ...(parsed.stats ?? {}) },
    bees: normalizedBees,
    ownedTools: Array.isArray(parsed.ownedTools) ? parsed.ownedTools : INITIAL_SAVE_STATE.ownedTools,
    ownedBags: Array.isArray(parsed.ownedBags) ? parsed.ownedBags : INITIAL_SAVE_STATE.ownedBags,
    ownedBoots: Array.isArray(parsed.ownedBoots)
      ? parsed.ownedBoots.filter((id) => BOOTS_CATALOG.some((b) => b.id === id))
      : INITIAL_SAVE_STATE.ownedBoots,
    ownedJumpers: (() => {
      const list = Array.isArray(parsed.ownedJumpers)
        ? parsed.ownedJumpers.filter((id) => JUMPER_CATALOG.some((j) => j.id === id))
        : [];
      if (Array.isArray(parsed.ownedBoots)) {
        for (const bId of parsed.ownedBoots) {
          if (JUMPER_CATALOG.some((j) => j.id === bId) && !list.includes(bId)) {
            list.push(bId);
          }
        }
      }
      return list;
    })(),
    jumperId: (() => {
      if (typeof parsed.jumperId === 'string' && JUMPER_CATALOG.some((j) => j.id === parsed.jumperId)) {
        return parsed.jumperId;
      }
      if (typeof parsed.bootsId === 'string' && JUMPER_CATALOG.some((j) => j.id === parsed.bootsId)) {
        return parsed.bootsId;
      }
      return null;
    })(),
    ownedMasks: Array.isArray(parsed.ownedMasks) ? parsed.ownedMasks : INITIAL_SAVE_STATE.ownedMasks,
    maskId:
      typeof parsed.maskId === 'string' && MASK_CATALOG.some((m) => m.id === parsed.maskId)
        ? parsed.maskId
        : null,
    unlockedSlots: Math.min(MAX_TOTAL_SLOTS, Math.max(25, Number(parsed.unlockedSlots) || 25)),
    questIndex: Math.min(QUEST_LINE.length, safeNum(parsed.questIndex)),
    questAccepted:
      safeNum(parsed.questIndex) >= QUEST_LINE.length
        ? false
        : typeof parsed.questAccepted === 'boolean'
          ? parsed.questAccepted
          : Object.keys(parsed.questProgress ?? {}).length > 0,
    questProgress: parsed.questProgress ?? {},
    completedQuestIds: Array.isArray(parsed.completedQuestIds) ? parsed.completedQuestIds : [],
    hiveUpgradeLevel: Math.min(MAX_HIVE_UPGRADE_LEVEL, safeNum(parsed.hiveUpgradeLevel)),
    peakShovelLevel: rawPeakLvl,
    peakShovelXp: rawPeakXp,
    rainbowShovelLevel: Math.min(100, safeNum(parsed.rainbowShovelLevel)),
    rainbowShovelXp: safeNum(parsed.rainbowShovelXp),
    highlandQuestAccepted: Boolean(parsed.highlandQuestAccepted),
    highlandQuestCompleted: Boolean(parsed.highlandQuestCompleted),
    highlandQuestProgress: parsed.highlandQuestProgress ?? {},
    hasFrontPouch: Boolean(parsed.hasFrontPouch),
    autoJelly: {
      untilSuper: Boolean(parsed.autoJelly?.untilSuper),
      untilMythic: Boolean(parsed.autoJelly?.untilMythic),
      untilLegendary: Boolean(parsed.autoJelly?.untilLegendary),
      untilEpic: Boolean(parsed.autoJelly?.untilEpic),
      untilBeeType: Boolean(parsed.autoJelly?.untilBeeType),
      targetBeeSpeciesId:
        typeof parsed.autoJelly?.targetBeeSpeciesId === 'string' &&
        ROYAL_JELLY_BEE_IDS.includes(parsed.autoJelly.targetBeeSpeciesId)
          ? parsed.autoJelly.targetBeeSpeciesId
          : DEFAULT_AUTO_JELLY_SETTINGS.targetBeeSpeciesId,
    },
    autoConverter: Boolean(parsed.autoConverter),
    hiveColor:
      typeof parsed.hiveColor === 'string' &&
      HIVE_COLOR_CATALOG.some((c) => c.id === parsed.hiveColor)
        ? parsed.hiveColor
        : null,
    ...(() => {
      const chosen =
        typeof parsed.colorBeeChosenColor === 'string' &&
        HIVE_COLOR_CATALOG.some((c) => c.id === parsed.colorBeeChosenColor)
          ? parsed.colorBeeChosenColor
          : null;
      const legacyStep = Math.min(COLOR_BEE_QUESTS.length, safeNum(parsed.colorBeeQuestStep));
      const legacyProg = Math.max(0, Number(parsed.colorBeeProgress) || 0);
      const legacyCompleted = Boolean(parsed.colorBeeCompleted);

      const stepsByColor: Partial<Record<HiveColorId, number>> = {};
      const progByColor: Partial<Record<HiveColorId, number>> = {};
      const rawSteps = (parsed.colorBeeStepsByColor ?? {}) as Record<string, unknown>;
      const rawProgs = (parsed.colorBeeProgressByColor ?? {}) as Record<string, unknown>;
      for (const c of HIVE_COLOR_CATALOG) {
        const s = Math.min(COLOR_BEE_QUESTS.length, safeNum(rawSteps[c.id]));
        if (s > 0) stepsByColor[c.id] = s;
        const p = Math.max(0, Number(rawProgs[c.id]) || 0);
        if (p > 0) progByColor[c.id] = p;
      }
      if (chosen && stepsByColor[chosen] === undefined) {
        stepsByColor[chosen] = legacyCompleted ? COLOR_BEE_QUESTS.length : legacyStep;
      }
      if (chosen && progByColor[chosen] === undefined && legacyProg > 0) {
        progByColor[chosen] = legacyProg;
      }

      const completedColorsSet = new Set<HiveColorId>(
        Array.isArray(parsed.colorBeeCompletedColors)
          ? parsed.colorBeeCompletedColors.filter((c): c is HiveColorId =>
              HIVE_COLOR_CATALOG.some((item) => item.id === c),
            )
          : [],
      );
      if (chosen && (legacyCompleted || (stepsByColor[chosen] ?? 0) >= COLOR_BEE_QUESTS.length)) {
        completedColorsSet.add(chosen);
      }
      for (const c of HIVE_COLOR_CATALOG) {
        if ((stepsByColor[c.id] ?? 0) >= COLOR_BEE_QUESTS.length) {
          completedColorsSet.add(c.id);
        } else if (completedColorsSet.has(c.id)) {
          stepsByColor[c.id] = COLOR_BEE_QUESTS.length;
        }
      }

      const activeStep = chosen ? (stepsByColor[chosen] ?? 0) : legacyStep;
      const activeProg = chosen ? (progByColor[chosen] ?? 0) : legacyProg;

      return {
        colorBeeChosenColor: chosen,
        colorBeeQuestStep: activeStep,
        colorBeeProgress: activeProg,
        colorBeeCompleted: legacyCompleted || completedColorsSet.size > 0,
        colorBeeStepsByColor: stepsByColor,
        colorBeeProgressByColor: progByColor,
        colorBeeCompletedColors: Array.from(completedColorsSet),
      };
    })(),
    colorBearActiveColor:
      typeof parsed.colorBearActiveColor === 'string' &&
      HIVE_COLOR_CATALOG.some((c) => c.id === parsed.colorBearActiveColor)
        ? parsed.colorBearActiveColor
        : null,
    colorBearSteps: (() => {
      const raw = parsed.colorBearSteps ?? {};
      const out: Partial<Record<HiveColorId, number>> = {};
      for (const c of HIVE_COLOR_CATALOG) {
        const val = Math.min(COLOR_BEAR_QUEST_COUNT, safeNum((raw as Record<string, unknown>)[c.id]));
        if (val > 0) out[c.id] = val;
      }
      return out;
    })(),
    colorBearProgressByColor: (() => {
      const raw = parsed.colorBearProgressByColor ?? {};
      const out: Partial<Record<HiveColorId, Record<string, number>>> = {};
      for (const c of HIVE_COLOR_CATALOG) {
        const colorObj = (raw as Record<string, unknown>)[c.id];
        if (colorObj && typeof colorObj === 'object') {
          const clean: Record<string, number> = {};
          for (const [k, v] of Object.entries(colorObj as Record<string, unknown>)) {
            const num = Math.max(0, Number(v) || 0);
            if (num > 0) clean[k] = num;
          }
          if (Object.keys(clean).length > 0) out[c.id] = clean;
        }
      }
      return out;
    })(),
    colorBearCompletedColors: Array.isArray(parsed.colorBearCompletedColors)
      ? Array.from(
          new Set(
            parsed.colorBearCompletedColors.filter((c): c is HiveColorId =>
              HIVE_COLOR_CATALOG.some((item) => item.id === c),
            ),
          ),
        )
      : [],
    rainbowTreeActivated: Boolean(parsed.rainbowTreeActivated),
  };
}
