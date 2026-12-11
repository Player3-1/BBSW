import { useMemo, useState } from 'react';
import {
  BAG_CATALOG,
  BEE_CATALOG,
  BOOTS_CATALOG,
  HIVE_COLOR_CATALOG,
  JUMPER_CATALOG,
  MASK_CATALOG,
  MAX_TOTAL_SLOTS,
  OwnedBee,
  SaveState,
  TOOL_CATALOG,
  normalizeSaveState,
} from '../game/types';

interface HivePreviewBoardProps {
  username: string;
  save: Partial<SaveState> | SaveState;
  standNumber?: number;
  compact?: boolean;
}

function getHiveCellLocalPos(slotIndex: number): { x: number; z: number } {
  const col = slotIndex % 5;
  const row = Math.floor(slotIndex / 5);
  const sx = (col - 2) * 1.18;
  const sz = 1.82 - row * 0.94 + (col % 2 === 1 ? -0.47 : 0);
  return { x: sx, z: sz };
}

function hexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const hx = cx + Math.cos(a) * r;
    const hy = cy + Math.sin(a) * r * 0.82;
    pts.push(`${hx.toFixed(3)},${hy.toFixed(3)}`);
  }
  return pts.join(' ');
}

const RARITY_STYLES: Record<string, string> = {
  Basic: 'border-amber-600/50 bg-amber-950/60 text-amber-200',
  Rare: 'border-sky-500/60 bg-sky-950/60 text-sky-200',
  Epic: 'border-purple-500/60 bg-purple-950/60 text-purple-200',
  Legendary: 'border-cyan-400/70 bg-cyan-950/70 text-cyan-200',
  Mythic: 'border-fuchsia-400/70 bg-fuchsia-950/70 text-fuchsia-200',
  Super: 'border-rose-400/85 bg-gradient-to-r from-rose-950/90 to-amber-950/90 text-rose-200',
};

export function HivePreviewBoard({ username, save: rawSave, standNumber, compact = false }: HivePreviewBoardProps) {
  const save = useMemo(() => normalizeSaveState(rawSave), [rawSave]);
  const [selectedSlot, setSelectedSlot] = useState<number>(() => {
    const firstBee = save.bees[0];
    return firstBee ? firstBee.slotIndex : 0;
  });
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);

  const hiveTheme = useMemo(
    () => (save.hiveColor ? HIVE_COLOR_CATALOG.find((c) => c.id === save.hiveColor) : undefined),
    [save.hiveColor],
  );
  const tool = useMemo(() => TOOL_CATALOG.find((t) => t.id === save.toolId), [save.toolId]);
  const bag = useMemo(() => BAG_CATALOG.find((b) => b.id === save.bagId), [save.bagId]);
  const mask = useMemo(() => (save.maskId ? MASK_CATALOG.find((m) => m.id === save.maskId) : undefined), [save.maskId]);
  const boots = useMemo(() => (save.bootsId ? BOOTS_CATALOG.find((b) => b.id === save.bootsId) : undefined), [save.bootsId]);
  const jumper = useMemo(() => (save.jumperId ? JUMPER_CATALOG.find((j) => j.id === save.jumperId) : undefined), [save.jumperId]);

  const totalVisibleSlots = Math.min(MAX_TOTAL_SLOTS, Math.max(25, save.unlockedSlots));
  const extraHeight = useMemo(() => {
    let minCellZ = -2.41;
    for (let idx = 25; idx < totalVisibleSlots; idx++) {
      const pos = getHiveCellLocalPos(idx);
      if (pos.z < minCellZ) minCellZ = pos.z;
    }
    return Math.max(0, -2.41 - minCellZ);
  }, [totalVisibleSlots]);

  const beeBySlot = useMemo(() => {
    const map = new Map<number, OwnedBee>();
    for (const b of save.bees) {
      map.set(b.slotIndex, b);
    }
    return map;
  }, [save.bees]);

  const activeSlot = hoveredSlot !== null ? hoveredSlot : selectedSlot;
  const inspectedBee = beeBySlot.get(activeSlot) ?? null;
  const inspectedSpecies = inspectedBee ? BEE_CATALOG[inspectedBee.speciesId] : null;
  const giftedCount = useMemo(() => save.bees.filter((b) => b.gifted).length, [save.bees]);

  const viewBoxTop = -3.9 - extraHeight;
  const viewBoxHeight = 8.4 + extraHeight;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Exact In-Game Staggered Honeycomb Hive Render */}
      <div className="lg:col-span-7 flex flex-col items-center rounded-2xl border-[3px] border-[#14100c] bss-card-wood p-4">
        <div className="mb-3 flex w-full items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg">🍯</span>
            <span className="truncate font-display text-base font-bold text-[#ffe259] bss-cartoon-stroke-sm">
              {username}
            </span>
            {standNumber !== undefined && (
              <span className="rounded-lg border-2 border-[#14100c] bg-[#fff5dc] px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-[#2b1603]">
                Stant #{standNumber}
              </span>
            )}
          </div>
          <span className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-2.5 py-0.5 font-mono-num text-[11px] font-extrabold text-[#ffe259] shrink-0">
            {save.bees.length}/{save.unlockedSlots} Arı · {giftedCount} ★
          </span>
        </div>

        <div className={`w-full flex justify-center ${compact ? 'max-w-[360px]' : 'max-w-[460px]'}`}>
          <svg
            viewBox={`-5.4 ${viewBoxTop.toFixed(2)} 10.8 ${viewBoxHeight.toFixed(2)}`}
            className="w-full h-auto select-none drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)]"
            role="img"
            aria-label={`${username} kovan görünümü`}
          >
            {/* Stone & Timber Hive Deck */}
            <rect
              x={-5.15}
              y={-3.65 - extraHeight}
              width={10.3}
              height={7.75 + extraHeight}
              rx={1.1}
              fill={hiveTheme ? hiveTheme.deckOuter : '#92400e'}
            />
            <rect
              x={-4.8}
              y={-3.32 - extraHeight}
              width={9.6}
              height={7.1 + extraHeight}
              rx={0.85}
              fill={hiveTheme ? hiveTheme.deckInner : '#b45309'}
            />

            {/* Outer Chassis */}
            <rect
              x={-4.2}
              y={-3.35 - extraHeight}
              width={8.4}
              height={6.1 + extraHeight}
              rx={0.75}
              fill={hiveTheme ? hiveTheme.chassisOuter : '#451a03'}
            />
            <rect
              x={-3.9}
              y={-3.05 - extraHeight}
              width={7.8}
              height={5.5 + extraHeight}
              rx={0.55}
              fill={hiveTheme ? hiveTheme.chassisInner : '#78350f'}
            />

            {/* Top Roof Cap */}
            <rect
              x={-4.35}
              y={-3.58 - extraHeight}
              width={8.7}
              height={0.7}
              rx={0.32}
              fill={hiveTheme ? hiveTheme.roofCap : '#f59e0b'}
            />
            <rect
              x={-3.9}
              y={-3.47 - extraHeight}
              width={7.8}
              height={0.14}
              rx={0.07}
              fill={hiveTheme ? hiveTheme.roofHighlight : '#fef3c7'}
            />

            {/* Staggered Hexagonal Cells (25..40) */}
            {Array.from({ length: totalVisibleSlots }).map((_, idx) => {
              const { x: sx, z: sz } = getHiveCellLocalPos(idx);
              const bee = beeBySlot.get(idx);
              const unlocked = idx < save.unlockedSlots;
              const sp = bee ? BEE_CATALOG[bee.speciesId] : null;
              const isSelected = activeSlot === idx;

              const fillColor =
                bee && sp
                  ? sp.bodyColor
                  : unlocked
                    ? hiveTheme
                      ? hiveTheme.emptyCell
                      : '#5c2808'
                    : '#1c1917';

              const strokeColor = isSelected
                ? '#ffffff'
                : bee?.gifted
                  ? '#fef08a'
                  : unlocked
                    ? hiveTheme
                      ? hiveTheme.unlockedBorder
                      : '#f59e0b'
                    : '#292524';

              const strokeWidth = isSelected ? 0.16 : bee?.gifted ? 0.13 : 0.075;

              return (
                <g
                  key={idx}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredSlot(idx)}
                  onMouseLeave={() => setHoveredSlot(null)}
                  onClick={() => setSelectedSlot(idx)}
                >
                  <polygon
                    points={hexPoints(sx, sz, 0.64)}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                  />

                  {bee && sp ? (
                    <>
                      {/* Bee stripes */}
                      <rect
                        x={sx - 0.32}
                        y={sz - 0.16}
                        width={0.64}
                        height={0.1}
                        fill={sp.stripeColor}
                        rx={0.02}
                      />
                      <rect
                        x={sx - 0.28}
                        y={sz + 0.04}
                        width={0.56}
                        height={0.09}
                        fill={sp.stripeColor}
                        rx={0.02}
                      />
                      {/* Bee eyes */}
                      <circle cx={sx - 0.15} cy={sz - 0.24} r={0.06} fill="#0f172a" />
                      <circle cx={sx + 0.15} cy={sz - 0.24} r={0.06} fill="#0f172a" />

                      {/* Level badge */}
                      <rect
                        x={sx - 0.24}
                        y={sz + 0.16}
                        width={0.48}
                        height={0.28}
                        rx={0.08}
                        fill="rgba(15,23,42,0.82)"
                      />
                      <text
                        x={sx}
                        y={sz + 0.32}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={0.22}
                        fontWeight={800}
                        fontFamily="JetBrains Mono, monospace"
                        fill={bee.gifted ? '#fef08a' : '#ffffff'}
                      >
                        {bee.level}
                      </text>

                      {/* Gifted star */}
                      {bee.gifted && (
                        <text
                          x={sx + 0.32}
                          y={sz - 0.23}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={0.26}
                          fontWeight={800}
                          fill="#fef08a"
                        >
                          ★
                        </text>
                      )}
                    </>
                  ) : unlocked ? (
                    <polygon points={hexPoints(sx, sz, 0.64 * 0.66)} fill="#451a03" opacity={0.8} />
                  ) : null}
                </g>
              );
            })}

            {/* Bottom Convert Pad Sign */}
            <g transform="translate(0, 3.35)">
              <rect
                x={-1.85}
                y={-0.36}
                width={3.7}
                height={0.72}
                rx={0.36}
                fill={hiveTheme ? hiveTheme.chassisOuter : '#451a03'}
                stroke={hiveTheme ? hiveTheme.roofCap : '#f59e0b'}
                strokeWidth={0.08}
              />
              <text
                x={0}
                y={0.02}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={0.28}
                fontWeight={700}
                fontFamily="Fredoka, sans-serif"
                fill={hiveTheme ? hiveTheme.roofHighlight : '#fef08a'}
              >
                {hiveTheme ? hiveTheme.name.toUpperCase() : 'KLASİK KOVAN'}
              </text>
            </g>
          </svg>
        </div>

        <p className="mt-2 text-[11px] font-bold text-amber-200/75 text-center">
          Detayını görmek için herhangi bir petek hücresinin üzerine gel veya tıkla.
        </p>
      </div>

      {/* Right: Inspected Bee + Gear + Stats */}
      <div className="lg:col-span-5 space-y-4">
        {/* Selected Hex Cell Detail */}
        <div className="overflow-hidden rounded-2xl border-[3px] border-[#14100c] bss-card-wood">
          <div className="bss-gloss flex items-center justify-between border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#ffe259] to-[#f59e0b] px-4 py-2">
            <span className="font-display text-sm font-bold text-[#2b1603]">
              Petek #{activeSlot + 1}
            </span>
            {inspectedBee && inspectedSpecies ? (
              <span
                className={`rounded-lg border-2 border-[#14100c] px-2 py-0.5 text-[10px] font-extrabold ${
                  RARITY_STYLES[inspectedSpecies.rarity] ?? 'bg-[#1a120c] text-stone-200'
                }`}
              >
                {inspectedSpecies.rarity}
              </span>
            ) : (
              <span className="rounded-lg border border-[#14100c]/40 bg-[#fff5dc] px-2 py-0.5 text-[10px] font-extrabold text-[#2b1603]">
                {activeSlot < save.unlockedSlots ? 'Boş Yuva' : 'Kilitli'}
              </span>
            )}
          </div>

          <div className="p-4">
            {inspectedBee && inspectedSpecies ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-[2.5px] border-[#14100c] shadow-[0_3px_0_#14100c]"
                    style={{ backgroundColor: inspectedSpecies.bodyColor }}
                  >
                    <div className="h-3 w-8 rounded-full" style={{ backgroundColor: inspectedSpecies.stripeColor }} />
                    {inspectedBee.gifted && (
                      <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#14100c] bg-amber-300 text-[11px] font-extrabold text-[#2b1603] shadow">
                        ★
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-base font-bold text-white bss-cartoon-stroke-sm truncate">
                      {inspectedBee.gifted ? '★ Gifted ' : ''}
                      {inspectedSpecies.name}
                    </div>
                    <div className="text-xs font-extrabold text-[#ffe259]">
                      Seviye {inspectedBee.level} · {inspectedSpecies.abilityLabel}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] p-2">
                    <div className="text-[10px] font-bold text-amber-200/70">Toplama</div>
                    <div className="font-mono-num text-xs font-extrabold text-white">
                      {inspectedSpecies.gatherAmount}
                    </div>
                  </div>
                  <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] p-2">
                    <div className="text-[10px] font-bold text-amber-200/70">Bal/sn</div>
                    <div className="font-mono-num text-xs font-extrabold text-[#ffe259]">
                      {inspectedSpecies.convertAmount}
                    </div>
                  </div>
                  <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] p-2">
                    <div className="text-[10px] font-bold text-amber-200/70">Saldırı</div>
                    <div className="font-mono-num text-xs font-extrabold text-rose-300">
                      {inspectedSpecies.attack}
                    </div>
                  </div>
                </div>

                {inspectedBee.gifted && (
                  <div className="rounded-xl border-2 border-[#14100c] bg-[#fff5dc] px-3 py-2 text-xs font-extrabold text-[#2b1603]">
                    ★ Yıldızlı Bonus: {inspectedSpecies.giftedBonusLabel}
                  </div>
                )}
              </div>
            ) : (
              <div className="py-5 text-center text-xs font-bold text-amber-200/70">
                {activeSlot < save.unlockedSlots
                  ? 'Bu petekte henüz arı yok.'
                  : 'Bu kovan yuvası henüz açılmamış.'}
              </div>
            )}
          </div>
        </div>

        {/* Equipped Gear & Account Summary */}
        <div className="overflow-hidden rounded-2xl border-[3px] border-[#14100c] bss-card-wood">
          <div className="bss-gloss border-b-[3px] border-[#14100c] bg-gradient-to-b from-[#38bdf8] to-[#0284c7] px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-white bss-cartoon-stroke-sm">
            Ekipman &amp; İstatistikler
          </div>
          <div className="p-4 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-3 py-2">
              <div className="text-[10px] font-bold text-amber-200/70">Toplam Bal</div>
              <div className="font-mono-num font-extrabold text-[#ffe259] truncate">
                {Math.floor(save.totalHoneyEarned).toLocaleString('en-US')}
              </div>
            </div>
            <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-3 py-2">
              <div className="text-[10px] font-bold text-amber-200/70">Kovan Gücü</div>
              <div className="font-mono-num font-extrabold text-emerald-300">
                Sv. {save.hiveUpgradeLevel ?? 0}
              </div>
            </div>
            <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-3 py-2">
              <div className="text-[10px] font-bold text-amber-200/70">Alet (Tool)</div>
              <div className="font-extrabold text-white truncate">{tool?.name ?? 'Starter Shovel'}</div>
            </div>
            <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-3 py-2">
              <div className="text-[10px] font-bold text-amber-200/70">Çanta (Bag)</div>
              <div className="font-extrabold text-white truncate">{bag?.name ?? 'Starter Bag'}</div>
            </div>
            <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-3 py-2">
              <div className="text-[10px] font-bold text-amber-200/70">Maske</div>
              <div className="font-extrabold text-white truncate">{mask?.name ?? 'Yok'}</div>
            </div>
            <div className="rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-3 py-2">
              <div className="text-[10px] font-bold text-amber-200/70">Botlar</div>
              <div className="font-extrabold text-white truncate">{boots?.name ?? 'Yok'}</div>
            </div>
            <div className="col-span-2 rounded-xl border-2 border-[#14100c] bg-[#1a120c] px-3 py-2">
              <div className="text-[10px] font-bold text-amber-200/70">Zıplayıcı (Jumper)</div>
              <div className="font-extrabold text-white truncate">{jumper?.name ?? 'Yok'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
