// Enumeration of legal actions, for UIs (highlight what can be done) and AI players.

import type { Action, BoardPlacement } from './actions.js';
import { EMPLOYEES, isManager, trainsInto } from './data/employees.js';
import { moduleOn } from './data/expansion.js';
import { RESERVE_PRICE_CARDS } from './data/components.js';
import { FREEZER_CAPACITY, marketingTile, RESERVE_CARDS } from './data/components.js';
import { getPendingDecisions } from './engine.js';
import { CORNERS, key, roadEntries, roadSteps, samePos, tileOf, nodeKey } from './map.js';
import type { RoadNode } from './map.js';
import { canFreeze, paydayError, structureError, structureOverflows } from './phases.js';
import { atWork, hasMilestone, milestoneAvailable, player as getPlayer, playerEntrances } from './state.js';
import {
  addGardenError,
  availableCampaignNumbers,
  buyerRange,
  campaignPlacementError,
  canMultiTrain,
  checkFlight,
  placeHouseError,
  recruitCapacity,
  restaurantPlacementError,
  validTrainingPath,
} from './working.js';
import { DRINKS, GOODS, WORKING_STEPS } from './types.js';
import type { Card, Corner, EmployeeType, GameState, Good, PlayerId, PlayerState, Pos, StructureSlot, TilePos } from './types.js';

export interface LegalActionOptions {
  /** Campaigns: also list every shorter duration (default: only the longest). */
  allDurations?: boolean;
}

/** Every legal action for a player right now (restructuring offers a few sensible structures only). */
export function getLegalActions(state: GameState, playerId: PlayerId, opts: LegalActionOptions = {}): Action[] {
  const decision = getPendingDecisions(state).find((d) => d.player === playerId);
  if (!decision) return [];
  const p = getPlayer(state, playerId);
  switch (decision.kind) {
    case 'placeInitialRestaurant': {
      const out: Action[] = restaurantPlacements(state, { initial: true }).map((r) => ({ type: 'placeInitialRestaurant', player: p.id, ...r }));
      if (state.setup!.round === 1 || !out.length) out.push({ type: 'passInitialRestaurant', player: p.id });
      return out;
    }
    case 'chooseReserve':
      return (moduleOn(state.content, 'reserve_prices') ? RESERVE_PRICE_CARDS : RESERVE_CARDS.map((r) => r.value)).map((value) => ({ type: 'chooseReserve' as const, player: p.id, value }));
    case 'submitStructure':
      return suggestStructures(state, p).map((structure) => ({ type: 'submitStructure', player: p.id, structure }));
    case 'chooseTurnOrder':
      return state.orderChoices.flatMap((c, i) => (c === null ? [{ type: 'chooseTurnOrder' as const, player: p.id, position: i }] : []));
    case 'working':
      return workingActions(state, p, opts);
    case 'payday':
      return paydayOptions(state, p).map((fire) => ({ type: 'payday', player: p.id, fire }));
    case 'freezer':
      return [{ type: 'freezer', player: p.id, keep: greedyFreezer(p) }];
    case 'endTurn':
      return [{ type: 'endTurn', player: p.id }];
  }
}

// ---------------------------------------------------------------- restaurants

export function restaurantPlacements(
  state: GameState,
  opts: Parameters<typeof restaurantPlacementError>[3],
): { topLeft: Pos; entrance: Corner }[] {
  const out: { topLeft: Pos; entrance: Corner }[] = [];
  for (let r = 0; r + 1 < state.map.height; r++)
    for (let c = 0; c + 1 < state.map.width; c++)
      for (const entrance of CORNERS)
        if (!restaurantPlacementError(state, { r, c }, entrance, opts)) out.push({ topLeft: { r, c }, entrance });
  return out;
}

/**
 * Opening restaurant spots ruled out only because another restaurant's entrance is already on that map tile: they
 * would be fine on their own (empty squares, entrance on a road). Empty once the opening placements are over.
 */
export function initialPlacementsBlockedByTile(state: GameState): { topLeft: Pos; entrance: Corner }[] {
  if (state.phase !== 'setup_restaurants') return [];
  const open = new Set(restaurantPlacements(state, { initial: true }).map((x) => `${x.topLeft.r},${x.topLeft.c},${x.entrance}`));
  return restaurantPlacements(state, {}).filter((x) => !open.has(`${x.topLeft.r},${x.topLeft.c},${x.entrance}`));
}

// ---------------------------------------------------------------- structures

/**
 * A few legal structures: nothing extra at work, and a greedy "as many as fit" structure.
 * The full space is combinatorial; UIs build structures interactively and can check them
 * with structureError / structureOverflows.
 */
export function suggestStructures(state: GameState, p: PlayerState): StructureSlot[][] {
  const hand = p.cards.filter((c) => c.type !== 'ceo');
  const managers = hand.filter((c) => isManager(c.type)).sort((a, b) => EMPLOYEES[b.type].slots! - EMPLOYEES[a.type].slots!);
  const workers = hand.filter((c) => !isManager(c.type));
  const greedy: StructureSlot[] = [];
  let ceoFree = state.ceoSlots;
  const usedManagers: Card[] = [];
  for (const m of managers) {
    if (ceoFree <= 1 && workers.length > 0 && ceoFree <= 0) break;
    if (ceoFree <= 0) break;
    greedy.push({ cardId: m.id, parent: 'ceo' });
    usedManagers.push(m);
    ceoFree--;
  }
  const free = new Map(usedManagers.map((m) => [m.id, EMPLOYEES[m.type].slots!]));
  for (const w of workers) {
    const mgr = [...free.entries()].find(([, n]) => n > 0);
    if (mgr) {
      greedy.push({ cardId: w.id, parent: mgr[0] });
      free.set(mgr[0], mgr[1] - 1);
    } else if (ceoFree > 0) {
      greedy.push({ cardId: w.id, parent: 'ceo' });
      ceoFree--;
    }
  }
  const out: StructureSlot[][] = [[]];
  if (greedy.length && !structureError(p, greedy) && !structureOverflows(state, p, greedy)) out.push(greedy);
  return out;
}

// ---------------------------------------------------------------- working

function workingActions(state: GameState, p: PlayerState, opts: LegalActionOptions): Action[] {
  const w = state.working!;
  const out: Action[] = [{ type: 'endStep', player: p.id }];
  const unused = atWork(p).filter((c) => !w.used.includes(c.id));
  const stepIdx = WORKING_STEPS.indexOf(w.step);
  const open = (s: (typeof WORKING_STEPS)[number]) => WORKING_STEPS.indexOf(s) >= stepIdx;

  if (open('recruit') && w.recruitsUsed < recruitCapacity(p)) {
    const canPhantom = Object.values(w.trainerCapacity).some((n) => n > 0);
    for (const t of Object.keys(EMPLOYEES) as EmployeeType[]) {
      if (!EMPLOYEES[t].entryLevel) continue;
      if (state.supply[t] > 0 || canPhantom) out.push({ type: 'recruit', player: p.id, employee: t });
    }
  }
  if (open('train')) out.push(...trainingActions(state, p));
  if (open('marketing')) {
    for (const m of unused.filter((c) => EMPLOYEES[c.type].marketing)) out.push(...campaignActions(state, p, m, opts));
  }
  if (open('production')) {
    for (const c of unused) {
      const d = EMPLOYEES[c.type];
      if (d.produces) {
        if (d.produces.food === 'choice') for (const food of ['burger', 'pizza'] as const) out.push({ type: 'produce', player: p.id, cardId: c.id, food });
        else out.push({ type: 'produce', player: p.id, cardId: c.id });
      }
      if (d.buyer?.kind === 'errand') for (const drink of DRINKS) out.push({ type: 'errand', player: p.id, cardId: c.id, drink });
      if (d.buyer?.kind === 'road') for (const route of enumerateRoutes(state, p, c.type)) out.push({ type: 'drive', player: p.id, cardId: c.id, route });
      if (d.buyer?.kind === 'zeppelin') for (const tiles of enumerateFlights(state, p, c.type)) out.push({ type: 'fly', player: p.id, cardId: c.id, tiles });
    }
  }
  if (open('houses')) {
    for (const c of unused.filter((x) => x.type === 'new_business_developer')) {
      for (let r = 0; r < state.map.height; r++)
        for (let col = 0; col < state.map.width; col++)
          for (const vertical of [false, true])
            for (const gardenFirst of [false, true])
              if (!placeHouseError(state, { r, c: col }, vertical, gardenFirst))
                out.push({ type: 'placeHouse', player: p.id, cardId: c.id, topLeft: { r, c: col }, vertical, gardenFirst });
      for (const h of state.map.houses)
        for (const side of ['N', 'E', 'S', 'W'] as const)
          if (!addGardenError(state, h.id, side)) out.push({ type: 'addGarden', player: p.id, cardId: c.id, houseId: h.id, side });
    }
  }
  if (open('restaurants') && p.restaurantsLeft > 0) {
    for (const c of unused.filter((x) => x.type === 'local_manager'))
      for (const r of restaurantPlacements(state, { rangeFrom: p, range: 3 })) out.push({ type: 'placeRestaurant', player: p.id, cardId: c.id, ...r });
    for (const c of unused.filter((x) => x.type === 'regional_manager'))
      for (const r of restaurantPlacements(state, {})) out.push({ type: 'placeRestaurant', player: p.id, cardId: c.id, ...r });
  }
  if (open('restaurants')) {
    for (const c of unused.filter((x) => x.type === 'regional_manager'))
      for (const rest of state.restaurants.filter((r) => r.owner === p.id))
        for (const r of restaurantPlacements(state, { ignoreRestaurant: rest.id }))
          if (!(samePos(r.topLeft, rest.topLeft) && r.entrance === rest.entrance))
            out.push({ type: 'moveRestaurant', player: p.id, cardId: c.id, restaurantId: rest.id, ...r });
  }
  return out;
}

export function trainingActions(state: GameState, p: PlayerState): Action[] {
  const w = state.working!;
  const out: Action[] = [];
  const trainers = Object.entries(w.trainerCapacity).filter(([, n]) => n > 0);
  if (!trainers.length) return out;
  const multi = canMultiTrain(p);
  const total = trainers.reduce((n, [, c]) => n + c, 0);
  for (const id of p.beach) {
    const card = p.cards.find((c) => c.id === id);
    if (!card || (w.trained.includes(id) && !multi)) continue;
    for (const path of trainingPaths(card.type, multi ? total : Math.max(...trainers.map(([, n]) => n)), state.content)) {
      if (validTrainingPath(state, p, card.type, path)) continue;
      if (multi) {
        // use trainers in order until the path is covered
        const ids: string[] = [];
        let need = path.length;
        for (const [tid, n] of trainers) {
          if (need <= 0) break;
          ids.push(tid);
          need -= n;
        }
        out.push({ type: 'train', player: p.id, cardId: id, path, trainerIds: ids });
      } else {
        for (const [tid, n] of trainers) if (n >= path.length) out.push({ type: 'train', player: p.id, cardId: id, path, trainerIds: [tid] });
      }
    }
  }
  return out;
}

export function trainingPaths(from: EmployeeType, maxSteps: number, content?: GameState['content']): EmployeeType[][] {
  const out: EmployeeType[][] = [];
  const walk = (cur: EmployeeType, path: EmployeeType[]) => {
    if (path.length) out.push(path);
    if (path.length >= maxSteps) return;
    for (const t of trainsInto(content, cur)) walk(t, [...path, t]);
  };
  walk(from, []);
  return out;
}

export function campaignPlacements(state: GameState, p: PlayerState, marketeer: Card): { campaignNumber: number; board?: BoardPlacement; airplane?: { side: 'N' | 'E' | 'S' | 'W'; offset: number } }[] {
  const out: ReturnType<typeof campaignPlacements> = [];
  const def = EMPLOYEES[marketeer.type].marketing!;
  for (const n of availableCampaignNumbers(state)) {
    const tile = marketingTile(n);
    if (!def.types.includes(tile.type)) continue;
    if (tile.type === 'airplane') {
      for (const side of ['N', 'E', 'S', 'W'] as const) {
        const along = side === 'N' || side === 'S' ? state.map.width : state.map.height;
        for (let offset = 0; offset + tile.size! <= along; offset++)
          if (!campaignPlacementError(state, p, marketeer, n, undefined, { side, offset })) out.push({ campaignNumber: n, airplane: { side, offset } });
      }
      continue;
    }
    const rotations = tile.w === tile.h ? [false] : [false, true];
    for (let r = 0; r < state.map.height; r++)
      for (let c = 0; c < state.map.width; c++)
        for (const rotated of rotations) {
          const board = { topLeft: { r, c }, rotated };
          if (!campaignPlacementError(state, p, marketeer, n, board)) out.push({ campaignNumber: n, board });
        }
  }
  return out;
}

function campaignActions(state: GameState, p: PlayerState, m: Card, opts: LegalActionOptions): Action[] {
  const max = EMPLOYEES[m.type].marketing!.maxDuration;
  const durations = opts.allDurations ? Array.from({ length: max }, (_, i) => i + 1) : [max];
  const out: Action[] = [];
  for (const pl of campaignPlacements(state, p, m))
    for (const good of GOODS as Good[])
      for (const duration of durations) out.push({ type: 'placeCampaign', player: p.id, marketeerId: m.id, good, duration, ...pl });
  return out;
}

/** Distinct useful road routes for a cart operator / truck driver (one per set of drink sources reached). */
export function enumerateRoutes(state: GameState, p: PlayerState, type: EmployeeType): Pos[][] {
  const map = state.map;
  const range = buyerRange(p, type);
  const best = new Map<string, Pos[]>();
  const record = (route: Pos[]) => {
    const srcs: number[] = [];
    map.drinks.forEach((d, i) => {
      if (route.some((q) => Math.abs(q.r - d.pos.r) + Math.abs(q.c - d.pos.c) === 1)) srcs.push(i);
    });
    if (!srcs.length) return;
    const k = srcs.join(',');
    const cur = best.get(k);
    if (!cur || route.length < cur.length) best.set(k, route);
  };
  const dfs = (node: RoadNode, route: Pos[], cost: number, seen: Set<string>) => {
    record(route);
    for (const s of roadSteps(map, node)) {
      if (cost + s.cost > range) continue;
      if (route.length >= 2 && samePos(s.node.pos, route[route.length - 2])) continue;
      const k = nodeKey(s.node);
      if (seen.has(k)) continue;
      seen.add(k);
      dfs(s.node, [...route, s.node.pos], cost + s.cost, seen);
      seen.delete(k);
    }
  };
  for (const e of playerEntrances(state, p)) {
    for (const en of roadEntries(map, e)) {
      if (en.cost > range) continue;
      dfs(en.node, [en.node.pos], en.cost, new Set([nodeKey(en.node)]));
    }
  }
  return [...best.values()];
}

/** Distinct useful zeppelin flights (one per set of tiles with drink sources). */
export function enumerateFlights(state: GameState, p: PlayerState, type: EmployeeType): TilePos[][] {
  const range = buyerRange(p, type);
  const best = new Map<string, TilePos[]>();
  const starts = new Map(playerEntrances(state, p).map(tileOf).map((t) => [`${t.tr},${t.tc}`, t]));
  const dfs = (path: TilePos[]) => {
    const res = checkFlight(state, p, type, path);
    if ('sources' in res && res.sources.length) {
      const k = res.sources.join(',');
      const cur = best.get(k);
      if (!cur || path.length < cur.length) best.set(k, path);
    }
    if (path.length - 1 >= range) return;
    const last = path[path.length - 1];
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const t = { tr: last.tr + dr, tc: last.tc + dc };
      if (t.tr < 0 || t.tc < 0 || t.tr >= state.map.rows || t.tc >= state.map.cols) continue;
      if (path.some((x) => x.tr === t.tr && x.tc === t.tc)) continue;
      dfs([...path, t]);
    }
  };
  for (const t of starts.values()) dfs([t]);
  return [...best.values()];
}

// ---------------------------------------------------------------- payday / cleanup

/** Some legal firing choices: nobody (when affordable), minimal firing, and firing every salaried card. */
export function paydayOptions(state: GameState, p: PlayerState): string[][] {
  const out: string[][] = [];
  if (!paydayError(state, p, [])) out.push([]);
  const salaried = p.cards.filter((c) => EMPLOYEES[c.type].salary);
  const fire: string[] = [];
  for (const c of salaried) {
    if (!paydayError(state, p, fire)) break;
    fire.push(c.id);
  }
  if (fire.length && !paydayError(state, p, fire)) out.push([...fire]);
  const all = salaried.map((c) => c.id);
  if (all.length && !out.some((o) => o.length === all.length) && !paydayError(state, p, all)) out.push(all);
  return out;
}

export function greedyFreezer(p: PlayerState): Partial<Record<Good, number>> {
  const keep: Partial<Record<Good, number>> = {};
  let room = FREEZER_CAPACITY;
  for (const g of GOODS) {
    const n = Math.min(room, p.goods[g]);
    if (n) keep[g] = n;
    room -= n;
  }
  return keep;
}

export { canFreeze, hasMilestone, key };

// ---------------------------------------------------------------- why a card cannot act

/** The working step in which a card does its job, or null for cards that work without an action. */
export function stepOfCard(type: EmployeeType): (typeof WORKING_STEPS)[number] | null {
  const d = EMPLOYEES[type];
  if (d.marketing) return 'marketing';
  if (d.produces || d.buyer) return 'production';
  if (d.trains) return 'train';
  if (type === 'new_business_developer') return 'houses';
  if (type === 'local_manager' || type === 'regional_manager') return 'restaurants';
  return null;
}

const STEP_WORDS: Record<(typeof WORKING_STEPS)[number], string> = {
  recruit: 'hiring', train: 'training', marketing: 'marketing', production: 'food and drinks', houses: 'houses and gardens', restaurants: 'restaurants',
};

const CAMPAIGN_PLURAL: Record<string, string> = { billboard: 'billboards', mailbox: 'mailboxes', airplane: 'airplanes', radio: 'radios' };

function listWords(words: string[]): string {
  return words.length <= 1 ? words.join('') : `${words.slice(0, -1).join(', ')} or ${words[words.length - 1]}`;
}

/**
 * Drink buyers in a line-up (cart operators, truck drivers, zeppelin pilots) that could not reach any drink
 * source from the player's open restaurants this turn, so they would do nothing. Counts the range bonus of
 * First cart operator played when this line-up would claim it (a cart operator at work, milestone still there).
 * Restaurants cannot be placed before the drinks step, so the restaurants now are the ones that count.
 */
export function buyersWithoutDrinks(state: GameState, playerId: PlayerId, structure: StructureSlot[]): { cardId: string; type: EmployeeType; range: number }[] {
  const p = getPlayer(state, playerId);
  const cards = structure.map((x) => p.cards.find((c) => c.id === x.cardId)).filter((c): c is NonNullable<typeof c> => !!c);
  const claims = cards.some((c) => c.type === 'cart_operator') && !hasMilestone(p, 'first_cart_operator') && milestoneAvailable(state, 'first_cart_operator');
  const q: PlayerState = claims ? { ...p, milestones: [...p.milestones, 'first_cart_operator'] } : p;
  const out: { cardId: string; type: EmployeeType; range: number }[] = [];
  const reach = new Map<EmployeeType, boolean>();
  for (const c of cards) {
    const kind = EMPLOYEES[c.type].buyer?.kind;
    if (kind !== 'road' && kind !== 'zeppelin') continue;
    if (!reach.has(c.type)) reach.set(c.type, (kind === 'road' ? enumerateRoutes(state, q, c.type) : enumerateFlights(state, q, c.type)).length > 0);
    if (!reach.get(c.type)) out.push({ cardId: c.id, type: c.type, range: buyerRange(q, c.type) });
  }
  return out;
}

/**
 * Why a card at work has nothing to do in the working phase, in plain words (null when it can act,
 * has already acted, or works without an action). Only answers for the player whose working turn it is.
 */
export function whyCardCannotAct(state: GameState, playerId: PlayerId, cardId: string): string | null {
  const w = state.working;
  if (state.phase !== 'working' || !w || w.player !== playerId) return null;
  const p = getPlayer(state, playerId);
  const card = atWork(p).find((c) => c.id === cardId);
  if (!card || w.used.includes(cardId)) return null;
  const step = stepOfCard(card.type);
  if (!step) return null;
  if (WORKING_STEPS.indexOf(step) < WORKING_STEPS.indexOf(w.step)) return `The ${STEP_WORDS[step]} step is over for this turn.`;
  const d = EMPLOYEES[card.type];

  if (d.marketing) {
    const types = d.marketing.types;
    const free = availableCampaignNumbers(state).filter((n) => types.includes(marketingTile(n).type));
    if (!free.length) {
      const inGame = state.campaignTiles.filter((n) => types.includes(marketingTile(n).type)).length;
      const what = listWords(types.map((t) => CAMPAIGN_PLURAL[t]));
      return `No ${what} left: all ${inGame} in this game are on the board.`;
    }
    if (campaignPlacements(state, p, card).length) return null;
    return d.marketing.range !== null
      ? `No empty square next to a road within range ${d.marketing.range} of your open restaurants.`
      : 'No empty square next to a road for any campaign left.';
  }
  if (d.produces || d.buyer?.kind === 'errand') return null;
  if (d.buyer?.kind === 'road') {
    return enumerateRoutes(state, p, card.type).length ? null : `No drink source within range ${buyerRange(p, card.type)} along the roads from your open restaurants.`;
  }
  if (d.buyer?.kind === 'zeppelin') {
    return enumerateFlights(state, p, card.type).length ? null : `No drink source within ${buyerRange(p, card.type)} tiles of your open restaurants.`;
  }
  if (d.trains) {
    if ((w.trainerCapacity[cardId] ?? 0) <= 0) return null;
    const anyone = trainingActions(state, p).some((a) => a.type === 'train' && a.trainerIds.includes(cardId));
    return anyone ? null : 'Nobody on the beach can be trained (no career step left, or no card of that kind left).';
  }
  if (card.type === 'new_business_developer') {
    const canHouse = state.houseTilesLeft.length > 0;
    const canGarden = state.gardenTilesLeft > 0;
    if (!canHouse && !canGarden) return 'No house or garden tiles left.';
    const legal = workingActions(state, p, {}).some((a) => (a.type === 'placeHouse' || a.type === 'addGarden') && a.cardId === cardId);
    return legal ? null : 'No room for a new house or a garden next to a road.';
  }
  if (card.type === 'local_manager' || card.type === 'regional_manager') {
    if (card.type === 'local_manager' && p.restaurantsLeft <= 0) return 'You have no restaurants left to open.';
    const legal = workingActions(state, p, {}).some((a) => (a.type === 'placeRestaurant' || a.type === 'moveRestaurant') && a.cardId === cardId);
    if (legal) return null;
    return card.type === 'local_manager' ? 'No room for a restaurant within range 3, along roads connected to your open restaurants.' : 'No room to open or move a restaurant.';
  }
  return null;
}
