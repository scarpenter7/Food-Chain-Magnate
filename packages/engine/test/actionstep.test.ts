import { describe, expect, it } from 'vitest';
import { getLegalActions, tryApplyAction, stepOfAction } from '../src/index.js';
import { chooseOrders, twoPlayerGame } from './helpers.js';
import { WORKING_STEPS } from '../src/types.js';
import type { GameState } from '../src/index.js';

// Every legal working move, made now, leaves the player in the step stepOfAction names (the steps before it close).
describe('stepOfAction', () => {
  it('names the step every legal working move puts you in, over games played with random legal moves', () => {
    let checked = 0;
    for (const seed of [11, 22, 33]) {
      let r = seed;
      const rand = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
      let s: GameState = chooseOrders(twoPlayerGame({ seed }));
      for (let i = 0; i < 900 && s.phase !== 'game_over'; i++) {
        if (s.phase === 'order_of_business') { s = chooseOrders(s); continue; }
        const who = s.phase === 'working' && s.working ? s.working.player : s.waitingFor[0];
        if (!who) break;
        const legal = getLegalActions(s, who);
        if (!legal.length) break;
        if (s.phase === 'working' && s.working) {
          const seen = new Set<string>();
          for (const a of legal) {
            if (a.type === 'endStep' || a.type === 'endTurn' || seen.has(a.type)) continue;
            seen.add(a.type); // one move of each kind per decision keeps this quick
            const want = stepOfAction(a);
            expect(want, a.type).not.toBeNull();
            expect(WORKING_STEPS.indexOf(want!)).toBeGreaterThanOrEqual(WORKING_STEPS.indexOf(s.working.step));
            const res = tryApplyAction(s, a);
            expect(res.ok, a.type).toBe(true);
            if (res.ok && res.state.working && res.state.working.player === who) expect(res.state.working.step, a.type).toBe(want);
            checked++;
          }
        }
        const doing = legal.filter((a) => a.type !== 'endStep' && a.type !== 'endTurn');
        const a = doing.length && rand() < 0.75 ? doing[Math.floor(rand() * doing.length)] : legal.find((x) => x.type === 'endStep') ?? legal[Math.floor(rand() * legal.length)];
        const res = tryApplyAction(s, a);
        if (!res.ok) break;
        s = res.state;
      }
    }
    expect(checked).toBeGreaterThan(100);
  });
});
