import { describe, expect, it } from 'vitest';
import { applyAction, createGame, getLegalActions, getPendingDecisions, rebuildHistory, undoMove } from '../src/index.js';
import type { Action, GameState } from '../src/index.js';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Play with an agent that leans towards doing things (hiring, training, campaigns, building); keep every state. */
function playGame(seed: number, players: number, stopAt: (s: GameState) => boolean, _random = false): GameState[] {
  const ids = Array.from({ length: players }, (_, i) => `p${i + 1}`);
  let s = createGame({ players: ids.map((id) => ({ id, name: id })), seed });
  const r = rng(seed);
  const states = [s];
  for (let n = 0; n < 4000 && s.phase !== 'game_over' && !stopAt(s); n++) {
    const pending = getPendingDecisions(s);
    const d = pending[Math.floor(r() * pending.length)];
    const legal = getLegalActions(s, d.player);
    const doing = legal.filter((a) => a.type !== 'endStep' && a.type !== 'passInitialRestaurant' && a.type !== 'endTurn');
    let a: Action;
    if (s.phase === 'working') a = doing.length && r() < 0.7 ? doing[Math.floor(r() * doing.length)] : legal.find((x) => x.type === 'endStep')!;
    else if (s.phase === 'restructuring') a = legal[legal.length - 1];
    else a = (doing.length ? doing : legal)[Math.floor(r() * (doing.length ? doing : legal).length)];
    s = applyAction(s, a).state;
    states.push(s);
  }
  return states;
}

const same = (a: GameState, b: GameState) => JSON.stringify({ ...a, rngState: 0 }) === JSON.stringify({ ...b, rngState: 0 });

describe('rebuildHistory', () => {
  for (const [seed, players, random] of [[3, 2, false], [5, 3, true], [8, 4, false], [13, 5, true]] as const) {
    it(`rebuilds a ${players}-player game and undo then reaches earlier positions exactly (seed ${seed})`, () => {
      const states = playGame(seed, players, (s) => s.turn >= 6, random);
      // try several points, including mid-phase ones
      for (const k of [states.length - 1, Math.floor(states.length * 0.6), Math.floor(states.length * 0.3)]) {
        const target = states[k];
        const res = rebuildHistory(target);
        if ('error' in res) throw new Error(res.error);
        expect(res.moves).toBe(k);
        // undo one move of the player who moved last
        const last = res.log.moves[res.log.moves.length - 1];
        const others = target.players.map((p) => p.id).filter((id) => id !== last.player);
        const u = undoMove(res.log, last.player, { rollBack: others })!;
        expect(same(u.state, states[k - 1])).toBe(true);
      }
    }, 300_000);
  }

  it('rebuilds games saved before paydays were logged one by one', () => {
    for (const [seed, players] of [[5, 3], [8, 4]] as const) {
      const states = playGame(seed, players, (s) => s.turn >= 6);
      const k = states.length - 1;
      const old = { ...states[k], log: states[k].log.filter((e) => e.type !== 'paydayDone') };
      expect(old.log.length).toBeLessThan(states[k].log.length);
      const res = rebuildHistory(old);
      if ('error' in res) throw new Error(res.error);
      expect(res.moves).toBe(k);
      // replaying the rebuilt moves with today's engine reaches the real game (which now also logs each payday)
      let g = res.log.checkpoint;
      for (const m of res.log.moves) g = applyAction(g, m.action).state;
      const strip = (x: GameState) => ({ ...x, log: x.log.filter((e) => e.type !== "paydayDone") });
      expect(same(strip(g), strip(states[k]))).toBe(true);
    }
  }, 300_000);

  it('says so when the game cannot be rebuilt', () => {
    const s = createGame({ players: [{ id: 'a', name: 'a' }, { id: 'b', name: 'b' }], seed: 1 });
    const broken = { ...s, log: [] };
    expect('error' in rebuildHistory(broken)).toBe(true);
  });
});
