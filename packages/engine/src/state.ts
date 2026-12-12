import { EMPLOYEES, SALARIED_MARKETEERS } from './data/employees.js';
import { RESERVE_PRICE_TIE_ORDER, RESERVE_PRICES_BANK_PER_PLAYER, reserveSlots, SALARY } from './data/components.js';
import { moduleOn } from './data/expansion.js';
import { entranceCells } from './map.js';
import type { Card, EmployeeType, GameEvent, GameState, Good, GoodCounts, MilestoneId, PlayerId, PlayerState, Pos } from './types.js';

export class IllegalActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IllegalActionError';
  }
}

export function fail(message: string): never {
  throw new IllegalActionError(message);
}

export function check(cond: unknown, message: string): asserts cond {
  if (!cond) fail(message);
}

export function emptyGoods(): GoodCounts {
  return { burger: 0, pizza: 0, beer: 0, lemonade: 0, soda: 0 };
}

export function player(state: GameState, id: PlayerId): PlayerState {
  const p = state.players.find((x) => x.id === id);
  if (!p) fail(`Unknown player ${id}`);
  return p;
}

export function log(state: GameState, event: GameEvent): void {
  state.log.push({ turn: state.turn, phase: state.phase, ...event });
}

export function newCard(state: GameState, type: EmployeeType): Card {
  return { id: `c${state.nextCardId++}`, type };
}

export function findCard(p: PlayerState, cardId: string): Card | undefined {
  return p.cards.find((c) => c.id === cardId);
}

export function ceoCard(p: PlayerState): Card {
  return p.cards.find((c) => c.type === 'ceo')!;
}

/** Cards at work this turn (CEO included). */
export function atWork(p: PlayerState): Card[] {
  const ids = new Set(p.structure.map((s) => s.cardId));
  return p.cards.filter((c) => c.type === 'ceo' || ids.has(c.id));
}

export function atWorkOfType(p: PlayerState, ...types: EmployeeType[]): Card[] {
  return atWork(p).filter((c) => types.includes(c.type));
}

export function countAtWork(p: PlayerState, type: EmployeeType): number {
  return atWorkOfType(p, type).length;
}

export function onBeach(p: PlayerState, cardId: string): boolean {
  return p.beach.includes(cardId);
}

// ---------------------------------------------------------------- milestones

export function milestonesOn(state: GameState): boolean {
  return state.variant === 'standard';
}

export function hasMilestone(p: PlayerState, m: MilestoneId): boolean {
  return p.milestones.includes(m);
}

/** Has the milestone and gained it in an earlier turn. */
export function hasMilestoneSinceEarlierTurn(state: GameState, p: PlayerState, m: MilestoneId): boolean {
  return hasMilestone(p, m) && (p.milestoneTurns[m] ?? state.turn) < state.turn;
}

export function milestoneAvailable(state: GameState, m: MilestoneId): boolean {
  return milestonesOn(state) && !state.milestonesGone.includes(m);
}

/** Claim a milestone if it is still available; returns true when newly claimed. */
export function claimMilestone(state: GameState, p: PlayerState, m: MilestoneId): boolean {
  if (!milestoneAvailable(state, m) || hasMilestone(p, m)) return false;
  p.milestones.push(m);
  p.milestoneTurns[m] = state.turn;
  if (!state.milestonesClaimedThisTurn.includes(m)) state.milestonesClaimedThisTurn.push(m);
  log(state, { type: 'milestone', player: p.id, milestone: m });
  applyImmediateMilestone(state, p, m);
  return true;
}

function applyImmediateMilestone(state: GameState, p: PlayerState, m: MilestoneId): void {
  const gain = (type: EmployeeType, n: number) => {
    for (let i = 0; i < n && state.supply[type] > 0; i++) {
      state.supply[type]--;
      const card = newCard(state, type);
      p.cards.push(card);
      p.beach.push(card.id);
      log(state, { type: 'gainCard', player: p.id, card: card.id, employee: type, reason: m });
    }
  };
  if (m === 'first_hire_3') gain('management_trainee', 2);
  if (m === 'first_burger_produced') gain('burger_cook', 1);
  if (m === 'first_pizza_produced') gain('pizza_cook', 1);
}

// ---------------------------------------------------------------- money

/**
 * Pay `amount` from the bank to a player. Breaks the bank when it runs dry:
 * first break reveals the reserve cards; second break (or first in the introductory game)
 * ends the game after dinnertime, and the bank keeps paying on credit.
 */
export function bankPays(state: GameState, p: PlayerState, amount: number, reason: string): void {
  if (amount <= 0) {
    if (amount < 0) playerPaysBank(state, p, -amount, reason);
    return;
  }
  let owed = amount;
  while (owed > 0) {
    if (state.gameEndTriggered || state.bank >= owed) {
      state.bank -= owed;
      p.cash += owed;
      owed = 0;
    } else {
      p.cash += state.bank;
      owed -= state.bank;
      state.bank = 0;
      breakBank(state);
    }
  }
  log(state, { type: 'income', player: p.id, amount, reason });
  if (p.cash >= 20) claimMilestone(state, p, 'first_cash_20');
}

export function playerPaysBank(state: GameState, p: PlayerState, amount: number, reason: string): void {
  p.cash -= amount;
  state.bank += amount;
  log(state, { type: 'payment', player: p.id, amount, reason });
}

export function breakBank(state: GameState): void {
  state.bankBreaks++;
  log(state, { type: 'bankBreak', count: state.bankBreaks });
  if (state.variant === 'introductory' || state.bankBreaks >= 2) {
    state.gameEndTriggered = true;
    return;
  }
  state.reserveRevealed = true;
  const values = state.players.map((p) => p.reserve ?? 0);
  if (moduleOn(state.content, 'reserve_prices')) {
    // Reserve Prices: $200 per player into the bank; the most common card sets the base unit price.
    const added = RESERVE_PRICES_BANK_PER_PLAYER * state.players.length;
    state.bank += added;
    const tally = new Map<number, number>();
    for (const v of values) if (v) tally.set(v, (tally.get(v) ?? 0) + 1);
    const best = [...tally.entries()].sort((a, b) => b[1] - a[1] || RESERVE_PRICE_TIE_ORDER.indexOf(a[0]) - RESERVE_PRICE_TIE_ORDER.indexOf(b[0]))[0];
    if (best) state.basePrice = best[0];
    log(state, { type: 'reserveRevealed', reserves: Object.fromEntries(state.players.map((p) => [p.id, p.reserve])), basePrice: state.basePrice, bankAdded: added });
    return;
  }
  // First break: reveal reserve cards, add their money, and set CEO slots for later turns.
  state.bank += values.reduce((a, b) => a + b, 0);
  const tally = new Map<number, number>();
  for (const v of values) if (v) tally.set(reserveSlots(v), (tally.get(reserveSlots(v)) ?? 0) + 1);
  let bestSlots = state.ceoSlots;
  let bestCount = -1;
  for (const [slots, count] of tally) {
    if (count > bestCount || (count === bestCount && slots > bestSlots)) {
      bestSlots = slots;
      bestCount = count;
    }
  }
  state.nextCeoSlots = bestSlots;
  log(state, { type: 'reserveRevealed', reserves: Object.fromEntries(state.players.map((p) => [p.id, p.reserve])), ceoSlots: bestSlots, bankAdded: values.reduce((a, b) => a + b, 0) });
}

export interface BankBreakForecast {
  /** Money the reserve cards would add to the bank. */
  bankAdded: number;
  /** CEO slots from the following turn (base game), or the base unit price (Reserve Prices module). */
  ceoSlots?: number;
  basePrice?: number;
}

/**
 * What the first bank break would do with the reserve cards as they lie now: null when it would not reveal them (they
 * are already revealed, or the introductory game ends at the break). Pass only a state whose reserve cards are known
 * (the full game, or the view of a player who may look at them): a hidden card (-1) gives null.
 */
export function forecastBankBreak(state: GameState): BankBreakForecast | null {
  if (state.reserveRevealed || state.variant === 'introductory' || state.bankBreaks > 0) return null;
  if (state.players.some((p) => p.reserve === -1)) return null;
  const s: GameState = structuredClone(state);
  const at = s.log.length;
  breakBank(s);
  const e = s.log.slice(at).find((x) => x.type === 'reserveRevealed') as { bankAdded?: number; ceoSlots?: number; basePrice?: number } | undefined;
  if (!e) return null;
  return { bankAdded: e.bankAdded ?? 0, ...(e.ceoSlots !== undefined ? { ceoSlots: e.ceoSlots } : {}), ...(e.basePrice !== undefined ? { basePrice: e.basePrice } : {}) };
}

// ---------------------------------------------------------------- pricing and income rules

export function hasDriveIn(p: PlayerState): boolean {
  return atWorkOfType(p, 'local_manager', 'regional_manager').length > 0;
}

export function playerEntrances(state: GameState, p: PlayerState, includeComingSoon = false): Pos[] {
  const drive = hasDriveIn(p);
  return state.restaurants
    .filter((r) => r.owner === p.id && (includeComingSoon || r.status === 'open'))
    .flatMap((r) => entranceCells(r, drive));
}

export function unitPrice(state: GameState, p: PlayerState): number {
  let price = state.basePrice;
  for (const c of atWork(p)) price += EMPLOYEES[c.type].priceModifier ?? 0;
  if (hasMilestone(p, 'first_lower_prices')) price -= 1;
  return price;
}

export function milestoneBonus(p: PlayerState, good: Good): number {
  if (good === 'burger') return hasMilestone(p, 'first_burger_marketed') ? 5 : 0;
  if (good === 'pizza') return hasMilestone(p, 'first_pizza_marketed') ? 5 : 0;
  return hasMilestone(p, 'first_drink_marketed') ? 5 : 0;
}

export function cfoActive(state: GameState, p: PlayerState): boolean {
  return countAtWork(p, 'cfo') > 0 || hasMilestoneSinceEarlierTurn(state, p, 'first_cash_100');
}

export function waitressPay(p: PlayerState): number {
  return hasMilestone(p, 'first_waitress') ? 5 : 3;
}

/** Salary owed now, after discounts, for the cards the player keeps. */
export function salaryDue(state: GameState, p: PlayerState, firing: string[] = []): { gross: number; discount: number; due: number; salaried: Card[] } {
  if (state.variant === 'introductory') return { gross: 0, discount: 0, due: 0, salaried: [] };
  const fired = new Set(firing);
  const freeMarketeers = hasMilestone(p, 'first_billboard');
  const salaried = [...p.cards, ...p.busy].filter(
    (c) => !fired.has(c.id) && EMPLOYEES[c.type].salary && !(freeMarketeers && SALARIED_MARKETEERS.includes(c.type)),
  );
  const gross = salaried.length * SALARY;
  let discount = 0;
  if (hasMilestone(p, 'first_train')) discount += 15;
  discount += unusedRecruitDiscount(state, p, fired) * SALARY;
  return { gross, discount, due: Math.max(0, gross - discount), salaried };
}

/** Unused recruiting actions of recruiting managers / HR directors at work (FAQ ruling). */
export function unusedRecruitDiscount(state: GameState, p: PlayerState, fired: Set<string> = new Set()): number {
  const work = atWork(p).filter((c) => !fired.has(c.id));
  const managerCapacity = work.reduce((n, c) => n + (c.type === 'recruiting_manager' || c.type === 'hr_director' ? EMPLOYEES[c.type].recruits! : 0), 0);
  const freeRecruits = 1 + work.filter((c) => c.type === 'recruiting_girl').length;
  const used = state.recruitsUsed[p.id] ?? 0;
  return Math.max(0, managerCapacity - Math.max(0, used - freeRecruits));
}

export function totalGoods(g: GoodCounts): number {
  return g.burger + g.pizza + g.beer + g.lemonade + g.soda;
}
