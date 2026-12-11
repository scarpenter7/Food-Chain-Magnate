// A game as the online layer handles it: the engine's state plus the states before the moves of the turn in progress,
// so that a move can be taken back exactly as the page at one screen takes it back. The rules stay in the engine:
// everything here asks it.

import { createGame, getPendingDecisions, tryApplyAction } from '../../engine/src/index.js';
import type { Action, GameEvent, GameState, PlayerId } from '../../engine/src/index.js';

/** How many earlier states are kept for taking moves back. */
const KEEP = 60;

export class Game {
  history: GameState[] = [];
  constructor(public state: GameState) {}

  static create(options: Parameters<typeof createGame>[0]): Game {
    return new Game(createGame(options));
  }

  /** Whether the rules allow this action now. */
  allows(a: Action): boolean {
    return tryApplyAction(this.state, a).ok;
  }

  /** Play an action. Throws if the rules refuse it. Returns what happened, for the screen to show. */
  act(a: Action): GameEvent[] {
    const r = tryApplyAction(this.state, a);
    if (!r.ok) throw new Error(r.error);
    this.history.push(this.state);
    if (this.history.length > KEEP) this.history.shift();
    this.state = r.state;
    return r.events;
  }

  /**
   * The player whose last move can be taken back now, or null. As at one screen: only a move of the player who is
   * still deciding, in the same phase and turn, and never one made at the same time as others (a secret choice).
   */
  undoer(): PlayerId | null {
    const prev = this.history[this.history.length - 1];
    if (!prev) return null;
    const was = getPendingDecisions(prev)[0];
    const now = getPendingDecisions(this.state)[0];
    if (!was || !now || was.player !== now.player || was.simultaneous) return null;
    if (prev.phase !== this.state.phase || prev.turn !== this.state.turn) return null;
    return was.player;
  }

  canUndo(): boolean { return this.undoer() !== null; }

  undo(): void {
    if (!this.canUndo()) throw new Error('Nothing to take back');
    this.state = this.history.pop()!;
  }
}

/** Whether this action answers a choice that several players make at the same time (each in secret). */
export function simultaneous(state: GameState, player: PlayerId): boolean {
  return getPendingDecisions(state).some((d) => d.player === player && d.simultaneous);
}
