import { describe, expect, it } from 'vitest';
import { applyAction, createGame, getPendingDecisions } from '../../engine/src/index.js';
import type { GameState } from '../../engine/src/index.js';
import { createBot, PLANS } from '../src/index.js';
import type { PlanId } from '../src/index.js';
import { playGame } from '../scripts/play.js';

/** Play a game of dynamic bots, recording each bot's plan at the start of every turn. */
function playDynamic(n: number, seed: number) {
  const players = Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `P${i + 1}` }));
  let s: GameState = createGame({ players, seed });
  const bots = players.map((_, i) => createBot({ difficulty: 'hard', seed: i + 1, strict: true }));
  const plans: Record<string, PlanId[]> = Object.fromEntries(players.map((p) => [p.id, []]));
  const reasons: string[] = [];
  let seen = 0;
  while (s.phase !== 'game_over' && s.turn <= 30) {
    if (s.phase === 'restructuring' && s.turn !== seen) {
      seen = s.turn;
      players.forEach((p, i) => {
        const c = bots[i].currentPlan(s, p.id)!;
        plans[p.id].push(c.plan);
        reasons.push(c.reason);
      });
    }
    const d = getPendingDecisions(s)[0];
    s = applyAction(s, bots[Number(d.player.slice(1)) - 1].chooseAction(s, d.player)).state;
  }
  return { s, plans, reasons };
}

describe('dynamic strategy', () => {
  it('is the default bot and finishes games', () => {
    expect(createBot().personality).toBe('dynamic');
    const { s } = playDynamic(3, 1004);
    expect(s.phase).toBe('game_over');
  }, 120_000);

  it('changes plan during the game, and explains each plan', () => {
    let switched = 0;
    const used = new Set<PlanId>();
    for (const seed of [1004, 1006, 1011]) {
      const { plans, reasons } = playDynamic(4, seed);
      for (const list of Object.values(plans)) {
        list.forEach((p, i) => i > 0 && p !== list[i - 1] && switched++);
        list.forEach((p) => used.add(p));
      }
      for (const r of reasons) expect(r.length).toBeGreaterThan(10);
    }
    expect(switched).toBeGreaterThan(3);
    expect(used.size).toBeGreaterThanOrEqual(3);
    for (const p of used) expect(PLANS[p].name).toBeTruthy();
  }, 240_000);

  it('does not flip-flop: plans last at least two turns after the opening', () => {
    for (const seed of [1004, 1006]) {
      const { plans } = playDynamic(4, seed);
      for (const list of Object.values(plans)) {
        // turns 2-3 follow the opening book; count runs from turn 4 on (index 2)
        const runs: number[] = [];
        let run = 1;
        for (let i = 3; i < list.length; i++) {
          if (list[i] === list[i - 1]) run++;
          else { runs.push(run); run = 1; }
        }
        // every finished run (not the last, which the game may cut short) is 2+ turns long
        for (const r of runs.slice(1)) expect(r).toBeGreaterThanOrEqual(2);
      }
    }
  }, 240_000);

  it('seats at one table do not all pick the same billboard rush', () => {
    const { s } = playDynamic(4, 1006);
    const firstHires = s.log.filter((e) => e.type === 'recruit' && e.turn === 1).map((e) => e.employee);
    expect(firstHires.filter((t) => t === 'marketing_trainee').length).toBeLessThanOrEqual(1);
  }, 120_000);

  it('opens in different ways across games, and the same way when a game is replayed', () => {
    const firstHires = (seed: number) => {
      const r = playGame(Array.from({ length: 4 }, () => ({ kind: 'bot' as const, personality: 'dynamic' as const, difficulty: 'normal' as const })), seed, { maxTurns: 1 });
      return r.state.log.filter((e) => e.type === 'recruit' && e.turn === 1).map((e) => e.employee as string);
    };
    const seen = new Set<string>();
    let mixedTables = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const hires = firstHires(seed);
      hires.forEach((h) => seen.add(h));
      if (new Set(hires).size > 1) mixedTables++;
    }
    expect(seen.size).toBe(3); // recruiting girl, trainer and marketing trainee all appear
    expect(mixedTables).toBeGreaterThanOrEqual(6);
    expect(firstHires(5)).toEqual(firstHires(5));
  }, 120_000);

  it('currentPlan does not change what the bot then does', () => {
    const run = (ask: boolean) => {
      const players = [{ id: 'p1', name: 'A' }, { id: 'p2', name: 'B' }];
      let s: GameState = createGame({ players, seed: 77 });
      const bots = [createBot({ seed: 1 }), createBot({ seed: 2 })];
      while (s.phase !== 'game_over' && s.turn <= 6) {
        const d = getPendingDecisions(s)[0];
        const b = bots[d.player === 'p1' ? 0 : 1];
        if (ask) b.currentPlan(s, d.player);
        s = applyAction(s, b.chooseAction(s, d.player)).state;
      }
      return s.players.map((p) => p.cash).join(',');
    };
    expect(run(true)).toBe(run(false));
  }, 120_000);
});
