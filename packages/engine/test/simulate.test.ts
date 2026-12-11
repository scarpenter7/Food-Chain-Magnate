import { describe, expect, it } from 'vitest';
import { applyAction, canUndo, createGame, EXPANSION_MODULES, newUndoLog, recordMove, undoMove, getLegalActions, getPendingDecisions, getPlayerView, structureError } from '../src/index.js';
import type { Action, GameState } from '../src/index.js';
import { EMPLOYEES } from '../src/data/employees.js';
import { totalGoods } from '../src/state.js';

/** Tiny deterministic RNG for the test agents (separate from the game's RNG). */
function agentRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** A random agent that leans towards doing things rather than skipping. */
function pickAction(state: GameState, actions: Action[], rand: () => number): Action {
  const doing = actions.filter((a) => a.type !== 'endStep' && a.type !== 'passInitialRestaurant');
  if (state.phase === 'working') {
    // Always cook and fetch; market and expand often; recruit and train a lot.
    const prefer = doing.filter((a) => ['produce', 'drive', 'fly', 'errand', 'recruit', 'train'].includes(a.type));
    if (prefer.length && rand() < 0.9) return prefer[Math.floor(rand() * prefer.length)];
    if (doing.length && rand() < 0.6) return doing[Math.floor(rand() * doing.length)];
    return actions.find((a) => a.type === 'endStep')!;
  }
  if (state.phase === 'restructuring') return actions[actions.length - 1];
  const pool = doing.length ? doing : actions;
  return pool[Math.floor(rand() * pool.length)];
}

/** Money in play plus face-down reserve cards, minus everything the reserves can ever add. */
function moneyTotal(state: GameState): number {
  const reserves = state.content.modules.includes('reserve_prices')
    ? 200 * state.players.length
    : state.players.reduce((n, p) => n + (p.reserve ?? 0), 0);
  return state.bank + state.players.reduce((n, p) => n + p.cash, 0) + (state.reserveRevealed ? 0 : reserves) - reserves;
}

function play(seed: number, players: number, variant: 'standard' | 'introductory', maxTurns = 40, modules: string[] = []) {
  let state = createGame({ players: Array.from({ length: players }, (_, i) => ({ id: `p${i + 1}`, name: `P${i + 1}` })), seed, variant, content: { expansion: modules.length > 0, modules } });
  const rand = agentRng(seed * 7 + players);
  const startMoney = moneyTotal(state);
  let steps = 0;
  while (state.phase !== 'game_over' && state.turn <= maxTurns && steps < 20000) {
    const pending = getPendingDecisions(state);
    expect(pending.length).toBeGreaterThan(0);
    const d = pending[Math.floor(rand() * pending.length)];
    const actions = getLegalActions(state, d.player);
    expect(actions.length, `no legal actions for ${d.player} in ${state.phase}`).toBeGreaterThan(0);
    const a = pickAction(state, actions, rand);
    state = applyAction(state, a).state;
    steps++;
    // invariants
    if (!state.gameEndTriggered) expect(moneyTotal(state)).toBe(startMoney);
    for (const p of state.players) {
      for (const g of Object.values(p.goods)) expect(g).toBeGreaterThanOrEqual(0);
      expect(p.cards.filter((c) => c.type === 'ceo')).toHaveLength(1);
      if (state.phase === 'working') expect(structureError(p, p.structure.filter((x) => p.cards.some((c) => c.id === x.cardId)))).toBeNull();
    }
    for (const [t, n] of Object.entries(state.supply)) expect(n, `supply of ${t}`).toBeGreaterThanOrEqual(0);
    for (const h of state.map.houses) expect(h.demand.length).toBeLessThanOrEqual(h.garden ? 5 : 3);
  }
  return { state, steps };
}

describe('random full games', () => {
  for (const players of [2, 3, 4, 5]) {
    it(`${players} players, standard rules, never reaches an illegal state`, () => {
      for (let seed = 1; seed <= 3; seed++) {
        const { state } = play(seed * 101 + players, players, 'standard');
        expect(state.turn).toBeGreaterThan(1);
      }
    }, 120_000);
  }

  it('introductory games end at the first bank break', () => {
    let ended = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const { state } = play(seed, 2, 'introductory', 80);
      if (state.phase === 'game_over') {
        ended++;
        expect(state.bankBreaks).toBe(1);
        expect(state.ranking).toHaveLength(2);
      }
    }
    expect(ended).toBeGreaterThan(0);
  }, 120_000);

  it('plays with every implemented expansion module switched on', () => {
    const modules = EXPANSION_MODULES.filter((m) => m.implemented).map((m) => m.id);
    for (const players of [3, 5]) {
      const { state } = play(900 + players, players, 'standard', 40, modules);
      expect(state.turn).toBeGreaterThan(1);
    }
  }, 120_000);

  it('undo always restores the exact state before the move, in random games', () => {
    let state = createGame({ players: ['a', 'b', 'c'].map((id) => ({ id, name: id })), seed: 77 });
    let log = newUndoLog(state);
    const history: { state: GameState; player: string }[] = [];
    const rand = agentRng(77);
    let undos = 0;
    for (let step = 0; step < 1500 && state.phase !== 'game_over' && state.turn <= 12; step++) {
      const d = getPendingDecisions(state)[Math.floor(rand() * getPendingDecisions(state).length)];
      if (history.length && rand() < 0.15) {
        const last = history[history.length - 1];
        if (canUndo(log, last.player)) {
          const r = undoMove(log, last.player)!;
          expect(JSON.stringify(r.state)).toBe(JSON.stringify(last.state));
          state = r.state;
          log = r.log;
          history.pop();
          undos++;
          continue;
        }
      }
      const a = pickAction(state, getLegalActions(state, d.player), rand);
      const r = applyAction(state, a);
      log = recordMove(log, state, a, r);
      history.push({ state, player: a.player });
      if (log.moves.length === 0) history.length = 0;
      state = r.state;
    }
    expect(undos).toBeGreaterThan(5);
  }, 120_000);

  it('replays identically from the same seed and actions', () => {
    const a = play(42, 3, 'standard', 6).state;
    const b = play(42, 3, 'standard', 6).state;
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  }, 60_000);

  it('player views hide secrets', () => {
    let state = createGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], seed: 5 });
    while (state.phase === 'setup_restaurants') state = applyAction(state, getLegalActions(state, getPendingDecisions(state)[0].player)[0]).state;
    state = applyAction(state, { type: 'chooseReserve', player: 'a', value: 300 }).state;
    const view = getPlayerView(state, 'b');
    expect(view.players.find((p) => p.id === 'a')!.reserve).toBe(-1);
    expect(view.rngState).toBe(0);
    expect(getPlayerView(state, 'a').players.find((p) => p.id === 'a')!.reserve).toBe(300);
  });
});

// keep the imports used
void EMPLOYEES;
void totalGoods;
