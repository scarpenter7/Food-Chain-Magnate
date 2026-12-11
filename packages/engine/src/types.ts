// Core types for the Food Chain Magnate rules engine.
// The whole GameState is plain JSON: it can be stored, sent over the wire and replayed.

export type PlayerId = string;

export type Food = 'burger' | 'pizza';
export type Drink = 'beer' | 'lemonade' | 'soda';
export type Good = Food | Drink;
export const FOODS: Food[] = ['burger', 'pizza'];
export const DRINKS: Drink[] = ['beer', 'lemonade', 'soda'];
export const GOODS: Good[] = ['burger', 'pizza', 'beer', 'lemonade', 'soda'];

export type GoodCounts = Record<Good, number>;

export interface Pos {
  r: number;
  c: number;
}

export interface TilePos {
  tr: number;
  tc: number;
}

/** Which corner of a 2x2 restaurant holds the entrance. */
export type Corner = 'NW' | 'NE' | 'SW' | 'SE';
export type Side = 'N' | 'E' | 'S' | 'W';

export type EmployeeType =
  | 'ceo'
  | 'management_trainee'
  | 'junior_vice_president'
  | 'vice_president'
  | 'senior_vice_president'
  | 'executive_vice_president'
  | 'waitress'
  | 'new_business_developer'
  | 'local_manager'
  | 'regional_manager'
  | 'cfo'
  | 'pricing_manager'
  | 'discount_manager'
  | 'luxuries_manager'
  | 'recruiting_girl'
  | 'recruiting_manager'
  | 'hr_director'
  | 'trainer'
  | 'coach'
  | 'guru'
  | 'errand_boy'
  | 'cart_operator'
  | 'truck_driver'
  | 'zeppelin_pilot'
  | 'marketing_trainee'
  | 'campaign_manager'
  | 'brand_manager'
  | 'brand_director'
  | 'kitchen_trainee'
  | 'burger_cook'
  | 'burger_chef'
  | 'pizza_cook'
  | 'pizza_chef'
  // expansion: The Ketchup Mechanism & Other Ideas
  | 'fry_chef'
  | 'mass_marketeer'
  | 'movie_star_b'
  | 'movie_star_c'
  | 'movie_star_d';

export type CampaignType = 'billboard' | 'mailbox' | 'airplane' | 'radio';

export type MilestoneId =
  | 'first_billboard'
  | 'first_train'
  | 'first_hire_3'
  | 'first_burger_marketed'
  | 'first_pizza_marketed'
  | 'first_drink_marketed'
  | 'first_errand_boy'
  | 'first_cash_20'
  | 'first_burger_produced'
  | 'first_pizza_produced'
  | 'first_waitress'
  | 'first_throw_away'
  | 'first_lower_prices'
  | 'first_cart_operator'
  | 'first_airplane'
  | 'first_radio'
  | 'first_cash_100'
  | 'first_salary_20'
  // expansion: Ketchup module ("Someone sells your demand"); one per player, never runs out
  | 'ketchup';

export interface Card {
  id: string;
  type: EmployeeType;
  /** Hired from an empty pile this turn: must be trained before the train step ends. */
  phantom?: boolean;
}

// ---------------------------------------------------------------- map

export type CellKind = 'empty' | 'road' | 'house' | 'garden' | 'drink' | 'restaurant' | 'campaign';

export interface Cell {
  kind: CellKind;
  /** Road cell where the two roads pass over each other without connecting. */
  bridge?: boolean;
  houseId?: number;
  drink?: Drink;
  restaurantId?: string;
  campaignNumber?: number;
}

export interface House {
  id: number;
  /** Printed house number; houses are served in ascending number order. */
  number: number;
  /** The 4 squares of the house. */
  cells: Pos[];
  /** The 2 garden squares, if it has a garden. */
  garden: Pos[] | null;
  /** Placed by a new business developer (always comes with a garden). */
  placed: boolean;
  /** Demand (marketing) tokens currently on the house. */
  demand: Good[];
  /** Owner of the campaign that placed each demand token (parallel to `demand`). */
  demandOwners: PlayerId[];
}

export interface DrinkSource {
  pos: Pos;
  drink: Drink;
}

export interface Restaurant {
  id: string;
  owner: PlayerId;
  /** Top-left square of the 2x2 restaurant. */
  topLeft: Pos;
  entrance: Corner;
  status: 'coming_soon' | 'open';
}

export interface AirplanePlacement {
  side: Side;
  /** First row (sides E/W) or column (sides N/S) covered. */
  offset: number;
}

export interface Campaign {
  number: number;
  type: CampaignType;
  owner: PlayerId;
  marketeerId: string;
  good: Good;
  /** Advertising tokens left; the campaign ends when it reaches 0 (unless eternal). */
  remaining: number;
  eternal: boolean;
  cells: Pos[];
  airplane?: AirplanePlacement;
  turnPlaced: number;
}

export interface MapState {
  rows: number; // in tiles
  cols: number; // in tiles
  height: number; // in squares
  width: number; // in squares
  tiles: { tileId: string; rotation: number }[][];
  cells: Cell[][];
  houses: House[];
  drinks: DrinkSource[];
}

// ---------------------------------------------------------------- players

export interface StructureSlot {
  cardId: string;
  /** 'ceo' or the id of a manager card in the structure. */
  parent: string;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  cash: number;
  /** All employee cards the player owns that are not busy on a campaign. CEO included. */
  cards: Card[];
  /** Marketeers away on campaigns (incl. eternal ones). */
  busy: Card[];
  /** Cards at work this turn, in a valid structure (empty before reveal). */
  structure: StructureSlot[];
  /** Ids of cards on the beach this turn (owned, not at work, not busy). */
  beach: string[];
  /** Secret structure submitted during restructuring, not yet revealed. */
  pendingStructure: StructureSlot[] | null;
  overflowed: boolean;
  goods: GoodCounts;
  restaurantsLeft: number;
  /** Chosen reserve card value; hidden from others until the bank breaks. */
  reserve: number | null;
  milestones: MilestoneId[];
  /** Turn each milestone was gained. */
  milestoneTurns: Partial<Record<MilestoneId, number>>;
  bankrupt: boolean;
}

// ---------------------------------------------------------------- phases

export type Phase =
  | 'setup_restaurants'
  | 'setup_reserve'
  | 'restructuring'
  | 'order_of_business'
  | 'working'
  | 'dinnertime'
  | 'payday'
  | 'marketing'
  | 'cleanup'
  | 'game_over';

export type WorkingStep = 'recruit' | 'train' | 'marketing' | 'production' | 'houses' | 'restaurants';
export const WORKING_STEPS: WorkingStep[] = ['recruit', 'train', 'marketing', 'production', 'houses', 'restaurants'];

export interface WorkingState {
  player: PlayerId;
  step: WorkingStep;
  /** Cards that have used their action this turn. */
  used: string[];
  recruitsUsed: number;
  hiredThisTurn: number;
  /** Remaining training steps per trainer/coach/guru card id. */
  trainerCapacity: Record<string, number>;
  /** Cards already trained this turn (by card id after training). */
  trained: string[];
}

export interface SetupState {
  /** Players still to act in the current placement round, in order. */
  queue: PlayerId[];
  round: 1 | 2;
  placed: PlayerId[];
  passed: PlayerId[];
}

/**
 * Which content the game is played with: the base game alone, or the base game plus modules of
 * "The Ketchup Mechanism & Other Ideas" expansion. Module ids are listed in data/expansion.ts.
 */
export interface ContentOptions {
  expansion: boolean;
  modules: string[];
}

export interface GameOptions {
  players: { id: PlayerId; name: string }[];
  /** Seed for the game's RNG (map, turn order). Same seed + same actions = same game. */
  seed: number;
  /** Defaults to the base game only. */
  content?: ContentOptions;
  /** Introductory game: no reserve cards, no milestones, no salaries, $75/player, ends at first bank break. */
  variant?: 'standard' | 'introductory';
  /** Fixed map: tile ids and rotations (row-major). Random when omitted. */
  map?: { tileId: string; rotation: number }[][];
  /** Fixed initial turn order. Random when omitted. */
  turnOrder?: PlayerId[];
}

export interface GameEvent {
  type: string;
  [key: string]: unknown;
}

export interface GameState {
  version: 1;
  variant: 'standard' | 'introductory';
  content: ContentOptions;
  rngState: number;
  turn: number;
  phase: Phase;
  players: PlayerState[];
  /** Current turn order (player ids, first to last). */
  turnOrder: PlayerId[];
  /** Order of business: players still to choose, in choosing order. */
  orderQueue: PlayerId[];
  /** Order of business: chosen positions (index = position). */
  orderChoices: (PlayerId | null)[];
  setup: SetupState | null;
  working: WorkingState | null;
  /** Players who still owe a decision in a simultaneous phase. */
  waitingFor: PlayerId[];
  /**
   * A player has made their choice (starting restaurant, turn order) but play has not passed on yet:
   * it passes when they send `endTurn`. Until then the choice can be undone.
   */
  awaitingEndTurn: PlayerId | null;
  bank: number;
  bankBreaks: number;
  /** Base unit price before modifiers ($10; Reserve Prices module may change it). */
  basePrice: number;
  ceoSlots: number;
  /** CEO slots to apply from next turn on, after the first bank break. */
  nextCeoSlots: number | null;
  reserveRevealed: boolean;
  /** Employee piles: cards left to hire/train into. */
  supply: Record<EmployeeType, number>;
  /** Marketing tile numbers in the box for this game (not removed for player count). */
  campaignTiles: number[];
  campaigns: Campaign[];
  restaurants: Restaurant[];
  /** Recruit actions used per player this turn (for the payday discount). */
  recruitsUsed: Record<PlayerId, number>;
  /** Milestones no longer available (claimed in an earlier turn). */
  milestonesGone: MilestoneId[];
  milestonesClaimedThisTurn: MilestoneId[];
  /** Next house tile number for new business developer houses. */
  houseTilesLeft: number[];
  gardenTilesLeft: number;
  map: MapState;
  nextCardId: number;
  gameEndTriggered: boolean;
  /** Final ranking when the game is over. */
  ranking: PlayerId[] | null;
  log: GameEvent[];
}
