// Should we move a restaurant? A Regional Manager can pick up one of our restaurants and put it
// anywhere a restaurant may go; it opens at once. The restaurant step comes after production and
// before dinner, so a move can win houses tonight as well as in later turns.
//
// Judgement used here (see docs/AI_STRATEGY.md, "Moving restaurants"):
// - A move gives up every house the old spot served, so it must beat the old spot, not just be good.
// - Moving is the Regional Manager's alternative to opening a new restaurant: while we still have
//   restaurants to open, a new one usually adds more than a move, which only relocates.
// - Good reasons to move: a restaurant whose houses a rival now reaches first or more cheaply; a
//   cluster of houses with demand (ours or a rival's campaign) we cannot reach; a "coming soon"
//   restaurant that a move opens right away; houses we can serve tonight with goods in hand.
// - Moving next to a rival restaurant takes its nearest houses ("cutting off" a rival).
// - Do not churn: small gains are not worth giving up houses our campaigns were placed for.

import { entranceCells, playerEntrances, restaurantPlacements } from '../../engine/src/index.js';
import type { Action, House, Pos } from './engine-types.js';
import type { Restaurant } from '../../engine/src/index.js';
import { type Ctx, distanceFrom, estimateDinner, makeCtx, playerDistance, simulate } from './analysis.js';

const DIST_WEIGHT = [1, 0.75, 0.5, 0.3, 0.15, 0.05];
const distWeight = (d: number) => (d < DIST_WEIGHT.length ? DIST_WEIGHT[d] : 0);

/** Houses our running campaigns keep feeding (worth more: we placed those campaigns for them). */
function fedHouses(ctx: Ctx): Set<number> {
  const key = 'fed';
  if (!ctx.cache.has(key)) {
    const out = new Set<number>();
    for (const h of ctx.state.map.houses) {
      // A house is fed if it has demand of a good one of our campaigns advertises.
      const mine = ctx.state.campaigns.filter((c) => c.owner === ctx.me.id);
      if (mine.some((c) => h.demand.includes(c.good))) out.add(h.id);
    }
    ctx.cache.set(key, out);
  }
  return ctx.cache.get(key) as Set<number>;
}

/** How much one house is worth to us at distance `d` from our nearest entrance. */
function houseWorth(ctx: Ctx, h: House, d: number): number {
  let w = distWeight(d);
  if (w <= 0) return 0;
  let rival = Infinity;
  for (const r of ctx.rivals) rival = Math.min(rival, playerDistance(ctx, r, h));
  if (rival < d) w *= 0.25;
  else if (rival === d) w *= 0.55;
  else if (rival === d + 1) w *= 0.85;
  if (h.garden) w *= 1.4;
  if (h.demand.length) w *= 1 + 0.3 * h.demand.length;
  if (fedHouses(ctx).has(h.id)) w *= 1.3;
  return w;
}

/** Our reach over the whole board from a set of entrances (higher is better). */
export function coverage(ctx: Ctx, entrances: Pos[]): number {
  let total = 0;
  for (const h of ctx.state.map.houses) total += houseWorth(ctx, h, distanceFrom(ctx, h, entrances));
  return total;
}

/** Entrances of our restaurants that will be open next turn, as if a regional manager were at work. */
function entrancesOf(rs: Restaurant[]): Pos[] {
  return rs.flatMap((r) => entranceCells(r, true));
}

export interface MoveOption {
  action: Extract<Action, { type: 'moveRestaurant' }>;
  /** Value of the move in the same units as placing a restaurant (coverage x 10 + tonight's dollars). */
  score: number;
  future: number;
  tonight: number;
}

/**
 * Every worthwhile move for the regional managers at work, best first. `futureWeight` scales the
 * long-term part (lower near the end of the game).
 */
export function moveOptions(ctx: Ctx, cardIds: string[], futureWeight = 1): MoveOption[] {
  const s = ctx.state;
  if (!cardIds.length) return [];
  const mine = s.restaurants.filter((r) => r.owner === ctx.me.id);
  if (!mine.length) return [];
  const baseCoverage = coverage(ctx, entrancesOf(mine));
  const baseDinner = estimateDinner(ctx, ctx.me.goods).income;
  const out: MoveOption[] = [];
  for (const rest of mine) {
    const others = mine.filter((r) => r.id !== rest.id);
    // Cheap pass: long-term reach of every legal spot. Then judge the best few properly.
    const seen = new Set<string>();
    const cands = restaurantPlacements(s, { ignoreRestaurant: rest.id })
      .filter((p) => !(p.topLeft.r === rest.topLeft.r && p.topLeft.c === rest.topLeft.c && p.entrance === rest.entrance))
      .map((p) => {
        const moved: Restaurant = { ...rest, topLeft: p.topLeft, entrance: p.entrance, status: 'open' };
        return { p, gain: coverage(ctx, entrancesOf([...others, moved])) - baseCoverage };
      })
      .filter((x) => {
        const k = `${x.p.topLeft.r},${x.p.topLeft.c},${x.p.entrance}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .sort((a, b) => b.gain - a.gain)
      .slice(0, 6);
    // A "coming soon" restaurant opens at once when moved: count tonight's dinner for every candidate.
    for (const { p, gain } of cands) {
      const action = { type: 'moveRestaurant' as const, player: ctx.me.id, cardId: cardIds[0], restaurantId: rest.id, topLeft: p.topLeft, entrance: p.entrance };
      const after = simulate(s, action);
      const ctx2 = makeCtx(after, ctx.me.id, ctx.persona, ctx.level, ctx.rand);
      const tonight = estimateDinner(ctx2, ctx.me.goods).income - baseDinner;
      const future = gain * 10 * futureWeight;
      out.push({ action, score: future + tonight, future, tonight });
    }
  }
  return out.sort((a, b) => b.score - a.score);
}

/**
 * How much a regional manager could gain by moving our weakest restaurant to the best spot on the
 * board (coverage x 10). Used to value training a Regional Manager when no restaurants are left.
 */
export function moveUpside(ctx: Ctx): number {
  const key = 'moveUpside';
  if (ctx.cache.has(key)) return ctx.cache.get(key) as number;
  const s = ctx.state;
  const mine = s.restaurants.filter((r) => r.owner === ctx.me.id);
  let best = 0;
  if (mine.length) {
    const base = coverage(ctx, entrancesOf(mine));
    const spots = restaurantPlacements(s, {});
    for (const rest of mine) {
      const others = mine.filter((r) => r.id !== rest.id);
      for (const p of spots) {
        const moved: Restaurant = { ...rest, topLeft: p.topLeft, entrance: p.entrance, status: 'open' };
        best = Math.max(best, coverage(ctx, entrancesOf([...others, moved])) - base);
      }
    }
  }
  ctx.cache.set(key, best * 10);
  return best * 10;
}

/** Dollars per turn we count for one "house" of extra reach (coverage unit). */
export const REACH_DOLLARS = 9;

/**
 * Per-turn value of a restaurant manager at work, from the board:
 * - drive-in: all our restaurants get an entrance at every corner;
 * - local manager: the best new restaurant within 3 road tiles of one of ours;
 * - regional manager: the best new restaurant anywhere, or (with none left) the best move.
 */
export function restaurantManagerValue(ctx: Ctx, type: 'local_manager' | 'regional_manager'): number {
  const key = `rmv:${type}`;
  if (ctx.cache.has(key)) return ctx.cache.get(key) as number;
  const s = ctx.state;
  const mine = s.restaurants.filter((r) => r.owner === ctx.me.id);
  const plain = mine.flatMap((r) => entranceCells(r, false));
  const drive = entrancesOf(mine);
  const base = coverage(ctx, drive);
  const driveIn = Math.max(0, base - coverage(ctx, plain));
  let spot = 0;
  if (ctx.me.restaurantsLeft > 0) {
    const spots = restaurantPlacements(s, type === 'local_manager' ? { rangeFrom: ctx.me, range: 3 } : {});
    const tried = new Set<string>();
    for (const p of spots) {
      const k = `${p.topLeft.r},${p.topLeft.c},${p.entrance}`;
      if (tried.has(k)) continue;
      tried.add(k);
      const r: Restaurant = { id: 'probe', owner: ctx.me.id, topLeft: p.topLeft, entrance: p.entrance, status: 'open' };
      spot = Math.max(spot, coverage(ctx, [...drive, ...entranceCells(r, true)]) - base);
    }
  } else if (type === 'regional_manager') spot = moveUpside(ctx) / 10;
  const v = (driveIn + spot) * REACH_DOLLARS;
  ctx.cache.set(key, v);
  return v;
}

export { playerEntrances };
