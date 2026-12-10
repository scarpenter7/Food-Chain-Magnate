// Shared game runner for the tournament script and tests.
import { applyAction, createGame, getLegalActions, getPendingDecisions } from '../../engine/src/index.js';
import type { Action, GameOptions, GameState } from '../../engine/src/index.js';
import { createBot, type Bot } from '../src/index.js';
import type { Difficulty, PersonalityId } from '../src/index.js';

export type Seat = { kind: 'bot'; personality: PersonalityId; difficulty: Difficulty } | { kind: 'random' };

/** Random agent from the engine's simulation test: leans towards doing things. */
export function randomAgent(seed: number) {
  let s = seed >>> 0;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  return (state: GameState, player: string): Action => {
    const actions = getLegalActions(state, player);
    const doing = actions.filter((a) => a.type !== 'endStep' && a.type !== 'passInitialRestaurant');
    if (state.phase === 'working') {
      const prefer = doing.filter((a) => ['produce', 'drive', 'fly', 'errand', 'recruit', 'train'].includes(a.type));
      if (prefer.length && rand() < 0.9) return prefer[Math.floor(rand() * prefer.length)];
      if (doing.length && rand() < 0.6) return doing[Math.floor(rand() * doing.length)];
      return actions.find((a) => a.type === 'endStep')!;
    }
    if (state.phase === 'restructuring') return actions[actions.length - 1];
    const pool = doing.length ? doing : actions;
    return pool[Math.floor(rand() * pool.length)];
  };
}

export interface GameResult {
  state: GameState;
  cash: Record<string, number>;
  ranking: string[];
  turns: number;
  ended: boolean;
  ms: number;
}

export function playGame(seats: Seat[], seed: number, opts: { maxTurns?: number; strict?: boolean; options?: Partial<GameOptions>; keepLog?: boolean } = {}): GameResult {
  const t0 = Date.now();
  const players = seats.map((_, i) => ({ id: `p${i + 1}`, name: `P${i + 1}` }));
  let state = createGame({ players, seed, ...opts.options });
  const agents = new Map<string, (s: GameState, p: string) => Action>();
  seats.forEach((seat, i) => {
    const id = players[i].id;
    if (seat.kind === 'random') agents.set(id, randomAgent(seed * 31 + i));
    else {
      const bot: Bot = createBot({ personality: seat.personality, difficulty: seat.difficulty, seed: seed * 17 + i, strict: opts.strict });
      agents.set(id, (s, p) => bot.chooseAction(s, p));
    }
  });
  const maxTurns = opts.maxTurns ?? 40;
  let steps = 0;
  while (state.phase !== 'game_over' && state.turn <= maxTurns && steps < 50_000) {
    const d = getPendingDecisions(state)[0];
    const a = agents.get(d.player)!(state, d.player);
    state = applyAction(state, a).state;
    steps++;
    // Keep the log short so copies stay cheap (bots only read recent turns and turn-1 hires).
    if (!opts.keepLog && state.log.length > 3000) state = { ...state, log: state.log.filter((e) => (e.turn as number) >= state.turn - 3 || (e.type === 'recruit' && e.turn === 1)) };
  }
  return {
    state,
    cash: Object.fromEntries(state.players.map((p) => [p.id, p.cash])),
    ranking: state.ranking ?? [...state.players].sort((a, b) => b.cash - a.cash).map((p) => p.id),
    turns: state.turn,
    ended: state.phase === 'game_over',
    ms: Date.now() - t0,
  };
}
