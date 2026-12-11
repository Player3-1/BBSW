import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminPanelModal } from './components/AdminPanelModal';
import { GameHUD, MenuModalType } from './components/GameHUD';
import { GameMenuSystem, LoggedUser, isAdminAccount } from './components/GameMenuSystem';
import { db, handleFirestoreError, OperationType, sanitizeFirestoreData } from './firebase';
import { doc, setDoc } from 'firebase/firestore';
import {
  Modals,
  RoyalJellyRevealData,
  RoyalJellyRevealModal,
} from './components/Modals';
import { BeeSwarm2DEngine } from './game/BeeSwarm2DEngine';
import { sound } from './game/sound';
import {
  ActiveBuff,
  areAllColorBearColorsCompleted,
  areAnyColorBearColorsCompleted,
  areAllColorBeeColorsCompleted,
  AutoJellySettings,
  BAG_CATALOG,
  BEE_CATALOG,
  BerryFeedKind,
  BerryInventoryKey,
  BLACK_BEAR_STORY_QUEST_COUNT,
  BOOTS_CATALOG,
  BootMaterialKey,
  JUMPER_CATALOG,
  BugStatus,
  COLOR_BEAR_QUEST_COUNT,
  COLOR_BEE_QUESTS,
  computeGlobalBonuses,
  DEFAULT_AUTO_JELLY_SETTINGS,
  FieldDef,
  FloatingPopup,
  formatAutoJellySummary,
  getBatchJellyPrice,
  getBatchTreatPrice,
  getBerryFeedReward,
  getColorBearQuest,
  getColorBeeProgressForColor,
  getColorBeeStepForColor,
  getEffectiveBagCapacity,
  addXpToAllBees,
  getEggPrice,
  getHiveUpgradePrice,
  getInstantConverterBatchCost,
  getMaxHiveUpgradeAffordable,
  getPeakShovelXpNeeded,
  getQuestAt,
  getSlotPrice,
  getXpForNextLevel,
  HIGHLAND_QUEST_FIELDS,
  HIGHLAND_QUEST_TARGET,
  HIVE_COLOR_CATALOG,
  HIVE_COLOR_CHANGE_TICKETS,
  HiveColorId,
  HiveDraggableItem,
  INITIAL_SAVE_STATE,
  isAutoJellyActive,
  isColorBeeColorDone,
  LootLogEntry,
  MASK_CATALOG,
  matchesAutoJellyCondition,
  MAX_BEE_LEVEL,
  MAX_HIVE_UPGRADE_LEVEL,
  MAX_PEAK_SHOVEL_LEVEL,
  MAX_TOTAL_SLOTS,
  NearbyInteractable,
  normalizeSaveState,
  OwnedBee,
  POTION_CATALOG,
  PotionDef,
  RAINBOW_BEE_COST_HONEY,
  RAINBOW_TREE_ACTIVATION_HONEY,
  RAINBOW_TREE_REQ_BEES,
  RAINBOW_TREE_REQ_STAR_BEES,
  rollSpeciesFromEgg,
  SaveState,
  ShopTabId,
  TOOL_CATALOG,
} from './game/types';

const SAVE_KEY = 'ari_surusu_sim_save_v3';

function loadInitialSave(): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return INITIAL_SAVE_STATE;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return normalizeSaveState(parsed);
  } catch {
    return INITIAL_SAVE_STATE;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BeeSwarm2DEngine | null>(null);

  const [save, setSave] = useState<SaveState>(loadInitialSave);
  const saveRef = useRef(save);
  saveRef.current = save;

  const [activeModal, setActiveModal] = useState<MenuModalType | null>(null);
  const [royalJellyReveal, setRoyalJellyReveal] = useState<RoyalJellyRevealData | null>(null);
  const royalJellyRevealRef = useRef<RoyalJellyRevealData | null>(null);
  royalJellyRevealRef.current = royalJellyReveal;
  const autoRollTimerRef = useRef<number | null>(null);
  const autoRollMetaRef = useRef<{ beeUid: string; spent: number } | null>(null);
  const handleUpgradeHiveRef = useRef<() => void>(() => {});
  const [shopTab, setShopTab] = useState<ShopTabId>('noob');
  const [autoDig, setAutoDig] = useState(false);
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [canvasError, setCanvasError] = useState(false);

  const [currentField, setCurrentField] = useState<FieldDef | null>(null);
  const [nearby, setNearby] = useState<NearbyInteractable | null>(null);
  const [converting, setConverting] = useState(false);
  const [buffs, setBuffs] = useState<ActiveBuff[]>([]);
  const [bugStatus, setBugStatus] = useState<BugStatus | null>(null);
  const [playerHp, setPlayerHp] = useState(100);
  const [playerMaxHp, setPlayerMaxHp] = useState(100);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [lootLogs, setLootLogs] = useState<LootLogEntry[]>([]);
  const lootLogIdRef = useRef(1);

  const pushLootLog = useCallback((icon: string, text: string, color: string) => {
    const id = lootLogIdRef.current++;
    setLootLogs((prev) => [...prev.slice(-9), { id, icon, text, color }]);
    window.setTimeout(() => {
      setLootLogs((prev) => prev.filter((item) => item.id !== id));
    }, 5600);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (activeModal === 'bear' && nearby?.type !== 'bear') {
      setActiveModal(null);
    } else if (activeModal === 'highland_npc' && nearby?.type !== 'highland_npc') {
      setActiveModal(null);
    } else if (activeModal === 'color_bee' && nearby?.type !== 'color_bee') {
      setActiveModal(null);
    } else if (activeModal === 'color_bear' && nearby?.type !== 'color_bear') {
      setActiveModal(null);
    } else if (activeModal === 'rainbow_tree' && nearby?.type !== 'rainbow_tree') {
      setActiveModal(null);
    }
  }, [activeModal, nearby]);

  const [loggedUser, setLoggedUser] = useState<LoggedUser | null>(() => {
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
  const loggedUserRef = useRef<LoggedUser | null>(loggedUser);
  loggedUserRef.current = loggedUser;

  const isDgoaAdmin = Boolean(loggedUser && isAdminAccount(loggedUser.username) && loggedUser.isAdmin);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const adminModalOpenRef = useRef(adminModalOpen);
  adminModalOpenRef.current = adminModalOpen;
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    if (!isDgoaAdmin) {
      setAdminModalOpen(false);
      setAdminToken(null);
    }
  }, [isDgoaAdmin]);

  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const activeSlotIdRef = useRef<string | null>(activeSlotId);
  activeSlotIdRef.current = activeSlotId;

  const [inMenu, setInMenu] = useState(true);
  const inMenuRef = useRef(inMenu);
  inMenuRef.current = inMenu;

  const activeModalRef = useRef<MenuModalType | null>(activeModal);
  activeModalRef.current = activeModal;

  useEffect(() => {
    if (activeModal !== null || adminModalOpen || inMenu) {
      engineRef.current?.setTouchSwing(false);
      engineRef.current?.setTouchControls(0, 0);
    }
  }, [activeModal, adminModalOpen, inMenu]);

  const flushSaveToCloud = useCallback(
    async (targetSave: SaveState, slotId: string | null, user: LoggedUser | null) => {
      if (!slotId || !user) return;
      try {
        const nowIso = new Date().toISOString();
        const safeSave = sanitizeFirestoreData(targetSave);
        await setDoc(doc(db, 'users', user.userId, 'saves', slotId), {
          slotId,
          userId: user.userId,
          username: user.username,
          honey: safeSave.honey,
          totalHoneyEarned: safeSave.totalHoneyEarned,
          unlockedSlots: safeSave.unlockedSlots,
          bagId: safeSave.bagId,
          toolId: safeSave.toolId,
          save: safeSave,
          updatedAt: nowIso,
        });
        await setDoc(doc(db, 'leaderboard', user.userId), {
          userId: user.userId,
          username: user.username,
          totalHoneyEarned: safeSave.totalHoneyEarned,
          beesCount: safeSave.bees.length,
          save: safeSave,
          updatedAt: nowIso,
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${user.userId}/saves/${slotId}`);
        } catch {
          // Structured error logged in handleFirestoreError
        }
      }
    },
    [],
  );

  const handleAuthChange = useCallback((user: LoggedUser | null) => {
    setLoggedUser(user);
    if (!user || !isAdminAccount(user.username)) {
      setAdminModalOpen(false);
      setAdminToken(null);
    }
    if (!user) {
      setActiveSlotId(null);
      setInMenu(true);
    }
  }, []);

  const handleOpenMenu = useCallback(() => {
    flushSaveToCloud(saveRef.current, activeSlotIdRef.current, loggedUserRef.current);
    setInMenu(true);
  }, [flushSaveToCloud]);

  // Sync to Firestore when save changes & user is logged in
  useEffect(() => {
    if (inMenu || !activeSlotId || !loggedUser) return;
    const timer = window.setTimeout(() => {
      flushSaveToCloud(save, activeSlotId, loggedUser);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [save, activeSlotId, inMenu, loggedUser, flushSaveToCloud]);

  // Persist save & sync engine
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota errors
    }
    engineRef.current?.syncSaveState(save);
  }, [save]);

  useEffect(() => {
    if (inMenu) return;
    const mount = canvasMountRef.current;
    if (!mount) return;

    let engine: BeeSwarm2DEngine;
    try {
      engine = new BeeSwarm2DEngine(mount, saveRef.current, {
        onBatchPollen: (gains, fieldCounts, instantGains, instantFieldCounts) => {
          setSave((prev) => {
            const cap = getEffectiveBagCapacity(prev);
            const currentTotal =
              prev.pollen.white +
              prev.pollen.red +
              prev.pollen.blue +
              (prev.pollen.black ?? 0) +
              (prev.pollen.green ?? 0);
            const space = Math.max(0, cap - currentTotal);
            if (space <= 0) return prev;

            const rawTotal =
              gains.white + gains.red + gains.blue + gains.black + gains.green;
            const scale = space <= 0 ? 0 : rawTotal > space ? space / rawTotal : 1;
            const addW = Math.floor(gains.white * scale);
            const addR = Math.floor(gains.red * scale);
            const addB = Math.floor(gains.blue * scale);
            const addBk = Math.floor(gains.black * scale);
            const addG = Math.floor(gains.green * scale);
            const addedBagTotal = addW + addR + addB + addBk + addG;

            const instW = instantGains?.white ?? 0;
            const instR = instantGains?.red ?? 0;
            const instB = instantGains?.blue ?? 0;
            const instBk = instantGains?.black ?? 0;
            const instG = instantGains?.green ?? 0;
            const instantTotal = instW + instR + instB + instBk + instG;

            const grandPollenTotal = addedBagTotal + instantTotal;
            if (grandPollenTotal <= 0) return prev;

            const nextProgress = { ...prev.questProgress };
            if (prev.questAccepted) {
              const q = getQuestAt(prev.questIndex);
              if (q) {
                for (const obj of q.objectives) {
                  if (obj.type === 'pollen_total') {
                    nextProgress[obj.id] = (nextProgress[obj.id] ?? 0) + grandPollenTotal;
                  } else if (obj.type === 'pollen_field' && obj.targetKey) {
                    const bagFieldGain = Math.floor((fieldCounts[obj.targetKey] ?? 0) * scale);
                    const instFieldGain = instantFieldCounts?.[obj.targetKey] ?? 0;
                    const totalFieldGain = bagFieldGain + instFieldGain;
                    if (totalFieldGain > 0) {
                      nextProgress[obj.id] = (nextProgress[obj.id] ?? 0) + totalFieldGain;
                    }
                  } else if (obj.type === 'pollen_color') {
                    const amt =
                      obj.targetKey === 'red'
                        ? addR + instR
                        : obj.targetKey === 'blue'
                          ? addB + instB
                          : obj.targetKey === 'black'
                            ? addBk + instBk
                            : obj.targetKey === 'green'
                              ? addG + instG
                              : addW + instW;
                    if (amt > 0) {
                      nextProgress[obj.id] = (nextProgress[obj.id] ?? 0) + amt;
                    }
                  }
                }
              }
            }

            const nextHighlandProgress = { ...(prev.highlandQuestProgress ?? {}) };
            if (prev.highlandQuestAccepted && !prev.highlandQuestCompleted) {
              for (const f of HIGHLAND_QUEST_FIELDS) {
                const bagFieldGain = Math.floor((fieldCounts[f.id] ?? 0) * scale);
                const instFieldGain = instantFieldCounts?.[f.id] ?? 0;
                const totalFieldGain = bagFieldGain + instFieldGain;
                if (totalFieldGain > 0) {
                  nextHighlandProgress[f.id] = Math.min(
                    HIGHLAND_QUEST_TARGET,
                    (nextHighlandProgress[f.id] ?? 0) + totalFieldGain,
                  );
                }
              }
            }

            let nextColorBeeProgress = prev.colorBeeProgress ?? 0;
            let nextColorBeeProgressByColor = prev.colorBeeProgressByColor;
            if (prev.colorBeeChosenColor && !isColorBeeColorDone(prev, prev.colorBeeChosenColor)) {
              const activeStep = getColorBeeStepForColor(prev, prev.colorBeeChosenColor);
              const activeColorQuest = COLOR_BEE_QUESTS[activeStep];
              if (activeColorQuest) {
                const colorGain =
                  prev.colorBeeChosenColor === 'red'
                    ? addR + instR
                    : prev.colorBeeChosenColor === 'blue'
                      ? addB + instB
                      : prev.colorBeeChosenColor === 'black'
                        ? addBk + instBk
                        : prev.colorBeeChosenColor === 'green'
                          ? addG + instG
                          : addW + instW;
                if (colorGain > 0) {
                  const baseProg = getColorBeeProgressForColor(prev, prev.colorBeeChosenColor);
                  nextColorBeeProgress = Math.min(
                    activeColorQuest.targetPollen,
                    baseProg + colorGain,
                  );
                  nextColorBeeProgressByColor = {
                    ...(prev.colorBeeProgressByColor ?? {}),
                    [prev.colorBeeChosenColor]: nextColorBeeProgress,
                  };
                }
              }
            }

            let nextColorBearProgressByColor = prev.colorBearProgressByColor;
            const cbColor = prev.colorBearActiveColor;
            if (prev.colorBeeCompleted && cbColor) {
              const cbStepIdx = Math.max(0, Math.floor(prev.colorBearSteps?.[cbColor] ?? 0));
              const cbQuest = getColorBearQuest(cbColor, cbStepIdx);
              if (cbQuest) {
                const prevColorMap = prev.colorBearProgressByColor?.[cbColor] ?? {};
                let updatedColorMap: Record<string, number> | null = null;
                for (const obj of cbQuest.objectives) {
                  let gain = 0;
                  if (obj.type === 'pollen_color') {
                    gain =
                      obj.targetKey === 'red'
                        ? addR + instR
                        : obj.targetKey === 'blue'
                          ? addB + instB
                          : obj.targetKey === 'black'
                            ? addBk + instBk
                            : obj.targetKey === 'green'
                              ? addG + instG
                              : addW + instW;
                  } else if (obj.type === 'pollen_field') {
                    const bagFieldGain = Math.floor((fieldCounts[obj.targetKey] ?? 0) * scale);
                    const instFieldGain = instantFieldCounts?.[obj.targetKey] ?? 0;
                    gain = bagFieldGain + instFieldGain;
                  }
                  if (gain > 0) {
                    if (!updatedColorMap) updatedColorMap = { ...prevColorMap };
                    updatedColorMap[obj.id] = Math.min(
                      obj.required,
                      (updatedColorMap[obj.id] ?? 0) + gain,
                    );
                  }
                }
                if (updatedColorMap) {
                  nextColorBearProgressByColor = {
                    ...(prev.colorBearProgressByColor ?? {}),
                    [cbColor]: updatedColorMap,
                  };
                }
              }
            }

            return {
              ...prev,
              bees: addXpToAllBees(prev.bees, Math.max(1, Math.floor(grandPollenTotal / 250))),
              pollen: {
                white: prev.pollen.white + addW,
                red: prev.pollen.red + addR,
                blue: prev.pollen.blue + addB,
                black: (prev.pollen.black ?? 0) + addBk,
                green: (prev.pollen.green ?? 0) + addG,
              },
              questProgress: nextProgress,
              highlandQuestProgress: nextHighlandProgress,
              colorBeeProgress: nextColorBeeProgress,
              colorBeeProgressByColor: nextColorBeeProgressByColor,
              colorBearProgressByColor: nextColorBearProgressByColor,
              stats: {
                ...prev.stats,
                totalPollenCollected: prev.stats.totalPollenCollected + grandPollenTotal,
              },
            };
          });
        },
        onBatchConvert: (pollenConverted, honeyGained) => {
          setSave((prev) => {
            if (pollenConverted <= 0 && honeyGained <= 0) return prev;
            const total =
              prev.pollen.white +
              prev.pollen.red +
              prev.pollen.blue +
              (prev.pollen.black ?? 0) +
              (prev.pollen.green ?? 0);
            const take = total > 0 ? Math.min(total, pollenConverted) : 0;
            const ratio = total > 0 ? (total - take) / total : 0;

            const nextProgress = { ...prev.questProgress };
            if (prev.questAccepted && honeyGained > 0) {
              const q = getQuestAt(prev.questIndex);
              if (q) {
                for (const obj of q.objectives) {
                  if (obj.type === 'convert_honey') {
                    nextProgress[obj.id] = (nextProgress[obj.id] ?? 0) + honeyGained;
                  }
                }
              }
            }

            let nextColorBearProgressByColor = prev.colorBearProgressByColor;
            const cbColor = prev.colorBearActiveColor;
            if (prev.colorBeeCompleted && cbColor && honeyGained > 0) {
              const cbStepIdx = Math.max(0, Math.floor(prev.colorBearSteps?.[cbColor] ?? 0));
              const cbQuest = getColorBearQuest(cbColor, cbStepIdx);
              if (cbQuest && cbQuest.objectives.some((o) => o.type === 'convert_honey')) {
                const prevMap = { ...(prev.colorBearProgressByColor?.[cbColor] ?? {}) };
                for (const obj of cbQuest.objectives) {
                  if (obj.type === 'convert_honey') {
                    prevMap[obj.id] = Math.min(obj.required, (prevMap[obj.id] ?? 0) + honeyGained);
                  }
                }
                nextColorBearProgressByColor = {
                  ...(prev.colorBearProgressByColor ?? {}),
                  [cbColor]: prevMap,
                };
              }
            }

            return {
              ...prev,
              honey: prev.honey + honeyGained,
              totalHoneyEarned: prev.totalHoneyEarned + honeyGained,
              pollen:
                total > 0 && take > 0
                  ? {
                      white: Math.floor(prev.pollen.white * ratio),
                      red: Math.floor(prev.pollen.red * ratio),
                      blue: Math.floor(prev.pollen.blue * ratio),
                      black: Math.floor((prev.pollen.black ?? 0) * ratio),
                      green: Math.floor((prev.pollen.green ?? 0) * ratio),
                    }
                  : prev.pollen,
              questProgress: nextProgress,
              colorBearProgressByColor: nextColorBearProgressByColor,
            };
          });
        },
        onTokenReward: (kind, amount) => {
          const fmtAmt = Math.floor(amount).toLocaleString('tr-TR');
          if (kind === 'honey') {
            pushLootLog('🍯', `+${fmtAmt} Bal geldi`, '#fde047');
          } else if (kind === 'treat') {
            pushLootLog('🍪', `+${fmtAmt} Ödül Bisküvisi geldi`, '#fdba74');
          } else if (kind === 'star_treat') {
            pushLootLog('🌟', `+${fmtAmt} Yıldız Bisküvisi geldi`, '#fde047');
          } else if (kind === 'ticket') {
            pushLootLog('🎫', `+${fmtAmt} Bilet geldi`, '#fde047');
          } else if (kind === 'jelly') {
            pushLootLog('🧪', `+${fmtAmt} Royal Jelly geldi`, '#c084fc');
          } else if (kind === 'redberry') {
            pushLootLog('🍓', `+${fmtAmt} Redberry geldi`, '#fb7185');
          } else if (kind === 'blueberry') {
            pushLootLog('🫐', `+${fmtAmt} Blueberry geldi`, '#60a5fa');
          } else if (kind === 'blackberry') {
            pushLootLog('🍇', `+${fmtAmt} Blackberry geldi`, '#c084fc');
          } else if (kind === 'whiteberry') {
            pushLootLog('🤍', `+${fmtAmt} Whiteberry geldi`, '#f8fafc');
          } else if (kind === 'greenberry') {
            pushLootLog('🍏', `+${fmtAmt} Greenberry geldi`, '#4ade80');
          } else if (kind === 'silver_egg') {
            pushLootLog('🥈', `+${fmtAmt} Silver Egg geldi`, '#e2e8f0');
          } else if (kind === 'gold_egg') {
            pushLootLog('🥇', `+${fmtAmt} Gold Egg geldi`, '#fde047');
          } else if (kind === 'diamond_egg') {
            pushLootLog('💎', `+${fmtAmt} Diamond Egg geldi`, '#7dd3fc');
          }

          setSave((prev) => {
            const updatedBees = addXpToAllBees(prev.bees, 3);
            if (kind === 'stat_only') {
              const nextProgress = { ...prev.questProgress };
              if (prev.questAccepted) {
                const q = getQuestAt(prev.questIndex);
                if (q) {
                  for (const obj of q.objectives) {
                    if (obj.type === 'collect_tokens') {
                      nextProgress[obj.id] = (nextProgress[obj.id] ?? 0) + 1;
                    }
                  }
                }
              }
              return {
                ...prev,
                bees: updatedBees,
                questProgress: nextProgress,
                stats: { ...prev.stats, tokensCollected: prev.stats.tokensCollected + 1 },
              };
            }
            if (kind === 'honey') {
              return {
                ...prev,
                bees: updatedBees,
                honey: prev.honey + amount,
                totalHoneyEarned: prev.totalHoneyEarned + amount,
              };
            }
            if (kind === 'treat') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, treats: prev.inventory.treats + amount },
              };
            }
            if (kind === 'star_treat') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, starTreats: prev.inventory.starTreats + amount },
              };
            }
            if (kind === 'ticket') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, tickets: prev.inventory.tickets + amount },
              };
            }
            if (kind === 'jelly') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: {
                  ...prev.inventory,
                  royalJellies: prev.inventory.royalJellies + amount,
                },
              };
            }
            if (kind === 'blueberry') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, blueberries: prev.inventory.blueberries + amount },
              };
            }
            if (kind === 'blackberry') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, blackberries: prev.inventory.blackberries + amount },
              };
            }
            if (kind === 'whiteberry') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, whiteberries: prev.inventory.whiteberries + amount },
              };
            }
            if (kind === 'greenberry') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, greenberries: prev.inventory.greenberries + amount },
              };
            }
            if (kind === 'redberry') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, redberries: prev.inventory.redberries + amount },
              };
            }
            if (kind === 'silver_egg') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, silverEggs: prev.inventory.silverEggs + amount },
              };
            }
            if (kind === 'gold_egg') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, goldEggs: prev.inventory.goldEggs + amount },
              };
            }
            if (kind === 'diamond_egg') {
              return {
                ...prev,
                bees: updatedBees,
                inventory: { ...prev.inventory, diamondEggs: prev.inventory.diamondEggs + amount },
              };
            }
            return { ...prev, bees: updatedBees };
          });
        },
        onBugDefeated: (bugName) => {
          if (bugName === 'Forest Dwarf') {
            pushLootLog('🧝', '+Dwarf Boost (15 dk) geldi', '#4ade80');
          }
          setSave((prev) => {
            const nextProgress = { ...prev.questProgress };
            if (prev.questAccepted) {
              const q = getQuestAt(prev.questIndex);
              if (q) {
                for (const obj of q.objectives) {
                  if (obj.type === 'defeat_bug') {
                    nextProgress[obj.id] = (nextProgress[obj.id] ?? 0) + 1;
                  }
                }
              }
            }
            return {
              ...prev,
              bees: addXpToAllBees(prev.bees, 50),
              questProgress: nextProgress,
              stats: { ...prev.stats, bugsDefeated: prev.stats.bugsDefeated + 1 },
            };
          });
        },
        onPlayerDefeated: (killerName) => {
          showToast(`💀 ${killerName} seni yendi! Kovana döndün ve çantan boşaldı.`);
          pushLootLog('💀', `${killerName} seni yendi! Kovana döndün`, '#f87171');
          setSave((prev) => ({
            ...prev,
            pollen: { white: 0, red: 0, blue: 0, black: 0, green: 0 },
          }));
        },
        onHudTick: (snap) => {
          setCurrentField(snap.currentField);
          setNearby(snap.nearby);
          setConverting(snap.converting);
          setBuffs(snap.buffs);
          setBugStatus(snap.bugStatus);
          setPlayerHp(snap.playerHp);
          setPlayerMaxHp(snap.playerMaxHp);
        },
        onPopup: (popup) => {
          setPopups((prev) => [...prev.slice(-12), popup]);
          window.setTimeout(() => {
            setPopups((prev) => prev.filter((p) => p.id !== popup.id));
          }, 1050);
        },
        onOpenModal: (modal, targetShopTab) => {
          if (targetShopTab) setShopTab(targetShopTab);
          setActiveModal(modal);
        },
        onUpgradeHive: () => handleUpgradeHive(),
        onPeakShovelSwing: () => {
          const curSnap = saveRef.current;
          if (curSnap.toolId === 'peak_shovel') {
            const snapLvl = Math.min(
              MAX_PEAK_SHOVEL_LEVEL,
              Math.max(0, Math.floor(curSnap.peakShovelLevel ?? 0)),
            );
            if (snapLvl >= MAX_PEAK_SHOVEL_LEVEL) return;
            const snapNeed = getPeakShovelXpNeeded(snapLvl);
            const snapXp = Math.max(0, Math.floor(curSnap.peakShovelXp ?? 0)) + 1;
            if (snapXp >= snapNeed) {
              const newLvl = snapLvl + 1;
              sound.playFanfare();
              pushLootLog(
                '⛏️',
                `Peak Shovel Seviye ${newLvl}/${MAX_PEAK_SHOVEL_LEVEL}! (+%${newLvl * 4} Polen)`,
                '#fde047',
              );
              showToast(
                newLvl >= MAX_PEAK_SHOVEL_LEVEL
                  ? `⛏️ Peak Shovel MAX SEVİYE (Sv.${MAX_PEAK_SHOVEL_LEVEL})! (+%${newLvl * 4} Polen)`
                  : `⛏️ Peak Shovel Sv.${newLvl} oldu! (+%${newLvl * 4} Polen)`,
              );
            }
            setSave((prev) => {
              if (prev.toolId !== 'peak_shovel') return prev;
              const curLvl = Math.min(
                MAX_PEAK_SHOVEL_LEVEL,
                Math.max(0, Math.floor(prev.peakShovelLevel ?? 0)),
              );
              if (curLvl >= MAX_PEAK_SHOVEL_LEVEL) return prev;
              const need = getPeakShovelXpNeeded(curLvl);
              const nextXp = Math.max(0, Math.floor(prev.peakShovelXp ?? 0)) + 1;
              if (nextXp >= need) {
                const newLvl = curLvl + 1;
                return {
                  ...prev,
                  peakShovelLevel: newLvl,
                  peakShovelXp: newLvl >= MAX_PEAK_SHOVEL_LEVEL ? 0 : nextXp - need,
                };
              }
              return {
                ...prev,
                peakShovelXp: nextXp,
              };
            });
          } else if (curSnap.toolId === 'rainbow_shovel') {
            const curLvl = Math.min(100, Math.max(0, Math.floor(curSnap.rainbowShovelLevel ?? 0)));
            const hasRainbowBee = curSnap.bees.some((b) => b.speciesId === 'rainbow');
            if (curLvl >= 100 || (curLvl === 99 && !hasRainbowBee)) return;
            const need = curLvl === 99 ? 7777 : 100;
            const nextXp = Math.max(0, Math.floor(curSnap.rainbowShovelXp ?? 0)) + 1;
            if (nextXp >= need) {
              const newLvl = curLvl + 1;
              sound.playFanfare();
              if (newLvl >= 100) {
                pushLootLog('🌈', 'Rainbow Shovel MAX SEVİYE (Lv.100)! (+%500 Polen & +%175 Depolama)', '#ec4899');
                showToast('🌈 Rainbow Shovel MAX SEVİYE (Lv.100)! (+%500 Polen & +%175 Depolama)');
              } else {
                showToast(`🌈 Rainbow Shovel Sv.${newLvl}/100 oldu! (+%${newLvl * 3} Polen)`);
              }
            }
            setSave((prev) => {
              if (prev.toolId !== 'rainbow_shovel') return prev;
              const pLvl = Math.min(100, Math.max(0, Math.floor(prev.rainbowShovelLevel ?? 0)));
              const pHasRainbowBee = prev.bees.some((b) => b.speciesId === 'rainbow');
              if (pLvl >= 100 || (pLvl === 99 && !pHasRainbowBee)) return prev;
              const pNeed = pLvl === 99 ? 7777 : 100;
              const pNextXp = Math.max(0, Math.floor(prev.rainbowShovelXp ?? 0)) + 1;
              if (pNextXp >= pNeed) {
                const newLvl = pLvl + 1;
                return {
                  ...prev,
                  rainbowShovelLevel: newLvl,
                  rainbowShovelXp: newLvl >= 100 ? 0 : pNextXp - pNeed,
                };
              }
              return {
                ...prev,
                rainbowShovelXp: pNextXp,
              };
            });
          }
        },
      });
    } catch {
      setCanvasError(true);
      return;
    }

    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [inMenu]);

  const stopAutoJellyRoll = useCallback(() => {
    if (autoRollTimerRef.current !== null) {
      window.clearInterval(autoRollTimerRef.current);
      autoRollTimerRef.current = null;
    }
    autoRollMetaRef.current = null;
    setRoyalJellyReveal((prev) =>
      prev && prev.isAutoRolling
        ? { ...prev, isAutoRolling: false, stoppedByMatch: false, outOfJellies: false }
        : prev,
    );
  }, []);

  useEffect(() => {
    return () => {
      if (autoRollTimerRef.current !== null) {
        window.clearInterval(autoRollTimerRef.current);
        autoRollTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (typeof e.key !== 'string' || !e.key) return;
      const activeEl = document.activeElement as HTMLElement | null;
      const isTyping =
        activeEl?.tagName === 'INPUT' ||
        activeEl?.tagName === 'TEXTAREA' ||
        activeEl?.tagName === 'SELECT';

      if (e.key === 'Escape') {
        if (inMenuRef.current) {
          if (!isTyping && activeSlotIdRef.current) {
            setInMenu(false);
          }
          return;
        }
        if (royalJellyRevealRef.current) {
          stopAutoJellyRoll();
          setRoyalJellyReveal(null);
        } else if (adminModalOpenRef.current) {
          setAdminModalOpen(false);
        } else if (activeModalRef.current) {
          setActiveModal(null);
        } else {
          handleOpenMenu();
        }
        return;
      }

      if (inMenuRef.current || isTyping) return;
      const k = e.key.toLowerCase();
      if (k === 'k') setActiveModal((m) => (m === 'hive' ? null : 'hive'));
      else if (k === 'g') setActiveModal((m) => (m === 'quests' ? null : 'quests'));
      else if (k === 'u' || k === 'y') handleUpgradeHiveRef.current();
      else if (k === 'm') handleUpgradeHiveMaxRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stopAutoJellyRoll, handleOpenMenu]);

  const handleToggleAutoDig = () => {
    setAutoDig((prev) => {
      const next = !prev;
      engineRef.current?.setAutoDig(next);
      return next;
    });
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      sound.muted = next;
      return next;
    });
  };

  const handleInteract = () => {
    if (!nearby) return;
    if (nearby.type === 'hive') engineRef.current?.toggleConvert();
    else if (nearby.type === 'bear') setActiveModal('bear');
    else if (nearby.type === 'highland_npc') setActiveModal('highland_npc');
    else if (nearby.type === 'color_bee') setActiveModal('color_bee');
    else if (nearby.type === 'color_bear') setActiveModal('color_bear');
    else if (nearby.type === 'rainbow_tree') setActiveModal('rainbow_tree');
    else if (nearby.type === 'shop') {
      if (nearby.shopTab) setShopTab(nearby.shopTab);
      setActiveModal('shop');
    }
  };

  const handleResetCharacter = () => {
    engineRef.current?.resetCharacterToHive();
    showToast('Karakter kovanın önüne sıfırlandı.');
  };

  const handleHatchEgg = useCallback((
    slotIndex: number,
    eggType: 'basic' | 'silver' | 'gold' | 'diamond' | 'super',
  ) => {
    const current = saveRef.current;
    const key =
      eggType === 'basic'
        ? 'basicEggs'
        : eggType === 'silver'
          ? 'silverEggs'
          : eggType === 'gold'
            ? 'goldEggs'
            : eggType === 'diamond'
              ? 'diamondEggs'
              : 'superEggs';
    if ((current.inventory[key] ?? 0) < 1) return;
    if (slotIndex >= current.unlockedSlots) return;

    const existingBee = current.bees.find((b) => b.slotIndex === slotIndex);
    if (existingBee && royalJellyRevealRef.current?.beeUid === existingBee.uid) {
      stopAutoJellyRoll();
      setRoyalJellyReveal(null);
    }

    const bonuses = computeGlobalBonuses(current);
    const otherBees = current.bees.filter((b) => b.slotIndex !== slotIndex);
    const { speciesId, gifted } = rollSpeciesFromEgg(
      eggType,
      undefined,
      bonuses.luckMult,
      bonuses.starBeeChanceMult,
      otherBees,
    );
    const sp = BEE_CATALOG[speciesId];
    const replacedSp = existingBee ? BEE_CATALOG[existingBee.speciesId] : undefined;
    sound.playFanfare();
    showToast(
      existingBee
        ? `${replacedSp ? replacedSp.name : 'Arı'} yerine yeni arı çıktı: ${gifted ? '★ Yıldızlı ' : ''}${sp.name} (${sp.rarity})!`
        : `Yeni Arı Çıktı: ${gifted ? '★ Yıldızlı ' : ''}${sp.name} (${sp.rarity})!`,
    );

    setSave((prev) => {
      if ((prev.inventory[key] ?? 0) < 1) return prev;
      if (slotIndex >= prev.unlockedSlots) return prev;
      const keptBees = prev.bees.filter((b) => b.slotIndex !== slotIndex);
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          [key]: (prev.inventory[key] ?? 0) - 1,
        },
        bees: [
          ...keptBees,
          {
            uid: `bee_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            slotIndex,
            speciesId,
            level: 1,
            xp: 0,
            gifted,
          },
        ],
      };
    });
  }, [showToast, stopAutoJellyRoll]);

  const handleFeedTreat = (beeUid: string, count: number) => {
    const requested = Math.max(0, Math.floor(count));
    if (requested <= 0) return;

    const current = saveRef.current;
    const available = Math.max(0, Math.floor(Number(current.inventory.treats) || 0));
    const feedCount = Math.min(requested, available);
    if (feedCount <= 0) {
      showToast('Yeterli ödül bisküvin yok!');
      return;
    }

    const targetBee = current.bees.find((b) => b.uid === beeUid);
    if (!targetBee) return;

    const sp = BEE_CATALOG[targetBee.speciesId] ?? BEE_CATALOG.basic;
    const isBasicBee = targetBee.speciesId === 'basic';
    const isNotGifted = !targetBee.gifted;
    if (targetBee.level >= MAX_BEE_LEVEL && !(isBasicBee && isNotGifted)) {
      showToast(`${sp.name} maksimum seviyede (Sv.${MAX_BEE_LEVEL})!`);
      return;
    }

    const bonuses = computeGlobalBonuses(current);
    const totalTreatXp = Math.max(1, Math.round(feedCount * 10 * bonuses.treatXpMult));
    const startLevel = Math.min(MAX_BEE_LEVEL, Math.max(1, Number(targetBee.level) || 1));
    let previewLevel = startLevel;
    let previewXp = previewLevel >= MAX_BEE_LEVEL ? 0 : Math.max(0, Number(targetBee.xp) || 0) + totalTreatXp;
    while (previewLevel < MAX_BEE_LEVEL && previewXp >= getXpForNextLevel(previewLevel)) {
      previewXp -= getXpForNextLevel(previewLevel);
      previewLevel++;
    }
    if (previewLevel >= MAX_BEE_LEVEL) previewXp = 0;

    // Basic Bee %0.016 chance per treat to become Gifted (Star Bee)
    const singleChance = 0.00016 * bonuses.luckMult * bonuses.starBeeChanceMult;
    const becameGifted =
      isBasicBee &&
      isNotGifted &&
      Math.random() < 1 - Math.pow(1 - singleChance, feedCount);

    if (becameGifted) {
      const duplicateGifted = current.bees.some(
        (b) => b.uid !== targetBee.uid && b.gifted && b.speciesId === targetBee.speciesId,
      );
      sound.playFanfare();
      showToast(
        duplicateGifted
          ? `★ EFSANEVİ ŞANS! ${feedCount}x Bisküvi (%0.016 şans) ile Normal Arı (Basic Bee) Yıldızlı Arı (Star Bee) oldu! (Aynı türden zaten ★ arın var, kovan bonusu birleşmez)`
          : `★ EFSANEVİ ŞANS! ${feedCount}x Bisküvi (%0.016 şans) ile Normal Arı (Basic Bee) Yıldızlı Arı (Star Bee / Gifted) oldu! ${sp.giftedBonusLabel} açıldı!`,
      );
      pushLootLog(
        '🌟',
        `Normal Arı (Basic Bee) bisküvi ile Yıldızlı Arı (Star Bee) oldu!`,
        '#fde047'
      );
      engineRef.current?.playHiveSlotBurst(targetBee.slotIndex, '#fde047', '★ Yıldızlı!');
    } else if (previewLevel > startLevel) {
      sound.playFanfare();
      showToast(
        previewLevel >= MAX_BEE_LEVEL
          ? `${sp.name} Maksimum Seviyeye (Sv.${MAX_BEE_LEVEL}) ulaştı! (+${feedCount} Bisküvi)`
          : `${sp.name} Sv.${previewLevel} oldu! (+${feedCount} Bisküvi)`,
      );
    } else if (startLevel >= MAX_BEE_LEVEL) {
      sound.playTokenCollect();
      showToast(`${sp.name} Sv.${MAX_BEE_LEVEL} (★ şansı denendi: +${feedCount} Bisküvi)`);
    } else {
      sound.playTokenCollect();
      showToast(`${sp.name}: +${totalTreatXp} TP (${previewXp}/${getXpForNextLevel(previewLevel)})`);
    }

    setSave((prev) => {
      const prevTreats = Math.max(0, Math.floor(Number(prev.inventory.treats) || 0));
      const actualCount = Math.min(requested, prevTreats);
      if (actualCount <= 0) return prev;
      const prevBonuses = computeGlobalBonuses(prev);
      const actualXpGain = Math.max(1, Math.round(actualCount * 10 * prevBonuses.treatXpMult));
      return {
        ...prev,
        inventory: { ...prev.inventory, treats: prevTreats - actualCount },
        bees: prev.bees.map((b) => {
          if (b.uid !== beeUid) return b;
          let level = Math.min(MAX_BEE_LEVEL, Math.max(1, Number(b.level) || 1));
          let xp = level >= MAX_BEE_LEVEL ? 0 : Math.max(0, Number(b.xp) || 0) + actualXpGain;
          while (level < MAX_BEE_LEVEL && xp >= getXpForNextLevel(level)) {
            xp -= getXpForNextLevel(level);
            level++;
          }
          if (level >= MAX_BEE_LEVEL) xp = 0;
          return { ...b, level, xp, gifted: b.gifted || becameGifted };
        }),
      };
    });
  };

  const handleFeedBerry = useCallback(
    (beeUid: string, berry: BerryFeedKind, count: number) => {
      const requested = Math.max(0, Math.floor(count));
      if (requested <= 0) return;

      const metaMap: Record<
        BerryFeedKind,
        { invKey: BerryInventoryKey; label: string }
      > = {
        redberry: { invKey: 'redberries', label: 'Redberry' },
        blueberry: { invKey: 'blueberries', label: 'Blueberry' },
        blackberry: { invKey: 'blackberries', label: 'Blackberry' },
        whiteberry: { invKey: 'whiteberries', label: 'Whiteberry' },
        greenberry: { invKey: 'greenberries', label: 'Greenberry' },
      };
      const meta = metaMap[berry];
      const current = saveRef.current;
      const available = Math.max(0, Math.floor(Number(current.inventory[meta.invKey]) || 0));
      const feedCount = Math.min(requested, available);
      if (feedCount <= 0) {
        showToast(`Yeterli ${meta.label} yok!`);
        return;
      }

      const targetBee = current.bees.find((b) => b.uid === beeUid);
      if (!targetBee) return;

      const sp = BEE_CATALOG[targetBee.speciesId] ?? BEE_CATALOG.basic;
      if (targetBee.level >= MAX_BEE_LEVEL && targetBee.gifted) {
        showToast(`${sp.name} maksimum seviyede (Sv.${MAX_BEE_LEVEL}) ve ★ Yıldızlı!`);
        return;
      }

      const { xpPerBerry, giftedChance, favorite } = getBerryFeedReward(berry, targetBee.speciesId);
      const bonuses = computeGlobalBonuses(current);
      const effectiveGiftedChance = Math.min(
        1,
        giftedChance * bonuses.luckMult * bonuses.starBeeChanceMult,
      );

      const startLevel = Math.min(MAX_BEE_LEVEL, Math.max(1, Number(targetBee.level) || 1));
      let previewLevel = startLevel;
      let previewXp = previewLevel >= MAX_BEE_LEVEL ? 0 : Math.max(0, Number(targetBee.xp) || 0) + feedCount * xpPerBerry;
      while (previewLevel < MAX_BEE_LEVEL && previewXp >= getXpForNextLevel(previewLevel)) {
        previewXp -= getXpForNextLevel(previewLevel);
        previewLevel++;
      }
      if (previewLevel >= MAX_BEE_LEVEL) previewXp = 0;

      const becameGifted =
        !targetBee.gifted && Math.random() < 1 - Math.pow(1 - effectiveGiftedChance, feedCount);

      if (becameGifted) {
        const duplicateGifted = current.bees.some(
          (b) => b.uid !== targetBee.uid && b.gifted && b.speciesId === targetBee.speciesId,
        );
        sound.playFanfare();
        showToast(
          duplicateGifted
            ? `★ İNANILMAZ! ${feedCount}x ${meta.label} ile ${sp.name} Yıldızlı (Gifted) oldu! (Aynı türden zaten ★ arın var, kovan bonusu birleşmez)`
            : `★ İNANILMAZ! ${feedCount}x ${meta.label} ile ${sp.name} Yıldızlı (Gifted) oldu! ${sp.giftedBonusLabel} açıldı!`,
        );
      } else if (previewLevel > startLevel) {
        sound.playFanfare();
        showToast(
          previewLevel >= MAX_BEE_LEVEL
            ? `${sp.name} Maksimum Seviyeye (Sv.${MAX_BEE_LEVEL}) ulaştı! (+${feedCount} ${meta.label}${favorite ? ' · Favori!' : ''})`
            : `${sp.name} Sv.${previewLevel} oldu! (+${feedCount} ${meta.label}${favorite ? ' · Favori!' : ''})`,
        );
      } else if (startLevel >= MAX_BEE_LEVEL) {
        sound.playTokenCollect();
        showToast(`${sp.name} Sv.${MAX_BEE_LEVEL} (★ şansı denendi: +${feedCount} ${meta.label})`);
      } else {
        sound.playTokenCollect();
        showToast(
          `${sp.name}: +${feedCount * xpPerBerry} TP${favorite ? ' (Favori Meyve!)' : ''} (${previewXp}/${getXpForNextLevel(previewLevel)})`,
        );
      }

      setSave((prev) => {
        const prevCount = Math.max(0, Math.floor(Number(prev.inventory[meta.invKey]) || 0));
        const actualCount = Math.min(requested, prevCount);
        if (actualCount <= 0) return prev;
        return {
          ...prev,
          inventory: { ...prev.inventory, [meta.invKey]: prevCount - actualCount },
          bees: prev.bees.map((b) => {
            if (b.uid !== beeUid) return b;
            let level = Math.min(MAX_BEE_LEVEL, Math.max(1, Number(b.level) || 1));
            let xp = level >= MAX_BEE_LEVEL ? 0 : Math.max(0, Number(b.xp) || 0) + actualCount * xpPerBerry;
            while (level < MAX_BEE_LEVEL && xp >= getXpForNextLevel(level)) {
              xp -= getXpForNextLevel(level);
              level++;
            }
            if (level >= MAX_BEE_LEVEL) xp = 0;
            return { ...b, level, xp, gifted: b.gifted || becameGifted };
          }),
        };
      });
    },
    [showToast],
  );

  const handleUseStarTreat = (beeUid: string) => {
    const current = saveRef.current;
    if (current.inventory.starTreats < 1) return;
    const bee = current.bees.find((b) => b.uid === beeUid);
    if (!bee || bee.gifted) return;
    const sp = BEE_CATALOG[bee.speciesId] ?? BEE_CATALOG.basic;
    const duplicateGifted = current.bees.some(
      (b) => b.uid !== bee.uid && b.gifted && b.speciesId === bee.speciesId,
    );
    sound.playFanfare();
    showToast(
      duplicateGifted
        ? `★ ${sp.name} artık Yıldızlı (Gifted)! (Aynı türden zaten ★ arın var, kovan bonusu birleşmez)`
        : `★ ${sp.name} artık Yıldızlı (Gifted)! ${sp.giftedBonusLabel} açıldı!`,
    );

    setSave((prev) => {
      if (prev.inventory.starTreats < 1) return prev;
      const target = prev.bees.find((b) => b.uid === beeUid);
      if (!target || target.gifted) return prev;
      return {
        ...prev,
        inventory: { ...prev.inventory, starTreats: prev.inventory.starTreats - 1 },
        bees: prev.bees.map((b) => (b.uid === beeUid ? { ...b, gifted: true } : b)),
      };
    });
  };

  const handleUpdateAutoJelly = useCallback((next: AutoJellySettings) => {
    saveRef.current = { ...saveRef.current, autoJelly: next };
    setSave((prev) => ({ ...prev, autoJelly: next }));
  }, []);

  const handleToggleAutoConverter = useCallback(() => {
    const nextVal = !saveRef.current.autoConverter;
    saveRef.current = { ...saveRef.current, autoConverter: nextVal };
    setSave((prev) => ({ ...prev, autoConverter: nextVal }));
    showToast(
      nextVal
        ? '⚡ Auto-Converter Açık: Envanter dolunca Instant Converter otomatik kullanılacak!'
        : '⚡ Auto-Converter Kapatıldı.',
    );
  }, [showToast]);

  const handleUseRoyalJelly = useCallback((beeUid: string) => {
    if (autoRollTimerRef.current !== null) {
      window.clearInterval(autoRollTimerRef.current);
      autoRollTimerRef.current = null;
    }

    const current = saveRef.current;
    if (current.inventory.royalJellies < 1) {
      showToast('Kraliyet Jölesi kalmadı!');
      return;
    }
    const targetBee = current.bees.find((b) => b.uid === beeUid);
    if (!targetBee) return;

    const aj = current.autoJelly ?? DEFAULT_AUTO_JELLY_SETTINGS;
    const autoMode = isAutoJellyActive(aj);
    const bonuses1 = computeGlobalBonuses(current);
    const otherBees1 = current.bees.filter((b) => b.uid !== beeUid);

    const roll1 = rollSpeciesFromEgg(
      'jelly',
      targetBee.speciesId,
      bonuses1.luckMult,
      bonuses1.starBeeChanceMult,
      otherBees1,
    );
    const remainingAfter1 = current.inventory.royalJellies - 1;
    const matched1 = autoMode && matchesAutoJellyCondition(roll1.speciesId, aj);

    // Sync ref immediately for rapid re-rolls & subsequent auto ticks
    saveRef.current = {
      ...current,
      inventory: { ...current.inventory, royalJellies: remainingAfter1 },
      bees: current.bees.map((b) =>
        b.uid === beeUid ? { ...b, speciesId: roll1.speciesId, gifted: roll1.gifted } : b,
      ),
    };

    setSave((prev) => {
      if (prev.inventory.royalJellies < 1) return prev;
      return {
        ...prev,
        inventory: { ...prev.inventory, royalJellies: prev.inventory.royalJellies - 1 },
        bees: prev.bees.map((b) =>
          b.uid === beeUid ? { ...b, speciesId: roll1.speciesId, gifted: roll1.gifted } : b,
        ),
      };
    });

    if (!autoMode || matched1 || remainingAfter1 <= 0) {
      const sp = BEE_CATALOG[roll1.speciesId];
      sound.playFanfare();
      engineRef.current?.playHiveSlotBurst(
        targetBee.slotIndex,
        '#c084fc',
        `${roll1.gifted ? '★ ' : ''}${sp.name}`,
      );
      if (matched1) {
        showToast(`Oto Jöle (1 Jöle): ${roll1.gifted ? '★ Yıldızlı ' : ''}${sp.name} (${sp.rarity}) bulundu!`);
      } else if (autoMode && remainingAfter1 <= 0) {
        showToast('1 Jöle harcandı — hedef gelmeden jöle bitti.');
      } else {
        showToast(`Kraliyet Jölesi: ${roll1.gifted ? '★ Yıldızlı ' : ''}${sp.name} (${sp.rarity})!`);
      }
      setRoyalJellyReveal((prev) => ({
        beeUid,
        slotIndex: targetBee.slotIndex,
        speciesId: roll1.speciesId,
        gifted: roll1.gifted,
        rollCount: prev && prev.beeUid === beeUid ? prev.rollCount + 1 : 1,
        isAutoRolling: false,
        autoRollsSpent: 1,
        stoppedByMatch: matched1,
        outOfJellies: autoMode && !matched1 && remainingAfter1 <= 0,
      }));
      return;
    }

    // Auto-roll loop until target rarity/species matches or jellies run out
    let spent = 1;
    let tickCount = 0;
    autoRollMetaRef.current = { beeUid, spent: 1 };
    setRoyalJellyReveal({
      beeUid,
      slotIndex: targetBee.slotIndex,
      speciesId: roll1.speciesId,
      gifted: roll1.gifted,
      rollCount: 1,
      isAutoRolling: true,
      autoRollsSpent: 1,
    });

    autoRollTimerRef.current = window.setInterval(() => {
      const snap = saveRef.current;
      const bee = snap.bees.find((b) => b.uid === beeUid);
      if (!bee || snap.inventory.royalJellies < 1) {
        if (autoRollTimerRef.current !== null) {
          window.clearInterval(autoRollTimerRef.current);
          autoRollTimerRef.current = null;
        }
        autoRollMetaRef.current = null;
        setRoyalJellyReveal((prev) =>
          prev
            ? {
                ...prev,
                isAutoRolling: false,
                stoppedByMatch: false,
                outOfJellies: snap.inventory.royalJellies < 1,
              }
            : prev,
        );
        return;
      }

      const activeAj = snap.autoJelly ?? DEFAULT_AUTO_JELLY_SETTINGS;
      const batch =
        spent < 8 ? 1 : spent < 60 ? 12 : spent < 600 ? 120 : spent < 8_000 ? 600 : 2_500;
      let jelliesLeft = snap.inventory.royalJellies;
      let curSpeciesId = bee.speciesId;
      let curGifted = Boolean(bee.gifted);
      let rollsInBatch = 0;
      let matched = false;

      const batchBonuses = computeGlobalBonuses(snap);
      const otherBeesBatch = snap.bees.filter((b) => b.uid !== beeUid);
      for (let i = 0; i < batch && jelliesLeft > 0; i++) {
        const nextRoll = rollSpeciesFromEgg(
          'jelly',
          curSpeciesId,
          batchBonuses.luckMult,
          batchBonuses.starBeeChanceMult,
          otherBeesBatch,
        );
        curSpeciesId = nextRoll.speciesId;
        curGifted = nextRoll.gifted;
        jelliesLeft -= 1;
        rollsInBatch += 1;
        spent += 1;
        if (matchesAutoJellyCondition(curSpeciesId, activeAj)) {
          matched = true;
          break;
        }
      }
      autoRollMetaRef.current = { beeUid, spent };

      saveRef.current = {
        ...snap,
        inventory: { ...snap.inventory, royalJellies: jelliesLeft },
        bees: snap.bees.map((b) =>
          b.uid === beeUid ? { ...b, speciesId: curSpeciesId, gifted: curGifted } : b,
        ),
      };

      setSave((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          royalJellies: Math.max(0, prev.inventory.royalJellies - rollsInBatch),
        },
        bees: prev.bees.map((b) =>
          b.uid === beeUid ? { ...b, speciesId: curSpeciesId, gifted: curGifted } : b,
        ),
      }));

      if (matched || jelliesLeft <= 0) {
        if (autoRollTimerRef.current !== null) {
          window.clearInterval(autoRollTimerRef.current);
          autoRollTimerRef.current = null;
        }
        autoRollMetaRef.current = null;
        const sp = BEE_CATALOG[curSpeciesId];
        if (matched) {
          sound.playFanfare();
          engineRef.current?.playHiveSlotBurst(
            bee.slotIndex,
            '#c084fc',
            `${curGifted ? '★ ' : ''}${sp.name}`,
          );
          showToast(
            `Oto Jöle (${spent} Jöle): ${curGifted ? '★ Yıldızlı ' : ''}${sp.name} (${sp.rarity}) bulundu!`,
          );
        } else {
          showToast(`${spent} Jöle harcandı — hedef gelmeden jöle bitti.`);
        }
        setRoyalJellyReveal({
          beeUid,
          slotIndex: bee.slotIndex,
          speciesId: curSpeciesId,
          gifted: curGifted,
          rollCount: spent,
          isAutoRolling: false,
          autoRollsSpent: spent,
          stoppedByMatch: matched,
          outOfJellies: !matched,
        });
      } else {
        tickCount += 1;
        if (tickCount % 3 === 1) sound.playTokenCollect();
        setRoyalJellyReveal({
          beeUid,
          slotIndex: bee.slotIndex,
          speciesId: curSpeciesId,
          gifted: curGifted,
          rollCount: spent,
          isAutoRolling: true,
          autoRollsSpent: spent,
        });
      }
    }, 45);
  }, [showToast]);

  const skipAutoJellyRoll = useCallback(() => {
    if (autoRollTimerRef.current !== null) {
      window.clearInterval(autoRollTimerRef.current);
      autoRollTimerRef.current = null;
    }
    const meta = autoRollMetaRef.current;
    const revealSnap = royalJellyRevealRef.current;
    const beeUid = meta?.beeUid ?? revealSnap?.beeUid;
    let spent = meta?.spent ?? revealSnap?.autoRollsSpent ?? 0;
    autoRollMetaRef.current = null;

    if (!beeUid) return;
    const snap = saveRef.current;
    const bee = snap.bees.find((b) => b.uid === beeUid);
    if (!bee) return;

    const activeAj = snap.autoJelly ?? DEFAULT_AUTO_JELLY_SETTINGS;
    let jelliesLeft = snap.inventory.royalJellies;
    let curSpeciesId = bee.speciesId;
    let curGifted = Boolean(bee.gifted);
    let matched = isAutoJellyActive(activeAj) && matchesAutoJellyCondition(curSpeciesId, activeAj);

    const otherBeesSkip = snap.bees.filter((b) => b.uid !== beeUid);

    if (!matched && jelliesLeft > 0 && isAutoJellyActive(activeAj)) {
      const bonuses = computeGlobalBonuses(snap);
      const maxIterations = Math.min(jelliesLeft, 2_500_000);
      for (let i = 0; i < maxIterations; i++) {
        const nextRoll = rollSpeciesFromEgg(
          'jelly',
          curSpeciesId,
          bonuses.luckMult,
          bonuses.starBeeChanceMult,
          otherBeesSkip,
        );
        curSpeciesId = nextRoll.speciesId;
        curGifted = nextRoll.gifted;
        jelliesLeft -= 1;
        spent += 1;
        if (matchesAutoJellyCondition(curSpeciesId, activeAj)) {
          matched = true;
          break;
        }
      }
    }

    saveRef.current = {
      ...snap,
      inventory: { ...snap.inventory, royalJellies: jelliesLeft },
      bees: snap.bees.map((b) =>
        b.uid === beeUid ? { ...b, speciesId: curSpeciesId, gifted: curGifted } : b,
      ),
    };

    setSave((prev) => ({
      ...prev,
      inventory: { ...prev.inventory, royalJellies: jelliesLeft },
      bees: prev.bees.map((b) =>
        b.uid === beeUid ? { ...b, speciesId: curSpeciesId, gifted: curGifted } : b,
      ),
    }));

    const sp = BEE_CATALOG[curSpeciesId];
    if (matched) {
      sound.playFanfare();
      engineRef.current?.playHiveSlotBurst(
        bee.slotIndex,
        '#c084fc',
        `${curGifted ? '★ ' : ''}${sp.name}`,
      );
      showToast(
        `Oto Jöle Atlandı (${spent.toLocaleString('tr-TR')} Jöle): ${curGifted ? '★ Yıldızlı ' : ''}${sp.name} (${sp.rarity}) bulundu!`,
      );
    } else if (jelliesLeft <= 0) {
      showToast(`${spent.toLocaleString('tr-TR')} Jöle harcandı — hedef gelmeden jöle bitti.`);
    } else {
      showToast(
        `${spent.toLocaleString('tr-TR')} Jöle harcandı (2.5M atlama limiti) — hedef henüz gelmedi, tekrar dene!`,
      );
    }

    setRoyalJellyReveal({
      beeUid,
      slotIndex: bee.slotIndex,
      speciesId: curSpeciesId,
      gifted: curGifted,
      rollCount: spent,
      isAutoRolling: false,
      autoRollsSpent: spent,
      stoppedByMatch: matched,
      outOfJellies: !matched && jelliesLeft <= 0,
    });
  }, [showToast]);

  const handleDragHoverHive = useCallback(
    (item: HiveDraggableItem | null, clientX: number, clientY: number) => {
      engineRef.current?.setHiveDragPreview(item, clientX, clientY);
    },
    [],
  );

  const handleDropItemOnHive = useCallback(
    (
      item: HiveDraggableItem,
      clientX: number,
      clientY: number,
      treatBatch: number | 'level',
    ) => {
      const res = engineRef.current?.resolveHiveDrop(item, clientX, clientY);
      if (!res || !res.valid || res.slotIndex === null) {
        showToast(res?.reason || 'Kovanın yanına gidip peteğin üstüne bırak!');
        return;
      }

      if (
        item === 'basicEgg' ||
        item === 'silverEgg' ||
        item === 'goldEgg' ||
        item === 'diamondEgg' ||
        item === 'superEgg'
      ) {
        const eggType =
          item === 'basicEgg'
            ? 'basic'
            : item === 'silverEgg'
              ? 'silver'
              : item === 'goldEgg'
                ? 'gold'
                : item === 'diamondEgg'
                  ? 'diamond'
                  : 'super';
        handleHatchEgg(res.slotIndex, eggType);
        engineRef.current?.playHiveSlotBurst(res.slotIndex, '#facc15', 'Yeni Arı!');
        return;
      }

      if (item === 'royalJelly' && res.beeUid) {
        handleUseRoyalJelly(res.beeUid);
        return;
      }

      if (item === 'starTreat' && res.beeUid) {
        handleUseStarTreat(res.beeUid);
        engineRef.current?.playHiveSlotBurst(res.slotIndex, '#fde047', '★ Yıldızlı!');
        return;
      }

      if (item === 'treat' && res.beeUid) {
        const bee = saveRef.current.bees.find((b) => b.uid === res.beeUid);
        if (!bee) return;
        const treatBonuses = computeGlobalBonuses(saveRef.current);
        const xpPerTreat = 10 * treatBonuses.treatXpMult;
        const count =
          treatBatch === 'level'
            ? bee.level >= MAX_BEE_LEVEL
              ? 1
              : Math.max(1, Math.ceil((getXpForNextLevel(bee.level) - bee.xp) / xpPerTreat))
            : treatBatch;
        handleFeedTreat(res.beeUid, count);
        engineRef.current?.playHiveSlotBurst(res.slotIndex, '#fb923c', '+TP');
        return;
      }

      if (
        (item === 'redberry' ||
          item === 'blueberry' ||
          item === 'blackberry' ||
          item === 'whiteberry' ||
          item === 'greenberry') &&
        res.beeUid
      ) {
        const bee = saveRef.current.bees.find((b) => b.uid === res.beeUid);
        if (!bee) return;
        const { xpPerBerry } = getBerryFeedReward(item, bee.speciesId);
        const count =
          treatBatch === 'level'
            ? bee.level >= MAX_BEE_LEVEL
              ? 1
              : Math.max(1, Math.ceil((getXpForNextLevel(bee.level) - bee.xp) / xpPerBerry))
            : treatBatch;
        handleFeedBerry(res.beeUid, item, count);
        const burstColor =
          item === 'redberry'
            ? '#fb7185'
            : item === 'blueberry'
              ? '#60a5fa'
              : item === 'blackberry'
                ? '#c084fc'
                : item === 'whiteberry'
                  ? '#f8fafc'
                  : '#4ade80';
        engineRef.current?.playHiveSlotBurst(res.slotIndex, burstColor, `+${xpPerBerry} TP`);
      }
    },
    [handleFeedBerry, handleHatchEgg, handleUseRoyalJelly, showToast],
  );

  const handleBuyTool = (toolId: string) => {
    const tool = TOOL_CATALOG.find((t) => t.id === toolId);
    if (!tool || save.ownedTools.includes(toolId) || save.honey < tool.price) return;
    const matEntries = Object.entries(tool.materials ?? {}) as Array<
      [keyof typeof save.inventory, number]
    >;
    for (const [k, req] of matEntries) {
      if ((save.inventory[k] ?? 0) < req) return;
    }
    if (tool.eggs) {
      if ((save.inventory.superEggs ?? 0) < (tool.eggs.superEggs ?? 0)) return;
      if ((save.inventory.diamondEggs ?? 0) < (tool.eggs.diamondEggs ?? 0)) return;
      if ((save.inventory.goldEggs ?? 0) < (tool.eggs.goldEggs ?? 0)) return;
      if ((save.inventory.starTreats ?? 0) < (tool.eggs.starTreats ?? 0)) return;
    }
    sound.playFanfare();
    showToast(`${tool.name} satın alındı ve kuşanıldı!`);
    setSave((prev) => {
      if (prev.ownedTools.includes(toolId) || prev.honey < tool.price) return prev;
      const nextInv = { ...prev.inventory };
      for (const [k, req] of matEntries) {
        if ((nextInv[k] ?? 0) < req) return prev;
        nextInv[k] = Math.max(0, (nextInv[k] ?? 0) - req);
      }
      if (tool.eggs) {
        if ((nextInv.superEggs ?? 0) < (tool.eggs.superEggs ?? 0)) return prev;
        if ((nextInv.diamondEggs ?? 0) < (tool.eggs.diamondEggs ?? 0)) return prev;
        if ((nextInv.goldEggs ?? 0) < (tool.eggs.goldEggs ?? 0)) return prev;
        if ((nextInv.starTreats ?? 0) < (tool.eggs.starTreats ?? 0)) return prev;
        nextInv.superEggs = Math.max(0, (nextInv.superEggs ?? 0) - (tool.eggs.superEggs ?? 0));
        nextInv.diamondEggs = Math.max(0, (nextInv.diamondEggs ?? 0) - (tool.eggs.diamondEggs ?? 0));
        nextInv.goldEggs = Math.max(0, (nextInv.goldEggs ?? 0) - (tool.eggs.goldEggs ?? 0));
        nextInv.starTreats = Math.max(0, (nextInv.starTreats ?? 0) - (tool.eggs.starTreats ?? 0));
      }
      return {
        ...prev,
        honey: prev.honey - tool.price,
        inventory: nextInv,
        toolId,
        ownedTools: [...prev.ownedTools, toolId],
      };
    });
  };

  const handleEquipTool = (toolId: string) => {
    if (!save.ownedTools.includes(toolId)) return;
    sound.playTokenCollect();
    setSave((prev) => ({ ...prev, toolId }));
  };

  const handleBuyBag = (bagId: string) => {
    const bag = BAG_CATALOG.find((b) => b.id === bagId);
    if (!bag || save.ownedBags.includes(bagId) || save.honey < bag.price) return;
    const matEntries = Object.entries(bag.materials ?? {}) as Array<
      [keyof typeof save.inventory, number]
    >;
    for (const [k, req] of matEntries) {
      if ((save.inventory[k] ?? 0) < req) return;
    }
    sound.playFanfare();
    showToast(`${bag.name} satın alındı ve kuşanıldı!`);
    setSave((prev) => {
      if (prev.ownedBags.includes(bagId) || prev.honey < bag.price) return prev;
      const nextInv = { ...prev.inventory };
      for (const [k, req] of matEntries) {
        if ((nextInv[k] ?? 0) < req) return prev;
        nextInv[k] = Math.max(0, (nextInv[k] ?? 0) - req);
      }
      return {
        ...prev,
        honey: prev.honey - bag.price,
        inventory: nextInv,
        bagId,
        ownedBags: [...prev.ownedBags, bagId],
      };
    });
  };

  const handleEquipBag = (bagId: string) => {
    if (!save.ownedBags.includes(bagId)) return;
    sound.playTokenCollect();
    setSave((prev) => ({ ...prev, bagId }));
  };

  const handleBuyBoots = (bootsId: string) => {
    const boot = BOOTS_CATALOG.find((b) => b.id === bootsId);
    if (!boot || save.ownedBoots.includes(bootsId) || save.honey < boot.price) return;
    const matEntries = Object.entries(boot.materials ?? {}) as Array<
      [keyof typeof save.inventory, number]
    >;
    for (const [k, req] of matEntries) {
      if ((save.inventory[k] ?? 0) < req) return;
    }
    sound.playFanfare();
    showToast(`${boot.name} satın alındı ve giyildi!`);
    setSave((prev) => {
      if (prev.ownedBoots.includes(bootsId) || prev.honey < boot.price) return prev;
      const nextInv = { ...prev.inventory };
      for (const [k, req] of matEntries) {
        if ((nextInv[k] ?? 0) < req) return prev;
        nextInv[k] = Math.max(0, (nextInv[k] ?? 0) - req);
      }
      return {
        ...prev,
        honey: prev.honey - boot.price,
        inventory: nextInv,
        bootsId,
        ownedBoots: [...prev.ownedBoots, bootsId],
      };
    });
  };

  const handleEquipBoots = (bootsId: string) => {
    if (!save.ownedBoots.includes(bootsId)) return;
    sound.playTokenCollect();
    setSave((prev) => ({ ...prev, bootsId }));
  };

  const handleBuyJumper = (jumperId: string) => {
    const jumper = JUMPER_CATALOG.find((j) => j.id === jumperId);
    if (!jumper || save.ownedJumpers.includes(jumperId) || save.honey < jumper.price) return;
    const matEntries = Object.entries(jumper.materials ?? {}) as Array<
      [keyof typeof save.inventory, number]
    >;
    for (const [k, req] of matEntries) {
      if ((save.inventory[k] ?? 0) < req) return;
    }
    sound.playFanfare();
    showToast(`${jumper.name} satın alındı ve kuşanıldı!`);
    setSave((prev) => {
      if (prev.ownedJumpers.includes(jumperId) || prev.honey < jumper.price) return prev;
      const nextInv = { ...prev.inventory };
      for (const [k, req] of matEntries) {
        if ((nextInv[k] ?? 0) < req) return prev;
        nextInv[k] = Math.max(0, (nextInv[k] ?? 0) - req);
      }
      return {
        ...prev,
        honey: prev.honey - jumper.price,
        inventory: nextInv,
        jumperId,
        ownedJumpers: [...prev.ownedJumpers, jumperId],
      };
    });
  };

  const handleEquipJumper = (jumperId: string) => {
    if (!save.ownedJumpers.includes(jumperId)) return;
    sound.playTokenCollect();
    setSave((prev) => ({ ...prev, jumperId }));
  };

  const handleBuyMask = (maskId: string) => {
    const mask = MASK_CATALOG.find((m) => m.id === maskId);
    if (!mask || save.ownedMasks.includes(maskId)) return;
    if (mask.requireRainbowBee && !save.bees.some((b) => b.speciesId === 'rainbow')) {
      showToast('Bu maskeyi almak için kovanında Rainbow Bee bulunmalı!');
      return;
    }
    if (save.honey < mask.priceHoney) return;
    if ((save.inventory.treats ?? 0) < (mask.treats ?? 0)) return;
    if ((save.inventory.royalJellies ?? 0) < (mask.royalJellies ?? 0)) return;
    if (mask.eggs) {
      if ((save.inventory.superEggs ?? 0) < (mask.eggs.superEggs ?? 0)) return;
      if ((save.inventory.diamondEggs ?? 0) < (mask.eggs.diamondEggs ?? 0)) return;
      if ((save.inventory.goldEggs ?? 0) < (mask.eggs.goldEggs ?? 0)) return;
    }
    for (const [k, req] of Object.entries(mask.berries)) {
      const key = k as keyof typeof mask.berries;
      if ((save.inventory[key] ?? 0) < (req ?? 0)) return;
    }
    sound.playFanfare();
    showToast(`${mask.name} satın alındı ve takıldı!`);
    setSave((prev) => {
      if (prev.ownedMasks.includes(maskId) || prev.honey < mask.priceHoney) return prev;
      if (mask.requireRainbowBee && !prev.bees.some((b) => b.speciesId === 'rainbow')) return prev;
      if ((prev.inventory.treats ?? 0) < (mask.treats ?? 0)) return prev;
      if ((prev.inventory.royalJellies ?? 0) < (mask.royalJellies ?? 0)) return prev;
      const nextInv = { ...prev.inventory };
      if (mask.eggs) {
        const reqSuper = mask.eggs.superEggs ?? 0;
        const reqDiamond = mask.eggs.diamondEggs ?? 0;
        const reqGold = mask.eggs.goldEggs ?? 0;
        if ((nextInv.superEggs ?? 0) < reqSuper) return prev;
        if ((nextInv.diamondEggs ?? 0) < reqDiamond) return prev;
        if ((nextInv.goldEggs ?? 0) < reqGold) return prev;
        nextInv.superEggs = Math.max(0, (nextInv.superEggs ?? 0) - reqSuper);
        nextInv.diamondEggs = Math.max(0, (nextInv.diamondEggs ?? 0) - reqDiamond);
        nextInv.goldEggs = Math.max(0, (nextInv.goldEggs ?? 0) - reqGold);
      }
      for (const [k, req] of Object.entries(mask.berries)) {
        const key = k as keyof typeof mask.berries;
        if ((nextInv[key] ?? 0) < (req ?? 0)) return prev;
        nextInv[key] = Math.max(0, (nextInv[key] ?? 0) - (req ?? 0));
      }
      if (mask.treats) nextInv.treats = Math.max(0, (nextInv.treats ?? 0) - mask.treats);
      if (mask.royalJellies) nextInv.royalJellies = Math.max(0, (nextInv.royalJellies ?? 0) - mask.royalJellies);
      return {
        ...prev,
        honey: prev.honey - mask.priceHoney,
        inventory: nextInv,
        maskId,
        ownedMasks: [...prev.ownedMasks, maskId],
      };
    });
  };

  const handleEquipMask = (maskId: string) => {
    if (!save.ownedMasks.includes(maskId)) return;
    sound.playTokenCollect();
    setSave((prev) => ({ ...prev, maskId }));
  };

  const handleCraftPotion = (potionId: PotionDef['id'], qty = 1) => {
    const safeQty = Math.max(1, Math.min(10_000, Math.floor(qty)));
    const potion = POTION_CATALOG.find((p) => p.id === potionId);
    if (!potion) return;
    if (save.bees.length < 15) {
      showToast('Potion Crafter Machine için en az 15 arı gerekli!');
      return;
    }

    if (potion.isSuper) {
      const needJelly = potion.royalJellyCount * safeQty;
      const needBerry = potion.berryCount * safeQty;
      if (
        save.inventory.royalJellies < needJelly ||
        save.inventory.redberries < needBerry ||
        save.inventory.blueberries < needBerry ||
        save.inventory.blackberries < needBerry ||
        save.inventory.whiteberries < needBerry ||
        save.inventory.greenberries < needBerry
      ) {
        return;
      }
      sound.playFanfare();
      showToast(`⚗️ ${safeQty}x ${potion.name} üretildi ve envantere eklendi!`);
      pushLootLog('⚗️', `+${safeQty} ${potion.name} üretildi`, potion.accentColor);
      setSave((prev) => {
        if (
          prev.bees.length < 15 ||
          prev.inventory.royalJellies < needJelly ||
          prev.inventory.redberries < needBerry ||
          prev.inventory.blueberries < needBerry ||
          prev.inventory.blackberries < needBerry ||
          prev.inventory.whiteberries < needBerry ||
          prev.inventory.greenberries < needBerry
        ) {
          return prev;
        }
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            royalJellies: prev.inventory.royalJellies - needJelly,
            redberries: prev.inventory.redberries - needBerry,
            blueberries: prev.inventory.blueberries - needBerry,
            blackberries: prev.inventory.blackberries - needBerry,
            whiteberries: prev.inventory.whiteberries - needBerry,
            greenberries: prev.inventory.greenberries - needBerry,
            superPotions: (prev.inventory.superPotions ?? 0) + safeQty,
          },
        };
      });
      return;
    }

    const needJelly = potion.royalJellyCount * safeQty;
    const needBerry = potion.berryCount * safeQty;
    if (
      !potion.berryKey ||
      save.inventory.royalJellies < needJelly ||
      (save.inventory[potion.berryKey] ?? 0) < needBerry
    ) {
      return;
    }
    sound.playFanfare();
    showToast(`🧪 ${safeQty}x ${potion.name} üretildi ve envantere eklendi!`);
    pushLootLog('🧪', `+${safeQty} ${potion.name} üretildi`, potion.accentColor);
    const bKey = potion.berryKey;
    setSave((prev) => {
      if (
        prev.bees.length < 15 ||
        prev.inventory.royalJellies < needJelly ||
        (prev.inventory[bKey] ?? 0) < needBerry
      ) {
        return prev;
      }
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          royalJellies: prev.inventory.royalJellies - needJelly,
          [bKey]: (prev.inventory[bKey] ?? 0) - needBerry,
          [potion.invKey]: (prev.inventory[potion.invKey] ?? 0) + safeQty,
        },
      };
    });
  };

  const handleSelectHiveColor = (colorId: HiveColorId) => {
    const def = HIVE_COLOR_CATALOG.find((c) => c.id === colorId);
    if (!def) return;
    if (save.bees.length < 20) {
      showToast('Hive Selecter için en az 20 arı gerekli!');
      return;
    }
    if (save.hiveColor === colorId) return;
    const cost = save.hiveColor ? HIVE_COLOR_CHANGE_TICKETS : 0;
    if (cost > 0 && save.inventory.tickets < cost) {
      showToast(`Kovan rengini değiştirmek için ${HIVE_COLOR_CHANGE_TICKETS} Ticket gerekli!`);
      return;
    }
    sound.playFanfare();
    showToast(
      cost === 0
        ? `🎨 Ücretsiz hakkınla kovanın ${def.name} oldu! (${def.bonusLabel})`
        : `🎨 Kovan rengin ${def.name} olarak değiştirildi! (-${cost} Ticket · ${def.bonusLabel})`,
    );
    pushLootLog('🐝', `Kovan Rengi: ${def.name} (${def.bonusLabel})`, def.secondaryColor);
    setSave((prev) => {
      if (prev.bees.length < 20 || prev.hiveColor === colorId) return prev;
      const needed = prev.hiveColor ? HIVE_COLOR_CHANGE_TICKETS : 0;
      if (prev.inventory.tickets < needed) return prev;
      return {
        ...prev,
        hiveColor: colorId,
        inventory: {
          ...prev.inventory,
          tickets: prev.inventory.tickets - needed,
        },
      };
    });
  };

  const handleUsePotion = (potionId: PotionDef['id']) => {
    const potion = POTION_CATALOG.find((p) => p.id === potionId);
    if (!potion) return;
    if ((save.inventory[potion.invKey] ?? 0) < 1) return;
    sound.playFanfare();
    engineRef.current?.activatePotionBuff(potion);
    showToast(
      potion.isSuper
        ? `⚗️ ${potion.name} kullanıldı! 20 dk boyunca 1.65x Polen & 1.75x Depolama!`
        : `🧪 ${potion.name} kullanıldı! 10 dk boyunca 1.20x ${potion.colorLabel}!`,
    );
    setSave((prev) => {
      const cur = prev.inventory[potion.invKey] ?? 0;
      if (cur < 1) return prev;
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          [potion.invKey]: cur - 1,
        },
      };
    });
  };

  const handleCraftInstantConverter = (qty = 1) => {
    const safeQty = Math.max(1, Math.min(1_000_000, Math.floor(qty)));
    if (save.bees.length < 25) {
      showToast('Instant Converter Crafter için en az 25 arı gerekli!');
      return;
    }
    const crafted = save.instantConvertersCraftedCount ?? 0;
    const { royalJellies: needJelly, treats: needTreats } = getInstantConverterBatchCost(
      crafted,
      safeQty,
    );
    if (
      !Number.isFinite(needJelly) ||
      !Number.isFinite(needTreats) ||
      save.inventory.royalJellies < needJelly ||
      save.inventory.treats < needTreats
    ) {
      return;
    }
    sound.playFanfare();
    showToast(`⚡ ${safeQty.toLocaleString('tr-TR')}x Instant Converter üretildi!`);
    pushLootLog('⚡', `+${safeQty.toLocaleString('tr-TR')} Instant Converter üretildi`, '#22d3ee');
    setSave((prev) => {
      const prevCrafted = prev.instantConvertersCraftedCount ?? 0;
      const cost = getInstantConverterBatchCost(prevCrafted, safeQty);
      if (
        prev.bees.length < 25 ||
        !Number.isFinite(cost.royalJellies) ||
        !Number.isFinite(cost.treats) ||
        prev.inventory.royalJellies < cost.royalJellies ||
        prev.inventory.treats < cost.treats
      ) {
        return prev;
      }
      return {
        ...prev,
        instantConvertersCraftedCount: prevCrafted + safeQty,
        inventory: {
          ...prev.inventory,
          royalJellies: prev.inventory.royalJellies - cost.royalJellies,
          treats: prev.inventory.treats - cost.treats,
          instantConverters: (prev.inventory.instantConverters ?? 0) + safeQty,
        },
      };
    });
  };

  const handleUseInstantConverter = (autoTriggered = false) => {
    const current = saveRef.current;
    if ((current.inventory.instantConverters ?? 0) < 1) return;
    const bagPollen =
      current.pollen.white +
      current.pollen.red +
      current.pollen.blue +
      (current.pollen.black ?? 0) +
      (current.pollen.green ?? 0);
    const pendingRes = engineRef.current?.consumePendingPollenForInstantConvert() ?? {
      pendingTotal: 0,
      pendingFieldCounts: {},
    };
    const totalConverted = Math.round(bagPollen + pendingRes.pendingTotal);
    if (totalConverted <= 0) {
      if (!autoTriggered) {
        showToast('Çantanda dönüştürülecek polen yok!');
      }
      return;
    }
    sound.playFanfare();
    showToast(
      autoTriggered
        ? `⚡ Auto-Converter: +${totalConverted.toLocaleString('tr-TR')} Bal!`
        : `⚡ Instant Converter kullanıldı! +${totalConverted.toLocaleString('tr-TR')} Bal!`,
    );
    pushLootLog(
      '⚡',
      `${autoTriggered ? 'Auto-Converter' : 'Instant Converter'}: +${totalConverted.toLocaleString('tr-TR')} Bal`,
      '#22d3ee',
    );
    setSave((prev) => {
      const curCount = prev.inventory.instantConverters ?? 0;
      if (curCount < 1) return prev;
      const curBag =
        prev.pollen.white +
        prev.pollen.red +
        prev.pollen.blue +
        (prev.pollen.black ?? 0) +
        (prev.pollen.green ?? 0);
      const gain = Math.round(curBag + pendingRes.pendingTotal);
      if (gain <= 0) return prev;
      const nextProgress = { ...prev.questProgress };
      if (prev.questAccepted && gain > 0) {
        const q = getQuestAt(prev.questIndex);
        if (q) {
          for (const obj of q.objectives) {
            if (obj.type === 'convert_honey') {
              nextProgress[obj.id] = (nextProgress[obj.id] ?? 0) + gain;
            }
          }
        }
      }
      let nextColorBearProgressByColor = prev.colorBearProgressByColor;
      const cbColor = prev.colorBearActiveColor;
      if (prev.colorBeeCompleted && cbColor && gain > 0) {
        const cbStepIdx = Math.max(0, Math.floor(prev.colorBearSteps?.[cbColor] ?? 0));
        const cbQuest = getColorBearQuest(cbColor, cbStepIdx);
        if (cbQuest && cbQuest.objectives.some((o) => o.type === 'convert_honey')) {
          const prevMap = { ...(prev.colorBearProgressByColor?.[cbColor] ?? {}) };
          for (const obj of cbQuest.objectives) {
            if (obj.type === 'convert_honey') {
              prevMap[obj.id] = Math.min(obj.required, (prevMap[obj.id] ?? 0) + gain);
            }
          }
          nextColorBearProgressByColor = {
            ...(prev.colorBearProgressByColor ?? {}),
            [cbColor]: prevMap,
          };
        }
      }
      return {
        ...prev,
        honey: prev.honey + gain,
        totalHoneyEarned: prev.totalHoneyEarned + gain,
        pollen: { white: 0, red: 0, blue: 0, black: 0, green: 0 },
        questProgress: nextProgress,
        colorBearProgressByColor: nextColorBearProgressByColor,
        inventory: {
          ...prev.inventory,
          instantConverters: curCount - 1,
        },
      };
    });
  };

  useEffect(() => {
    if (!save.autoConverter) return;
    if ((save.inventory.instantConverters ?? 0) < 1) return;
    const bagTotal =
      save.pollen.white +
      save.pollen.red +
      save.pollen.blue +
      (save.pollen.black ?? 0) +
      (save.pollen.green ?? 0);
    const cap = getEffectiveBagCapacity(save);
    if (cap > 0 && bagTotal >= cap) {
      handleUseInstantConverter(true);
    }
  }, [save]);

  const handleDeleteBee = (beeUid: string) => {
    const current = saveRef.current;
    if (current.bees.length <= 1) {
      showToast('Kovanda en az 1 arı kalmalı!');
      return;
    }
    const target = current.bees.find((b) => b.uid === beeUid);
    if (!target) return;
    if (royalJellyRevealRef.current?.beeUid === beeUid) {
      stopAutoJellyRoll();
      setRoyalJellyReveal(null);
    }
    const sp = BEE_CATALOG[target.speciesId];
    sound.playSwing();
    showToast(`🗑️ ${sp ? sp.name : 'Arı'} (#${target.slotIndex + 1}) kovandan silindi.`);
    setSave((prev) => {
      if (prev.bees.length <= 1) return prev;
      return {
        ...prev,
        bees: prev.bees.filter((b) => b.uid !== beeUid),
      };
    });
  };

  const handleBuyItem = (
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
    currency: 'honey' | 'tickets' = 'honey',
    customQty = 1,
  ) => {
    const qtyArg = Math.max(1, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Number(customQty) || 1)));
    if (item === 'basicEgg') {
      const price = getEggPrice(save.eggsBoughtCount);
      if (save.honey < price) return;
      sound.playTokenCollect();
      setSave((prev) => ({
        ...prev,
        honey: prev.honey - price,
        eggsBoughtCount: prev.eggsBoughtCount + 1,
        inventory: { ...prev.inventory, basicEggs: prev.inventory.basicEggs + 1 },
      }));
    } else if (item === 'silverEgg' && currency === 'tickets') {
      const cost = 75 * qtyArg;
      if (save.inventory.tickets < cost) return;
      sound.playTokenCollect();
      setSave((prev) => {
        if (prev.inventory.tickets < cost) return prev;
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            tickets: prev.inventory.tickets - cost,
            silverEggs: prev.inventory.silverEggs + qtyArg,
          },
        };
      });
    } else if (item === 'goldEgg' && currency === 'tickets') {
      const cost = 175 * qtyArg;
      if (save.inventory.tickets < cost) return;
      sound.playTokenCollect();
      setSave((prev) => {
        if (prev.inventory.tickets < cost) return prev;
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            tickets: prev.inventory.tickets - cost,
            goldEggs: prev.inventory.goldEggs + qtyArg,
          },
        };
      });
    } else if (item === 'diamondEgg' && currency === 'tickets') {
      const cost = 400 * qtyArg;
      if (save.inventory.tickets < cost) return;
      sound.playTokenCollect();
      setSave((prev) => {
        if (prev.inventory.tickets < cost) return prev;
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            tickets: prev.inventory.tickets - cost,
            diamondEggs: prev.inventory.diamondEggs + qtyArg,
          },
        };
      });
    } else if (item === 'superEgg' && currency === 'tickets') {
      const cost = 750 * qtyArg;
      if (save.inventory.tickets < cost) return;
      sound.playFanfare();
      showToast(`+${qtyArg} Super Egg satın alındı!`);
      setSave((prev) => {
        if (prev.inventory.tickets < cost) return prev;
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            tickets: prev.inventory.tickets - cost,
            superEggs: (prev.inventory.superEggs ?? 0) + qtyArg,
          },
        };
      });
    } else if (item === 'starTreat' && currency === 'tickets') {
      const cost = 1000 * qtyArg;
      if (save.inventory.tickets < cost) return;
      sound.playFanfare();
      setSave((prev) => {
        if (prev.inventory.tickets < cost) return prev;
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            tickets: prev.inventory.tickets - cost,
            starTreats: prev.inventory.starTreats + qtyArg,
          },
        };
      });
    } else if (
      item === 'royalJelly' ||
      item === 'royalJelly5' ||
      item === 'royalJelly10' ||
      item === 'royalJelly100' ||
      item === 'royalJellyCustom'
    ) {
      const qty =
        item === 'royalJelly'
          ? 1
          : item === 'royalJelly5'
            ? 5
            : item === 'royalJelly10'
              ? 10
              : item === 'royalJelly100'
                ? 100
                : qtyArg;
      const bought = save.jelliesBoughtCount ?? 0;
      const totalCost = getBatchJellyPrice(bought, qty);
      if (!Number.isFinite(totalCost) || save.honey < totalCost) return;
      sound.playTokenCollect();
      showToast(`+${qty.toLocaleString('tr-TR')} Royal Jelly satın alındı!`);
      setSave((prev) => {
        const b = prev.jelliesBoughtCount ?? 0;
        const cost = getBatchJellyPrice(b, qty);
        if (!Number.isFinite(cost) || prev.honey < cost) return prev;
        return {
          ...prev,
          honey: prev.honey - cost,
          jelliesBoughtCount: b + qty,
          inventory: { ...prev.inventory, royalJellies: prev.inventory.royalJellies + qty },
        };
      });
    } else if (
      item === 'treats10' ||
      item === 'treats100' ||
      item === 'treats1000' ||
      item === 'treatsCustom'
    ) {
      const qty =
        item === 'treats10'
          ? 10
          : item === 'treats100'
            ? 100
            : item === 'treats1000'
              ? 1000
              : qtyArg;
      const bought = save.treatsBoughtCount ?? 0;
      const totalCost = getBatchTreatPrice(bought, qty);
      if (!Number.isFinite(totalCost) || save.honey < totalCost) return;
      sound.playTokenCollect();
      showToast(`+${qty.toLocaleString('tr-TR')} Ödül Bisküvisi satın alındı!`);
      setSave((prev) => {
        const b = prev.treatsBoughtCount ?? 0;
        const cost = getBatchTreatPrice(b, qty);
        if (!Number.isFinite(cost) || prev.honey < cost) return prev;
        return {
          ...prev,
          honey: prev.honey - cost,
          treatsBoughtCount: b + qty,
          inventory: { ...prev.inventory, treats: prev.inventory.treats + qty },
        };
      });
    } else if (item === 'slot') {
      if (save.unlockedSlots >= MAX_TOTAL_SLOTS) return;
      if (save.unlockedSlots >= 25 && save.bees.length < 15) {
        showToast('Ekstra kovan yuvası için 15 Arı Bölgesine ulaşmalısın!');
        return;
      }
      const price = getSlotPrice(save.unlockedSlots);
      if (save.honey < price) return;
      sound.playFanfare();
      showToast(`Yeni kovan yuvası açıldı (${save.unlockedSlots + 1}/${MAX_TOTAL_SLOTS})!`);
      setSave((prev) => {
        if (prev.unlockedSlots >= MAX_TOTAL_SLOTS) return prev;
        const p = getSlotPrice(prev.unlockedSlots);
        if (prev.honey < p) return prev;
        return {
          ...prev,
          honey: prev.honey - p,
          unlockedSlots: prev.unlockedSlots + 1,
        };
      });
    }
  };

  const handleAcceptQuest = () => {
    const q = getQuestAt(save.questIndex);
    if (!q || save.questAccepted) return;
    sound.playFanfare();
    showToast(`Görev Kabul Edildi: ${q.title}!`);
    setSave((prev) => ({
      ...prev,
      questAccepted: true,
      questProgress: {},
    }));
  };

  const handleClaimQuest = () => {
    if (!save.questAccepted) return;
    const q = getQuestAt(save.questIndex);
    if (!q) return;
    const ready = q.objectives.every((obj) => {
      const cur =
        obj.type === 'own_bees' ? save.bees.length : Math.floor(save.questProgress[obj.id] ?? 0);
      return cur >= obj.required;
    });
    if (!ready) return;

    sound.playFanfare();
    const hasNextQuest = Boolean(getQuestAt(save.questIndex + 1));
    showToast(
      hasNextQuest
        ? `Görev Teslim Edildi: ${q.title}! Yeni görev için Siyah Ayı ile konuş.`
        : `Tebrikler! ${q.title} tamamlandı — Siyah Ayı’nın tüm görevlerini bitirdin!`,
    );

    if (q.rewards.honey) pushLootLog('🍯', `+${q.rewards.honey.toLocaleString('tr-TR')} Bal geldi`, '#fde047');
    if (q.rewards.basicEggs) pushLootLog('🥚', `+${q.rewards.basicEggs} Basic Egg geldi`, '#fef3c7');
    if (q.rewards.silverEggs) pushLootLog('🥈', `+${q.rewards.silverEggs} Silver Egg geldi`, '#e2e8f0');
    if (q.rewards.goldEggs) pushLootLog('🥇', `+${q.rewards.goldEggs} Gold Egg geldi`, '#fde047');
    if (q.rewards.diamondEggs) pushLootLog('💎', `+${q.rewards.diamondEggs} Diamond Egg geldi`, '#7dd3fc');
    if (q.rewards.superEggs) pushLootLog('🌌', `+${q.rewards.superEggs} Super Egg geldi`, '#fb7185');
    if (q.rewards.royalJellies) pushLootLog('🧪', `+${q.rewards.royalJellies} Royal Jelly geldi`, '#c084fc');
    if (q.rewards.treats) pushLootLog('🍪', `+${q.rewards.treats.toLocaleString('tr-TR')} Ödül Bisküvisi geldi`, '#fdba74');
    if (q.rewards.starTreats) pushLootLog('🌟', `+${q.rewards.starTreats} Yıldız Bisküvisi geldi`, '#fde047');
    if (q.rewards.tickets) pushLootLog('🎫', `+${q.rewards.tickets} Bilet geldi`, '#fde047');

    setSave((prev) => ({
      ...prev,
      honey: prev.honey + (q.rewards.honey ?? 0),
      totalHoneyEarned: prev.totalHoneyEarned + (q.rewards.honey ?? 0),
      inventory: {
        ...prev.inventory,
        basicEggs: prev.inventory.basicEggs + (q.rewards.basicEggs ?? 0),
        silverEggs: prev.inventory.silverEggs + (q.rewards.silverEggs ?? 0),
        goldEggs: prev.inventory.goldEggs + (q.rewards.goldEggs ?? 0),
        diamondEggs: prev.inventory.diamondEggs + (q.rewards.diamondEggs ?? 0),
        superEggs: (prev.inventory.superEggs ?? 0) + (q.rewards.superEggs ?? 0),
        royalJellies: prev.inventory.royalJellies + (q.rewards.royalJellies ?? 0),
        treats: prev.inventory.treats + (q.rewards.treats ?? 0),
        starTreats: prev.inventory.starTreats + (q.rewards.starTreats ?? 0),
        tickets: prev.inventory.tickets + (q.rewards.tickets ?? 0),
      },
      questIndex: prev.questIndex + 1,
      questAccepted: false,
      questProgress: {},
      completedQuestIds: prev.completedQuestIds?.includes(q.id)
        ? prev.completedQuestIds
        : [...(prev.completedQuestIds ?? []), q.id],
    }));
  };

  const handleUpgradeHive = () => {
    const curLevel = Math.max(0, Math.floor(saveRef.current.hiveUpgradeLevel ?? 0));
    if (curLevel >= MAX_HIVE_UPGRADE_LEVEL) {
      showToast(`Kovan maksimum seviyede (Sv.${MAX_HIVE_UPGRADE_LEVEL})!`);
      return;
    }
    const cost = getHiveUpgradePrice(curLevel);
    if (saveRef.current.honey < cost) {
      showToast(`Yetersiz Bal! Gerekli: ${cost.toLocaleString('tr-TR')} Bal.`);
      return;
    }
    const nextLevel = curLevel + 1;
    sound.playFanfare();
    setSave((prev) => {
      const lvl = Math.max(0, Math.floor(prev.hiveUpgradeLevel ?? 0));
      if (lvl >= MAX_HIVE_UPGRADE_LEVEL) return prev;
      const c = getHiveUpgradePrice(lvl);
      if (prev.honey < c) return prev;
      return {
        ...prev,
        honey: prev.honey - c,
        hiveUpgradeLevel: lvl + 1,
      };
    });
    engineRef.current?.playHiveSlotBurst(12, '#4ade80', `⬆ KOVAN SV.${nextLevel}`);
    showToast(
      `Kovan yükseltildi! Sv.${nextLevel}/${MAX_HIVE_UPGRADE_LEVEL.toLocaleString('tr-TR')} (+%${(nextLevel * 15).toLocaleString('tr-TR')} Dönüşüm)`,
    );
  };
  handleUpgradeHiveRef.current = handleUpgradeHive;

  const handleUpgradeHiveMax = () => {
    const curLevel = Math.max(0, Math.floor(saveRef.current.hiveUpgradeLevel ?? 0));
    if (curLevel >= MAX_HIVE_UPGRADE_LEVEL) {
      showToast(`Kovan maksimum seviyede (Sv.${MAX_HIVE_UPGRADE_LEVEL.toLocaleString('tr-TR')})!`);
      return;
    }
    const calc = getMaxHiveUpgradeAffordable(
      curLevel,
      saveRef.current.honey,
      MAX_HIVE_UPGRADE_LEVEL,
    );
    if (calc.count <= 0 || calc.totalCost <= 0) {
      const nextCost = getHiveUpgradePrice(curLevel);
      showToast(`Yetersiz Bal! Sıradaki seviye için ${nextCost.toLocaleString('tr-TR')} Bal gerekiyor.`);
      return;
    }
    sound.playFanfare();
    setSave((prev) => {
      const lvl = Math.max(0, Math.floor(prev.hiveUpgradeLevel ?? 0));
      if (lvl >= MAX_HIVE_UPGRADE_LEVEL) return prev;
      const c = getMaxHiveUpgradeAffordable(lvl, prev.honey, MAX_HIVE_UPGRADE_LEVEL);
      if (c.count <= 0) return prev;
      return {
        ...prev,
        honey: prev.honey - c.totalCost,
        hiveUpgradeLevel: c.nextLevel,
      };
    });
    engineRef.current?.playHiveSlotBurst(24, '#facc15', `⚡ KOVAN +${calc.count.toLocaleString('tr-TR')} SV.!`);
    showToast(
      `Kovan maksimum yükseltildi! +${calc.count.toLocaleString('tr-TR')} Seviye (Sv.${calc.nextLevel.toLocaleString('tr-TR')}/${MAX_HIVE_UPGRADE_LEVEL.toLocaleString('tr-TR')} · +%${(calc.nextLevel * 15).toLocaleString('tr-TR')} Dönüşüm)`,
    );
  };
  const handleUpgradeHiveMaxRef = useRef(handleUpgradeHiveMax);
  handleUpgradeHiveMaxRef.current = handleUpgradeHiveMax;

  const handleAcceptHighlandQuest = () => {
    if (saveRef.current.highlandQuestAccepted || saveRef.current.highlandQuestCompleted) return;
    sound.playFanfare();
    showToast('15 Arı Bölgesi Görevi Kabul Edildi! Her tarladan 2.5M polen topla.');
    setSave((prev) => ({
      ...prev,
      highlandQuestAccepted: true,
      highlandQuestProgress: {},
    }));
  };

  const handleClaimHighlandQuest = () => {
    const cur = saveRef.current;
    if (!cur.highlandQuestAccepted || cur.highlandQuestCompleted) return;
    const prog = cur.highlandQuestProgress ?? {};
    const ready = HIGHLAND_QUEST_FIELDS.every(
      (f) => Math.floor(prog[f.id] ?? 0) >= HIGHLAND_QUEST_TARGET,
    );
    if (!ready) return;

    sound.playFanfare();
    pushLootLog('🎒', 'Öne Takılan Çanta kazanıldı! (+1.5x Envanter Kapasitesi)', '#38bdf8');
    showToast('Öne Takılan Çanta alındı! Envanter kapasiten artık 1.5x!');
    setSave((prev) => ({
      ...prev,
      highlandQuestCompleted: true,
      hasFrontPouch: true,
    }));
  };

  const handleChooseColorBee = (colorId: HiveColorId) => {
    const cur = saveRef.current;
    if (cur.bees.length < 25) {
      showToast('Color Bee için en az 25 arı gerekli!');
      return;
    }
    if (cur.questIndex < BLACK_BEAR_STORY_QUEST_COUNT) {
      showToast(
        `Color Bee için önce Siyah Ayı’nın ilk ${BLACK_BEAR_STORY_QUEST_COUNT} görevini bitirmelisin! (${cur.questIndex}/${BLACK_BEAR_STORY_QUEST_COUNT})`,
      );
      return;
    }
    if (!cur.rainbowTreeActivated && cur.colorBeeChosenColor) {
      showToast('Gökkuşağı Ağacını çalıştırana kadar başka renk seçemezsin! (30 Arı Bölgesi)');
      return;
    }
    const def = HIVE_COLOR_CATALOG.find((c) => c.id === colorId);
    const stepForColor = getColorBeeStepForColor(cur, colorId);
    sound.playFanfare();
    showToast(
      stepForColor >= COLOR_BEE_QUESTS.length
        ? `🌈 Color Bee: ${def?.name ?? colorId} (10/10) zaten tamamlandı!`
        : `🌈 ${def?.name ?? colorId} yolu seçildi! (${stepForColor + 1}/10)`,
    );
    setSave((prev) => {
      if (!prev.rainbowTreeActivated && prev.colorBeeChosenColor) return prev;
      const nextStep = getColorBeeStepForColor(prev, colorId);
      const nextProg = getColorBeeProgressForColor(prev, colorId);
      return {
        ...prev,
        colorBeeChosenColor: colorId,
        colorBeeQuestStep: nextStep,
        colorBeeProgress: nextProg,
        colorBeeStepsByColor: {
          ...(prev.colorBeeStepsByColor ?? {}),
          [colorId]: nextStep,
        },
        colorBeeProgressByColor: {
          ...(prev.colorBeeProgressByColor ?? {}),
          [colorId]: nextProg,
        },
      };
    });
  };

  const handleClaimColorBeeQuest = () => {
    const cur = saveRef.current;
    const chosen = cur.colorBeeChosenColor;
    if (!chosen || isColorBeeColorDone(cur, chosen)) return;
    const stepIdx = getColorBeeStepForColor(cur, chosen);
    const quest = COLOR_BEE_QUESTS[stepIdx];
    if (!quest) return;
    if (getColorBeeProgressForColor(cur, chosen) < quest.targetPollen) return;

    const berryKeyMap: Record<HiveColorId, BerryInventoryKey> = {
      red: 'redberries',
      blue: 'blueberries',
      black: 'blackberries',
      green: 'greenberries',
      white: 'whiteberries',
    };
    const bKey = berryKeyMap[chosen];
    const nextStep = stepIdx + 1;
    const finishedColor = nextStep >= COLOR_BEE_QUESTS.length;

    sound.playFanfare();
    const berryMetaMap: Record<HiveColorId, { icon: string; name: string; color: string }> = {
      red: { icon: '🍓', name: 'Redberry', color: '#fb7185' },
      blue: { icon: '🫐', name: 'Blueberry', color: '#60a5fa' },
      black: { icon: '🍇', name: 'Blackberry', color: '#c084fc' },
      green: { icon: '🍏', name: 'Greenberry', color: '#4ade80' },
      white: { icon: '🤍', name: 'Whiteberry', color: '#f8fafc' },
    };
    const bMeta = berryMetaMap[chosen];
    if (finishedColor) {
      showToast('🛡️ EFSANEVİ! Color Bee’nin 10 görevini de bitirdin! Renk Kalkanı & Kovan Boostu açıldı!');
      pushLootLog('🛡️', 'Color Bee Ustası: Renk Kalkanı ve kalıcı Kovan Boost aktif!', '#fde047');
    } else {
      showToast(`🌈 Color Bee Görev ${quest.step}/10 Tamamlandı! Sıradaki görev açıldı.`);
    }
    if (quest.rewardHoney) {
      pushLootLog('🍯', `+${quest.rewardHoney.toLocaleString('tr-TR')} Bal geldi`, '#fde047');
    }
    if (quest.rewardRoyalJelly) {
      pushLootLog('🧪', `+${quest.rewardRoyalJelly.toLocaleString('tr-TR')} Royal Jelly geldi`, '#c084fc');
    }
    if (quest.rewardTickets) {
      pushLootLog('🎫', `+${quest.rewardTickets.toLocaleString('tr-TR')} Bilet geldi`, '#fde047');
    }
    if (quest.rewardBerries) {
      pushLootLog(bMeta.icon, `+${quest.rewardBerries.toLocaleString('tr-TR')} ${bMeta.name} geldi`, bMeta.color);
    }
    if (quest.rewardStarTreat) {
      pushLootLog('🌟', `+${quest.rewardStarTreat} Yıldız Bisküvisi geldi`, '#fde047');
    }
    if (quest.rewardSuperEgg) {
      pushLootLog('🌌', `+${quest.rewardSuperEgg} Super Egg geldi`, '#fb7185');
    }

    setSave((prev) => {
      const curDoneColors = prev.colorBeeCompletedColors ?? [];
      const nextDoneColors =
        finishedColor && !curDoneColors.includes(chosen)
          ? [...curDoneColors, chosen]
          : curDoneColors;
      return {
        ...prev,
        honey: prev.honey + quest.rewardHoney,
        totalHoneyEarned: prev.totalHoneyEarned + quest.rewardHoney,
        colorBeeQuestStep: finishedColor ? COLOR_BEE_QUESTS.length : nextStep,
        colorBeeProgress: 0,
        colorBeeCompleted: Boolean(prev.colorBeeCompleted || finishedColor || nextDoneColors.length > 0),
        colorBeeStepsByColor: {
          ...(prev.colorBeeStepsByColor ?? {}),
          [chosen]: finishedColor ? COLOR_BEE_QUESTS.length : nextStep,
        },
        colorBeeProgressByColor: {
          ...(prev.colorBeeProgressByColor ?? {}),
          [chosen]: 0,
        },
        colorBeeCompletedColors: nextDoneColors,
        inventory: {
          ...prev.inventory,
          royalJellies: prev.inventory.royalJellies + quest.rewardRoyalJelly,
          tickets: prev.inventory.tickets + quest.rewardTickets,
          starTreats: prev.inventory.starTreats + (quest.rewardStarTreat ?? 0),
          superEggs: (prev.inventory.superEggs ?? 0) + (quest.rewardSuperEgg ?? 0),
          [bKey]: (prev.inventory[bKey] ?? 0) + quest.rewardBerries,
        },
      };
    });
  };

  const handleSelectColorBearColor = (colorId: HiveColorId) => {
    const cur = saveRef.current;
    if (!cur.colorBeeCompleted) {
      showToast('Color Bear görevlerini açmak için önce Color Bee’nin 10 görevini bitirmelisin!');
      return;
    }
    if (!cur.rainbowTreeActivated && cur.colorBearActiveColor && cur.colorBearActiveColor !== colorId) {
      showToast('Diğer renk görevleri 30 Arı Bölgesindeki Gökkuşağı Ağacını çalıştırınca açılır!');
      return;
    }
    const def = HIVE_COLOR_CATALOG.find((c) => c.id === colorId);
    const step = cur.colorBearSteps?.[colorId] ?? 0;
    sound.playFanfare();
    showToast(
      step >= COLOR_BEAR_QUEST_COUNT
        ? `🎨 Color Bear: ${def?.name ?? colorId} serisi (44/44) zaten tamamlandı!`
        : `🎨 Color Bear: ${def?.name ?? colorId} (${step + 1}/44) yolu seçildi!`,
    );
    setSave((prev) => {
      if (!prev.colorBeeCompleted) return prev;
      if (!prev.rainbowTreeActivated && prev.colorBearActiveColor && prev.colorBearActiveColor !== colorId) {
        return prev;
      }
      return {
        ...prev,
        colorBearActiveColor: colorId,
      };
    });
  };

  const handleClaimColorBearQuest = () => {
    const cur = saveRef.current;
    if (!cur.colorBeeCompleted) return;
    const color = cur.colorBearActiveColor;
    if (!color) return;
    const stepIdx = Math.max(0, Math.floor(cur.colorBearSteps?.[color] ?? 0));
    const quest = getColorBearQuest(color, stepIdx);
    if (!quest) return;
    const prog = cur.colorBearProgressByColor?.[color] ?? {};
    const ready = quest.objectives.every((obj) => Math.floor(prog[obj.id] ?? 0) >= obj.required);
    if (!ready) return;

    const berryKeyMap: Record<HiveColorId, BerryInventoryKey> = {
      red: 'redberries',
      blue: 'blueberries',
      black: 'blackberries',
      green: 'greenberries',
      white: 'whiteberries',
    };
    const potionKeyMap: Record<
      HiveColorId,
      'redPotions' | 'bluePotions' | 'blackPotions' | 'greenPotions' | 'whitePotions'
    > = {
      red: 'redPotions',
      blue: 'bluePotions',
      black: 'blackPotions',
      green: 'greenPotions',
      white: 'whitePotions',
    };

    const bKey = berryKeyMap[color];
    const pKey = potionKeyMap[color];
    const nextStep = stepIdx + 1;
    const finishedColor = nextStep >= COLOR_BEAR_QUEST_COUNT;
    const def = HIVE_COLOR_CATALOG.find((c) => c.id === color);
    const r = quest.rewards;

    sound.playFanfare();
    const berryMetaMap: Record<HiveColorId, { icon: string; name: string; color: string }> = {
      red: { icon: '🍓', name: 'Redberry', color: '#fb7185' },
      blue: { icon: '🫐', name: 'Blueberry', color: '#60a5fa' },
      black: { icon: '🍇', name: 'Blackberry', color: '#c084fc' },
      green: { icon: '🍏', name: 'Greenberry', color: '#4ade80' },
      white: { icon: '🤍', name: 'Whiteberry', color: '#f8fafc' },
    };
    const potionLabelMap: Record<HiveColorId, string> = {
      red: 'Red Potion',
      blue: 'Blue Potion',
      black: 'Black Potion',
      green: 'Green Potion',
      white: 'White Potion',
    };
    const bMeta = berryMetaMap[color];
    if (finishedColor) {
      showToast(
        `👑 EFSANEVİ! Color Bear ${def?.name ?? color} (44/44) tamamlandı! +%35 ${def?.label} Polen & +%10 Tüm Polen kalıcı olarak açıldı!`,
      );
      pushLootLog('🎨', `Color Bear ${def?.name ?? color} 44/44 Ustası!`, '#fde047');
    } else {
      showToast(`🎨 Color Bear (${def?.label ?? color}) Görev ${quest.step}/44 Tamamlandı!`);
    }
    if (r.honey) pushLootLog('🍯', `+${r.honey.toLocaleString('tr-TR')} Bal geldi`, '#fde047');
    if (r.treats) pushLootLog('🍪', `+${r.treats.toLocaleString('tr-TR')} Ödül Bisküvisi geldi`, '#fdba74');
    if (r.royalJellies) pushLootLog('🧪', `+${r.royalJellies.toLocaleString('tr-TR')} Royal Jelly geldi`, '#c084fc');
    if (r.tickets) pushLootLog('🎫', `+${r.tickets.toLocaleString('tr-TR')} Bilet geldi`, '#fde047');
    if (r.berries) pushLootLog(bMeta.icon, `+${r.berries.toLocaleString('tr-TR')} ${bMeta.name} geldi`, bMeta.color);
    if (r.allBerries) pushLootLog('🍓', `+${r.allBerries.toLocaleString('tr-TR')} Tüm Meyveler geldi`, '#f472b6');
    if (r.potions) pushLootLog('🧪', `+${r.potions} ${potionLabelMap[color]} geldi`, bMeta.color);
    if (r.superPotions) pushLootLog('⚗️', `+${r.superPotions} Super Potion geldi`, '#f472b6');
    if (r.instantConverters) pushLootLog('⚡', `+${r.instantConverters} Instant Converter geldi`, '#22d3ee');
    if (r.diamondEggs) pushLootLog('💎', `+${r.diamondEggs} Diamond Egg geldi`, '#38bdf8');
    if (r.starTreats) pushLootLog('🌟', `+${r.starTreats} Star Treat geldi`, '#fde047');
    if (r.superEggs) pushLootLog('🌌', `+${r.superEggs} Super Egg geldi`, '#fb7185');

    setSave((prev) => {
      if (!prev.colorBeeCompleted) return prev;
      const curCompleted = prev.colorBearCompletedColors ?? [];
      const nextCompleted =
        finishedColor && !curCompleted.includes(color)
          ? [...curCompleted, color]
          : curCompleted;
      const nextInv = {
        ...prev.inventory,
        royalJellies: prev.inventory.royalJellies + (r.royalJellies ?? 0),
        treats: prev.inventory.treats + (r.treats ?? 0),
        tickets: prev.inventory.tickets + (r.tickets ?? 0),
        diamondEggs: prev.inventory.diamondEggs + (r.diamondEggs ?? 0),
        superEggs: (prev.inventory.superEggs ?? 0) + (r.superEggs ?? 0),
        starTreats: prev.inventory.starTreats + (r.starTreats ?? 0),
        superPotions: (prev.inventory.superPotions ?? 0) + (r.superPotions ?? 0),
        instantConverters: (prev.inventory.instantConverters ?? 0) + (r.instantConverters ?? 0),
      };
      if (r.berries) {
        nextInv[bKey] = (nextInv[bKey] ?? 0) + r.berries;
      }
      if (r.allBerries) {
        nextInv.redberries = (nextInv.redberries ?? 0) + r.allBerries;
        nextInv.blueberries = (nextInv.blueberries ?? 0) + r.allBerries;
        nextInv.blackberries = (nextInv.blackberries ?? 0) + r.allBerries;
        nextInv.whiteberries = (nextInv.whiteberries ?? 0) + r.allBerries;
        nextInv.greenberries = (nextInv.greenberries ?? 0) + r.allBerries;
      }
      if (r.potions) {
        nextInv[pKey] = (nextInv[pKey] ?? 0) + r.potions;
      }
      return {
        ...prev,
        honey: prev.honey + r.honey,
        totalHoneyEarned: prev.totalHoneyEarned + r.honey,
        colorBearSteps: {
          ...(prev.colorBearSteps ?? {}),
          [color]: finishedColor ? COLOR_BEAR_QUEST_COUNT : nextStep,
        },
        colorBearProgressByColor: {
          ...(prev.colorBearProgressByColor ?? {}),
          [color]: {},
        },
        colorBearCompletedColors: nextCompleted,
        inventory: nextInv,
      };
    });
  };

  const handleConvertBerries = (
    fromKey: BerryInventoryKey,
    toKey: BerryInventoryKey,
    amount: number,
  ) => {
    const cur = saveRef.current;
    if (cur.bees.length < 30) {
      showToast('Berry Machine için 30 Arı Bölgesine ulaşmalısın!');
      return;
    }
    if (fromKey === toKey) {
      showToast('Farklı iki meyve türü seç!');
      return;
    }
    const safeAmt = Math.max(1, Math.min(1000, Math.floor(amount)));
    if ((cur.inventory.tickets ?? 0) < 5) {
      showToast('Berry Machine işlemi için 5 Bilet gerekli!');
      return;
    }
    if ((cur.inventory[fromKey] ?? 0) < safeAmt) {
      showToast('Yeterli kaynak meyve yok!');
      return;
    }
    const labels: Record<BerryInventoryKey, string> = {
      redberries: 'Redberry',
      blueberries: 'Blueberry',
      blackberries: 'Blackberry',
      whiteberries: 'Whiteberry',
      greenberries: 'Greenberry',
    };
    sound.playFanfare();
    showToast(`${safeAmt} ${labels[fromKey]} → ${safeAmt} ${labels[toKey]} dönüştürüldü! (-5 Bilet)`);
    pushLootLog('🍓', `${safeAmt} ${labels[fromKey]} ⇄ ${safeAmt} ${labels[toKey]}`, '#e879f9');
    setSave((prev) => {
      if (prev.bees.length < 30 || fromKey === toKey) return prev;
      if ((prev.inventory.tickets ?? 0) < 5) return prev;
      if ((prev.inventory[fromKey] ?? 0) < safeAmt) return prev;
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          tickets: prev.inventory.tickets - 5,
          [fromKey]: (prev.inventory[fromKey] ?? 0) - safeAmt,
          [toKey]: (prev.inventory[toKey] ?? 0) + safeAmt,
        },
      };
    });
  };

  const handleActivateRainbowTree = () => {
    const cur = saveRef.current;
    if (cur.rainbowTreeActivated) return;
    if (cur.bees.length < RAINBOW_TREE_REQ_BEES) {
      showToast(`Gökkuşağı Ağacı için ${RAINBOW_TREE_REQ_BEES} Arı gerekli!`);
      return;
    }
    const starCount = cur.bees.filter((b) => b.gifted).length;
    if (starCount < RAINBOW_TREE_REQ_STAR_BEES) {
      showToast(`Gökkuşağı Ağacı için en az ${RAINBOW_TREE_REQ_STAR_BEES} ★ Star Bee gerekli! (${starCount}/${RAINBOW_TREE_REQ_STAR_BEES})`);
      return;
    }
    if (cur.honey < RAINBOW_TREE_ACTIVATION_HONEY) {
      showToast('Yeterli balın yok!');
      return;
    }
    sound.playFanfare();
    showToast('🌈 Gökkuşağı Ağacı çalıştırıldı! Color Bee ve Color Bear’daki diğer tüm renkler açıldı!');
    pushLootLog('🌈', 'Gökkuşağı Ağacı Aktif: Tüm Renk Görev Yolları Açıldı!', '#f472b6');
    setSave((prev) => {
      if (prev.rainbowTreeActivated) return prev;
      if (prev.bees.length < RAINBOW_TREE_REQ_BEES) return prev;
      if (prev.bees.filter((b) => b.gifted).length < RAINBOW_TREE_REQ_STAR_BEES) return prev;
      if (prev.honey < RAINBOW_TREE_ACTIVATION_HONEY) return prev;
      return {
        ...prev,
        honey: prev.honey - RAINBOW_TREE_ACTIVATION_HONEY,
        rainbowTreeActivated: true,
      };
    });
  };

  const handleBuyRainbowBee = (replaceSlotIndex?: number) => {
    const cur = saveRef.current;
    if (!cur.rainbowTreeActivated) {
      showToast('Önce Gökkuşağı Ağacını çalıştırmalısın!');
      return;
    }
    if (cur.bees.some((b) => b.speciesId === 'rainbow')) {
      showToast('Kovanında zaten bir Rainbow Bee var!');
      return;
    }
    if (!areAllColorBeeColorsCompleted(cur) || !areAnyColorBearColorsCompleted(cur)) {
      showToast('Önce Color Bee görevlerini (tüm renkler) ve Color Bear görevlerini (en az 1 renk) bitirmelisin!');
      return;
    }
    if (cur.honey < RAINBOW_BEE_COST_HONEY) {
      showToast('Rainbow Bee için 100 Trilyon Bal (100,000,000,000,000) gerekli!');
      return;
    }
    const needsReplace = cur.bees.length >= cur.unlockedSlots;
    if (needsReplace && typeof replaceSlotIndex !== 'number') {
      showToast('Kovanın dolu olduğu için değiştirmek istediğin bir arı yuvası seçmelisin!');
      return;
    }

    sound.playFanfare();
    showToast('🌈 EFSANEVİ! Rainbow Bee kovanına katıldı!');
    pushLootLog('🌈', 'Rainbow Bee Kovanına Eklendi! (999.999 bal/sn, 333 Hasar)', '#fde047');

    setSave((prev) => {
      if (!prev.rainbowTreeActivated || prev.bees.some((b) => b.speciesId === 'rainbow')) return prev;
      if (!areAllColorBeeColorsCompleted(prev) || !areAnyColorBearColorsCompleted(prev)) return prev;
      if (prev.honey < RAINBOW_BEE_COST_HONEY) return prev;

      if (prev.bees.length < prev.unlockedSlots) {
        const used = new Set(prev.bees.map((b) => b.slotIndex));
        let freeSlot = 0;
        while (used.has(freeSlot) && freeSlot < prev.unlockedSlots) freeSlot++;
        const newBee: OwnedBee = {
          uid: `bee_rainbow_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          slotIndex: freeSlot,
          speciesId: 'rainbow',
          level: 1,
          xp: 0,
          gifted: false,
        };
        return {
          ...prev,
          honey: prev.honey - RAINBOW_BEE_COST_HONEY,
          bees: [...prev.bees, newBee],
        };
      }

      if (typeof replaceSlotIndex !== 'number') return prev;
      const hasSlot = prev.bees.some((b) => b.slotIndex === replaceSlotIndex);
      if (!hasSlot) return prev;
      return {
        ...prev,
        honey: prev.honey - RAINBOW_BEE_COST_HONEY,
        bees: prev.bees.map((b) =>
          b.slotIndex === replaceSlotIndex
            ? {
                ...b,
                speciesId: 'rainbow',
                level: 1,
                xp: 0,
                gifted: false,
              }
            : b,
        ),
      };
    });
  };

  const handleResetSave = () => {
    stopAutoJellyRoll();
    localStorage.removeItem(SAVE_KEY);
    setSave(INITIAL_SAVE_STATE);
    setActiveModal(null);
    setRoyalJellyReveal(null);
    showToast('Oyun sıfırlandı.');
  };

  const activeQuest = getQuestAt(save.questIndex);
  const questReadyToClaim =
    Boolean(save.questAccepted) &&
    Boolean(activeQuest) &&
    activeQuest!.objectives.every((obj) => {
      const cur =
        obj.type === 'own_bees' ? save.bees.length : Math.floor(save.questProgress[obj.id] ?? 0);
      return cur >= obj.required;
    });

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#0e131b]">
      <GameMenuSystem
        inMenu={inMenu}
        activeSlotId={activeSlotId}
        currentSave={activeSlotId ? save : null}
        onSelectSave={(slotId, loadedSave) => {
          const normalized = normalizeSaveState(loadedSave);
          setActiveSlotId(slotId);
          setSave(normalized);
          setInMenu(false);
          showToast(`Kayıt Yüklendi (${slotId.toUpperCase()})`);
        }}
        onResumeGame={() => setInMenu(false)}
        onAuthChange={handleAuthChange}
        showToast={showToast}
      />

      {toast && (
        <div
          className={`pointer-events-none fixed left-1/2 z-[70] w-fit max-w-[min(90vw,320px)] -translate-x-1/2 bss-gloss rounded-xl border-[3px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-3.5 py-1.5 text-center font-display text-xs font-bold leading-snug text-[#2b1603] shadow-[0_4px_0_#14100c,0_10px_22px_rgba(0,0,0,0.45)] ${
            inMenu ? 'bottom-5' : 'bottom-40 md:bottom-24'
          }`}
        >
          {toast}
        </div>
      )}

      {!inMenu && (
        <>
          <div ref={canvasMountRef} className="fixed inset-0 h-full w-full" />

          {canvasError && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bss-honeycomb-bg p-6 text-center">
              <div className="max-w-md rounded-3xl border-[4px] border-[#14100c] bss-wood-frame p-6">
                <h1 className="font-display text-xl font-bold text-[#ffe259] bss-cartoon-stroke-sm">
                  Oyun Alanı Başlatılamadı
                </h1>
                <p className="mt-2 text-sm font-bold text-amber-100/90">
                  Tarayıcınız HTML5 Canvas başlatamadı. Sayfayı yenileyerek tekrar deneyebilirsiniz.
                </p>
              </div>
            </div>
          )}

      <GameHUD
        save={save}
        currentField={currentField}
        nearby={nearby}
        converting={converting}
        buffs={buffs}
        bugStatus={bugStatus}
        playerHp={playerHp}
        playerMaxHp={playerMaxHp}
        popups={popups}
        lootLogs={lootLogs}
        autoDig={autoDig}
        muted={muted}
        questReadyToClaim={questReadyToClaim}
        activeModal={activeModal}
        onToggleAutoDig={handleToggleAutoDig}
        onSwingNow={() => engineRef.current?.triggerSwing()}
        onResetCharacter={handleResetCharacter}
        onResetSave={handleResetSave}
        onInteract={handleInteract}
        onOpenModal={(m) => setActiveModal(m)}
        onToggleMute={handleToggleMute}
        onTouchMove={(x, z) => engineRef.current?.setTouchControls(x, z)}
        onTouchSwing={(active) => engineRef.current?.setTouchSwing(active)}
        onTouchJump={() => engineRef.current?.triggerJump()}
        onZoomDelta={(delta) => engineRef.current?.adjustZoom(delta)}
        onUpgradeHive={handleUpgradeHive}
        onUpgradeHiveMax={handleUpgradeHiveMax}
        onOpenMenu={handleOpenMenu}
        canAccessAdmin={isDgoaAdmin}
        onOpenAdminPanel={isDgoaAdmin ? () => setAdminModalOpen(true) : undefined}
      />

      <Modals
        activeModal={activeModal}
        initialShopTab={shopTab}
        nearBear={nearby?.type === 'bear'}
        nearHive={nearby?.type === 'hive'}
        save={save}
        onClose={() => setActiveModal(null)}
        onSwitchModal={(m) => setActiveModal(m)}
        onDragHoverHive={handleDragHoverHive}
        onDropItemOnHive={handleDropItemOnHive}
        onBuyTool={handleBuyTool}
        onEquipTool={handleEquipTool}
        onBuyBag={handleBuyBag}
        onEquipBag={handleEquipBag}
        onBuyBoots={handleBuyBoots}
        onEquipBoots={handleEquipBoots}
        onBuyJumper={handleBuyJumper}
        onEquipJumper={handleEquipJumper}
        onBuyMask={handleBuyMask}
        onEquipMask={handleEquipMask}
        onCraftPotion={handleCraftPotion}
        onUsePotion={handleUsePotion}
        onCraftInstantConverter={handleCraftInstantConverter}
        onUseInstantConverter={() => handleUseInstantConverter(false)}
        onSelectHiveColor={handleSelectHiveColor}
        onDeleteBee={handleDeleteBee}
        onBuyItem={handleBuyItem}
        onAcceptQuest={handleAcceptQuest}
        onClaimQuest={handleClaimQuest}
        onUpgradeHive={handleUpgradeHive}
        onUpgradeHiveMax={handleUpgradeHiveMax}
        onAcceptHighlandQuest={handleAcceptHighlandQuest}
        onClaimHighlandQuest={handleClaimHighlandQuest}
        onChooseColorBee={handleChooseColorBee}
        onClaimColorBeeQuest={handleClaimColorBeeQuest}
        onSelectColorBearColor={handleSelectColorBearColor}
        onClaimColorBearQuest={handleClaimColorBearQuest}
        onUpdateAutoJelly={handleUpdateAutoJelly}
        onToggleAutoConverter={handleToggleAutoConverter}
        onConvertBerries={handleConvertBerries}
        onActivateRainbowTree={handleActivateRainbowTree}
        onBuyRainbowBee={handleBuyRainbowBee}
      />

      <RoyalJellyRevealModal
        reveal={royalJellyReveal}
        royalJellies={save.inventory.royalJellies}
        autoJellySummary={formatAutoJellySummary(save.autoJelly)}
        onReroll={handleUseRoyalJelly}
        onStopAutoRoll={stopAutoJellyRoll}
        onSkipAutoRoll={skipAutoJellyRoll}
        onOpenSettings={() => {
          stopAutoJellyRoll();
          setRoyalJellyReveal(null);
          setActiveModal('settings');
        }}
        onClose={() => {
          stopAutoJellyRoll();
          setRoyalJellyReveal(null);
        }}
      />

      {isDgoaAdmin && (
        <AdminPanelModal
          isOpen={adminModalOpen}
          loggedUser={loggedUser}
          save={save}
          adminToken={adminToken}
          onSetAdminToken={setAdminToken}
          onClose={() => setAdminModalOpen(false)}
          onUpdateSave={setSave}
          showToast={showToast}
        />
      )}
        </>
      )}
    </main>
  );
}
