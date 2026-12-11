// A game as the online layer handles it: the engine's state plus the engine's undo log, kept on every page alike, so
// that a move taken back comes out the same everywhere. The rules stay in the engine: everything here asks it.

import { canUndo, createGame, getPendingDecisions, newUndoLog, recordMove, tryApplyAction, undoMove } from '../../engine/src/index.js';
import type { Action, GameEvent, GameState, PlayerId, UndoLog } from '../../engine/src/index.js';

/** Taking a player's last move back, as a line of the record: the engine allows it only during that player's own turn. */
export interface Undo { type: 'undo'; player: PlayerId }

export class Game {
  undoLog: UndoLog;
  constructor(public state: GameState) {
    this.undoLog = newUndoLog(state);
  }

  static create(options: Parameters<typeof createGame>[0]): Game {
    return new Game(createGame(options));
  }

  /** Whether the rules allow this action now. */
  allows(a: Action): boolean {
    return tryApplyAction(this.state, a).ok;
  }

  /** Play an action. Throws if the rules refuse it. Returns what happened, for the screen to show. */
  act(a: Action): GameEvent[] {
    const before = this.state;
    const r = tryApplyAction(before, a);
    if (!r.ok) throw new Error(r.error);
    this.undoLog = recordMove(this.undoLog, before, a, r);
    this.state = r.state;
    return r.events;
  }

  /** Whether the engine lets this player take their last move back now. */
  canUndo(player: PlayerId): boolean {
    return canUndo(this.undoLog, player);
  }

  /** Taking back the last move of one of these players, as a line of the record; null if none can be. */
  undoFor(players: PlayerId[]): Undo | null {
    const p = players.find((x) => this.canUndo(x));
    return p ? { type: 'undo', player: p } : null;
  }

  undo(player: PlayerId): void {
    const r = undoMove(this.undoLog, player);
    if (!r) throw new Error('That move cannot be taken back now');
    this.state = r.state;
    this.undoLog = r.log;
  }
}

/** Whether this player is answering a choice that several players make at the same time (each in secret). */
export function simultaneous(state: GameState, player: PlayerId): boolean {
  return getPendingDecisions(state).some((d) => d.player === player && d.simultaneous);
}
