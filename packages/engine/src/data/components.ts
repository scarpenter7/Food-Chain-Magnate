import type { CampaignType } from '../types.js';

/**
 * Marketing tiles, numbered 1-16. Campaigns run in ascending number order in phase 6.
 * Numbering by type follows the FAQ (radio #1, mailboxes #9 and #10) and the player-count
 * removal table (billboards #12, #15, #16 are removed in smaller games).
 * Shapes: width x height in squares, before rotation. Airplanes sit off the board and cover
 * `size` rows or columns. Exact printed shapes are not published as text: see docs/RULES_DECISIONS.md.
 */
export interface MarketingTileDef {
  number: number;
  type: CampaignType;
  w: number;
  h: number;
  /** Airplanes: rows/columns covered. */
  size?: number;
}

export const MARKETING_TILES: MarketingTileDef[] = [
  { number: 1, type: 'radio', w: 1, h: 1 },
  { number: 2, type: 'radio', w: 1, h: 1 },
  { number: 3, type: 'radio', w: 1, h: 1 },
  { number: 4, type: 'airplane', w: 0, h: 0, size: 5 },
  { number: 5, type: 'airplane', w: 0, h: 0, size: 3 },
  { number: 6, type: 'airplane', w: 0, h: 0, size: 1 },
  { number: 7, type: 'mailbox', w: 1, h: 1 },
  { number: 8, type: 'mailbox', w: 1, h: 1 },
  { number: 9, type: 'mailbox', w: 1, h: 1 },
  { number: 10, type: 'mailbox', w: 1, h: 1 },
  { number: 11, type: 'billboard', w: 2, h: 1 },
  { number: 12, type: 'billboard', w: 2, h: 1 },
  { number: 13, type: 'billboard', w: 2, h: 1 },
  { number: 14, type: 'billboard', w: 1, h: 1 },
  { number: 15, type: 'billboard', w: 1, h: 1 },
  { number: 16, type: 'billboard', w: 1, h: 1 },
];

export function marketingTile(n: number): MarketingTileDef {
  const t = MARKETING_TILES.find((m) => m.number === n);
  if (!t) throw new Error(`Unknown marketing tile ${n}`);
  return t;
}

/** Per player count: map size (tile rows x cols) and marketing tiles removed. */
export const PLAYER_COUNT_SETUP: Record<number, { rows: number; cols: number; removedTiles: number[] }> = {
  2: { rows: 3, cols: 3, removedTiles: [12, 15, 16] },
  3: { rows: 3, cols: 4, removedTiles: [15, 16] },
  4: { rows: 4, cols: 4, removedTiles: [16] },
  5: { rows: 4, cols: 5, removedTiles: [] },
};

/** Bank reserve cards: each player gets one of each and secretly keeps one. */
export const RESERVE_CARDS: { value: number; ceoSlots: number }[] = [
  { value: 100, ceoSlots: 4 },
  { value: 200, ceoSlots: 3 },
  { value: 300, ceoSlots: 2 },
];

/** Reserve Prices module: each player keeps one; the majority sets the base unit price at the first break. */
export const RESERVE_PRICE_CARDS = [5, 10, 20];
/** Tie order for Reserve Prices: $20 beats $10 and $5; $5 beats $10. */
export const RESERVE_PRICE_TIE_ORDER = [20, 5, 10];
export const RESERVE_PRICES_BANK_PER_PLAYER = 200;

export function reserveSlots(value: number): number {
  const r = RESERVE_CARDS.find((x) => x.value === value);
  if (!r) throw new Error(`Unknown reserve card ${value}`);
  return r.ceoSlots;
}

export const BASE_UNIT_PRICE = 10;
export const SALARY = 5;
export const BANK_PER_PLAYER = 50;
export const BANK_PER_PLAYER_INTRO = 75;
export const RESTAURANTS_PER_PLAYER = 3;
export const HOUSE_DEMAND_LIMIT = 3;
export const GARDEN_HOUSE_DEMAND_LIMIT = 5;
export const FREEZER_CAPACITY = 10;
/** House numbers printed on the 8 house tiles a new business developer can place. */
export const PLACEABLE_HOUSE_NUMBERS = [22, 23, 24, 25, 26, 27, 28, 29];
export const GARDEN_TILES = 8;
