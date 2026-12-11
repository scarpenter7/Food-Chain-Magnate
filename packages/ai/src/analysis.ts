// Board analysis for the bots: who can reach which house, who would win it, what each chain can
// produce, and an estimate of tonight's dinner. Everything rule-related is asked of the engine.

import {
  activePlayers,
  applyAction,
  atWork,
  checkFlight,
  checkRoute,
  costInto,
  enumerateFlights,
  enumerateRoutes,
  EMPLOYEES,
  GOODS,
  hasMilestone,
  houseSquares,
  housesReached,
  milestoneBonus,
  playerEntrances,
  rankChainsForHouse,
  roadDistances,
  unitPrice,
} from '../../engine/src/index.js';
import type { Action, Card, Drink, GameState, Good, GoodCounts, House, PlayerState, Pos, SaleCandidate } from './engine-types.js';
import type { DifficultySettings, Personality } from './personalities.js';

export const DRINK_LIST: Drink[] = ['beer', 'lemonade', 'soda'];
const MANY: GoodCounts = { burger: 99, pizza: 99, beer: 99, lemonade: 99, soda: 99 };

export function zeroGoods(): GoodCounts {
  return { burger: 0, pizza: 0, beer: 0, lemonade: 0, soda: 0 };
}

export function isFood(g: Good): boolean {
  return g === 'burger' || g === 'pizza';
}

/** What a chain's cards can make in one turn. `flex` amounts can go to any food / any drink. */
export interface Capacity {
  goods: GoodCounts;
  foodFlex: number;
  drinkFlex: number;
}

export interface Ctx {
  state: GameState;
  me: PlayerState;
  rivals: PlayerState[];
  persona: Personality;
  level: DifficultySettings;
  rand: () => number;
  cache: Map<string, unknown>;
}

export function makeCtx(state: GameState, meId: string, persona: Personality, level: DifficultySettings, rand: () => number): Ctx {
  const me = state.players.find((p) => p.id === meId)!;
  const rivals = activePlayers(state).filter((p) => p.id !== meId);
  return { state, me, rivals, persona, level, rand, cache: new Map() };
}

function cached<T>(ctx: Ctx, key: string, make: () => T): T {
  if (!ctx.cache.has(key)) ctx.cache.set(key, make());
  return ctx.cache.get(key) as T;
}

/** Apply an action to a copy of the state (without the log), for "what if" questions. */
export function simulate(state: GameState, a: Action): GameState {
  return applyAction({ ...state, log: [] }, a).state;
}

// ---------------------------------------------------------------- distances

/** Road distances from a house (the same search the engine uses at dinnertime). */
export function houseDistMap(ctx: Ctx, house: House) {
  return cached(ctx, `hd:${house.id}:${house.garden ? 'g' : ''}`, () => roadDistances(ctx.state.map, houseSquares(house)));
}

export function distanceFrom(ctx: Ctx, house: House, entrances: Pos[]): number {
  const dist = houseDistMap(ctx, house);
  let best = Infinity;
  for (const e of entrances) best = Math.min(best, costInto(ctx.state.map, dist, e));
  return best;
}

export function playerDistance(ctx: Ctx, p: PlayerState, house: House): number {
  return cached(ctx, `pd:${p.id}:${house.id}`, () => distanceFrom(ctx, house, playerEntrances(ctx.state, p)));
}

/** Every chain that could serve the house, best first, as if everyone had the goods. */
export function ranking(ctx: Ctx, house: House): SaleCandidate[] {
  return cached(ctx, `rk:${house.id}`, () => {
    const hyp: GameState = { ...ctx.state, players: ctx.state.players.map((p) => ({ ...p, goods: { ...MANY } })) };
    return rankChainsForHouse(hyp, house);
  });
}

// ---------------------------------------------------------------- production capacity

function drinksOnRoute(state: GameState, sources: number[], perSource: number): GoodCounts {
  const g = zeroGoods();
  for (const i of sources) g[state.map.drinks[i].drink] += perSource;
  return g;
}

/** Best amount of each drink one road/air buyer can bring back. */
function buyerDrinks(ctx: Ctx, p: PlayerState, card: Card): GoodCounts {
  return cached(ctx, `bd:${p.id}:${card.type}`, () => {
    const def = EMPLOYEES[card.type].buyer!;
    const per = def.perSource + (hasMilestone(p, 'first_errand_boy') ? 1 : 0);
    const best = zeroGoods();
    const take = (sources: number[]) => {
      const g = drinksOnRoute(ctx.state, sources, per);
      for (const d of DRINK_LIST) best[d] = Math.max(best[d], g[d]);
    };
    if (def.kind === 'road') {
      for (const route of enumerateRoutes(ctx.state, p, card.type)) {
        const res = checkRoute(ctx.state, p, card.type, route);
        if ('sources' in res) take(res.sources);
      }
    } else if (def.kind === 'zeppelin') {
      for (const tiles of enumerateFlights(ctx.state, p, card.type)) {
        const res = checkFlight(ctx.state, p, card.type, tiles);
        if ('sources' in res) take(res.sources);
      }
    }
    return best;
  });
}

export function capacityOf(ctx: Ctx, p: PlayerState, cards: Card[]): Capacity {
  const cap: Capacity = { goods: zeroGoods(), foodFlex: 0, drinkFlex: 0 };
  for (const c of cards) {
    const d = EMPLOYEES[c.type];
    if (d.produces) {
      if (d.produces.food === 'choice') cap.foodFlex += d.produces.amount;
      else cap.goods[d.produces.food] += d.produces.amount;
    }
    if (d.buyer?.kind === 'errand') cap.drinkFlex += hasMilestone(p, 'first_errand_boy') ? 2 : 1;
    else if (d.buyer) {
      const g = buyerDrinks(ctx, p, c);
      for (const dr of DRINK_LIST) cap.goods[dr] += g[dr];
    }
  }
  return cap;
}

/** Can this chain (with the cards it owns) make the good at all? */
export function canMake(cap: Capacity, g: Good): boolean {
  return cap.goods[g] > 0 || (isFood(g) ? cap.foodFlex > 0 : cap.drinkFlex > 0);
}

export function amountOf(cap: Capacity, g: Good): number {
  return cap.goods[g] + (isFood(g) ? cap.foodFlex : cap.drinkFlex);
}

/** Capacity from every card a player owns (at work or not): what they could make next turn. */
export function ownedCapacity(ctx: Ctx, p: PlayerState): Capacity {
  return cached(ctx, `oc:${p.id}`, () => capacityOf(ctx, p, p.cards));
}

// ---------------------------------------------------------------- dinnertime estimate

/** Has this player already finished working this turn (so their goods are final)? */
function doneWorking(state: GameState, p: PlayerState): boolean {
  if (state.phase !== 'working' || !state.working) return state.phase !== 'restructuring' && state.phase !== 'order_of_business';
  const order = state.turnOrder;
  return order.indexOf(p.id) < order.indexOf(state.working.player);
}

/** A rival's goods at dinner, guessing they make the most they can if they have not worked yet. */
function rivalGoods(ctx: Ctx, p: PlayerState): GoodCounts {
  return cached(ctx, `rg:${p.id}`, () => {
    const g = { ...p.goods };
    if (doneWorking(ctx.state, p)) return g;
    const cap = capacityOf(ctx, p, atWork(p));
    for (const x of GOODS) g[x] += cap.goods[x] + (isFood(x) ? cap.foodFlex : cap.drinkFlex);
    return g;
  });
}

export interface DinnerEstimate {
  income: number;
  /** House ids we expect to sell to. */
  houses: number[];
}

/** Walk the houses in serving order and see who sells what, with our goods set to `mine`. */
export function estimateDinner(ctx: Ctx, mine: GoodCounts, state: GameState = ctx.state): DinnerEstimate {
  const goods = new Map<string, GoodCounts>();
  goods.set(ctx.me.id, { ...mine });
  for (const r of ctx.rivals) goods.set(r.id, { ...rivalGoods(ctx, r) });
  const houses = [...state.map.houses].filter((h) => h.demand.length).sort((a, b) => a.number - b.number);
  let income = 0;
  const sold: number[] = [];
  for (const h of houses) {
    const need = zeroGoods();
    for (const g of h.demand) need[g]++;
    for (const cand of ranking(ctx, h)) {
      const have = goods.get(cand.player);
      if (!have || GOODS.some((g) => have[g] < need[g])) continue;
      for (const g of GOODS) have[g] -= need[g];
      if (cand.player === ctx.me.id) {
        for (const g of GOODS) if (need[g]) income += need[g] * (cand.price * (h.garden ? 2 : 1) + milestoneBonus(ctx.me, g));
        sold.push(h.id);
      }
      break;
    }
  }
  return { income, houses: sold };
}

// ---------------------------------------------------------------- contests

/** Could this rival make every good the house wants, in the amounts it wants? */
export function rivalCanServe(ctx: Ctx, r: PlayerState, goods: Good[]): boolean {
  const cap = ownedCapacity(ctx, r);
  const need = zeroGoods();
  for (const g of goods) need[g]++;
  let food = 0;
  let drink = 0;
  for (const g of GOODS) {
    if (!need[g]) continue;
    const extra = Math.max(0, need[g] - cap.goods[g] - r.goods[g]);
    if (isFood(g)) food += extra;
    else drink += extra;
  }
  return food <= cap.foodFlex && drink <= cap.drinkFlex;
}

/**
 * How likely we are to win a house whose demand is `goods` (0..1), judged on price + distance
 * against rivals who could make those goods. Easy bots only look at their own distance.
 */
/**
 * A rival's unit price. While structures are hidden we assume they field the same price cutters
 * as last turn (read from the log), which is what they usually do.
 */
export function rivalPrice(ctx: Ctx, r: PlayerState): number {
  if (ctx.state.phase !== 'restructuring') return unitPrice(ctx.state, r);
  return cached(ctx, `rp:${r.id}`, () => {
    let price = ctx.state.basePrice - (hasMilestone(r, 'first_lower_prices') ? 1 : 0);
    const last = [...ctx.state.log].reverse().find((e) => e.type === 'structureRevealed' && e.player === r.id && (e.turn as number) === ctx.state.turn - 1);
    const ids = new Set(((last?.structure as { cardId: string }[]) ?? []).map((x) => x.cardId));
    for (const c of r.cards) if (ids.has(c.id)) price += EMPLOYEES[c.type].priceModifier ?? 0;
    return price;
  });
}

/** Our unit price with `cut` dollars of price cutters at work (and nothing else changing price). */
export function priceWithCut(ctx: Ctx, cut: number): number {
  return ctx.state.basePrice - (hasMilestone(ctx.me, 'first_lower_prices') ? 1 : 0) - cut;
}

/**
 * How likely we are to win a house whose demand is `goods` (0..1), judged on price + distance
 * against rivals who could make those goods. Easy bots only look at their own distance.
 */
export function winChance(ctx: Ctx, house: House, goods: Good[], myPrice = unitPrice(ctx.state, ctx.me)): number {
  const myDist = playerDistance(ctx, ctx.me, house);
  if (myDist === Infinity) return 0;
  const myScore = myPrice + myDist - (hasMilestone(ctx.me, 'ketchup') ? 1 : 0);
  if (!ctx.level.readsRivals) return myDist <= 1 ? 0.8 : myDist <= 3 ? 0.5 : 0.2;
  let best = Infinity;
  let bestCan = 1;
  for (const r of ctx.rivals) {
    const d = playerDistance(ctx, r, house);
    if (d === Infinity) continue;
    const can = rivalCanServe(ctx, r, goods) ? 1 : 0.3;
    const s = rivalPrice(ctx, r) + d - (hasMilestone(r, 'ketchup') ? 1 : 0);
    if (s < best || (s === best && can > bestCan)) {
      best = s;
      bestCan = can;
    }
  }
  if (best === Infinity) return 1;
  const gap = best - myScore; // positive: we are cheaper
  let p: number;
  if (gap >= 2) p = 1;
  else if (gap === 1) p = 0.9;
  else if (gap === 0) p = ctx.state.turnOrder.indexOf(ctx.me.id) === 0 ? 0.6 : 0.45;
  else if (gap === -1) p = 0.2;
  else if (gap === -2) p = 0.08;
  else p = 0.02;
  return 1 - (1 - p) * bestCan;
}

/**
 * Expected sales per turn at a given price cut, over houses with demand near us plus the houses
 * our campaigns keep feeding. Used to decide how many pricing / discount managers to field.
 */
export function salesAtCut(ctx: Ctx, cut: number): number {
  const price = priceWithCut(ctx, cut);
  const fed = new Map<number, number>();
  for (const c of ctx.state.campaigns) {
    if (c.owner !== ctx.me.id) continue;
    for (const h of housesReached(ctx.state, c)) fed.set(h.id, (fed.get(h.id) ?? 0) + 1);
  }
  let total = 0;
  for (const { house } of myHouses(ctx, 5)) {
    const units = house.demand.length + (fed.get(house.id) ?? 0);
    if (!units) continue;
    const goods = house.demand.length ? house.demand : [ctx.state.campaigns.find((c) => c.owner === ctx.me.id && housesReached(ctx.state, c).some((h) => h.id === house.id))!.good];
    const unit = Math.max(0, price) * (house.garden ? 2 : 1) + 3;
    total += winChance(ctx, house, goods, price) * Math.min(units, 3) * unit;
  }
  return total;
}

/** Best number of pricing managers and discount managers to field, from what we have. */
export function bestPriceCut(ctx: Ctx, pricing: number, discount: number): { k: number; j: number; value: number } {
  return cached(ctx, `cut:${pricing}:${discount}`, () => {
    let best = { k: 0, j: 0, value: -Infinity };
    const war = ctx.persona.priceWar;
    for (let j = 0; j <= discount; j++)
      for (let k = 0; k <= pricing; k++) {
        if (priceWithCut(ctx, k + 3 * j) < 4) continue; // no race to the bottom
        let v = salesAtCut(ctx, k + 3 * j);
        // Personality: price warriors weigh the houses they win more than the dollars they give up.
        v += (v - salesAtCut(ctx, 0)) * (war - 1);
        if (k + j > 0 && ctx.state.variant === 'standard' && !ctx.state.milestonesGone.includes('first_lower_prices') && !hasMilestone(ctx.me, 'first_lower_prices')) v += 7;
        v -= j * 0.5 + k * 0.1;
        if (v > best.value + 1e-9) best = { k, j, value: v };
      }
    return best;
  });
}

/** Houses we can reach, with our distance. */
export function myHouses(ctx: Ctx, maxDist = 6): { house: House; dist: number }[] {
  return cached(ctx, 'myHouses', () =>
    ctx.state.map.houses
      .map((house) => ({ house, dist: playerDistance(ctx, ctx.me, house) }))
      .filter((x) => x.dist <= maxDist),
  );
}

/**
 * Houses where a rival's price + distance is within `margin` of ours (price war pressure).
 * Positive = contested houses where we are behind or level and a price cut would help.
 */
export function pricePressure(ctx: Ctx): { behind: number; ahead: number; contested: number } {
  return cached(ctx, 'pressure', () => {
    let behind = 0;
    let ahead = 0;
    let contested = 0;
    for (const { house } of myHouses(ctx, 4)) {
      const rk = ranking(ctx, house);
      if (rk.length < 2) continue;
      const mine = rk.find((c) => c.player === ctx.me.id);
      if (!mine) continue;
      const weight = house.demand.length ? 1 + house.demand.length * 0.5 : 0.4;
      const bestOther = rk.find((c) => c.player !== ctx.me.id)!;
      const gap = bestOther.score - mine.score;
      if (gap <= 0 && gap >= -3) {
        behind += weight;
        contested++;
      } else if (gap > 0) ahead += weight;
    }
    return { behind, ahead, contested };
  });
}

/** Demand in our area for each good, weighted by how likely we are to win it. */
export function demandNearMe(ctx: Ctx): GoodCounts {
  return cached(ctx, 'demandNear', () => {
    const out = zeroGoods();
    for (const { house } of myHouses(ctx, 5)) {
      if (!house.demand.length) continue;
      // Even a house we would rather not fight for is worth supplying when it is close.
      const w = Math.max(winChance(ctx, house, house.demand), playerDistance(ctx, ctx.me, house) <= 2 ? 0.3 : 0);
      for (const g of house.demand) out[g] += w;
    }
    return out;
  });
}

/** Demand our running campaigns will keep adding (per turn), by good. */
export function myCampaignGoods(ctx: Ctx): GoodCounts {
  const out = zeroGoods();
  for (const c of ctx.state.campaigns) if (c.owner === ctx.me.id) out[c.good] += c.type === 'radio' ? 3 : 1.5;
  return out;
}

/** Recent income per turn for a player, from the log (sales, tips, CFO). */
export function recentIncome(state: GameState, playerId: string): number {
  const turns = new Map<number, number>();
  for (const e of state.log) {
    if (e.type !== 'income' || e.player !== playerId) continue;
    const t = e.turn as number;
    if (t < state.turn - 2) continue;
    turns.set(t, (turns.get(t) ?? 0) + (e.amount as number));
  }
  if (!turns.size) return 0;
  return [...turns.values()].reduce((a, b) => a + b, 0) / Math.max(1, Math.min(2, state.turn - 1));
}

/** Rough count of turns left: the bank shrinks by what everyone earns. */
export function turnsLeft(ctx: Ctx): number {
  const s = ctx.state;
  if (s.variant === 'introductory' && s.bankBreaks >= 1) return 0;
  const earning = s.players.reduce((n, p) => n + Math.max(0, recentIncome(s, p.id)), 0);
  let money = s.bank;
  if (!s.reserveRevealed && s.variant === 'standard') money += s.players.length * 200;
  if (earning < 10) return 8;
  return Math.max(0, Math.min(10, money / earning));
}
