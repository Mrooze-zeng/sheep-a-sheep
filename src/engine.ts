import { TILE_TYPES } from './tiles';

export type GameMode = 'level1' | 'level2' | 'daily';

export type TileZone = 'board' | 'dock' | 'holding' | 'cleared';

export interface Tile {
  id: number;
  type: string;
  /** Logical board coordinates in half-tile units (0..12, tile size = 2x2) */
  x: number;
  y: number;
  /** Layer depth (higher z = on top) */
  z: number;
  /** Optional blind stack tag for left/right hidden stacks */
  stack?: 'left' | 'right';
  zone: TileZone;
  /** Index inside holding tray (0..5) when moved out */
  holdingSlot?: number;
  /** True when currently playing 3-match clear animation */
  matching?: boolean;
}

export interface UndoEntry {
  tileId: number;
  fromZone: 'board' | 'holding';
  holdingSlot?: number;
}

export interface Powerups {
  remove: number;
  undo: number;
  shuffle: number;
}

export interface GameStats {
  wins: number;
  attempts: number;
  dailyCompletedDate: string | null;
}

export interface GameState {
  mode: GameMode;
  tiles: Tile[];
  dock: number[]; // tile IDs in dock order (max 7)
  holding: number[]; // tile IDs in holding tray (max 6, stacked visually up to 3 per row)
  history: UndoEntry[];
  powerups: Powerups;
  reviveUsed: boolean;
  status: 'playing' | 'won' | 'lost';
  combo: number;
  lastMatchTime: number;
  clearedTriples: number;
  totalTriples: number;
  seedLabel: string;
}

export const DOCK_CAPACITY = 7;
export const BOARD_GRID_COLS = 14; // 7 full tiles wide (each tile = 2 units)
export const BOARD_GRID_ROWS = 14; // 7 full tiles tall

// Deterministic PRNG (Mulberry32) for Daily Challenge
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffleArray<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function loadStats(): GameStats {
  try {
    const raw = localStorage.getItem('sheep_stats_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        attempts: Number(parsed.attempts) || 0,
        dailyCompletedDate: parsed.dailyCompletedDate ?? null,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { wins: 0, attempts: 0, dailyCompletedDate: null };
}

export function saveStats(stats: GameStats): void {
  try {
    localStorage.setItem('sheep_stats_v1', JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

interface SlotPos {
  x: number;
  y: number;
  z: number;
  stack?: 'left' | 'right';
}

function buildLevel1Slots(): SlotPos[] {
  // Classic 3x3 x 2 layers = 18 tiles (6 triples), centered nicely
  const slots: SlotPos[] = [];
  for (let z = 0; z < 2; z++) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        slots.push({
          x: 4 + c * 2,
          y: 3.5 + r * 2 + (z === 1 ? -0.15 : 0),
          z,
        });
      }
    }
  }
  return slots;
}

function buildLevel2Slots(dense: boolean): SlotPos[] {
  const slots: SlotPos[] = [];

  // Central multi-layer staggered pyramid (7 layers, exact 2.0 spacing per layer)
  const layers: Array<{ xs: number[]; ys: number[]; z: number }> = [
    // Layer 0: base 5x5
    { xs: [2, 4, 6, 8, 10], ys: [1, 3, 5, 7, 9], z: 0 },
    // Layer 1: staggered 4x4
    { xs: [3, 5, 7, 9], ys: [2, 4, 6, 8], z: 1 },
    // Layer 2: 5x4
    { xs: [2, 4, 6, 8, 10], ys: [2, 4, 6, 8], z: 2 },
    // Layer 3: staggered 4x4
    { xs: [3, 5, 7, 9], ys: [1.5, 3.5, 5.5, 7.5], z: 3 },
    // Layer 4: 4x3
    { xs: [3, 5, 7, 9], ys: [2.5, 4.5, 6.5], z: 4 },
    // Layer 5: staggered 3x3
    { xs: [4, 6, 8], ys: [3, 5, 7], z: 5 },
    // Layer 6: crown 2x2
    { xs: [5, 7], ys: [4, 6], z: 6 },
  ];

  for (const layer of layers) {
    for (const x of layer.xs) {
      for (const y of layer.ys) {
        slots.push({ x, y, z: layer.z });
      }
    }
  }

  // Left & Right "Blind Stacks" (左右盲盒叠牌区) at bottom of the board
  const blindCount = dense ? 16 : 10;
  for (let i = 0; i < blindCount; i++) {
    slots.push({
      x: 1 + i * 0.14,
      y: 11.4,
      z: i,
      stack: 'left',
    });
    slots.push({
      x: 11 - i * 0.14,
      y: 11.4,
      z: i,
      stack: 'right',
    });
  }

  // Trim to an exact multiple of 3 so every single tile can form a triple
  const rem = slots.length % 3;
  if (rem !== 0) {
    // Remove from layer 0 edges cleanly
    for (let i = 0; i < rem; i++) {
      slots.shift();
    }
  }

  return slots;
}

export function createGameState(mode: GameMode): GameState {
  const today = getTodayKey();
  const rand =
    mode === 'daily'
      ? mulberry32(hashString(`sheep-daily-${today}`))
      : Math.random;

  let slots: SlotPos[];
  let typeCount: number;

  if (mode === 'level1') {
    slots = buildLevel1Slots();
    typeCount = 3;
  } else if (mode === 'daily') {
    slots = buildLevel2Slots(false);
    typeCount = 11;
  } else {
    slots = buildLevel2Slots(true);
    typeCount = 14;
  }

  const totalTriples = slots.length / 3;
  const chosenTypes = shuffleArray(TILE_TYPES, rand)
    .slice(0, typeCount)
    .map((t) => t.id);

  // Build exact triples
  const typePool: string[] = [];
  for (let i = 0; i < totalTriples; i++) {
    const t = chosenTypes[i % chosenTypes.length];
    typePool.push(t, t, t);
  }

  let assignedTypes: string[];
  if (mode === 'daily') {
    // Balanced distribution for daily mode: keep triples reasonably spread across depth bands
    const chunked: string[] = [];
    const bandSize = 18; // 6 triples per band
    for (let start = 0; start < typePool.length; start += bandSize) {
      const slice = typePool.slice(start, start + bandSize);
      chunked.push(...shuffleArray(slice, rand));
    }
    assignedTypes = chunked;
  } else {
    assignedTypes = shuffleArray(typePool, rand);
  }

  const tiles: Tile[] = slots.map((slot, idx) => ({
    id: idx + 1,
    type: assignedTypes[idx],
    x: slot.x,
    y: slot.y,
    z: slot.z,
    stack: slot.stack,
    zone: 'board',
  }));

  return {
    mode,
    tiles,
    dock: [],
    holding: [],
    history: [],
    powerups: {
      remove: 1,
      undo: 1,
      shuffle: 1,
    },
    reviveUsed: false,
    status: 'playing',
    combo: 0,
    lastMatchTime: 0,
    clearedTriples: 0,
    totalTriples,
    seedLabel: mode === 'daily' ? today : '',
  };
}

/**
 * Checks whether a tile on the board is covered by any strictly higher-layer tile.
 * Overlap threshold 1.82 matches the visible card box inside `.tile` padding.
 */
export function isTileBlocked(state: GameState, tile: Tile): boolean {
  if (tile.zone !== 'board') return false;
  for (const other of state.tiles) {
    if (other.zone !== 'board' || other.id === tile.id) continue;
    if (other.z > tile.z) {
      if (Math.abs(other.x - tile.x) < 1.82 && Math.abs(other.y - tile.y) < 1.82) {
        return true;
      }
    }
  }
  return false;
}

export function getRemainingBoardCount(state: GameState): number {
  return state.tiles.filter((t) => t.zone === 'board' || t.zone === 'holding').length;
}

export interface PickResult {
  accepted: boolean;
  matchedIds: number[];
  won: boolean;
  lost: boolean;
}

/**
 * Picks a tile from the board or holding tray and inserts it into the 7-slot dock.
 */
export function pickTile(state: GameState, tileId: number): PickResult {
  if (state.status !== 'playing') {
    return { accepted: false, matchedIds: [], won: false, lost: false };
  }

  const tile = state.tiles.find((t) => t.id === tileId);
  if (!tile) {
    return { accepted: false, matchedIds: [], won: false, lost: false };
  }

  if (tile.zone === 'board' && isTileBlocked(state, tile)) {
    return { accepted: false, matchedIds: [], won: false, lost: false };
  }

  if (tile.zone !== 'board' && tile.zone !== 'holding') {
    return { accepted: false, matchedIds: [], won: false, lost: false };
  }

  // Count non-matching tiles currently occupying the dock
  const activeDockIds = state.dock.filter((id) => {
    const t = state.tiles.find((x) => x.id === id);
    return t && !t.matching;
  });
  if (activeDockIds.length >= DOCK_CAPACITY) {
    return { accepted: false, matchedIds: [], won: false, lost: false };
  }

  const fromZone = tile.zone;
  const prevHoldingSlot = tile.holdingSlot;

  if (fromZone === 'holding') {
    state.holding = state.holding.filter((id) => id !== tile.id);
    tile.holdingSlot = undefined;
  }

  tile.zone = 'dock';
  state.history.push({
    tileId: tile.id,
    fromZone,
    holdingSlot: prevHoldingSlot,
  });

  // Insert next to existing tile of same type in dock (authentic 羊了个羊 grouping!)
  let insertIdx = state.dock.length;
  for (let i = state.dock.length - 1; i >= 0; i--) {
    const dt = state.tiles.find((x) => x.id === state.dock[i]);
    if (dt && dt.type === tile.type && !dt.matching) {
      insertIdx = i + 1;
      break;
    }
  }
  state.dock.splice(insertIdx, 0, tile.id);

  // Check for triple match
  const sameTypeDockIds = state.dock.filter((id) => {
    const dt = state.tiles.find((x) => x.id === id);
    return dt && dt.type === tile.type && !dt.matching;
  });

  let matchedIds: number[] = [];
  if (sameTypeDockIds.length >= 3) {
    matchedIds = sameTypeDockIds.slice(0, 3);
    for (const mid of matchedIds) {
      const mt = state.tiles.find((x) => x.id === mid);
      if (mt) mt.matching = true;
    }
    // Prevent undoing tiles that just matched
    state.history = state.history.filter((h) => !matchedIds.includes(h.tileId));

    const now = Date.now();
    state.combo = now - state.lastMatchTime < 3500 ? state.combo + 1 : 1;
    state.lastMatchTime = now;
    state.clearedTriples += 1;
  }

  // Check win/loss right after match resolution (or immediately if no match)
  const remainingAfterMatch = state.tiles.filter(
    (t) => t.zone !== 'cleared' && !t.matching
  );
  const won = remainingAfterMatch.length === 0;
  const occupiedAfterMatch = state.dock.filter((id) => {
    const t = state.tiles.find((x) => x.id === id);
    return t && !t.matching;
  }).length;
  const lost = !won && occupiedAfterMatch >= DOCK_CAPACITY;

  if (won) state.status = 'won';
  if (lost) state.status = 'lost';

  return { accepted: true, matchedIds, won, lost };
}

/**
 * Completes the clearing of matched tiles after the pop animation finishes.
 */
export function finalizeMatchedTiles(state: GameState, matchedIds: number[]): void {
  state.dock = state.dock.filter((id) => !matchedIds.includes(id));
  for (const mid of matchedIds) {
    const mt = state.tiles.find((x) => x.id === mid);
    if (mt) {
      mt.matching = false;
      mt.zone = 'cleared';
    }
  }
}

/**
 * Power-up 1: 移出 (Move up to 3 tiles from dock to holding tray)
 */
export function useRemovePowerup(state: GameState, isRevive = false): boolean {
  if (!isRevive && (state.status !== 'playing' || state.powerups.remove <= 0)) {
    return false;
  }
  const movable = state.dock.filter((id) => {
    const t = state.tiles.find((x) => x.id === id);
    return t && !t.matching;
  });
  if (movable.length === 0) return false;

  const toMove = movable.slice(0, 3);
  state.dock = state.dock.filter((id) => !toMove.includes(id));

  for (const id of toMove) {
    const t = state.tiles.find((x) => x.id === id);
    if (t) {
      t.zone = 'holding';
      t.holdingSlot = state.holding.length;
      state.holding.push(id);
    }
  }

  // Clear undo history for moved tiles
  state.history = state.history.filter((h) => !toMove.includes(h.tileId));

  if (isRevive) {
    state.reviveUsed = true;
    state.status = 'playing';
  } else {
    state.powerups.remove -= 1;
  }
  return true;
}

/**
 * Power-up 2: 撤回 (Undo last tile placed in dock)
 */
export function useUndoPowerup(state: GameState): boolean {
  if (state.status !== 'playing' || state.powerups.undo <= 0) return false;
  while (state.history.length > 0) {
    const last = state.history.pop()!;
    const idxInDock = state.dock.indexOf(last.tileId);
    if (idxInDock === -1) continue;
    const tile = state.tiles.find((x) => x.id === last.tileId);
    if (!tile || tile.matching) continue;

    state.dock.splice(idxInDock, 1);
    tile.zone = last.fromZone;
    if (last.fromZone === 'holding') {
      tile.holdingSlot = last.holdingSlot ?? state.holding.length;
      state.holding.push(tile.id);
    }
    state.powerups.undo -= 1;
    return true;
  }
  return false;
}

/**
 * Power-up 3: 洗牌 (Shuffle remaining board tile types)
 */
export function useShufflePowerup(state: GameState): boolean {
  if (state.status !== 'playing' || state.powerups.shuffle <= 0) return false;
  const boardTiles = state.tiles.filter((t) => t.zone === 'board');
  if (boardTiles.length < 2) return false;

  const types = shuffleArray(
    boardTiles.map((t) => t.type),
    Math.random
  );
  boardTiles.forEach((t, i) => {
    t.type = types[i];
  });
  state.powerups.shuffle -= 1;
  return true;
}
