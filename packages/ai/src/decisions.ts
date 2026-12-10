// The bot's decisions, one function per kind of choice the engine asks for.

import {
  atWork,
  campaignCells,
  campaignPlacements,
  costInto,
  EMPLOYEES,
  entranceCells,
  getLegalActions,
  trainsInto,
  GOODS,
  hasMilestone,
  housesReached,
  isManager,
  marketingTile,
  milestoneBonus,
  newHouseCells,
  paydayError,
  playerEntrances,
  rankChainsForHouse,
  recruitCapacity,
  roadDistances,
  trainingActions,
  unitPrice,
  salaryDue,
} from '../../engine/src/index.js';
import type { Campaign } from '../../engine/src/index.js';
import type { Action, Card, Corner, EmployeeType, GameState, Good, GoodCounts, House, Pos, StructureSlot } from './engine-types.js';
import {
  canMake,
  capacityOf,
  type Ctx,
  demandNearMe,
  distanceFrom,
  estimateDinner,
  houseDistMap,
  bestPriceCut,
  isFood,
  myCampaignGoods,
  ownedCapacity,
  playerDistance,
  ranking,
  simulate,
  winChance,
  zeroGoods,
} from './analysis.js';
import { bookHire, openingFor } from './openings.js';
import { moveOptions } from './relocation.js';
import {
  canAffordSalaries,
  careerValue,
  countOwned,
  slotShortage,
  endgame,
  horizon,
  milestoneOpen,
  SALARY,
  value,
} from './values.js';

// ---------------------------------------------------------------- choosing with noise

interface Option<T> {
  item: T;
  score: number;
}

/** Best option, with this difficulty's noise and blunders. Null when nothing beats `min`. */
export function choose<T>(ctx: Ctx, options: Option<T>[], min = 0): T | null {
  const scored = options.map((o) => ({ ...o, score: o.score + (ctx.level.noise ? (ctx.rand() * 2 - 1) * ctx.level.noise : 0) }));
  const good = scored.filter((o) => o.score > min).sort((a, b) => b.score - a.score);
  if (!good.length) return null;
  if (ctx.level.blunder && ctx.rand() < ctx.level.blunder) {
    const pool = good.slice(0, Math.max(2, Math.ceil(good.length / 2)));
    return pool[Math.floor(ctx.rand() * pool.length)].item;
  }
  return good[0].item;
}

// ---------------------------------------------------------------- setup

const DIST_WEIGHT = [1, 0.75, 0.5, 0.3, 0.15, 0.05];
const distWeight = (d: number) => (d < DIST_WEIGHT.length ? DIST_WEIGHT[d] : 0);

/**
 * How good a restaurant entrance is: close to many houses ("location, location, location"),
 * especially houses no rival is closer to ("watch the rivals on your island"), with some drink
 * sources nearby for later cart operators and truck drivers.
 */
export function spotScore(ctx: Ctx, entrance: Pos, current: Pos[] = []): number {
  const s = ctx.state;
  let score = 0;
  for (const h of s.map.houses) {
    const d = distanceFrom(ctx, h, [entrance]);
    const now = current.length ? distanceFrom(ctx, h, current) : Infinity;
    if (d >= now) continue;
    let w = distWeight(d) - distWeight(now);
    if (w <= 0) continue;
    let rival = Infinity;
    for (const r of ctx.rivals) rival = Math.min(rival, playerDistance(ctx, r, h));
    if (rival < d) w *= 0.25;
    else if (rival === d) w *= 0.55;
    else if (rival === d + 1) w *= 0.85;
    if (h.garden) w *= 1.4;
    if (h.demand.length) w *= 1 + 0.3 * h.demand.length;
    score += w;
  }
  if (!current.length) {
    const fromHere = roadDistances(s.map, [entrance]);
    const kinds = new Set<string>();
    for (const src of s.map.drinks) {
      if (costInto(s.map, fromHere, src.pos) <= 2) {
        score += 0.12;
        kinds.add(src.drink);
      }
    }
    score += kinds.size * 0.15;
  }
  return score;
}

function entranceOf(topLeft: Pos, entrance: Corner): Pos {
  return entranceCells({ id: '', owner: '', topLeft, entrance, status: 'open' }, false)[0];
}

export function placeInitialRestaurant(ctx: Ctx): Action {
  const legal = getLegalActions(ctx.state, ctx.me.id);
  const spots = legal.filter((a): a is Extract<Action, { type: 'placeInitialRestaurant' }> => a.type === 'placeInitialRestaurant');
  const pick = choose(ctx, spots.map((a) => ({ item: a, score: spotScore(ctx, entranceOf(a.topLeft, a.entrance)) })), -1);
  return pick ?? legal[0];
}

export function chooseReserve(ctx: Ctx): Action {
  const legal = getLegalActions(ctx.state, ctx.me.id) as Extract<Action, { type: 'chooseReserve' }>[];
  const values = legal.map((a) => a.value);
  let want: number;
  if (ctx.state.content.modules.includes('reserve_prices')) want = ctx.persona.reservePrice;
  else {
    // Small sums favour fast sellers, large sums favour training (eriktwice).
    const o = openingFor(ctx);
    want = o === 'marketer' ? 100 : o === 'trainer' ? 300 : 200;
  }
  const value = values.includes(want) ? want : values[0];
  return { type: 'chooseReserve', player: ctx.me.id, value };
}

// ---------------------------------------------------------------- restructuring

/** Training step capacity we will have this turn (trainers in hand go to work). */
function trainingCapacity(ctx: Ctx): number {
  return ctx.me.cards.reduce((n, c) => n + (EMPLOYEES[c.type].trains ?? 0), 0);
}

/** Best gain from training this card one or more steps (within `steps`), and the target. */
export function trainingGain(ctx: Ctx, card: Card, steps: number): { gain: number; to: EmployeeType | null } {
  let best = { gain: -Infinity, to: null as EmployeeType | null };
  const s = ctx.state;
  const walk = (t: EmployeeType, depth: number) => {
    if (depth === 0) return;
    for (const next of trainsInto(s.content, t)) {
      if (s.supply[next] <= 0) continue;
      const g = trainDelta(ctx, card, next);
      if (g > best.gain) best = { gain: g, to: next };
      walk(next, depth - 1);
    }
  };
  walk(card.type, steps);
  if (best.to && EMPLOYEES[best.to].salary && !EMPLOYEES[card.type].salary && !canAffordSalaries(ctx, 1) && !milestoneOpen(s, 'first_train')) best.gain = -Infinity;
  return best;
}

/** What a card adds by working this turn, before we know what else works. */
export function workValue(ctx: Ctx, card: Card): number {
  if (isManager(card.type)) return 0.5;
  if (EMPLOYEES[card.type].marketing && !campaignTileFor(ctx, card.type)) return 0;
  return value(ctx, card.type);
}

function campaignTileFor(ctx: Ctx, t: EmployeeType): boolean {
  const used = new Set(ctx.state.campaigns.map((c) => c.number));
  return ctx.state.campaignTiles.some((n) => !used.has(n) && EMPLOYEES[t].marketing!.types.includes(marketingTile(n).type));
}

/** Goods we want to be able to make this turn: demand we can win plus our campaigns' houses. */
function productionNeed(ctx: Ctx): { food: number; drink: number; burger: number; pizza: number } {
  const demand = demandNearMe(ctx);
  const camp = myCampaignGoods(ctx);
  return {
    burger: demand.burger + camp.burger,
    pizza: demand.pizza + camp.pizza,
    food: demand.burger + demand.pizza + camp.burger + camp.pizza,
    drink: demand.beer + demand.lemonade + demand.soda + camp.beer + camp.lemonade + camp.soda,
  };
}

/**
 * Pick who works, one card at a time, each valued against the cards already picked: the third
 * kitchen trainee is worth less than the first, the fourth pricing manager nothing at all.
 */
function pickWorkers(ctx: Ctx, cards: Card[], room: number): { cards: Card[]; total: number } {
  const need = productionNeed(ctx);
  const pm = cards.filter((c) => c.type === 'pricing_manager').length;
  const dm = cards.filter((c) => c.type === 'discount_manager').length;
  const cut = pm + dm ? bestPriceCut(ctx, pm, dm) : { k: 0, j: 0, value: 0 };
  const cutGain = cut.k + cut.j ? Math.max(0.5, (cut.value - bestPriceCut(ctx, 0, 0).value) / (cut.k + cut.j)) : 0;
  const chosen: Card[] = [];
  let total = 0;
  let food = 0;
  let drink = 0;
  let marketeers = 0;
  let recruiters = 0;
  let pricing = 0;
  let discount = 0;
  const running = ctx.state.campaigns.filter((c) => c.owner === ctx.me.id && (c.eternal || c.remaining > 1)).length;
  const uv = 12;
  const marginal = (c: Card): number => {
    const d = EMPLOYEES[c.type];
    if (c.type === 'pricing_manager') return pricing < cut.k ? cutGain : -1;
    if (c.type === 'discount_manager') return discount < cut.j ? cutGain : -1;
    if (d.produces && c.type !== 'fry_chef') {
      const left = d.produces.food === 'choice' ? need.food - food : Math.min(need.food - food, need[d.produces.food as 'burger' | 'pizza']);
      const firstCook = food === 0 && need.food === 0 && running > 0 ? 0.5 : 0;
      let v = Math.min(d.produces.amount, Math.max(firstCook, left)) * uv;
      if (d.produces.food === 'choice' && (milestoneOpen(ctx.state, 'first_burger_produced') || milestoneOpen(ctx.state, 'first_pizza_produced'))) v += 6;
      return v + 0.2 - (d.salary ? 0 : 0);
    }
    if (d.buyer) {
      const amount = d.buyer.kind === 'errand' ? (hasMilestone(ctx.me, 'first_errand_boy') ? 2 : 1) : 3;
      let v = Math.min(amount, Math.max(drink === 0 && running > 0 ? 0.5 : 0, need.drink - drink)) * uv;
      if (c.type === 'errand_boy' && milestoneOpen(ctx.state, 'first_errand_boy')) v += 10;
      if (c.type === 'cart_operator' && milestoneOpen(ctx.state, 'first_cart_operator')) v += 3;
      return v + 0.2;
    }
    if (d.marketing) {
      if (!campaignTileFor(ctx, c.type) || endgame(ctx)) return 0;
      const room = ctx.persona.campaigns - running - marketeers;
      return room > 0 ? value(ctx, c.type) : 1;
    }
    if (d.recruits) return value(ctx, c.type) * Math.pow(0.7, recruiters);
    return workValue(ctx, c);
  };
  const pool = [...cards];
  while (chosen.length < room && pool.length) {
    let bi = -1;
    let bv = 0;
    pool.forEach((c, i) => {
      const v = marginal(c);
      if (v > bv) {
        bv = v;
        bi = i;
      }
    });
    if (bi < 0) break;
    const c = pool.splice(bi, 1)[0];
    const d = EMPLOYEES[c.type];
    chosen.push(c);
    total += bv;
    if (d.produces) food += d.produces.amount;
    if (d.buyer) drink += d.buyer.kind === 'errand' ? (hasMilestone(ctx.me, 'first_errand_boy') ? 2 : 1) : 3;
    if (d.marketing) marketeers++;
    if (d.recruits) recruiters++;
    if (c.type === 'pricing_manager') pricing++;
    if (c.type === 'discount_manager') discount++;
  }
  return { cards: chosen, total };
}

/**
 * How much a set of cards is worth next turn: the best structure we could build from them,
 * valued card by card. Hiring, training and firing all compare company values before and after.
 */
export function companyValue(ctx: Ctx, cards: Card[]): number {
  const key = 'cv:' + cards.map((c) => c.type).sort().join(',');
  if (ctx.cache.has(key)) return ctx.cache.get(key) as number;
  const managers = cards.filter((c) => isManager(c.type)).sort((a, b) => EMPLOYEES[b.type].slots! - EMPLOYEES[a.type].slots!);
  const workers = cards.filter((c) => !isManager(c.type) && c.type !== 'ceo');
  const S = ctx.state.ceoSlots;
  let best = 0;
  let slotSum = 0;
  for (let m = 0; m <= Math.min(S, managers.length); m++) {
    if (m > 0) slotSum += EMPLOYEES[managers[m - 1].type].slots!;
    best = Math.max(best, pickWorkers(ctx, workers, S - m + slotSum).total + m * 0.5);
  }
  ctx.cache.set(key, best);
  return best;
}

/** Cards in hand (not away on campaigns), CEO excluded. */
function hand(ctx: Ctx): Card[] {
  return ctx.me.cards.filter((c) => c.type !== 'ceo');
}

/** Extra worth of a card type from what it can be trained into (only if we have trainers). */
function careerPotential(ctx: Ctx, t: EmployeeType): number {
  return Math.max(0, careerValue(ctx, t) - (value(ctx, t) - (EMPLOYEES[t].salary ? SALARY : 0)));
}

/** Gain from turning `card` into `to` (per turn, salary included). */
export function trainDelta(ctx: Ctx, card: Card, to: EmployeeType): number {
  const cards = hand(ctx);
  const after = cards.map((c) => (c.id === card.id ? { ...c, type: to } : c));
  let gain = companyValue(ctx, after) - companyValue(ctx, cards);
  if (EMPLOYEES[to].salary && !EMPLOYEES[card.type].salary) gain -= SALARY;
  gain += careerPotential(ctx, to) - careerPotential(ctx, card.type) * 0.5;
  if (milestoneOpen(ctx.state, 'first_train') && !hasMilestone(ctx.me, 'first_train')) gain += 12;
  return gain;
}

export function buildStructure(ctx: Ctx): StructureSlot[] {
  const hand = ctx.me.cards.filter((c) => c.type !== 'ceo');
  // Keep cards on the beach that we would rather train this turn.
  const keep = new Set<string>();
  let steps = trainingCapacity(ctx);
  const maxStep = Math.max(0, ...ctx.me.cards.map((c) => EMPLOYEES[c.type].trains ?? 0));
  if (steps > 0 && !endgame(ctx)) {
    const cands = hand
      .filter((c) => !EMPLOYEES[c.type].trains)
      .map((c) => ({ c, ...trainingGain(ctx, c, maxStep) }))
      .filter((x) => x.to && x.gain > Math.max(3, workValue(ctx, x.c)))
      // Revenue first: a marketeer with a good campaign to run goes to work instead of class.
      .filter((x) => !(EMPLOYEES[x.c.type].marketing && bestCampaignFor(ctx, x.c) >= 10))
      .sort((a, b) => b.gain - a.gain);
    for (const x of cands) {
      if (steps <= 0) break;
      keep.add(x.c.id);
      steps--;
    }
  }
  const avail = hand.filter((c) => !keep.has(c.id));
  const managers = avail.filter((c) => isManager(c.type)).sort((a, b) => EMPLOYEES[b.type].slots! - EMPLOYEES[a.type].slots!);
  const workers = avail.filter((c) => !isManager(c.type));
  const S = ctx.state.ceoSlots;
  let best = { total: -1, m: 0, open: -1, cards: [] as Card[] };
  let slotSum = 0;
  for (let m = 0; m <= Math.min(S, managers.length); m++) {
    if (m > 0) slotSum += EMPLOYEES[managers[m - 1].type].slots!;
    const cap = S - m + slotSum;
    const pick = pickWorkers(ctx, workers, cap);
    const total = pick.total + m * 0.5;
    const open = cap - pick.cards.length;
    if (total > best.total + 1e-9 || (Math.abs(total - best.total) < 1e-9 && open > best.open)) best = { total, m, open, cards: pick.cards };
  }
  const out: StructureSlot[] = [];
  const used = managers.slice(0, best.m);
  const free = new Map(used.map((m) => [m.id, EMPLOYEES[m.type].slots!]));
  let ceoFree = S - used.length;
  for (const m of used) out.push({ cardId: m.id, parent: 'ceo' });
  for (const c of best.cards) {
    const mgr = [...free.entries()].find(([, k]) => k > 0);
    if (mgr) {
      out.push({ cardId: c.id, parent: mgr[0] });
      free.set(mgr[0], mgr[1] - 1);
    } else if (ceoFree > 0) {
      out.push({ cardId: c.id, parent: 'ceo' });
      ceoFree--;
    }
  }
  return out;
}

// ---------------------------------------------------------------- order of business

export function chooseTurnOrder(ctx: Ctx): Action {
  // Going early means first pick of scarce cards and first claim on milestones, and wins
  // price ties at dinner.
  const position = ctx.state.orderChoices.indexOf(null);
  return { type: 'chooseTurnOrder', player: ctx.me.id, position };
}

// ---------------------------------------------------------------- working: recruit

const ENTRY: EmployeeType[] = ['recruiting_girl', 'trainer', 'marketing_trainee', 'kitchen_trainee', 'errand_boy', 'management_trainee', 'waitress', 'pricing_manager'];

export function recruit(ctx: Ctx): Action | null {
  const s = ctx.state;
  const w = s.working!;
  const left = recruitCapacity(ctx.me) - w.recruitsUsed;
  if (left <= 0) return null;
  const index = w.hiredThisTurn;
  const book = bookHire(ctx, index);
  if (book && !(ctx.level.blunder && ctx.rand() < ctx.level.blunder / 2)) return { type: 'recruit', player: ctx.me.id, employee: book };
  // Recruiting managers and HR directors refund $5 per unused recruit, so only hire when it is worth it.
  const girls = ctx.me.cards.filter((c) => c.type === 'recruiting_girl' && atWork(ctx.me).some((x) => x.id === c.id)).length;
  const freeHires = 1 + girls;
  const min = w.recruitsUsed >= freeHires ? SALARY : 2.5;
  const hire3 = milestoneOpen(s, 'first_hire_3') && w.recruitsUsed + left >= 3 && w.hiredThisTurn < 3;
  const options: Option<EmployeeType>[] = [];
  const cards = hand(ctx);
  const base = companyValue(ctx, cards);
  for (const t of ENTRY) {
    if (s.supply[t] <= 0 || countOwned(ctx, t) >= hireCap(ctx, t)) continue;
    // What the company gains next turn with this card, plus what it can grow into.
    let v = companyValue(ctx, [...cards, { id: 'hire', type: t }]) - base + careerPotential(ctx, t);
    if (hire3) v += 6;
    options.push({ item: t, score: v });
  }
  const pick = choose(ctx, options, min);
  return pick ? { type: 'recruit', player: ctx.me.id, employee: pick } : null;
}

/** Most copies of an entry-level card worth owning (stops bots hoarding cards they cannot use). */
function hireCap(ctx: Ctx, t: EmployeeType): number {
  const trainerBot = openingFor(ctx) === 'trainer';
  switch (t) {
    case 'trainer': return trainerBot ? 3 : 2;
    case 'recruiting_girl': return 3;
    case 'pricing_manager': return 3;
    case 'management_trainee': return Math.max(1, slotShortage(ctx) + 2);
    case 'marketing_trainee': return ctx.persona.campaigns;
    case 'kitchen_trainee': return 5;
    case 'errand_boy': return 5;
    default: return 12;
  }
}

// ---------------------------------------------------------------- working: train

export function train(ctx: Ctx): Action | null {
  if (endgame(ctx)) return null;
  const actions = trainingActions(ctx.state, ctx.me) as Extract<Action, { type: 'train' }>[];
  const firstTrain = milestoneOpen(ctx.state, 'first_train') && !hasMilestone(ctx.me, 'first_train');
  const options: Option<Action>[] = [];
  for (const a of actions) {
    const card = ctx.me.cards.find((c) => c.id === a.cardId)!;
    const to = a.path[a.path.length - 1];
    let gain = trainDelta(ctx, card, to);
    const newSalary = EMPLOYEES[to].salary && !EMPLOYEES[card.type].salary;
    if (newSalary && !firstTrain && !canAffordSalaries(ctx, 1)) continue;
    // Prefer using exactly the steps needed (do not waste a guru on a one-step job).
    gain -= a.path.length * 0.3;
    options.push({ item: a, score: gain });
  }
  return choose(ctx, options, 1);
}

// ---------------------------------------------------------------- working: marketing

/** How sure we are we could supply a good next turn (we can hire a cook or errand boy). */
function feasibility(ctx: Ctx, g: Good): number {
  const cap = ownedCapacity(ctx, ctx.me);
  if (canMake(cap, g)) return 1;
  if (endgame(ctx)) return 0.1;
  return isFood(g) ? 0.55 : 0.75;
}

function marketedMilestone(g: Good) {
  return g === 'burger' ? 'first_burger_marketed' : g === 'pizza' ? 'first_pizza_marketed' : 'first_drink_marketed';
}

export function campaignValue(ctx: Ctx, camp: Campaign, houses: House[]): number {
  const s = ctx.state;
  const g = camp.good;
  const tile = marketingTile(camp.number);
  const willEternal = hasMilestone(ctx.me, 'first_billboard') || (tile.type === 'billboard' && milestoneOpen(s, 'first_billboard'));
  const turns = willEternal ? Math.max(1, horizon(ctx)) : Math.min(camp.remaining, horizon(ctx));
  const radio2 = tile.type === 'radio' && (hasMilestone(ctx.me, 'first_radio') || milestoneOpen(s, 'first_radio'));
  const perTurn = radio2 ? 2 : 1;
  const bonusOpen = milestoneOpen(s, marketedMilestone(g)) && !hasMilestone(ctx.me, marketedMilestone(g));
  const bonus = milestoneBonus(ctx.me, g) || (bonusOpen ? 5 : 0);
  const price = unitPrice(s, ctx.me);
  let total = 0;
  let good = 0;
  const mine = s.campaigns.filter((c) => c.owner === ctx.me.id);
  for (const h of houses) {
    const limit = h.garden ? 5 : 3;
    let room = limit - h.demand.length;
    // Our other campaigns already feeding this house use up its room.
    room -= mine.filter((c) => housesReached(s, c).some((x) => x.id === h.id)).length;
    if (room <= 0) continue;
    const goods = [...new Set([...h.demand, g])];
    let feas = 1;
    for (const x of goods) feas *= feasibility(ctx, x);
    const win = winChance(ctx, h, goods);
    const unit = Math.max(1, price) * (h.garden ? 2 : 1) + bonus;
    const units = Math.min(room, perTurn * turns);
    total += unit * units * win * feas;
    if (win * feas > 0.3) good++;
    // Demand we cannot win is a gift to a rival.
    const rivalCan = ctx.rivals.some((r) => goods.every((x) => canMake(ownedCapacity(ctx, r), x)));
    if (rivalCan) total -= (1 - win) * unit * units * 0.3;
  }
  if (good > 0) {
    if (bonusOpen) total += 25;
    if (tile.type === 'billboard' && milestoneOpen(s, 'first_billboard') && !hasMilestone(ctx.me, 'first_billboard')) total += 20;
    if (tile.type === 'radio' && milestoneOpen(s, 'first_radio')) total += 15;
    if (tile.type === 'airplane' && milestoneOpen(s, 'first_airplane')) total += 4;
  }
  return total;
}

/** Every campaign this marketeer could start now, with our value for it. */
function campaignOptions(ctx: Ctx, m: Card): Option<Extract<Action, { type: 'placeCampaign' }>>[] {
  const s = ctx.state;
  const def = EMPLOYEES[m.type].marketing!;
  const out: Option<Extract<Action, { type: 'placeCampaign' }>>[] = [];
  for (const pl of campaignPlacements(s, ctx.me, m)) {
    const tile = marketingTile(pl.campaignNumber);
    const camp: Campaign = {
      number: pl.campaignNumber,
      type: tile.type,
      owner: ctx.me.id,
      marketeerId: m.id,
      good: 'burger',
      remaining: def.maxDuration,
      eternal: false,
      cells: pl.board ? campaignCells(pl.campaignNumber, pl.board) : [],
      airplane: pl.airplane,
      turnPlaced: s.turn,
    };
    const houses = housesReached(s, camp);
    if (!houses.length) continue;
    for (const good of GOODS as Good[]) {
      const v = campaignValue(ctx, { ...camp, good }, houses);
      // Small preference for low tile numbers of the same kind.
      out.push({
        item: { type: 'placeCampaign', player: ctx.me.id, marketeerId: m.id, campaignNumber: pl.campaignNumber, good, duration: def.maxDuration, board: pl.board, airplane: pl.airplane },
        score: v - pl.campaignNumber * 0.01,
      });
    }
  }
  return out;
}

/** Value of the best campaign a marketeer of this kind could start now (cached per kind). */
export function bestCampaignFor(ctx: Ctx, m: Card): number {
  const key = `bc:${m.type}`;
  if (!ctx.cache.has(key)) ctx.cache.set(key, Math.max(0, ...campaignOptions(ctx, m).map((o) => o.score)));
  return ctx.cache.get(key) as number;
}

export function market(ctx: Ctx): Action | null {
  const s = ctx.state;
  if (endgame(ctx) && horizon(ctx) < 1) return null;
  const w = s.working!;
  const marketeers = atWork(ctx.me).filter((c) => EMPLOYEES[c.type].marketing && !w.used.includes(c.id));
  const options: Option<Action>[] = [];
  for (const m of marketeers) options.push(...campaignOptions(ctx, m));
  return choose(ctx, options, 4);
}

// ---------------------------------------------------------------- working: production

function goodsFuture(ctx: Ctx, goods: GoodCounts): number {
  // Tie-break: goods that match demand around us, then anything (a freezer may keep it).
  const demand = demandNearMe(ctx);
  let v = 0;
  for (const g of GOODS) v += Math.min(goods[g], demand[g]) * 0.5 + goods[g] * 0.01;
  return v;
}

export function produce(ctx: Ctx): Action | null {
  const legal = getLegalActions(ctx.state, ctx.me.id).filter((a) => ['produce', 'errand', 'drive', 'fly'].includes(a.type));
  if (!legal.length) return null;
  const base = estimateDinner(ctx, ctx.me.goods).income;
  const options: Option<Action>[] = [];
  for (const a of legal) {
    const after = simulate(ctx.state, a);
    const me = after.players.find((p) => p.id === ctx.me.id)!;
    let v = estimateDinner(ctx, me.goods).income - base + goodsFuture(ctx, me.goods);
    if (a.type === 'produce' && a.food) {
      const m = a.food === 'burger' ? 'first_burger_produced' : 'first_pizza_produced';
      if (milestoneOpen(ctx.state, m) && !hasMilestone(ctx.me, m)) v += 6; // a free cook
    }
    options.push({ item: a, score: v });
  }
  // Producing never hurts, so always produce something.
  return choose(ctx, options, -Infinity);
}

// ---------------------------------------------------------------- working: houses and gardens

export function houses(ctx: Ctx): Action | null {
  const s = ctx.state;
  const legal = getLegalActions(s, ctx.me.id).filter((a) => a.type === 'placeHouse' || a.type === 'addGarden');
  if (!legal.length) return null;
  const fromMe = roadDistances(s.map, playerEntrances(s, ctx.me));
  const options: Option<Action>[] = [];
  const houseDist = (cells: Pos[]) => Math.min(...cells.map((q) => costInto(s.map, fromMe, q)));
  // Cheap pre-filter on our own distance, then judge the best few properly.
  const placeCands = legal
    .filter((a): a is Extract<Action, { type: 'placeHouse' }> => a.type === 'placeHouse')
    .map((a) => {
      const { house, garden } = newHouseCells(a.topLeft, a.vertical, a.gardenFirst);
      return { a, d: houseDist([...house, ...garden]) };
    })
    .sort((x, y) => x.d - y.d)
    .slice(0, 20);
  for (const { a } of placeCands) {
    const after = simulate(s, a);
    const h = after.map.houses[after.map.houses.length - 1];
    const rk = rankChainsForHouse({ ...after, players: after.players.map((p) => ({ ...p, goods: { burger: 99, pizza: 99, beer: 99, lemonade: 99, soda: 99 } })) }, h);
    const mine = rk.find((c) => c.player === ctx.me.id);
    if (!mine) continue;
    const other = rk.find((c) => c.player !== ctx.me.id);
    const lead = other ? other.score - mine.score : 5;
    options.push({ item: a, score: lead > 0 ? 14 + Math.min(lead, 3) * 2 : lead === 0 ? 3 : -6 });
  }
  for (const a of legal.filter((x): x is Extract<Action, { type: 'addGarden' }> => x.type === 'addGarden')) {
    const h = s.map.houses.find((x) => x.id === a.houseId)!;
    const rk = ranking(ctx, h);
    if (rk[0]?.player !== ctx.me.id) continue;
    const lead = rk[1] ? rk[1].score - rk[0].score : 5;
    options.push({ item: a, score: 8 + h.demand.length * 5 + Math.min(lead, 3) - h.number * 0.05 });
  }
  return choose(ctx, options, 2);
}

// ---------------------------------------------------------------- working: restaurants

/** Giving up a spot has hidden costs (campaigns placed for it, houses we were building up). */
const MOVE_CHURN = 6;

export function restaurants(ctx: Ctx): Action | null {
  const s = ctx.state;
  const late = endgame(ctx);
  const legal = getLegalActions(s, ctx.me.id);
  const options: Option<Action>[] = [];
  // Open a new restaurant (local or regional manager).
  const places = legal.filter((a): a is Extract<Action, { type: 'placeRestaurant' }> => a.type === 'placeRestaurant');
  if (places.length) {
    const current = playerEntrances(s, ctx.me, true);
    const seen = new Map<string, number>();
    for (const a of places) {
      const e = entranceOf(a.topLeft, a.entrance);
      const k = `${e.r},${e.c}`;
      if (!seen.has(k)) seen.set(k, spotScore(ctx, e, current));
      const score = seen.get(k)! * 10;
      // Late in the game a new restaurant has little time to pay off.
      if (score > (late ? 8 : 3)) options.push({ item: a, score });
    }
  }
  // Or move one with a regional manager (see relocation.ts for the reasoning).
  const regionals = [...new Set(legal.filter((a) => a.type === 'moveRestaurant').map((a) => (a as { cardId: string }).cardId))];
  for (const m of moveOptions(ctx, regionals, late ? 0.3 : 1)) {
    options.push({ item: m.action, score: m.score - MOVE_CHURN });
  }
  return choose(ctx, options, 3);
}

// ---------------------------------------------------------------- payday

/** What we lose per turn without this salaried card, given the rest of the company. */
function keepValue(ctx: Ctx, card: Card): number {
  if (card.type === 'cfo' && hasMilestone(ctx.me, 'first_cash_100')) return -50;
  const cards = hand(ctx);
  const loss = companyValue(ctx, cards) - companyValue(ctx, cards.filter((c) => c.id !== card.id));
  return loss + (endgame(ctx) ? 0 : careerPotential(ctx, card.type) * 0.5);
}

export function payday(ctx: Ctx): Action {
  const s = ctx.state;
  const me = ctx.me;
  const late = endgame(ctx);
  const salaried = me.cards
    .filter((c) => EMPLOYEES[c.type].salary)
    .map((c) => ({ c, keep: keepValue(ctx, c) - SALARY }))
    .sort((a, b) => a.keep - b.keep);
  const fire: string[] = [];
  for (const x of salaried) {
    const mustFire = !!paydayError(s, me, fire);
    // Otherwise let go only of staff who clearly cost more than they bring.
    const useless = x.keep < (late ? 0 : -4);
    if (!mustFire && !useless) break;
    fire.push(x.c.id);
  }
  if (paydayError(s, me, fire)) {
    const opts = getLegalActions(s, me.id);
    return opts[opts.length - 1] ?? { type: 'payday', player: me.id, fire: salaried.map((x) => x.c.id) };
  }
  return { type: 'payday', player: me.id, fire };
}

// ---------------------------------------------------------------- cleanup

export function freezer(ctx: Ctx): Action {
  const demand = demandNearMe(ctx);
  const keep: Partial<GoodCounts> = {};
  let room = 10;
  const order = [...GOODS].sort((a, b) => demand[b] - demand[a]);
  for (const g of order) {
    const n = Math.min(room, ctx.me.goods[g]);
    if (n) keep[g] = n;
    room -= n;
  }
  return { type: 'freezer', player: ctx.me.id, keep };
}

export { zeroGoods, houseDistMap };
