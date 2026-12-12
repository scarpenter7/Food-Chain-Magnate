import { describe, expect, it } from 'vitest';
import { applyAction, canUndo, createGame, getPendingDecisions, newUndoLog, recordMove, tryApplyAction, undoMove } from '../src/index.js';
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
  can(player: string) {
    return canUndo(this.log, player);
  }
  undo(player: string) {
    const r = undoMove(this.log, player);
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
  t.do({ type: 'endTurn', player: 'a' });
  return t;
}

const endWorkingTurn = (t: Table, who: string) => t.do({ type: 'endTurn', player: who });

describe('undo within your turn', () => {
  it('takes back your moves one at a time, back to the exact earlier state', () => {
    const t = working();
    const start = JSON.stringify(t.state);
    t.do({ type: 'recruit', player: 'a', employee: 'waitress' });
    const afterOne = JSON.stringify(t.state);
    t.do({ type: 'endStep', player: 'a' }); // moving to the next step is not ending the turn
    expect(t.can('a')).toBe(true);
    expect(t.can('b')).toBe(false);
    t.undo('a');
    expect(JSON.stringify(t.state)).toBe(afterOne);
    t.undo('a');
    expect(JSON.stringify(t.state)).toBe(start);
    // the turn-order choice was committed by ending that turn
    expect(t.can('a')).toBe(false);
  });

  it('ending the turn passes play on and locks everything before it', () => {
    const t = working();
    t.do({ type: 'recruit', player: 'a', employee: 'trainer' });
    endWorkingTurn(t, 'a');
    expect(t.state.working!.player).toBe('b');
    expect(t.can('a')).toBe(false);
    expect(t.can('b')).toBe(false);
  });

  it('ending the last working step is the same as ending the turn', () => {
    const t = working();
    for (let i = 0; i < 5; i++) t.do({ type: 'endStep', player: 'a' });
    expect(t.can('a')).toBe(true);
    t.do({ type: 'endStep', player: 'a' });
    expect(t.state.working!.player).toBe('b');
    expect(t.can('a')).toBe(false);
  });

  it('endTurn in the working phase skips the remaining steps', () => {
    const t = working();
    expect(t.state.working!.step).toBe('recruit');
    endWorkingTurn(t, 'a');
    expect(t.state.working!.player).toBe('b');
    expect(t.state.working!.step).toBe('recruit');
  });

  it('a starting restaurant or a turn-order spot can be changed until you end your turn', () => {
    let s = createGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], seed: 1, turnOrder: ['a', 'b'], map: TEST_MAP });
    const t = new Table(s);
    t.do({ type: 'placeInitialRestaurant', player: 'b', topLeft: { r: 8, c: 5 }, entrance: 'NW' });
    expect(getPendingDecisions(t.state)).toEqual([{ player: 'b', kind: 'endTurn', simultaneous: false }]);
    // no second placement before ending or undoing
    expect(tryApplyAction(t.state, { type: 'placeInitialRestaurant', player: 'b', topLeft: { r: 3, c: 0 }, entrance: 'NE' }).ok).toBe(false);
    t.undo('b');
    expect(t.state.restaurants).toHaveLength(0);
    t.do({ type: 'placeInitialRestaurant', player: 'b', topLeft: { r: 3, c: 0 }, entrance: 'NE' });
    t.do({ type: 'endTurn', player: 'b' });
    expect(getPendingDecisions(t.state)[0].player).toBe('a');
    expect(t.can('b')).toBe(false);
    s = t.state;
    void s;
  });

  it('secret and simultaneous choices are locked in when submitted', () => {
    const t = new Table(twoPlayerGame());
    // jump to payday-like simultaneous choice: reserve cards at setup are already done, use restructuring of turn 2
    t.state.phase = 'restructuring';
    t.state.turn = 2;
    const wa = give(t.state, 'a', 'waitress');
    give(t.state, 'b', 'waitress');
    t.state.waitingFor = ['a', 'b'];
    t.state.awaitingEndTurn = null;
    t.log = newUndoLog(t.state);
    t.do({ type: 'submitStructure', player: 'a', structure: [{ cardId: wa, parent: 'ceo' }] });
    expect(t.can('a')).toBe(false);
  });

  it('works for training (milestones claimed by the move are given back)', () => {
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

  it('nothing can be undone once the game is over', () => {
    const t = working();
    t.state.bankBreaks = 1;
    t.state.reserveRevealed = true;
    t.state.bank = 1;
    t.state.map.houses[0].demand = ['burger'];
    pl(t.state, 'a').goods.burger = 1;
    t.log = newUndoLog(t.state);
    endWorkingTurn(t, 'a');
    endWorkingTurn(t, 'b');
    expect(t.state.phase).toBe('game_over');
    expect(t.can('a')).toBe(false);
    expect(t.can('b')).toBe(false);
  });
});

describe('practice mode: undo any move against computer players', () => {
  function practice(): Table {
    const t = new Table(twoPlayerGame());
    t.log = newUndoLog(t.state, { unlimited: true });
    return t;
  }

  it("takes back moves past the end of the turn, with the computer player's moves after them", () => {
    const t = practice();
    const start = JSON.stringify(t.state);
    t.do({ type: 'chooseTurnOrder', player: 'a', position: 0 });
    t.do({ type: 'endTurn', player: 'a' }); // b (computer) places automatically, then a works
    const beforeRecruit = JSON.stringify(t.state);
    t.do({ type: 'recruit', player: 'a', employee: 'waitress' });
    t.do({ type: 'endTurn', player: 'a' });
    t.do({ type: 'recruit', player: 'b', employee: 'trainer' });
    t.do({ type: 'endTurn', player: 'b' }); // dinner, payday...
    expect(t.state.phase).toBe('payday');
    expect(canUndo(t.log, 'a')).toBe(false); // b's moves came after: only with rollBack
    expect(canUndo(t.log, 'a', { rollBack: ['b'] })).toBe(true);
    let r = undoMove(t.log, 'a', { rollBack: ['b'] })!;
    expect(r.undone.action.type).toBe('endTurn');
    expect(r.state.working!.player).toBe('a');
    r = undoMove(r.log, 'a', { rollBack: ['b'] })!;
    expect(JSON.stringify(r.state)).toBe(beforeRecruit);
    r = undoMove(r.log, 'a', { rollBack: ['b'] })!;
    r = undoMove(r.log, 'a', { rollBack: ['b'] })!;
    expect(JSON.stringify(r.state)).toBe(start);
    expect(canUndo(r.log, 'a', { rollBack: ['b'] })).toBe(false);
  });

  it('can take back moves after hidden information came out (the restructuring reveal, game over)', () => {
    const t = practice();
    t.state.bankBreaks = 1;
    t.state.reserveRevealed = true;
    t.state.bank = 1;
    t.state.map.houses[0].demand = ['burger'];
    pl(t.state, 'a').goods.burger = 1;
    t.log = newUndoLog(t.state, { unlimited: true });
    t.do({ type: 'chooseTurnOrder', player: 'a', position: 0 });
    t.do({ type: 'endTurn', player: 'a' });
    t.do({ type: 'endTurn', player: 'a' });
    t.do({ type: 'endTurn', player: 'b' });
    expect(t.state.phase).toBe('game_over');
    const r = undoMove(t.log, 'a', { rollBack: ['b'] })!;
    expect(r.state.phase).toBe('working');
    expect(r.state.working!.player).toBe('a');
  });
});
