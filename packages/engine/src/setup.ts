import { initialSupply } from './data/employees.js';
import { BANK_PER_PLAYER, BANK_PER_PLAYER_INTRO, MARKETING_TILES, PLACEABLE_HOUSE_NUMBERS, PLAYER_COUNT_SETUP, RESTAURANTS_PER_PLAYER, GARDEN_TILES } from './data/components.js';
import { TILES } from './data/tiles.js';
import { validateContent } from './data/expansion.js';
import { buildMap } from './map.js';
import { randomInt, shuffle } from './rng.js';
import { emptyGoods, log } from './state.js';
import type { GameOptions, GameState, PlayerState } from './types.js';

export function createGame(options: GameOptions): GameState {
  const n = options.players.length;
  if (n < 2 || n > 5) throw new Error('Food Chain Magnate is for 2-5 players');
  const ids = new Set(options.players.map((p) => p.id));
  if (ids.size !== n) throw new Error('Player ids must be unique');
  const variant = options.variant ?? 'standard';
  const content = validateContent(options.content ?? { expansion: false, modules: [] });
  const setup = PLAYER_COUNT_SETUP[n];
  if (!Number.isFinite(options.seed)) throw new Error('A numeric seed is required');
  const rng = { rngState: options.seed | 0 };

  const layout =
    options.map ??
    (() => {
      const chosen = shuffle(rng, TILES.map((t) => t.id)).slice(0, setup.rows * setup.cols);
      return Array.from({ length: setup.rows }, (_, r) =>
        Array.from({ length: setup.cols }, (_, c) => ({ tileId: chosen[r * setup.cols + c], rotation: randomInt(rng, 4) })),
      );
    })();

  let nextCardId = 1;
  const players: PlayerState[] = options.players.map((p) => ({
    id: p.id,
    name: p.name,
    cash: 0,
    cards: [{ id: `c${nextCardId++}`, type: 'ceo' }],
    busy: [],
    structure: [],
    beach: [],
    pendingStructure: null,
    overflowed: false,
    goods: emptyGoods(),
    restaurantsLeft: RESTAURANTS_PER_PLAYER,
    reserve: null,
    milestones: [],
    milestoneTurns: {},
    bankrupt: false,
  }));

  const turnOrder = options.turnOrder ?? shuffle(rng, options.players.map((p) => p.id));
  if (turnOrder.length !== n || turnOrder.some((id) => !ids.has(id))) throw new Error('turnOrder must list every player once');

  const state: GameState = {
    version: 1,
    variant,
    content,
    rngState: rng.rngState,
    turn: 0,
    phase: 'setup_restaurants',
    players,
    turnOrder,
    orderQueue: [],
    orderChoices: [],
    setup: { queue: [...turnOrder].reverse(), round: 1, placed: [], passed: [] },
    working: null,
    waitingFor: [],
    awaitingEndTurn: null,
    bank: n * (variant === 'introductory' ? BANK_PER_PLAYER_INTRO : BANK_PER_PLAYER),
    bankBreaks: 0,
    basePrice: 10,
    ceoSlots: 3,
    nextCeoSlots: null,
    reserveRevealed: false,
    supply: initialSupply(n, content),
    campaignTiles: MARKETING_TILES.map((t) => t.number).filter((x) => !setup.removedTiles.includes(x)),
    campaigns: [],
    restaurants: [],
    recruitsUsed: {},
    milestonesGone: [],
    milestonesClaimedThisTurn: [],
    houseTilesLeft: [...PLACEABLE_HOUSE_NUMBERS],
    gardenTilesLeft: GARDEN_TILES,
    map: buildMap(layout),
    nextCardId,
    gameEndTriggered: false,
    ranking: null,
    log: [],
  };
  log(state, { type: 'gameCreated', players: n, variant, content, turnOrder });
  return state;
}
