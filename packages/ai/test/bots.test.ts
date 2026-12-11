import { describe, expect, it } from 'vitest';
import { createGame, getLegalActions, getPendingDecisions, applyAction, EXPANSION_MODULES } from '../../engine/src/index.js';
import type { GameState } from '../../engine/src/index.js';
import { createBot, runBots, PERSONALITIES } from '../src/index.js';
import type { PersonalityId } from '../src/index.js';
import { playGame, type Seat } from '../scripts/play.js';

const ALL = Object.keys(PERSONALITIES) as PersonalityId[]; // includes 'dynamic'
const hard = (personality: PersonalityId): Seat => ({ kind: 'bot', personality, difficulty: 'hard' });

describe('bots play legal, finished games', () => {
  for (const n of [2, 3, 4, 5]) {
    it(`${n} bots, every personality, finish a standard game`, () => {
      const seats = Array.from({ length: n }, (_, i) => hard(ALL[i % ALL.length]));
      const r = playGame(seats, 40 + n, { strict: true });
      expect(r.ended).toBe(true);
      expect(r.state.bankBreaks).toBe(2);
      expect(r.turns).toBeLessThan(30);
    }, 120_000);
  }

  it('every difficulty plays without errors', () => {
    for (const difficulty of ['easy', 'normal', 'hard'] as const) {
      const r = playGame([{ kind: 'bot', personality: 'adaptive', difficulty }, { kind: 'bot', personality: 'recruiter', difficulty }], 7, { strict: true });
      expect(r.ended).toBe(true);
    }
  }, 120_000);

  it('introductory games end at the first bank break', () => {
    const r = playGame([hard('marketer'), hard('trainer'), hard('recruiter')], 11, { strict: true, options: { variant: 'introductory' } });
    expect(r.ended).toBe(true);
    expect(r.state.bankBreaks).toBe(1);
  }, 120_000);

  it('plays with every implemented expansion module', () => {
    const modules = EXPANSION_MODULES.filter((m) => m.implemented).map((m) => m.id);
    const r = playGame([hard('adaptive'), hard('marketer'), hard('trainer')], 13, { strict: true, options: { content: { expansion: true, modules } } });
    expect(r.ended).toBe(true);
  }, 120_000);
});

describe('bots are good at the game', () => {
  it('every personality beats a random player', () => {
    for (const p of ALL) {
      for (const seed of [1, 2]) {
        const r = playGame(seed % 2 ? [hard(p), { kind: 'random' }] : [{ kind: 'random' }, hard(p)], 300 + seed, { strict: true });
        const bot = seed % 2 ? 'p1' : 'p2';
        expect(r.ranking[0], `${p} lost to random (seed ${seed})`).toBe(bot);
      }
    }
  }, 240_000);

  it('opens the way the strategy guides say', () => {
    const firstHire = (p: PersonalityId) => {
      const r = playGame([hard(p), hard('adaptive')], 5, { maxTurns: 1 });
      return r.state.log.find((e) => e.type === 'recruit' && e.player === 'p1')?.employee;
    };
    expect(firstHire('recruiter')).toBe('recruiting_girl');
    expect(firstHire('trainer')).toBe('trainer');
    expect(firstHire('marketer')).toBe('marketing_trainee');
  }, 60_000);

  it('keeps the reserve card that suits its opening', () => {
    const r = playGame([hard('recruiter'), hard('trainer'), hard('marketer')], 9, { maxTurns: 1 });
    const res = Object.fromEntries(r.state.players.map((p) => [p.id, p.reserve]));
    expect(res).toEqual({ p1: 200, p2: 300, p3: 100 });
  }, 60_000);

  it('the marketer places the first billboard on turn 2 and sells on turn 3', () => {
    const r = playGame([hard('marketer'), hard('trainer')], 21, { maxTurns: 3 });
    const log = r.state.log;
    expect(log.some((e) => e.type === 'milestone' && e.player === 'p1' && e.milestone === 'first_billboard' && e.turn === 2)).toBe(true);
    expect(log.some((e) => e.type === 'sale' && e.player === 'p1' && e.turn === 3)).toBe(true);
  }, 60_000);
});

describe('bot API', () => {
  it('runBots stops when a human must act', () => {
    let s: GameState = createGame({ players: [{ id: 'me', name: 'Me' }, { id: 'b1', name: 'Bot' }], seed: 3, turnOrder: ['me', 'b1'] });
    const bots = { b1: createBot({ personality: 'adaptive', difficulty: 'normal', seed: 1 }) };
    s = runBots(s, bots);
    // Setup places restaurants last to first, so the bot has placed and it is now the human's turn.
    expect(getPendingDecisions(s)[0].player).toBe('me');
    s = applyAction(s, getLegalActions(s, 'me')[0]).state;
    s = runBots(s, bots);
    expect(getPendingDecisions(s).some((d) => d.player === 'me')).toBe(true);
  });

  it('is deterministic for the same seeds', () => {
    const a = playGame([hard('adaptive'), { kind: 'bot', personality: 'marketer', difficulty: 'normal' }], 77, { maxTurns: 6 });
    const b = playGame([hard('adaptive'), { kind: 'bot', personality: 'marketer', difficulty: 'normal' }], 77, { maxTurns: 6 });
    expect(JSON.stringify(a.cash)).toBe(JSON.stringify(b.cash));
    expect(a.turns).toBe(b.turns);
  }, 60_000);
});
