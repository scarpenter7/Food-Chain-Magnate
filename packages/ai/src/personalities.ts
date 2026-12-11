// Bot personalities. Each one is an opening from the strategy guides plus a set of weights that
// shape every later decision. Sources for each tip are listed in docs/AI_STRATEGY.md.

import type { EmployeeType } from '../../engine/src/index.js';

export type PersonalityId = 'dynamic' | 'recruiter' | 'trainer' | 'marketer' | 'adaptive';
export type Opening = 'recruiter' | 'trainer' | 'marketer';

export interface Personality {
  id: string;
  /** Fixed opening, or none to read the map (see openings.ts). */
  opening?: Opening;
  name: string;
  /** One line for menus. */
  blurb: string;
  /** Reserve card kept at setup (bank money added at the first break). */
  reserve: 100 | 200 | 300;
  /** Reserve Prices module card. */
  reservePrice: 5 | 10 | 20;
  /** How much this bot likes each kind of employee, as a multiplier on its usual value (default 1). */
  like: Partial<Record<EmployeeType, number>>;
  /** Campaigns it likes to have running at once in the mid game. */
  campaigns: number;
  /** Willingness to cut prices to win contested houses (0-2). */
  priceWar: number;
  /** Turns it keeps hiring hard before it settles down. */
  growthTurns: number;
}

export const PERSONALITIES: Record<PersonalityId, Personality> = {
  dynamic: {
    id: 'dynamic',
    name: 'Computer player',
    blurb: 'Picks its opening from the map and its rivals, then changes plan during the game as the board changes.',
    reserve: 200,
    reservePrice: 10,
    like: {},
    campaigns: 3,
    priceWar: 1.2,
    growthTurns: 5,
  },
  recruiter: {
    id: 'recruiter',
    opening: 'recruiter',
    name: 'The Recruiter',
    blurb: 'Recruiting Girl opening: fast, flexible, races for "hire 3 in one turn" and its two free managers.',
    reserve: 200,
    reservePrice: 10,
    like: {
      recruiting_girl: 1.4, recruiting_manager: 1.3, management_trainee: 1.2, kitchen_trainee: 1.2, errand_boy: 1.1,
      pricing_manager: 1.2, coach: 1.2, campaign_manager: 1.2, new_business_developer: 1.1, trainer: 0.9,
    },
    campaigns: 3,
    priceWar: 1.2,
    growthTurns: 6,
  },
  trainer: {
    id: 'trainer',
    opening: 'trainer',
    name: 'The Trainer',
    blurb: 'Trainer opening: "first to train" pays three salaries, then coaches, gurus, brand directors and radio.',
    reserve: 300,
    reservePrice: 20,
    like: {
      trainer: 1.4, coach: 1.4, guru: 1.6, management_trainee: 1.4, junior_vice_president: 1.5, vice_president: 1.2,
      senior_vice_president: 1.2, brand_manager: 1.3, brand_director: 1.6, burger_chef: 1.3, pizza_chef: 1.3,
      discount_manager: 1.3, cfo: 1.4, zeppelin_pilot: 1.2, burger_cook: 1.2, pizza_cook: 1.2, truck_driver: 1.2,
    },
    campaigns: 2,
    priceWar: 1.0,
    growthTurns: 5,
  },
  marketer: {
    id: 'marketer',
    opening: 'marketer',
    name: 'The Ad Man',
    blurb: 'Marketing Trainee rush: an early billboard and errand boys selling drinks, then expand before rivals catch up.',
    reserve: 100,
    reservePrice: 20,
    like: {
      marketing_trainee: 1.5, errand_boy: 1.4, campaign_manager: 1.3, pricing_manager: 1.3, local_manager: 1.4,
      waitress: 1.2, cart_operator: 1.1, trainer: 0.8, management_trainee: 0.9,
    },
    campaigns: 4,
    priceWar: 1.5,
    growthTurns: 4,
  },
  adaptive: {
    id: 'adaptive',
    name: 'The Strategist',
    blurb: 'Reads the map first: picks the billboard rush, the recruiter or the trainer opening to suit its spot.',
    reserve: 200,
    reservePrice: 10,
    like: { coach: 1.1, pricing_manager: 1.1, errand_boy: 1.1 },
    campaigns: 3,
    priceWar: 1.2,
    growthTurns: 5,
  },
};

export type Difficulty = 'easy' | 'normal' | 'hard';

export interface DifficultySettings {
  /** Chance of taking a random reasonable option instead of the best one. */
  blunder: number;
  /** Random spread added to option values (in dollars). */
  noise: number;
  /** Looks at rivals' prices, distance and kitchens when judging a house. */
  readsRivals: boolean;
  /** Plays the end game differently (no new salaries, cash in). */
  endgame: boolean;
}

export const DIFFICULTIES: Record<Difficulty, DifficultySettings> = {
  easy: { blunder: 0.25, noise: 8, readsRivals: false, endgame: false },
  normal: { blunder: 0.06, noise: 3, readsRivals: true, endgame: true },
  hard: { blunder: 0, noise: 0, readsRivals: true, endgame: true },
};
