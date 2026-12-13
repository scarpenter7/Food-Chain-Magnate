// Phase flow and the automatic phases (dinnertime, marketing) plus restructuring, order of
// business, payday and cleanup resolution.

import { EMPLOYEES, isManager, MOVIE_STARS } from './data/employees.js';
import { moduleOn } from './data/expansion.js';
import { FREEZER_CAPACITY, GARDEN_HOUSE_DEMAND_LIMIT, HOUSE_DEMAND_LIMIT, marketingTile } from './data/components.js';
import { blockOf, costInto, entranceCells, houseSquares, key, orthNeighbors, roadDistances, tileOf } from './map.js';
import {
  atWork,
  bankPays,
  cfoActive,
  claimMilestone,
  countAtWork,
  emptyGoods,
  hasDriveIn,
  hasMilestone,
  hasMilestoneSinceEarlierTurn,
  log,
  milestoneBonus,
  player as getPlayer,
  playerPaysBank,
  salaryDue,
  totalGoods,
  unitPrice,
  waitressPay,
} from './state.js';
import { startWorkingFor } from './working.js';
import { GOODS } from './types.js';
import type { Campaign, GameEvent, GameState, Good, GoodCounts, House, MilestoneId, PlayerState, Pos, StructureSlot } from './types.js';

export function activePlayers(state: GameState): PlayerState[] {
  return state.turnOrder.map((id) => getPlayer(state, id)).filter((p) => !p.bankrupt);
}

// ---------------------------------------------------------------- turn start

export function startTurn(state: GameState): void {
  state.turn++;
  if (state.nextCeoSlots !== null) {
    state.ceoSlots = state.nextCeoSlots;
    state.nextCeoSlots = null;
  }
  state.phase = 'restructuring';
  state.recruitsUsed = {};
  log(state, { type: 'turnStart', turn: state.turn, ceoSlots: state.ceoSlots });
  for (const p of state.players) {
    p.structure = [];
    p.beach = [];
    p.pendingStructure = null;
    p.overflowed = false;
  }
  const deciders = activePlayers(state).filter((p) => p.cards.some((c) => c.type !== 'ceo'));
  if (state.turn === 1 || deciders.length === 0) {
    // Only the CEO can be played.
    for (const p of state.players) p.pendingStructure = [];
    revealStructures(state);
    return;
  }
  for (const p of activePlayers(state)) if (!p.cards.some((c) => c.type !== 'ceo')) p.pendingStructure = [];
  state.waitingFor = deciders.map((p) => p.id);
}

// ---------------------------------------------------------------- phase 1: restructuring

/** Structural validity (not capacity): returns an error or null. */
export function structureError(p: PlayerState, structure: StructureSlot[]): string | null {
  const ids = new Set<string>();
  for (const s of structure) {
    const card = p.cards.find((c) => c.id === s.cardId);
    if (!card) return `You do not have card ${s.cardId} in hand`;
    if (card.type === 'ceo') return 'The CEO is always at work; do not list it';
    if (ids.has(s.cardId)) return `Card ${s.cardId} listed twice`;
    ids.add(s.cardId);
  }
  for (const s of structure) {
    const card = p.cards.find((c) => c.id === s.cardId)!;
    if (s.parent === 'ceo') continue;
    if (isManager(card.type)) return 'Managers can only report to the CEO';
    const parent = structure.find((x) => x.cardId === s.parent);
    const parentCard = p.cards.find((c) => c.id === s.parent);
    if (!parent || !parentCard) return `Card ${s.cardId} reports to someone who is not at work`;
    if (!isManager(parentCard.type)) return `${EMPLOYEES[parentCard.type].name} has no slots`;
  }
  return null;
}

export function structureOverflows(state: GameState, p: PlayerState, structure: StructureSlot[]): boolean {
  if (structure.filter((s) => s.parent === 'ceo').length > state.ceoSlots) return true;
  for (const s of structure) {
    const card = p.cards.find((c) => c.id === s.cardId)!;
    if (!isManager(card.type)) continue;
    if (structure.filter((x) => x.parent === s.cardId).length > EMPLOYEES[card.type].slots!) return true;
  }
  return false;
}

export function revealStructures(state: GameState): void {
  for (const p of state.players) {
    const pending = p.pendingStructure ?? [];
    if (structureOverflows(state, p, pending)) {
      p.overflowed = true;
      p.structure = [];
      log(state, { type: 'overflow', player: p.id });
    } else {
      p.structure = pending.map((s) => ({ ...s }));
    }
    const working = new Set(p.structure.map((s) => s.cardId));
    p.beach = p.cards.filter((c) => c.type !== 'ceo' && !working.has(c.id)).map((c) => c.id);
    p.pendingStructure = null;
    log(state, { type: 'structureRevealed', player: p.id, structure: p.structure, beach: p.beach });
    // "played" milestones
    if (countAtWork(p, 'errand_boy')) claimMilestone(state, p, 'first_errand_boy');
    if (countAtWork(p, 'cart_operator')) claimMilestone(state, p, 'first_cart_operator');
    if (countAtWork(p, 'waitress')) claimMilestone(state, p, 'first_waitress');
    if (countAtWork(p, 'pricing_manager') || countAtWork(p, 'discount_manager')) claimMilestone(state, p, 'first_lower_prices');
  }
  state.waitingFor = [];
  startOrderOfBusiness(state);
}

// ---------------------------------------------------------------- phase 2: order of business

export function openSlots(state: GameState, p: PlayerState): number {
  let open = state.ceoSlots - p.structure.filter((s) => s.parent === 'ceo').length;
  for (const s of p.structure) {
    const card = p.cards.find((c) => c.id === s.cardId);
    if (!card || !isManager(card.type)) continue;
    open += EMPLOYEES[card.type].slots! - p.structure.filter((x) => x.parent === s.cardId).length;
  }
  if (hasMilestone(p, 'first_airplane')) open += 2;
  return Math.max(0, open);
}

/** Best movie star at work (1 = B), or Infinity. */
export function starRank(p: PlayerState): number {
  const ranks = atWork(p).filter((c) => MOVIE_STARS.includes(c.type)).map((c) => EMPLOYEES[c.type].starRank!);
  return ranks.length ? Math.min(...ranks) : Infinity;
}

export function startOrderOfBusiness(state: GameState): void {
  state.phase = 'order_of_business';
  const prev = state.turnOrder;
  const slots = new Map(state.players.map((p) => [p.id, openSlots(state, p)]));
  const queue = [...prev].sort((a, b) => {
    const pa = getPlayer(state, a);
    const pb = getPlayer(state, b);
    if (pa.bankrupt !== pb.bankrupt) return pa.bankrupt ? 1 : -1;
    // Movie Stars: a chain with a movie star at work chooses before everyone else (B, then C, then D).
    const sa = starRank(pa);
    const sb = starRank(pb);
    if (sa !== sb) return sa - sb;
    return slots.get(b)! - slots.get(a)! || prev.indexOf(a) - prev.indexOf(b);
  });
  state.orderQueue = queue;
  state.orderChoices = prev.map(() => null);
  log(state, { type: 'orderOfBusiness', openSlots: Object.fromEntries(slots), chooseOrder: queue });
  autoChooseOrder(state);
}

/** Bankrupt players, and the last chooser, take what is left. */
function autoChooseOrder(state: GameState): void {
  while (state.orderQueue.length) {
    const id = state.orderQueue[0];
    const free = state.orderChoices.map((c, i) => (c === null ? i : -1)).filter((i) => i >= 0);
    if (!getPlayer(state, id).bankrupt && free.length > 1) return;
    chooseOrder(state, id, getPlayer(state, id).bankrupt ? free[free.length - 1] : free[0]);
  }
}

export function chooseOrder(state: GameState, id: string, position: number): void {
  recordOrderChoice(state, id, position);
  finishOrderChoice(state);
}

/** The player takes a spot; play does not pass on until finishOrderChoice. */
export function recordOrderChoice(state: GameState, id: string, position: number): void {
  state.orderChoices[position] = id;
  log(state, { type: 'chooseTurnOrder', player: id, position });
}

export function finishOrderChoice(state: GameState): void {
  state.orderQueue.shift();
  if (state.orderQueue.length === 0) {
    state.turnOrder = state.orderChoices as string[];
    startWorking(state);
  } else autoChooseOrder(state);
}

// ---------------------------------------------------------------- phase 3

export function startWorking(state: GameState): void {
  state.phase = 'working';
  const first = activePlayers(state)[0];
  if (!first) return startDinnertime(state);
  startWorkingFor(state, first.id);
}

export function finishWorkingFor(state: GameState): void {
  const order = activePlayers(state).map((p) => p.id);
  const idx = order.indexOf(state.working!.player);
  state.working = null;
  if (idx + 1 < order.length) startWorkingFor(state, order[idx + 1]);
  else startDinnertime(state);
}

// ---------------------------------------------------------------- phase 4: dinnertime

export interface SaleCandidate {
  player: string;
  price: number;
  distance: number;
  /** What the house compares: unit price + distance (minus module bonuses such as Ketchup). */
  score: number;
  waitresses: number;
  /** Movie Stars module: 1 = B, 2 = C, 3 = D, Infinity = none. */
  star: number;
}

export function demandCounts(goods: Good[]): Record<Good, number> {
  const c = emptyGoods();
  for (const g of goods) c[g]++;
  return c;
}

/** Chains that could serve a house right now, best first. With ignoreStock, every chain with a restaurant the house
 *  can reach, as if each had the whole order in stock. */
export function rankChainsForHouse(state: GameState, house: House, opts: { ignoreStock?: boolean } = {}): SaleCandidate[] {
  const need = demandCounts(house.demand);
  const dist = roadDistances(state.map, houseSquares(house));
  const out: SaleCandidate[] = [];
  for (const p of activePlayers(state)) {
    if (!opts.ignoreStock && GOODS.some((g) => p.goods[g] < need[g])) continue;
    const near = nearestRestaurant(state, p, dist);
    if (!near) continue;
    const best = near.distance;
    const price = unitPrice(state, p);
    const ketchup = hasMilestone(p, 'ketchup') ? 1 : 0;
    out.push({ player: p.id, price, distance: best, score: price + best - ketchup, waitresses: countAtWork(p, 'waitress'), star: starRank(p) });
  }
  const order = state.turnOrder;
  out.sort((a, b) => a.score - b.score || a.star - b.star || b.waitresses - a.waitresses || order.indexOf(a.player) - order.indexOf(b.player));
  return out;
}

/** A chain's open restaurant nearest a house (by the distances from that house), with the entrance that counts. */
function nearestRestaurant(state: GameState, p: PlayerState, dist: ReturnType<typeof roadDistances>): { restaurant: string; entrance: Pos; distance: number } | null {
  const drive = hasDriveIn(p);
  let best: { restaurant: string; entrance: Pos; distance: number } | null = null;
  for (const r of state.restaurants) {
    if (r.owner !== p.id || r.status !== 'open') continue;
    for (const e of entranceCells(r, drive)) {
      const d = costInto(state.map, dist, e);
      if (d < (best?.distance ?? Infinity)) best = { restaurant: r.id, entrance: e, distance: d };
    }
  }
  return best;
}

export interface NearestRestaurant {
  house: number;
  number: number;
  /** Road distance (tile borders crossed, as dinnertime counts it) to the nearest open restaurant; null: none reachable. */
  distance: number | null;
  /** Every chain with an open restaurant at that distance (more than one on a tie), with its restaurant and entrance. */
  nearest: { player: string; restaurant: string; entrance: Pos }[];
}

/** For every house, the open restaurant it is nearest by road, measured as dinnertime measures distance. Price and
 *  stock play no part (forecastDinnertime is for who would actually sell). */
export function nearestRestaurants(state: GameState): NearestRestaurant[] {
  return state.map.houses.map((h) => {
    const dist = roadDistances(state.map, houseSquares(h));
    const near = activePlayers(state).map((p) => ({ p, n: nearestRestaurant(state, p, dist) })).filter((x) => x.n && x.n.distance !== Infinity);
    const best = near.length ? Math.min(...near.map((x) => x.n!.distance)) : null;
    return {
      house: h.id, number: h.number, distance: best,
      nearest: best === null ? [] : near.filter((x) => x.n!.distance === best).map((x) => ({ player: x.p.id, restaurant: x.n!.restaurant, entrance: x.n!.entrance })),
    };
  });
}

export interface DinnerForecast {
  house: number;
  /** The house's printed number: houses buy in this order. */
  number: number;
  /** Who sells to it, or null when no chain can serve the whole order. */
  player: string | null;
  /** The seller's restaurant nearest the house, and the entrance the distance is counted to. */
  restaurant: string | null;
  entrance: Pos | null;
  price: number;
  distance: number;
  income: number;
}

/**
 * What dinnertime would do if it started now: every house with demand, in the order houses buy, and who would sell
 * to it. Dinnertime itself is played out on a copy, so stock runs out house by house exactly as it would. A query
 * for the UI and the AI: the state passed in is not changed. Pass the full state, not a player's view: a bank break
 * during dinner turns the reserve cards over, which a view hides.
 */
export function forecastDinnertime(state: GameState): DinnerForecast[] {
  const s: GameState = structuredClone(state);
  const from = s.log.length;
  startDinnertime(s);
  const out: DinnerForecast[] = [];
  for (const e of s.log.slice(from)) {
    if (e.type !== 'sale' && e.type !== 'noSale') continue;
    const house = state.map.houses.find((h) => h.id === e.house)!;
    if (e.type === 'noSale') { out.push({ house: house.id, number: house.number, player: null, restaurant: null, entrance: null, price: 0, distance: 0, income: 0 }); continue; }
    const near = nearestRestaurant(state, getPlayer(state, e.player as string), roadDistances(state.map, houseSquares(house)));
    out.push({ house: house.id, number: house.number, player: e.player as string, restaurant: near?.restaurant ?? null, entrance: near?.entrance ?? null, price: e.price as number, distance: e.distance as number, income: e.income as number });
  }
  return out;
}

/**
 * The events dinnertime would log if it started now (sales, houses left unserved, tips, CFO bonuses, a bank break),
 * played out on a copy. Empty once dinner is over for this turn. Pass the full state, not a player's view.
 */
export function forecastDinnerEvents(state: GameState): GameEvent[] {
  if (!['restructuring', 'order_of_business', 'working', 'dinnertime'].includes(state.phase)) return [];
  const s: GameState = structuredClone(state);
  const from = s.log.length;
  startDinnertime(s);
  return s.log.slice(from);
}

export interface PaydayForecast {
  /** What the chain would earn at dinner (sales, tips, CFO), if dinner started now. */
  income: number;
  /** Its cash at payday, before salaries. */
  cash: number;
  /** Salaries as payday counts them (salaryDue): before discounts, the discounts, and what is owed. */
  gross: number;
  discount: number;
  due: number;
  /** Stock left unsold after dinner: thrown away at cleanup, except what a freezer keeps. */
  leftover: GoodCounts;
}

/**
 * Where a chain would stand at the next payday if dinner started now: its cash, the salaries it would owe and the
 * stock it would have left. Dinner is played out on a copy (as in forecastDinnertime). Null when no payday lies
 * ahead this turn, or when the game would end at this dinner. Pass the full state, not a player's view.
 */
export function forecastPayday(state: GameState, playerId: string): PaydayForecast | null {
  const before = ['restructuring', 'order_of_business', 'working', 'dinnertime'].includes(state.phase);
  if (!before && state.phase !== 'payday') return null;
  if (state.variant === 'introductory') return null;
  const s: GameState = structuredClone(state);
  const cash0 = getPlayer(s, playerId).cash;
  if (before) startDinnertime(s);
  if (s.phase !== 'payday') return null;
  const p = getPlayer(s, playerId);
  const { gross, discount, due } = salaryDue(s, p);
  return { income: p.cash - cash0, cash: p.cash, gross, discount, due, leftover: { ...p.goods } };
}

/** What a chain is paid for serving a house's whole order at a unit price: price × items (doubled by a garden), the
 *  "First … marketed" bonuses, and $10 per fry chef at work. */
function saleParts(p: PlayerState, house: House, price: number) {
  const need = demandCounts(house.demand);
  let base = 0;
  let bonus = 0;
  for (const g of GOODS) {
    if (!need[g]) continue;
    base += need[g] * price * (house.garden ? 2 : 1);
    bonus += need[g] * milestoneBonus(p, g);
  }
  // Fry Chefs: $10 per house served, per fry chef at work.
  const fryChefs = 10 * countAtWork(p, 'fry_chef');
  return { need, base, bonus, fryChefs, income: base + bonus + fryChefs };
}

export interface ContestForecast {
  house: number;
  number: number;
  /** What the house wants. */
  demand: GoodCounts;
  /** Every chain the house can reach, best first, as if each had the whole order in stock (rankChainsForHouse). */
  ranked: SaleCandidate[];
  /** The winner's nearest restaurant and the entrance the distance counts to, and what it would be paid. */
  restaurant: string | null;
  entrance: Pos | null;
  income: number;
  base: number;
  bonus: number;
  fryChefs: number;
}

/**
 * Who each house with demand would buy from if every chain had plenty of stock: price + distance alone decide (with
 * the usual tie-breaks). Houses in buying order. Unlike forecastDinnertime nothing runs out, so a chain can win any
 * number of houses. A query: the state is not changed.
 */
export function forecastContests(state: GameState): ContestForecast[] {
  const out: ContestForecast[] = [];
  for (const house of [...state.map.houses].sort((a, b) => a.number - b.number)) {
    if (!house.demand.length) continue;
    const ranked = rankChainsForHouse(state, house, { ignoreStock: true });
    const win = ranked[0];
    const p = win ? getPlayer(state, win.player) : null;
    const near = p ? nearestRestaurant(state, p, roadDistances(state.map, houseSquares(house))) : null;
    const parts = p ? saleParts(p, house, win.price) : { base: 0, bonus: 0, fryChefs: 0, income: 0 };
    out.push({ house: house.id, number: house.number, demand: demandCounts(house.demand), ranked, restaurant: near?.restaurant ?? null, entrance: near?.entrance ?? null,
      income: parts.income, base: parts.base, bonus: parts.bonus, fryChefs: parts.fryChefs });
  }
  return out;
}

export function startDinnertime(state: GameState): void {
  state.phase = 'dinnertime';
  const earned = new Map<string, number>(state.players.map((p) => [p.id, 0]));
  const ketchupOwed = new Set<string>();
  const houses = [...state.map.houses].sort((a, b) => a.number - b.number);
  for (const house of houses) {
    if (!house.demand.length) continue;
    const ranked = rankChainsForHouse(state, house);
    // for a replay of dinner: every chain the house could reach, best first, and whether it had the whole order
    const stocked = new Set(ranked.map((x) => x.player));
    const contenders = rankChainsForHouse(state, house, { ignoreStock: true })
      .map((x) => ({ player: x.player, price: x.price, distance: x.distance, score: x.score, stocked: stocked.has(x.player) }));
    if (!ranked.length) {
      log(state, { type: 'noSale', house: house.id, number: house.number, demand: demandCounts(house.demand), contenders });
      continue;
    }
    const win = ranked[0];
    const p = getPlayer(state, win.player);
    // the parts are logged too, so a page can say how the money was made
    const { need, base, bonus, fryChefs, income } = saleParts(p, house, win.price);
    for (const g of GOODS) p.goods[g] -= need[g];
    const near = nearestRestaurant(state, p, roadDistances(state.map, houseSquares(house)));
    log(state, { type: 'sale', house: house.id, number: house.number, player: p.id, goods: need, price: win.price, distance: win.distance, garden: !!house.garden, income, base, bonus, fryChefs,
      score: win.score, restaurant: near?.restaurant ?? null, entrance: near?.entrance ?? null, contenders });
    // Ketchup: chains whose campaigns created this demand, when someone else sells it.
    for (const owner of house.demandOwners ?? []) if (owner !== p.id) ketchupOwed.add(owner);
    house.demand = [];
    house.demandOwners = [];
    bankPays(state, p, income, 'sale');
    earned.set(p.id, earned.get(p.id)! + income);
  }
  for (const p of activePlayers(state)) {
    const w = countAtWork(p, 'waitress');
    if (w) {
      const tips = w * waitressPay(p);
      bankPays(state, p, tips, 'waitresses');
      earned.set(p.id, earned.get(p.id)! + tips);
    }
    if (cfoActive(state, p)) {
      const e = earned.get(p.id)!;
      const bonus = Math.ceil(e / 2);
      if (bonus !== 0) bankPays(state, p, bonus, 'cfo');
    }
  }
  for (const p of activePlayers(state)) {
    if (p.cash < 0) {
      p.bankrupt = true;
      log(state, { type: 'bankrupt', player: p.id });
    }
  }
  for (const p of activePlayers(state)) if (p.cash >= 100) claimMilestone(state, p, 'first_cash_100');
  if (moduleOn(state.content, 'ketchup')) {
    for (const id of ketchupOwed) {
      const p = getPlayer(state, id);
      if (hasMilestone(p, 'ketchup')) continue;
      p.milestones.push('ketchup');
      p.milestoneTurns.ketchup = state.turn;
      log(state, { type: 'milestone', player: p.id, milestone: 'ketchup' });
    }
  }
  if (state.gameEndTriggered) return endGame(state);
  startPayday(state);
}

// ---------------------------------------------------------------- phase 5: payday

export function startPayday(state: GameState): void {
  state.phase = 'payday';
  if (state.variant === 'introductory') return startMarketing(state);
  // A player with "First to have $100" may not keep a CFO.
  for (const p of activePlayers(state)) {
    if (!hasMilestone(p, 'first_cash_100')) continue;
    for (const c of p.cards.filter((x) => x.type === 'cfo')) fireCard(state, p, c.id, 'first_cash_100');
  }
  state.waitingFor = activePlayers(state).map((p) => p.id);
}

export function fireCard(state: GameState, p: PlayerState, cardId: string, reason: string): void {
  const card = p.cards.find((c) => c.id === cardId) ?? p.busy.find((c) => c.id === cardId);
  if (!card) return;
  p.cards = p.cards.filter((c) => c.id !== cardId);
  p.busy = p.busy.filter((c) => c.id !== cardId);
  p.beach = p.beach.filter((c) => c !== cardId);
  p.structure = p.structure.filter((s) => s.cardId !== cardId);
  state.supply[card.type]++;
  log(state, { type: 'fire', player: p.id, card: cardId, employee: card.type, reason });
}

/** Returns an error if this firing choice leaves the player unable to pay while they could still fire someone. */
export function paydayError(state: GameState, p: PlayerState, fire: string[]): string | null {
  for (const id of fire) {
    const card = p.cards.find((c) => c.id === id);
    if (!card) return p.busy.some((c) => c.id === id) ? 'Busy marketeers cannot be fired' : `Unknown card ${id}`;
    if (card.type === 'ceo') return 'You cannot fire your CEO';
  }
  const { due } = salaryDue(state, p, fire);
  if (due > p.cash) {
    const firing = new Set(fire);
    const stillSalaried = p.cards.some((c) => !firing.has(c.id) && EMPLOYEES[c.type].salary);
    if (stillSalaried) return `You owe $${due} but have $${p.cash}: fire more employees`;
  }
  return null;
}

export function resolvePayday(state: GameState, p: PlayerState, fire: string[]): void {
  for (const id of fire) fireCard(state, p, id, 'fired');
  let { due } = salaryDue(state, p);
  // Unpaid busy marketeers leave last; their campaigns stay.
  while (due > p.cash) {
    const m = p.busy.find((c) => EMPLOYEES[c.type].salary && salaryDue(state, p).salaried.some((s) => s.id === c.id));
    if (!m) break;
    fireCard(state, p, m.id, 'unpaid');
    due = salaryDue(state, p).due;
  }
  due = Math.min(due, p.cash);
  if (due > 0) playerPaysBank(state, p, due, 'salaries');
  if (due >= 20) claimMilestone(state, p, 'first_salary_20');
}

// ---------------------------------------------------------------- phase 6: marketing

export function housesReached(state: GameState, c: Campaign): House[] {
  const map = state.map;
  const houses = map.houses;
  const touches = (h: House, set: Set<string>) => houseSquares(h).some((q) => set.has(key(q)));
  switch (c.type) {
    case 'billboard': {
      const adj = new Set<string>();
      for (const q of c.cells) for (const n of orthNeighbors(map, q)) adj.add(key(n.pos));
      return houses.filter((h) => touches(h, adj));
    }
    case 'mailbox': {
      const block = blockOf(map, c.cells);
      return houses.filter((h) => touches(h, block));
    }
    case 'airplane': {
      const a = c.airplane!;
      const size = marketingTile(c.number).size!;
      const vertical = a.side === 'N' || a.side === 'S'; // covers columns
      return houses.filter((h) => houseSquares(h).some((q) => {
        const v = vertical ? q.c : q.r;
        return v >= a.offset && v < a.offset + size;
      }));
    }
    case 'radio': {
      const tiles = c.cells.map(tileOf);
      return houses.filter((h) => houseSquares(h).some((q) => {
        const t = tileOf(q);
        return tiles.some((x) => Math.abs(x.tr - t.tr) <= 1 && Math.abs(x.tc - t.tc) <= 1);
      }));
    }
  }
}

export function startMarketing(state: GameState): void {
  state.phase = 'marketing';
  state.waitingFor = [];
  const campaigns = [...state.campaigns].sort((a, b) => a.number - b.number);
  // Mass Marketeers: every one at work (any chain) adds a whole extra marketing round.
  const rounds = 1 + (moduleOn(state.content, 'mass_marketeers') ? activePlayers(state).reduce((n, p) => n + countAtWork(p, 'mass_marketeer'), 0) : 0);
  for (let round = 1; round <= rounds; round++) {
    for (const c of campaigns) {
      const owner = getPlayer(state, c.owner);
      const perHouse = c.type === 'radio' && hasMilestone(owner, 'first_radio') ? 2 : 1;
      const reached = housesReached(state, c).sort((a, b) => a.number - b.number);
      const placed: { house: number; tokens: number }[] = [];
      const full: number[] = [];
      for (const h of reached) {
        const limit = h.garden ? GARDEN_HOUSE_DEMAND_LIMIT : HOUSE_DEMAND_LIMIT;
        const n = Math.min(perHouse, limit - h.demand.length);
        if (!h.demandOwners) h.demandOwners = [];
        for (let i = 0; i < n; i++) {
          h.demand.push(c.good);
          h.demandOwners.push(c.owner);
        }
        if (n > 0) placed.push({ house: h.id, tokens: n });
        else full.push(h.id);
      }
      // where the campaign stood (it may run out right after), and the houses it reached that were already full
      log(state, { type: 'marketing', campaign: c.number, player: c.owner, good: c.good, placed, round, kind: c.type, cells: c.cells, airplane: c.airplane ?? null, full });
    }
  }
  for (const c of campaigns) {
    if (c.eternal) continue;
    c.remaining--;
    if (c.remaining <= 0) endCampaign(state, c);
  }
  startCleanup(state);
}

export function endCampaign(state: GameState, c: Campaign): void {
  for (const q of c.cells) state.map.cells[q.r][q.c] = { kind: 'empty' };
  state.campaigns = state.campaigns.filter((x) => x.number !== c.number);
  const owner = getPlayer(state, c.owner);
  const m = owner.busy.find((x) => x.id === c.marketeerId);
  if (m) {
    owner.busy = owner.busy.filter((x) => x.id !== m.id);
    owner.cards.push(m);
  }
  log(state, { type: 'campaignEnded', campaign: c.number, player: c.owner });
}

// ---------------------------------------------------------------- phase 7: cleanup

export function canFreeze(state: GameState, p: PlayerState): boolean {
  return hasMilestoneSinceEarlierTurn(state, p, 'first_throw_away');
}

export function startCleanup(state: GameState): void {
  state.phase = 'cleanup';
  const waiting: string[] = [];
  for (const p of activePlayers(state)) {
    const total = totalGoods(p.goods);
    if (!total) continue;
    if (canFreeze(state, p)) {
      if (total > FREEZER_CAPACITY) waiting.push(p.id);
      continue;
    }
    discardAll(state, p);
  }
  state.waitingFor = waiting;
  if (!waiting.length) endTurn(state);
}

export function discardAll(state: GameState, p: PlayerState): void {
  const total = totalGoods(p.goods);
  log(state, { type: 'discard', player: p.id, goods: { ...p.goods } });
  p.goods = emptyGoods();
  if (total > 0 && !canFreeze(state, p)) claimMilestone(state, p, 'first_throw_away');
}

export function endTurn(state: GameState): void {
  for (const r of state.restaurants) if (r.status === 'coming_soon') r.status = 'open';
  for (const m of state.milestonesClaimedThisTurn) if (m !== 'ketchup' && !state.milestonesGone.includes(m)) state.milestonesGone.push(m);
  state.milestonesClaimedThisTurn = [];
  if (moduleOn(state.content, 'hard_choices')) {
    const expiring: MilestoneId[] =
      state.turn === 2 ? ['first_burger_marketed', 'first_pizza_marketed', 'first_drink_marketed', 'first_train'] : state.turn === 3 ? ['first_hire_3'] : [];
    for (const m of expiring) {
      if (state.milestonesGone.includes(m)) continue;
      state.milestonesGone.push(m);
      log(state, { type: 'milestoneExpired', milestone: m });
    }
  }
  log(state, { type: 'turnEnd', turn: state.turn });
  startTurn(state);
}

// ---------------------------------------------------------------- end of game

export function endGame(state: GameState): void {
  state.phase = 'game_over';
  state.waitingFor = [];
  state.working = null;
  const order = state.turnOrder;
  state.ranking = [...state.players]
    .sort((a, b) => b.cash - a.cash || order.indexOf(a.id) - order.indexOf(b.id))
    .map((p) => p.id);
  log(state, { type: 'gameOver', ranking: state.ranking, cash: Object.fromEntries(state.players.map((p) => [p.id, p.cash])) });
}

export { atWork };
