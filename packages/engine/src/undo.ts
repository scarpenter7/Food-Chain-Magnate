// Undo: a player may take back their own moves as long as no new information came out since.
//
// What counts as new information:
//  - hidden choices being revealed: the restructuring reveal, the reserve cards turned up when the
//    bank first breaks, a player gaining "First to have $20" (they may now look at the reserves);
//  - the game ending;
//  - another player's visible move (they acted on what they saw, so it cannot be taken back).
//
// Secret simultaneous choices (structures in restructuring, reserve cards at setup) are different:
// other players' secret choices made after yours did not depend on yours, so you may still take
// yours back while the phase is open; theirs stay in place.
//
// The undo log is plain JSON: a checkpoint state (taken at the last moment information came out)
// plus the moves since. Undo replays the checkpoint without the move taken back, which works because
// the engine is deterministic. The checkpoint is a full state with every secret in it: keep the log
// where the full state lives (the host / server), never in a single player's view.

import type { Action } from './actions.js';
import { applyAction } from './engine.js';
import type { ApplyResult } from './engine.js';
import type { GameEvent, GameState, PlayerId } from './types.js';

export interface UndoMove {
  player: PlayerId;
  action: Action;
}

export interface UndoLog {
  /** State right after information last came out (or the start of the log). */
  checkpoint: GameState;
  /** Moves made since the checkpoint, oldest first. */
  moves: UndoMove[];
}

export interface UndoOptions {
  /**
   * Players whose moves made after yours are taken back with yours, e.g. computer players that
   * will simply decide again. Without this, any later visible move by someone else blocks undo.
   */
  rollBack?: PlayerId[];
}

export interface UndoResult {
  state: GameState;
  log: UndoLog;
  /** The moves taken back, oldest first. */
  undone: UndoMove[];
}

const SECRET_ACTIONS: Action['type'][] = ['submitStructure', 'chooseReserve'];

export function isSecretAction(a: Action): boolean {
  return SECRET_ACTIONS.includes(a.type);
}

export function newUndoLog(state: GameState): UndoLog {
  return { checkpoint: state, moves: [] };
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

/** Add a move to the log; a move that reveals information starts a fresh log (it cannot be undone). */
export function recordMove(log: UndoLog, before: GameState, action: Action, result: ApplyResult): UndoLog {
  if (revealsInformation(before, result.state, result.events)) return newUndoLog(result.state);
  return { checkpoint: log.checkpoint, moves: [...log.moves, { player: action.player, action }] };
}

interface UndoPlan {
  target: number;
  /** Later moves that stay (other players' secret choices), replayed after the undo. */
  keep: number[];
  drop: number[];
}

function planUndo(log: UndoLog, player: PlayerId, opts: UndoOptions): UndoPlan | null {
  const rollBack = new Set(opts.rollBack ?? []);
  rollBack.delete(player);
  const keep: number[] = [];
  const drop: number[] = [];
  for (let i = log.moves.length - 1; i >= 0; i--) {
    const m = log.moves[i];
    if (m.player === player) {
      // Someone kept a secret choice made after a visible move of yours: they saw that move.
      if (keep.length && !isSecretAction(m.action)) return null;
      return { target: i, keep: keep.reverse(), drop: drop.reverse() };
    }
    if (rollBack.has(m.player)) drop.push(i);
    else if (isSecretAction(m.action)) keep.push(i);
    else return null;
  }
  return null;
}

function replay(log: UndoLog, plan: UndoPlan): { state: GameState; moves: UndoMove[] } | null {
  let state = log.checkpoint;
  const moves: UndoMove[] = [];
  try {
    for (let i = 0; i < plan.target; i++) {
      state = applyAction(state, log.moves[i].action).state;
      moves.push(log.moves[i]);
    }
    for (const i of plan.keep) {
      state = applyAction(state, log.moves[i].action).state;
      moves.push(log.moves[i]);
    }
  } catch {
    return null;
  }
  return { state, moves };
}

/** Can this player take back their last move now? */
export function canUndo(log: UndoLog | null | undefined, player: PlayerId, opts: UndoOptions = {}): boolean {
  if (!log || log.checkpoint.phase === 'game_over') return false;
  const plan = planUndo(log, player, opts);
  if (!plan) return false;
  // Re-check by replay only when other players' secret choices must be kept (rare and cheap then).
  return plan.keep.length === 0 || replay(log, plan) !== null;
}

/** Take back the player's last move. Returns null when that is not allowed. */
export function undoMove(log: UndoLog, player: PlayerId, opts: UndoOptions = {}): UndoResult | null {
  const plan = planUndo(log, player, opts);
  if (!plan) return null;
  const r = replay(log, plan);
  if (!r) return null;
  return {
    state: r.state,
    log: { checkpoint: log.checkpoint, moves: r.moves },
    undone: [...plan.drop.map((i) => log.moves[i]), log.moves[plan.target]].sort((a, b) => log.moves.indexOf(a) - log.moves.indexOf(b)),
  };
}
