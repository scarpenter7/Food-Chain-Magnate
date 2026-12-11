import { describe, expect, it } from 'vitest';
import { applyAction, canUndo, createGame, newUndoLog, recordMove, undoMove } from '../src/index.js';
import type { Action, GameState, UndoLog } from '../src/index.js';
import { give, pl, TEST_MAP, twoPlayerGame } from './helpers.js';

/** A tiny game driver that keeps an undo log, the way a UI or server would. */
class Table {
  log: UndoLog;
  constructor(public state: GameState) {
    this.log = newUndoLog(state);
  }
  do(a: Action) {
    const before = this.state;
    const r = applyAction(before, a);
    this.state = r.state;
    this.log = recordMove(this.log, before, a, r);
    return this;
  }
  can(player: string, rollBack: string[] = []) {
    return canUndo(this.log, player, { rollBack });
  }
  undo(player: string, rollBack: string[] = []) {
    const r = undoMove(this.log, player, { rollBack });
    if (!r) throw new Error('undo refused');
    this.state = r.state;
    this.log = r.log;
    return r;
  }
}

function atWorkUnderCeo(s: GameState, playerId: string, ids: string[]) {
  const p = pl(s, playerId);
  p.structure = ids.map((cardId) => ({ cardId, parent: 'ceo' }));
  p.beach = p.cards.filter((c) => c.type !== 'ceo' && !ids.includes(c.id)).map((c) => c.id);
}

/** Two players at the start of A's working turn 1. */
function working(): Table {
  const t = new Table(twoPlayerGame());
  t.do({ type: 'chooseTurnOrder', player: 'a', position: 0 });
  return t;
}

describe('undo', () => {
  it('takes back your own moves, one at a time, back to the exact earlier state', () => {
    const t = working();
    const start = JSON.stringify(t.state);
    t.do({ type: 'recruit', player: 'a', employee: 'waitress' });
    const afterOne = JSON.stringify(t.state);
    t.do({ type: 'endStep', player: 'a' });
    expect(t.can('a')).toBe(true);
    expect(t.can('b')).toBe(false);
    t.undo('a');
    expect(JSON.stringify(t.state)).toBe(afterOne);
    t.undo('a');
    expect(JSON.stringify(t.state)).toBe(start);
    // choosing turn order revealed nothing either
    t.undo('a');
    expect(t.state.phase).toBe('order_of_business');
    expect(t.can('a')).toBe(false);
  });

  it('allows undoing a move that passed play on, until the next player acts', () => {
    const t = working();
    for (let i = 0; i < 6; i++) t.do({ type: 'endStep', player: 'a' });
    expect(t.state.working!.player).toBe('b');
    expect(t.can('a')).toBe(true);
    t.do({ type: 'recruit', player: 'b', employee: 'trainer' });
    expect(t.can('a')).toBe(false);
    // ...unless B is a computer player whose moves may be rolled back
    expect(t.can('a', ['b'])).toBe(true);
    const r = t.undo('a', ['b']);
    expect(r.undone.map((m) => m.player)).toEqual(['a', 'b']);
    expect(t.state.working!.player).toBe('a');
  });

  it('secret structures: you may change yours while others are still choosing; never after the reveal', () => {
    let s = createGame({ players: ['a', 'b', 'c'].map((id) => ({ id, name: id })), seed: 3, turnOrder: ['a', 'b', 'c'], map: [...TEST_MAP!, ...[]].map((r) => [...r, { tileId: 't05', rotation: 0 }]) });
    s = applyAction(s, { type: 'placeInitialRestaurant', player: 'c', topLeft: { r: 8, c: 5 }, entrance: 'NW' }).state;
    s = applyAction(s, { type: 'placeInitialRestaurant', player: 'b', topLeft: { r: 0, c: 13 }, entrance: 'SW' }).state;
    s = applyAction(s, { type: 'placeInitialRestaurant', player: 'a', topLeft: { r: 3, c: 0 }, entrance: 'NE' }).state;
    // jump to a restructuring with cards in hand
    s.phase = 'restructuring';
    s.turn = 2;
    const wa = give(s, 'a', 'waitress');
    const wb = give(s, 'b', 'waitress');
    give(s, 'c', 'waitress');
    s.waitingFor = ['a', 'b', 'c'];
    const t = new Table(s);
    t.do({ type: 'submitStructure', player: 'a', structure: [{ cardId: wa, parent: 'ceo' }] });
    t.do({ type: 'submitStructure', player: 'b', structure: [{ cardId: wb, parent: 'ceo' }] });
    expect(t.can('a')).toBe(true); // B's secret choice stays
    t.undo('a');
    expect(t.state.waitingFor.sort()).toEqual(['a', 'c']);
    expect(pl(t.state, 'b').pendingStructure).toHaveLength(1);
    t.do({ type: 'submitStructure', player: 'a', structure: [] });
    t.do({ type: 'submitStructure', player: 'c', structure: [] }); // reveal
    expect(t.state.phase).toBe('order_of_business');
    expect(t.can('a')).toBe(false);
    expect(t.can('c')).toBe(false);
  });

  it('the last reserve card choice starts turn 1 (structures revealed): no undo; earlier choices can be changed', () => {
    let s = createGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], seed: 1, turnOrder: ['a', 'b'], map: TEST_MAP });
    s = applyAction(s, { type: 'placeInitialRestaurant', player: 'b', topLeft: { r: 8, c: 5 }, entrance: 'NW' }).state;
    const t = new Table(s);
    t.do({ type: 'placeInitialRestaurant', player: 'a', topLeft: { r: 3, c: 0 }, entrance: 'NE' });
    t.do({ type: 'chooseReserve', player: 'a', value: 300 });
    expect(t.can('a')).toBe(true);
    t.do({ type: 'chooseReserve', player: 'b', value: 100 });
    expect(t.can('a')).toBe(false);
    expect(t.can('b')).toBe(false);
  });

  it('a dinnertime that breaks the bank (reserves turned up) cannot be undone; a quiet one can', () => {
    const quiet = working();
    quiet.state.map.houses[0].demand = ['burger'];
    pl(quiet.state, 'a').goods.burger = 1;
    for (let i = 0; i < 6; i++) quiet.do({ type: 'endStep', player: 'a' });
    for (let i = 0; i < 6; i++) quiet.do({ type: 'endStep', player: 'b' });
    expect(quiet.state.phase).toBe('payday');
    expect(pl(quiet.state, 'a').cash).toBe(10);
    expect(quiet.can('b')).toBe(true);

    const loud = working();
    loud.state.bank = 5;
    loud.state.map.houses[0].demand = ['burger'];
    pl(loud.state, 'a').goods.burger = 1;
    for (let i = 0; i < 6; i++) loud.do({ type: 'endStep', player: 'a' });
    for (let i = 0; i < 6; i++) loud.do({ type: 'endStep', player: 'b' });
    expect(loud.state.reserveRevealed).toBe(true);
    expect(loud.can('b')).toBe(false);
  });

  it('gaining "First to have $20" (a look at the reserves) cannot be undone', () => {
    const t = working();
    t.state.map.houses[0].demand = ['burger', 'burger'];
    pl(t.state, 'a').goods.burger = 2;
    for (let i = 0; i < 6; i++) t.do({ type: 'endStep', player: 'a' });
    for (let i = 0; i < 6; i++) t.do({ type: 'endStep', player: 'b' });
    expect(pl(t.state, 'a').milestones).toContain('first_cash_20');
    expect(t.can('b')).toBe(false);
  });

  it('nothing can be undone once the game is over', () => {
    const t = working();
    t.state.bankBreaks = 1;
    t.state.reserveRevealed = true;
    t.state.bank = 1;
    t.state.map.houses[0].demand = ['burger'];
    pl(t.state, 'a').goods.burger = 1;
    for (let i = 0; i < 6; i++) t.do({ type: 'endStep', player: 'a' });
    for (let i = 0; i < 6; i++) t.do({ type: 'endStep', player: 'b' });
    expect(t.state.phase).toBe('game_over');
    expect(t.can('b')).toBe(false);
  });

  it('works for training and campaigns too (milestones claimed by the move are given back)', () => {
    const t = working();
    const tr = give(t.state, 'a', 'trainer');
    const kt = give(t.state, 'a', 'kitchen_trainee');
    atWorkUnderCeo(t.state, 'a', [tr]);
    t.state.working!.trainerCapacity[tr] = 1;
    t.log = newUndoLog(t.state);
    t.do({ type: 'endStep', player: 'a' });
    t.do({ type: 'train', player: 'a', cardId: kt, path: ['burger_cook'], trainerIds: [tr] });
    expect(pl(t.state, 'a').milestones).toContain('first_train');
    t.undo('a');
    expect(pl(t.state, 'a').milestones).not.toContain('first_train');
    expect(t.state.milestonesClaimedThisTurn).not.toContain('first_train');
    expect(t.state.supply.burger_cook).toBe(6);
  });
});
