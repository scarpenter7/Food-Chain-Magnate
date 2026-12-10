import { hasMilestone } from './state.js';
import type { GameState, PlayerId } from './types.js';

/**
 * The game as one player may see it: other players' secret choices are hidden.
 * - reserve cards stay hidden until the bank breaks (or the viewer has "First to have $20",
 *   which lets them look but not show);
 * - structures submitted during restructuring stay hidden until all are revealed;
 * - the RNG state is removed so clients cannot predict shuffles.
 * Pass viewer = null for a spectator view.
 */
export function getPlayerView(state: GameState, viewer: PlayerId | null): GameState {
  const v: GameState = structuredClone(state);
  const me = viewer ? v.players.find((p) => p.id === viewer) : undefined;
  const seesReserves = v.reserveRevealed || (me ? hasMilestone(me, 'first_cash_20') : false);
  for (const p of v.players) {
    if (p.id === viewer) continue;
    if (!seesReserves) p.reserve = p.reserve === null ? null : -1;
    if (p.pendingStructure) p.pendingStructure = [];
  }
  v.rngState = 0;
  v.log = v.log.filter((e) => e.type !== 'chooseReserve' || e.player === viewer);
  return v;
}
