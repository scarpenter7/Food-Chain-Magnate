import { describe, expect, it } from 'vitest';
import { applyAction, createGame, getPendingDecisions, rebuildHistory, undoMove } from '../../engine/src/index.js';
import type { GameState } from '../../engine/src/index.js';
import { createBot } from '../src/index.js';

// Practice mode switched on mid-game rebuilds the move history from the game log: check that with
// games the computer players play, every rebuilt position is exactly the real one.
describe('rebuilding the history of games played by computer players', () => {
  for (const [seed, players] of [[21, 3], [34, 4], [55, 5]] as const) {
    it(`${players} players (seed ${seed})`, () => {
      const ids = Array.from({ length: players }, (_, i) => `p${i + 1}`);
      let s = createGame({ players: ids.map((id) => ({ id, name: id })), seed });
      const bots = Object.fromEntries(ids.map((id, i) => [id, createBot({ difficulty: 'normal', seed: seed + i })]));
      const states: GameState[] = [s];
      while (s.phase !== 'game_over' && s.turn < 8 && states.length < 3000) {
        const d = getPendingDecisions(s)[0];
        s = applyAction(s, bots[d.player].chooseAction(s, d.player)).state;
        states.push(s);
      }
      const res = rebuildHistory(s);
      if ('error' in res) throw new Error(res.error);
      // walk back through the rebuilt history: each undo lands on the real earlier position
      let log = res.log;
      for (let k = states.length - 1, n = 0; k > 0 && n < 60; k--, n++) {
        const who = log.moves[log.moves.length - 1].player;
        const u = undoMove(log, who, { rollBack: ids.filter((x) => x !== who) })!;
        expect(JSON.stringify({ ...u.state, rngState: 0 })).toBe(JSON.stringify({ ...states[k - 1], rngState: 0 }));
        log = u.log;
      }
    }, 300_000);
  }
});
