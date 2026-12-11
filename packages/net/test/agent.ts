// A player for the tests: takes a random but sensible action for any player whose move it is that this page decides.
import { getLegalActions, getPendingDecisions } from '../../engine/src/index.js';
import type { Action, GameState } from '../../engine/src/index.js';
import type { Session } from '../src/session';

export const rng = (seed: number) => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

/** Leans towards doing things rather than skipping, as the engine's own random games do. */
export function pickAction(state: GameState, actions: Action[], rand: () => number): Action {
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
}

/** The players this page may move for now: its own, and the computer's on the page keeping the game. */
export function movers(session: Session): string[] {
  const g = session.game;
  if (!g || g.state.phase === 'game_over' || !session.mayAct()) return [];
  return getPendingDecisions(g.state).map((d) => d.player).filter((p) => session.control(p) !== 'remote');
}

/** One move for one of those players, played on the page's game and handed to the session. */
export function step(session: Session, rnd: () => number, only?: string): boolean {
  const ps = movers(session).filter((p) => !only || p === only);
  if (!ps.length) return false;
  const g = session.game!;
  const who = ps[Math.floor(rnd() * ps.length)];
  const a = pickAction(g.state, getLegalActions(g.state, who), rnd);
  g.act(a);
  session.local(a);
  return true;
}
