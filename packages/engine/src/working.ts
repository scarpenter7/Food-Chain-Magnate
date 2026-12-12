// Phase 3: Working 9-5. One player at a time, in turn order, through the sub-steps
// recruit -> train -> marketing -> production (food & drinks) -> houses -> restaurants.

import type { Action, BoardPlacement } from './actions.js';
import { EMPLOYEES, MOVIE_STARS, trainsInto } from './data/employees.js';
import { marketingTile } from './data/components.js';
import {
  adjacentToRoad,
  blockOf,
  cellAt,
  cornerCell,
  costInto,
  crossing,
  DIRS,
  entranceTouchesRoad,
  inBounds,
  isRoad,
  key,
  orthNeighbors,
  rectCells,
  restaurantCells,
  roadDistances,
  roadEntries,
  roadSteps,
  samePos,
  tileOf,
} from './map.js';
import {
  atWork,
  check,
  claimMilestone,
  fail,
  findCard,
  hasMilestone,
  log,
  newCard,
  playerEntrances,
  player as getPlayer,
} from './state.js';
import { DRINKS, WORKING_STEPS } from './types.js';
import type { Campaign, Card, Corner, Drink, EmployeeType, GameState, Good, PlayerState, Pos, Restaurant, TilePos, WorkingStep } from './types.js';

export function startWorkingFor(state: GameState, playerId: string): void {
  const p = getPlayer(state, playerId);
  const trainerCapacity: Record<string, number> = {};
  for (const c of atWork(p)) if (EMPLOYEES[c.type].trains) trainerCapacity[c.id] = EMPLOYEES[c.type].trains!;
  state.working = { player: playerId, step: 'recruit', used: [], recruitsUsed: 0, hiredThisTurn: 0, trainerCapacity, trained: [] };
  state.recruitsUsed[playerId] = 0;
  log(state, { type: 'workingStart', player: playerId });
}

export function recruitCapacity(p: PlayerState): number {
  return atWork(p).reduce((n, c) => n + (EMPLOYEES[c.type].recruits ?? 0), 0);
}

/** Which step of 9 to 5 each working move belongs to (making it from an earlier step closes the steps between). */
export const ACTION_STEP: Partial<Record<Action['type'], WorkingStep>> = {
  recruit: 'recruit', train: 'train', placeCampaign: 'marketing',
  produce: 'production', errand: 'production', drive: 'production', fly: 'production',
  placeHouse: 'houses', addGarden: 'houses', placeRestaurant: 'restaurants', moveRestaurant: 'restaurants',
};
export const stepOfAction = (a: Action): WorkingStep | null => ACTION_STEP[a.type] ?? null;

function requireStep(state: GameState, step: WorkingStep): void {
  const w = state.working!;
  const at = WORKING_STEPS.indexOf(w.step);
  const want = WORKING_STEPS.indexOf(step);
  check(at <= want, `The ${step} step is over for this turn`);
  // Doing something from a later step closes the earlier steps.
  if (at < want) {
    for (let i = at; i < want; i++) leaveStep(state, WORKING_STEPS[i]);
    w.step = step;
  }
}

/** Called when a player leaves a sub-step. */
export function leaveStep(state: GameState, step: WorkingStep): void {
  if (step !== 'train') return;
  const p = getPlayer(state, state.working!.player);
  const phantoms = p.cards.filter((c) => c.phantom);
  for (const c of phantoms) {
    p.cards = p.cards.filter((x) => x.id !== c.id);
    p.beach = p.beach.filter((x) => x !== c.id);
    log(state, { type: 'phantomLost', player: p.id, employee: c.type });
  }
}

function usableCard(state: GameState, p: PlayerState, cardId: string): Card {
  const card = findCard(p, cardId);
  check(card, `You do not have card ${cardId}`);
  check(atWork(p).some((c) => c.id === cardId), `${EMPLOYEES[card.type].name} is not at work`);
  check(!state.working!.used.includes(cardId), `${EMPLOYEES[card.type].name} has already acted this turn`);
  return card;
}

function markUsed(state: GameState, cardId: string): void {
  state.working!.used.push(cardId);
}

// ---------------------------------------------------------------- recruit

export function doRecruit(state: GameState, p: PlayerState, employee: EmployeeType): void {
  requireStep(state, 'recruit');
  const w = state.working!;
  const def = EMPLOYEES[employee];
  check(def && def.entryLevel, `${def?.name ?? employee} is not an entry-level employee`);
  check(w.recruitsUsed < recruitCapacity(p), 'No recruit actions left');
  const card = newCard(state, employee);
  if (state.supply[employee] > 0) {
    state.supply[employee]--;
  } else {
    check(Object.values(w.trainerCapacity).some((n) => n > 0), `No ${def.name} left; you may only hire one if you train it this turn`);
    card.phantom = true;
  }
  p.cards.push(card);
  p.beach.push(card.id);
  w.recruitsUsed++;
  w.hiredThisTurn++;
  state.recruitsUsed[p.id] = w.recruitsUsed;
  log(state, { type: 'recruit', player: p.id, card: card.id, employee, phantom: !!card.phantom });
  if (w.hiredThisTurn >= 3) claimMilestone(state, p, 'first_hire_3');
}

// ---------------------------------------------------------------- train

export function canMultiTrain(p: PlayerState): boolean {
  return hasMilestone(p, 'first_salary_20');
}

export function validTrainingPath(state: GameState, p: PlayerState, from: EmployeeType, path: EmployeeType[]): string | null {
  if (!path.length) return 'Empty training path';
  let cur = from;
  for (const t of path) {
    if (!trainsInto(state.content, cur).includes(t)) return `${EMPLOYEES[cur].name} cannot be trained into ${EMPLOYEES[t]?.name ?? t}`;
    cur = t;
  }
  if (state.supply[cur] <= 0) return `No ${EMPLOYEES[cur].name} cards left`;
  if (MOVIE_STARS.includes(cur)) {
    if ([...p.cards, ...p.busy].some((c) => MOVIE_STARS.includes(c.type))) return 'A chain may have only one movie star';
    const best = MOVIE_STARS.find((m) => state.supply[m] > 0);
    if (best !== cur) return `The next movie star to hire is the ${EMPLOYEES[best!].name}`;
  }
  if (cur === 'cfo' && hasMilestone(p, 'first_cash_100')) return 'You may not have a CFO (First to have $100)';
  return null;
}

export function doTrain(state: GameState, p: PlayerState, cardId: string, path: EmployeeType[], trainerIds: string[]): void {
  requireStep(state, 'train');
  const w = state.working!;
  const card = findCard(p, cardId);
  check(card && p.beach.includes(cardId), 'Only employees on the beach can be trained');
  check(!w.trained.includes(cardId) || canMultiTrain(p), 'This employee was already trained this turn');
  check(trainerIds.length >= 1, 'Name the trainer(s)');
  check(new Set(trainerIds).size === trainerIds.length, 'Each trainer can be named once');
  check(trainerIds.length === 1 || canMultiTrain(p), 'Only one trainer may train the same person (until First to pay $20 in salaries)');
  for (const id of trainerIds) check((w.trainerCapacity[id] ?? 0) > 0, `Trainer ${id} has no training left`);
  const capacity = trainerIds.reduce((n, id) => n + w.trainerCapacity[id], 0);
  check(path.length <= capacity, `Not enough training for ${path.length} step(s)`);
  const err = validTrainingPath(state, p, card.type, path);
  if (err) fail(err);

  let steps = path.length;
  for (const id of trainerIds) {
    const use = Math.min(steps, w.trainerCapacity[id]);
    w.trainerCapacity[id] -= use;
    steps -= use;
    if (!w.used.includes(id)) w.used.push(id);
  }
  const from = card.type;
  const to = path[path.length - 1];
  if (!card.phantom) state.supply[from]++;
  state.supply[to]--;
  card.type = to;
  delete card.phantom;
  w.trained.push(card.id);
  log(state, { type: 'train', player: p.id, card: card.id, from, to, path });
  claimMilestone(state, p, 'first_train');
}

// ---------------------------------------------------------------- marketing

export function availableCampaignNumbers(state: GameState): number[] {
  const used = new Set(state.campaigns.map((c) => c.number));
  return state.campaignTiles.filter((n) => !used.has(n));
}

export function campaignCells(number: number, placement: BoardPlacement): Pos[] {
  const t = marketingTile(number);
  const w = placement.rotated ? t.h : t.w;
  const h = placement.rotated ? t.w : t.h;
  return rectCells(placement.topLeft, w, h);
}

/** Returns an error message, or null when the campaign placement is legal. */
export function campaignPlacementError(
  state: GameState,
  p: PlayerState,
  marketeer: Card,
  number: number,
  board?: BoardPlacement,
  airplane?: { side: string; offset: number },
): string | null {
  const def = EMPLOYEES[marketeer.type].marketing;
  if (!def) return 'Not a marketeer';
  if (!availableCampaignNumbers(state).includes(number)) return `Campaign tile #${number} is not available`;
  const tile = marketingTile(number);
  if (!def.types.includes(tile.type)) return `${EMPLOYEES[marketeer.type].name} cannot place a ${tile.type}`;
  const map = state.map;
  if (tile.type === 'airplane') {
    if (!airplane) return 'Airplanes need a side and offset';
    const along = airplane.side === 'N' || airplane.side === 'S' ? map.width : map.height;
    if (!['N', 'E', 'S', 'W'].includes(airplane.side)) return 'Bad side';
    if (airplane.offset < 0 || airplane.offset + tile.size! > along) return 'The airplane may not fly off the board';
    for (const c of state.campaigns) {
      if (!c.airplane || c.airplane.side !== airplane.side) continue;
      const other = marketingTile(c.number).size!;
      if (airplane.offset < c.airplane.offset + other && c.airplane.offset < airplane.offset + tile.size!) return 'Overlaps another airplane on that side';
    }
    return null;
  }
  if (!board) return 'Board campaigns need a position';
  const cells = campaignCells(number, board);
  for (const q of cells) {
    if (!inBounds(map, q)) return 'Off the board';
    if (cellAt(map, q).kind !== 'empty') return 'Campaigns go on empty squares';
  }
  if (!adjacentToRoad(map, cells)) return 'Campaigns must be placed next to a road';
  if (def.range !== null) {
    const dist = roadDistances(map, playerEntrances(state, p));
    const best = Math.min(...cells.map((q) => costInto(map, dist, q)));
    if (best > def.range) return `Out of range (needs ${best === Infinity ? 'a road connection' : best}, range ${def.range})`;
  }
  return null;
}

export function doPlaceCampaign(state: GameState, p: PlayerState, a: Extract<Action, { type: 'placeCampaign' }>): void {
  requireStep(state, 'marketing');
  const card = usableCard(state, p, a.marketeerId);
  const def = EMPLOYEES[card.type].marketing;
  check(def, `${EMPLOYEES[card.type].name} is not a marketeer`);
  const err = campaignPlacementError(state, p, card, a.campaignNumber, a.board, a.airplane);
  if (err) fail(err);
  check(['burger', 'pizza', ...DRINKS].includes(a.good), 'Unknown good');
  check(Number.isInteger(a.duration) && a.duration >= 1 && a.duration <= def.maxDuration, `Duration must be 1-${def.maxDuration}`);
  const tile = marketingTile(a.campaignNumber);

  if (tile.type === 'billboard') claimMilestone(state, p, 'first_billboard');
  if (tile.type === 'airplane') claimMilestone(state, p, 'first_airplane');
  if (tile.type === 'radio') claimMilestone(state, p, 'first_radio');
  if (a.good === 'burger') claimMilestone(state, p, 'first_burger_marketed');
  else if (a.good === 'pizza') claimMilestone(state, p, 'first_pizza_marketed');
  else claimMilestone(state, p, 'first_drink_marketed');

  const eternal = hasMilestone(p, 'first_billboard');
  const cells = tile.type === 'airplane' ? [] : campaignCells(a.campaignNumber, a.board!);
  for (const q of cells) state.map.cells[q.r][q.c] = { kind: 'campaign', campaignNumber: a.campaignNumber };
  const campaign: Campaign = {
    number: a.campaignNumber,
    type: tile.type,
    owner: p.id,
    marketeerId: card.id,
    good: a.good,
    remaining: eternal ? 1 : a.duration,
    eternal,
    cells,
    airplane: tile.type === 'airplane' ? { side: a.airplane!.side, offset: a.airplane!.offset } : undefined,
    turnPlaced: state.turn,
  };
  state.campaigns.push(campaign);
  markUsed(state, card.id);
  p.cards = p.cards.filter((c) => c.id !== card.id);
  p.busy.push(card);
  log(state, { type: 'campaign', player: p.id, campaign: { ...campaign } });
}

// ---------------------------------------------------------------- food and drinks

export function doProduce(state: GameState, p: PlayerState, cardId: string, food?: 'burger' | 'pizza'): void {
  requireStep(state, 'production');
  const card = usableCard(state, p, cardId);
  const prod = EMPLOYEES[card.type].produces;
  check(prod, `${EMPLOYEES[card.type].name} does not cook`);
  const what = prod.food === 'choice' ? food : prod.food;
  check(what === 'burger' || what === 'pizza', 'Choose burger or pizza');
  p.goods[what] += prod.amount;
  markUsed(state, card.id);
  log(state, { type: 'produce', player: p.id, card: card.id, good: what, amount: prod.amount });
  claimMilestone(state, p, what === 'burger' ? 'first_burger_produced' : 'first_pizza_produced');
}

export function doErrand(state: GameState, p: PlayerState, cardId: string, drink: Drink): void {
  requireStep(state, 'production');
  const card = usableCard(state, p, cardId);
  check(EMPLOYEES[card.type].buyer?.kind === 'errand', 'Only an errand boy fetches a drink without a route');
  check(DRINKS.includes(drink), 'Unknown drink');
  const n = buyerPerSource(p, card.type); // 1, or 2 with "First errand boy played"
  p.goods[drink] += n;
  markUsed(state, card.id);
  log(state, { type: 'buy', player: p.id, card: card.id, drinks: { [drink]: n } });
}

export function buyerRange(p: PlayerState, type: EmployeeType): number {
  return EMPLOYEES[type].buyer!.range + (hasMilestone(p, 'first_cart_operator') ? 1 : 0);
}

export function buyerPerSource(p: PlayerState, type: EmployeeType): number {
  return EMPLOYEES[type].buyer!.perSource + (hasMilestone(p, 'first_errand_boy') ? 1 : 0);
}

/** Validate a road route for a cart operator / truck driver. Returns the drink sources passed, or an error. */
export function checkRoute(state: GameState, p: PlayerState, type: EmployeeType, route: Pos[]): { sources: number[] } | { error: string } {
  const map = state.map;
  if (!route.length) return { error: 'Empty route' };
  if (!route.every((q) => isRoad(map, q))) return { error: 'Routes must follow roads' };
  const range = buyerRange(p, type);
  // starting node: entering the first road square from one of the entrances
  let best: { cost: number; axis: string | null } | null = null;
  for (const e of playerEntrances(state, p)) {
    for (const en of roadEntries(map, e)) {
      if (!samePos(en.node.pos, route[0])) continue;
      if (!best || en.cost < best.cost) best = { cost: en.cost, axis: en.node.axis };
    }
  }
  if (!best) return { error: 'The route must start at one of your restaurant entrances' };
  let cost = best.cost;
  let node = { pos: route[0], axis: best.axis as 'h' | 'v' | null };
  for (let i = 1; i < route.length; i++) {
    if (i >= 2 && samePos(route[i], route[i - 2])) return { error: 'No U-turns' };
    const step = roadSteps(map, node).find((s) => samePos(s.node.pos, route[i]));
    if (!step) return { error: `Squares ${key(route[i - 1])} and ${key(route[i])} are not connected by road` };
    cost += step.cost;
    node = step.node;
  }
  if (cost > range) return { error: `Route crosses ${cost} tile borders; range is ${range}` };
  const sources: number[] = [];
  map.drinks.forEach((d, i) => {
    if (route.some((q) => Math.abs(q.r - d.pos.r) + Math.abs(q.c - d.pos.c) === 1)) sources.push(i);
  });
  return { sources };
}

export function doDrive(state: GameState, p: PlayerState, cardId: string, route: Pos[]): void {
  requireStep(state, 'production');
  const card = usableCard(state, p, cardId);
  check(EMPLOYEES[card.type].buyer?.kind === 'road', `${EMPLOYEES[card.type].name} does not drive`);
  const res = checkRoute(state, p, card.type, route);
  if ('error' in res) fail(res.error);
  const per = buyerPerSource(p, card.type);
  const got: Partial<Record<Drink, number>> = {};
  for (const i of res.sources) {
    const d = state.map.drinks[i].drink;
    p.goods[d] += per;
    got[d] = (got[d] ?? 0) + per;
  }
  markUsed(state, card.id);
  log(state, { type: 'buy', player: p.id, card: card.id, route, drinks: got });
}

export function checkFlight(state: GameState, p: PlayerState, type: EmployeeType, tiles: TilePos[]): { sources: number[] } | { error: string } {
  const map = state.map;
  if (!tiles.length) return { error: 'Empty flight' };
  const range = buyerRange(p, type);
  if (tiles.length - 1 > range) return { error: `A flight covers at most ${range + 1} tiles` };
  const starts = playerEntrances(state, p).map(tileOf);
  if (!starts.some((t) => t.tr === tiles[0].tr && t.tc === tiles[0].tc)) return { error: 'The flight starts on the tile of one of your restaurant entrances' };
  const seen = new Set<string>();
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    if (t.tr < 0 || t.tc < 0 || t.tr >= map.rows || t.tc >= map.cols) return { error: 'Off the board' };
    if (seen.has(`${t.tr},${t.tc}`)) return { error: 'A zeppelin may not cover the same tile twice' };
    seen.add(`${t.tr},${t.tc}`);
    if (i > 0 && Math.abs(t.tr - tiles[i - 1].tr) + Math.abs(t.tc - tiles[i - 1].tc) !== 1) return { error: 'Zeppelins fly orthogonally, one tile at a time' };
  }
  const sources: number[] = [];
  map.drinks.forEach((d, i) => {
    const t = tileOf(d.pos);
    if (seen.has(`${t.tr},${t.tc}`)) sources.push(i);
  });
  return { sources };
}

export function doFly(state: GameState, p: PlayerState, cardId: string, tiles: TilePos[]): void {
  requireStep(state, 'production');
  const card = usableCard(state, p, cardId);
  check(EMPLOYEES[card.type].buyer?.kind === 'zeppelin', `${EMPLOYEES[card.type].name} does not fly`);
  const res = checkFlight(state, p, card.type, tiles);
  if ('error' in res) fail(res.error);
  const per = buyerPerSource(p, card.type);
  const got: Partial<Record<Drink, number>> = {};
  for (const i of res.sources) {
    const d = state.map.drinks[i].drink;
    p.goods[d] += per;
    got[d] = (got[d] ?? 0) + per;
  }
  markUsed(state, card.id);
  log(state, { type: 'buy', player: p.id, card: card.id, tiles, drinks: got });
}

// ---------------------------------------------------------------- houses and gardens

export function newHouseCells(topLeft: Pos, vertical: boolean, gardenFirst: boolean): { house: Pos[]; garden: Pos[] } {
  if (vertical) {
    const all = rectCells(topLeft, 2, 3);
    return gardenFirst ? { garden: all.slice(0, 2), house: all.slice(2) } : { house: all.slice(0, 4), garden: all.slice(4) };
  }
  const rows = [0, 1].map((r) => [0, 1, 2].map((c) => ({ r: topLeft.r + r, c: topLeft.c + c })));
  const gardenCol = gardenFirst ? 0 : 2;
  return {
    garden: rows.map((row) => row[gardenCol]),
    house: rows.flatMap((row) => row.filter((_, i) => i !== gardenCol)),
  };
}

export function placeHouseError(state: GameState, topLeft: Pos, vertical: boolean, gardenFirst: boolean): string | null {
  if (!state.houseTilesLeft.length) return 'No house tiles left';
  const { house, garden } = newHouseCells(topLeft, vertical, gardenFirst);
  const all = [...house, ...garden];
  for (const q of all) {
    if (!inBounds(state.map, q)) return 'Off the board';
    if (cellAt(state.map, q).kind !== 'empty') return 'Houses go on empty squares';
  }
  if (!adjacentToRoad(state.map, all)) return 'New houses must be next to a road';
  return null;
}

export function doPlaceHouse(state: GameState, p: PlayerState, cardId: string, topLeft: Pos, vertical: boolean, gardenFirst: boolean): void {
  requireStep(state, 'houses');
  const card = usableCard(state, p, cardId);
  check(card.type === 'new_business_developer', 'Only a new business developer places houses');
  const err = placeHouseError(state, topLeft, vertical, gardenFirst);
  if (err) fail(err);
  const { house, garden } = newHouseCells(topLeft, vertical, gardenFirst);
  const id = Math.max(0, ...state.map.houses.map((h) => h.id)) + 1;
  const number = state.houseTilesLeft.shift()!;
  state.map.houses.push({ id, number, cells: house, garden, placed: true, demand: [], demandOwners: [] });
  for (const q of house) state.map.cells[q.r][q.c] = { kind: 'house', houseId: id };
  for (const q of garden) state.map.cells[q.r][q.c] = { kind: 'garden', houseId: id };
  markUsed(state, card.id);
  log(state, { type: 'placeHouse', player: p.id, house: id, number, cells: house, garden });
}

export function gardenCells(house: { cells: Pos[] }, side: 'N' | 'E' | 'S' | 'W'): Pos[] {
  const r0 = Math.min(...house.cells.map((q) => q.r));
  const c0 = Math.min(...house.cells.map((q) => q.c));
  switch (side) {
    case 'N': return [{ r: r0 - 1, c: c0 }, { r: r0 - 1, c: c0 + 1 }];
    case 'S': return [{ r: r0 + 2, c: c0 }, { r: r0 + 2, c: c0 + 1 }];
    case 'W': return [{ r: r0, c: c0 - 1 }, { r: r0 + 1, c: c0 - 1 }];
    case 'E': return [{ r: r0, c: c0 + 2 }, { r: r0 + 1, c: c0 + 2 }];
  }
}

export function addGardenError(state: GameState, houseId: number, side: 'N' | 'E' | 'S' | 'W'): string | null {
  const h = state.map.houses.find((x) => x.id === houseId);
  if (!h) return 'Unknown house';
  if (h.garden) return 'That house already has a garden';
  if (state.gardenTilesLeft <= 0) return 'No garden tiles left';
  for (const q of gardenCells(h, side)) {
    if (!inBounds(state.map, q)) return 'Off the board';
    if (cellAt(state.map, q).kind !== 'empty') return 'Gardens go on empty squares';
  }
  return null;
}

export function doAddGarden(state: GameState, p: PlayerState, cardId: string, houseId: number, side: 'N' | 'E' | 'S' | 'W'): void {
  requireStep(state, 'houses');
  const card = usableCard(state, p, cardId);
  check(card.type === 'new_business_developer', 'Only a new business developer adds gardens');
  const err = addGardenError(state, houseId, side);
  if (err) fail(err);
  const h = state.map.houses.find((x) => x.id === houseId)!;
  h.garden = gardenCells(h, side);
  for (const q of h.garden) state.map.cells[q.r][q.c] = { kind: 'garden', houseId };
  state.gardenTilesLeft--;
  markUsed(state, card.id);
  log(state, { type: 'addGarden', player: p.id, house: houseId, garden: h.garden });
}

// ---------------------------------------------------------------- restaurants

/** Legal-placement check shared by setup and the local/regional managers. */
export function restaurantPlacementError(
  state: GameState,
  topLeft: Pos,
  entrance: Corner,
  opts: { initial?: boolean; ignoreRestaurant?: string; rangeFrom?: PlayerState; range?: number },
): string | null {
  const map = state.map;
  const cells = restaurantCells({ topLeft });
  for (const q of cells) {
    if (!inBounds(map, q)) return 'Off the board';
    const cell = cellAt(map, q);
    const free = cell.kind === 'empty' || (opts.ignoreRestaurant && cell.kind === 'restaurant' && cell.restaurantId === opts.ignoreRestaurant);
    if (!free) return 'Restaurants go on empty squares';
  }
  const ent = cornerCell(topLeft, entrance);
  if (!entranceTouchesRoad(map, ent)) return 'The entrance must touch a road';
  if (opts.initial) {
    const t = tileOf(ent);
    for (const r of state.restaurants) {
      const e = tileOf(cornerCell(r.topLeft, r.entrance));
      if (e.tr === t.tr && e.tc === t.tc) return 'At the start, two entrances may not share a map tile';
    }
  }
  if (opts.rangeFrom && opts.range !== undefined) {
    const dist = roadDistances(map, playerEntrances(state, opts.rangeFrom));
    const best = Math.min(...cells.map((q) => costInto(map, dist, q)));
    if (best > opts.range) return `Out of range (range ${opts.range})`;
  }
  return null;
}

export function putRestaurant(state: GameState, r: Restaurant): void {
  for (const q of restaurantCells(r)) state.map.cells[q.r][q.c] = { kind: 'restaurant', restaurantId: r.id };
  state.restaurants.push(r);
}

export function nextRestaurantId(state: GameState, p: PlayerState): string {
  let i = 1;
  while (state.restaurants.some((r) => r.id === `${p.id}-r${i}`)) i++;
  return `${p.id}-r${i}`;
}

export function doPlaceRestaurant(state: GameState, p: PlayerState, cardId: string, topLeft: Pos, entrance: Corner): void {
  requireStep(state, 'restaurants');
  const card = usableCard(state, p, cardId);
  check(card.type === 'local_manager' || card.type === 'regional_manager', 'Only local and regional managers place restaurants');
  check(p.restaurantsLeft > 0, 'You have no restaurants left');
  const local = card.type === 'local_manager';
  const err = restaurantPlacementError(state, topLeft, entrance, local ? { rangeFrom: p, range: 3 } : {});
  if (err) fail(err);
  const r: Restaurant = { id: nextRestaurantId(state, p), owner: p.id, topLeft, entrance, status: local ? 'coming_soon' : 'open' };
  putRestaurant(state, r);
  p.restaurantsLeft--;
  markUsed(state, card.id);
  log(state, { type: 'placeRestaurant', player: p.id, restaurant: { ...r } });
}

export function doMoveRestaurant(state: GameState, p: PlayerState, cardId: string, restaurantId: string, topLeft: Pos, entrance: Corner): void {
  requireStep(state, 'restaurants');
  const card = usableCard(state, p, cardId);
  check(card.type === 'regional_manager', 'Only a regional manager moves restaurants');
  const r = state.restaurants.find((x) => x.id === restaurantId && x.owner === p.id);
  check(r, 'Not one of your restaurants');
  const err = restaurantPlacementError(state, topLeft, entrance, { ignoreRestaurant: r.id });
  if (err) fail(err);
  for (const q of restaurantCells(r)) state.map.cells[q.r][q.c] = { kind: 'empty' };
  state.restaurants = state.restaurants.filter((x) => x.id !== r.id);
  const moved: Restaurant = { ...r, topLeft, entrance, status: 'open' };
  putRestaurant(state, moved);
  markUsed(state, card.id);
  log(state, { type: 'moveRestaurant', player: p.id, restaurant: { ...moved }, from: r.topLeft });
}

// re-exported helpers used by legal-move enumeration
export { orthNeighbors, DIRS, blockOf, crossing };
export type { Good };
