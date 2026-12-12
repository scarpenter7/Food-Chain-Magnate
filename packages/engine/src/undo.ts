// Undo: during your own turn you may take back any of your moves. Ending your turn commits them:
// play passes to the next player and nothing before that point can be undone.
//
// What ends a turn (and so cannot be taken back):
//  - `endTurn`, or ending the last working step;
//  - submitting a choice in a simultaneous phase (structure, reserve card, payday, freezer);
//  - any move that brings hidden information out (the restructuring reveal, the reserve cards turned
//    up at the first bank break, gaining "First to have $20", the end of the game).
//
// The undo log is plain JSON: a checkpoint state (taken when the last turn ended) plus the moves of
// the turn in progress. Undo replays the checkpoint without the last move, which works because the
// engine is deterministic. The checkpoint is a full state with every secret in it: keep the log where
// the full state lives (the host / server), never in a single player's view.

import type { Action } from './actions.js';
import { applyAction } from './engine.js';
import type { ApplyResult } from './engine.js';
import type { GameEvent, GameState, PlayerId } from './types.js';

export interface UndoMove {
  player: PlayerId;
  action: Action;
}

export interface UndoLog {
  /** State right after the last turn ended (or the start of the log). */
  checkpoint: GameState;
  /** Moves made since, oldest first: all by the player whose turn it is. */
  moves: UndoMove[];
  /**
   * Practice mode (one person against computer players): nothing is ever locked in. The log keeps every
   * move since the start, and a player may take back any of their moves, with every later move of the
   * computer players (see UndoOptions.rollBack), however many turns ago it was.
   */
  unlimited?: boolean;
}

export interface UndoOptions {
  /** Practice mode: players whose later moves are taken back with yours (the computer players). */
  rollBack?: PlayerId[];
}

export interface UndoResult {
  state: GameState;
  log: UndoLog;
  /** The move taken back. */
  undone: UndoMove;
}

/** Choices that are a player's whole turn in a simultaneous phase: submitting them ends the turn. */
const COMMIT_ACTIONS: Action['type'][] = ['endTurn', 'submitStructure', 'chooseReserve', 'payday', 'freezer'];

export function newUndoLog(state: GameState, opts: { unlimited?: boolean } = {}): UndoLog {
  return opts.unlimited ? { checkpoint: state, moves: [], unlimited: true } : { checkpoint: state, moves: [] };
}

/** Did this move bring out information that was hidden (from anyone) before it? */
export function revealsInformation(before: GameState, after: GameState, events: GameEvent[]): boolean {
  if (after.phase === 'game_over') return true;
  if (!before.reserveRevealed && after.reserveRevealed) return true;
  for (const e of events) {
    if (e.type === 'structureRevealed' || e.type === 'reserveRevealed' || e.type === 'gameOver') return true;
    if (e.type === 'milestone' && e.milestone === 'first_cash_20' && !after.reserveRevealed) return true;
  }
  return false;
}

/** Did this move end the player's turn (pass play on / commit their choice)? */
export function endsTurn(action: Action, after: GameState): boolean {
  if (COMMIT_ACTIONS.includes(action.type)) return true;
  if (action.type === 'endStep') return !(after.phase === 'working' && after.working?.player === action.player);
  return false;
}

/** Add a move to the log. A move that ends a turn or reveals information starts a fresh log. */
export function recordMove(log: UndoLog, before: GameState, action: Action, result: ApplyResult): UndoLog {
  const move = { player: action.player, action };
  if (log.unlimited) return { checkpoint: log.checkpoint, moves: [...log.moves, move], unlimited: true };
  if (endsTurn(action, result.state) || revealsInformation(before, result.state, result.events)) return newUndoLog(result.state);
  return { checkpoint: log.checkpoint, moves: [...log.moves, move] };
}

/** Index of the move that undo would take back, or -1. */
function undoTarget(log: UndoLog, player: PlayerId, opts: UndoOptions): number {
  if (!log.unlimited) return log.moves.length && log.moves[log.moves.length - 1].player === player ? log.moves.length - 1 : -1;
  const rollBack = new Set(opts.rollBack ?? []);
  for (let i = log.moves.length - 1; i >= 0; i--) {
    const m = log.moves[i];
    if (m.player === player) return i;
    if (!rollBack.has(m.player)) return -1; // someone else (not a computer player) moved since
  }
  return -1;
}

/** Can this player take back their last move now? (Normally only during their own turn; in practice mode, any.) */
export function canUndo(log: UndoLog | null | undefined, player: PlayerId, opts: UndoOptions = {}): boolean {
  if (!log || !log.moves.length) return false;
  return undoTarget(log, player, opts) >= 0;
}

/** Take back the player's last move (and, in practice mode, the computer players' moves after it). */
export function undoMove(log: UndoLog, player: PlayerId, opts: UndoOptions = {}): UndoResult | null {
  const t = undoTarget(log, player, opts);
  if (t < 0) return null;
  let state = log.checkpoint;
  const moves = log.moves.slice(0, t);
  for (const m of moves) state = applyAction(state, m.action).state;
  return { state, log: { ...log, moves }, undone: log.moves[t] };
}
