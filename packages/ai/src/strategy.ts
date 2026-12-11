// Dynamic strategy: instead of a fixed personality, the bot picks a plan from what it sees on the
// board and changes plan as the game changes. A plan is a set of weights the rest of the bot
// already reads (which employees it likes, how many campaigns it runs, how hard it fights on
// price, how long it keeps hiring hard). Each plan is scored every turn from signals the strategy
// guides point at; the bot keeps its plan unless another is clearly better (no flip-flopping).
//
// Plans, and when the guides say they pay off (sources in docs/AI_STRATEGY.md):
// - growth: early game, or fewer staff than rivals; recruiting girls, managers, "hire 3".
// - expand: houses near us we would win but nobody has marketed to yet, and restaurants left to
//   open; marketeers, errand boys, local managers ("extend your early lead by marketing more,
//   lowering prices, and opening more restaurants").
// - supply: demand we can win (ours or a rival's campaign) outruns our kitchen and drivers;
//   cooks, chefs, carts, trucks ("hire producers for the demand others create").
// - priceWar: rivals reach our houses at the same or a lower price + distance; pricing and discount
//   managers, waitresses for ties.
// - longGame: many turns left (big bank, slow income) and money to spare; trainers, coaches,
//   gurus, brand directors and radio, chefs, CFO ("Trainer: strong in long games").

import { EMPLOYEES } from '../../engine/src/index.js';
import {
  type Ctx,
  demandNearMe,
  myCampaignGoods,
  myHouses,
  ownedCapacity,
  pricePressure,
  ranking,
  recentIncome,
  turnsLeft,
} from './analysis.js';
import { openingFor } from './openings.js';
import type { Opening, Personality } from './personalities.js';
import { restaurantManagerValue } from './relocation.js';

export type PlanId = 'growth' | 'expand' | 'supply' | 'priceWar' | 'longGame';

export const PLANS: Record<PlanId, Personality> = {
  growth: {
    id: 'growth',
    name: 'Growth',
    blurb: 'Hiring fast: recruiters, managers for more room, the "hire 3 in one turn" milestone.',
    reserve: 200,
    reservePrice: 10,
    like: {
      recruiting_girl: 1.4, recruiting_manager: 1.3, hr_director: 1.3, management_trainee: 1.3, junior_vice_president: 1.2,
      kitchen_trainee: 1.1, errand_boy: 1.1, marketing_trainee: 1.1, trainer: 1.0,
    },
    campaigns: 3,
    priceWar: 1.1,
    growthTurns: 99,
  },
  expand: {
    id: 'expand',
    name: 'Expansion',
    blurb: 'Marketing to every house it can win and opening more restaurants before rivals catch up.',
    reserve: 100,
    reservePrice: 20,
    like: {
      marketing_trainee: 1.4, campaign_manager: 1.4, brand_manager: 1.3, errand_boy: 1.2, local_manager: 1.6,
      regional_manager: 1.4, new_business_developer: 1.3, waitress: 1.1, pricing_manager: 1.1,
    },
    campaigns: 4,
    priceWar: 1.2,
    growthTurns: 5,
  },
  supply: {
    id: 'supply',
    name: 'Supply',
    blurb: 'Building kitchens and drivers to fill the demand around it, its own and its rivals\'.',
    reserve: 200,
    reservePrice: 10,
    like: {
      kitchen_trainee: 1.3, burger_cook: 1.5, pizza_cook: 1.5, burger_chef: 1.5, pizza_chef: 1.5, errand_boy: 1.3,
      cart_operator: 1.4, truck_driver: 1.5, zeppelin_pilot: 1.4, fry_chef: 1.3, trainer: 1.1,
    },
    campaigns: 2,
    priceWar: 1.0,
    growthTurns: 5,
  },
  priceWar: {
    id: 'priceWar',
    name: 'Price war',
    blurb: 'Undercutting rivals on the houses they share: pricing and discount managers, waitresses for ties.',
    reserve: 200,
    reservePrice: 10,
    like: {
      pricing_manager: 1.5, discount_manager: 1.6, waitress: 1.4, movie_star_b: 1.3, movie_star_c: 1.3, movie_star_d: 1.3,
      errand_boy: 1.1, kitchen_trainee: 1.1,
    },
    campaigns: 3,
    priceWar: 1.8,
    growthTurns: 4,
  },
  longGame: {
    id: 'longGame',
    name: 'Long game',
    blurb: 'Investing while the bank is full: trainers, coaches, chefs, brand directors and radio, a CFO.',
    reserve: 300,
    reservePrice: 20,
    like: {
      trainer: 1.4, coach: 1.4, guru: 1.6, management_trainee: 1.3, junior_vice_president: 1.4, vice_president: 1.2,
      senior_vice_president: 1.2, brand_manager: 1.3, brand_director: 1.6, burger_chef: 1.3, pizza_chef: 1.3,
      discount_manager: 1.2, cfo: 1.5, zeppelin_pilot: 1.2,
    },
    campaigns: 2,
    priceWar: 1.0,
    growthTurns: 6,
  },
};

/** The plan an opening book plays while the book lasts. */
export const OPENING_PLAN: Record<Opening, PlanId> = { recruiter: 'growth', marketer: 'expand', trainer: 'longGame' };

/** Last turn the opening books cover; plans are chosen freely after it. */
export const BOOK_TURNS = 3;

export interface PlanChoice {
  plan: PlanId;
  /** Plain-language reason, for the UI. */
  reason: string;
  scores: Record<PlanId, number>;
}

/** What the bot remembers between turns (kept by the bot instance; optional). */
export interface PlanMemory {
  plan: PlanId;
  since: number;
  /** Turn the plan was last confirmed (plans are decided once per turn). */
  decided: number;
  reason: string;
}

function staffCount(p: { cards: unknown[]; busy: unknown[] }): number {
  return p.cards.length + p.busy.length - 1;
}

/** Score every plan from the board. Higher is better; roughly "dollars a turn this plan unlocks". */
export function scorePlans(ctx: Ctx): { scores: Record<PlanId, number>; reasons: Record<PlanId, string> } {
  const s = ctx.state;
  const turn = s.turn;
  const left = turnsLeft(ctx);

  // growth: early, or behind on staff
  const rivalsStaff = ctx.rivals.length ? ctx.rivals.reduce((n, r) => n + staffCount(r), 0) / ctx.rivals.length : 0;
  const staffGap = rivalsStaff - staffCount(ctx.me);
  const growth = Math.max(0, 7 - turn) * 1.6 + Math.max(0, staffGap) * 1.2;

  // supply: winnable demand and our campaigns' demand versus what our cards can make
  const demand = demandNearMe(ctx);
  const camp = myCampaignGoods(ctx);
  const cap = ownedCapacity(ctx, ctx.me);
  const wanted = demand.burger + demand.pizza + demand.beer + demand.lemonade + demand.soda + camp.burger + camp.pizza + camp.beer + camp.lemonade + camp.soda;
  const making = cap.goods.burger + cap.goods.pizza + cap.goods.beer + cap.goods.lemonade + cap.goods.soda + cap.foodFlex + cap.drinkFlex;
  const gap = Math.max(0, wanted - making);
  const supply = gap * 3.5;

  // priceWar: houses where a rival is level with or ahead of us on price + distance
  const { behind, ahead, contested } = pricePressure(ctx);
  const priceWar = Math.max(0, behind * 2.6 - ahead * 0.4);

  // expand: houses we would win that nobody markets to yet, plus the best new restaurant
  let open = 0;
  let openCount = 0;
  for (const { house, dist } of myHouses(ctx, 3)) {
    if (house.demand.length) continue;
    if (ranking(ctx, house)[0]?.player !== ctx.me.id) continue;
    open += dist <= 1 ? 1.2 : 0.8;
    openCount++;
  }
  const spot = ctx.me.restaurantsLeft > 0 && left > 2 ? restaurantManagerValue(ctx, 'local_manager') / 3 : 0;
  const expand = open * 2.2 + spot;

  // longGame: time left to pay back training, and money to carry salaries
  const inc = recentIncome(s, ctx.me.id);
  const cushion = ctx.me.cash - (ctx.me.cards.filter((c) => EMPLOYEES[c.type].salary).length * 5);
  const longGame = left >= 4 && cushion > 0 ? (left - 3) * 2.2 + Math.min(6, cushion / 25) - Math.max(0, inc - 60) / 20 : 0;

  const reasons: Record<PlanId, string> = {
    growth: staffGap > 0.5 ? `fewer staff than its rivals (${staffCount(ctx.me)} vs ${rivalsStaff.toFixed(0)})` : 'early in the game: building the company',
    expand: openCount >= 1 ? `${openCount} nearby house${openCount === 1 ? '' : 's'} it would win ${openCount === 1 ? 'has' : 'have'} no demand yet` : 'room to open more restaurants',
    supply: `demand it can win (${wanted.toFixed(0)}) is more than it can make (${making})`,
    priceWar: `rivals match or beat it on price + distance at ${contested} house${contested === 1 ? '' : 's'} near it`,
    longGame: `about ${Math.round(left)} turns left and cash to invest`,
  };
  return { scores: { growth, expand, supply, priceWar, longGame }, reasons };
}

/**
 * Choose this turn's plan. During the opening book the plan follows the opening. After it, the
 * best-scoring plan wins, but a plan is kept for at least two turns, and after that until another
 * is clearly ahead (by 25% and 3 points).
 */
export function choosePlan(ctx: Ctx, memory?: PlanMemory): PlanChoice {
  const { scores, reasons } = scorePlans(ctx);
  const turn = ctx.state.turn;
  if (turn <= BOOK_TURNS || ctx.state.phase === 'setup_restaurants' || ctx.state.phase === 'setup_reserve') {
    const plan = OPENING_PLAN[openingFor(ctx)];
    const opening = openingFor(ctx);
    const why = opening === 'marketer' ? 'a billboard here reaches houses it would win' : opening === 'recruiter' ? 'houses cluster near its restaurant: hire fast' : 'early sales look hard here: train first';
    return { plan, reason: `opening: ${why}`, scores };
  }
  const ids = Object.keys(scores) as PlanId[];
  let best = ids[0];
  for (const id of ids) if (scores[id] > scores[best]) best = id;
  // Nothing stands out: keep going as we are.
  if (scores[best] <= 0 && memory) best = memory.plan;
  if (memory && memory.plan !== best) {
    // Give a plan at least two turns, then switch only when another is clearly better.
    const cur = scores[memory.plan];
    const held = turn - memory.since;
    if (held < 2 || scores[best] < cur * 1.25 + 3) best = memory.plan;
  }
  // Easy bots do not read rivals; they stay with whatever their opening was.
  if (!ctx.level.readsRivals) best = memory?.plan ?? OPENING_PLAN[openingFor(ctx)];
  return { plan: best, reason: reasons[best], scores };
}

/** The personality a dynamic bot plays this turn: the plan's weights, with the opening's reserve. */
export function planPersonality(plan: PlanId, opening: Opening): Personality {
  const base = PLANS[plan];
  const reserve = opening === 'marketer' ? 100 : opening === 'trainer' ? 300 : 200;
  return { ...base, opening, reserve };
}

