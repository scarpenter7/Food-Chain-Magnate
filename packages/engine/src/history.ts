// Rebuild a game's full move history from its event log.
//
// The engine is deterministic and the log records what every move did, so the moves can be worked out
// again: start from a new game with the same map, players and opening turn order, and at each point
// pick the move whose events are the next ones in the log. Where the log leaves a detail out (which
// trainer trained, which manager opened a restaurant), every candidate is tried and the one whose events
// match is kept. The result is accepted only if replaying it lands exactly on the given game.
//
// Used to switch practice mode on in a game that started without it: the rebuilt history lets undo go
// back to any earlier turn.

import type { Action } from './actions.js';
import { tryApplyAction, getPendingDecisions } from './engine.js';
import { marketingTile } from './data/components.js';
import { createGame } from './setup.js';
import type { UndoLog, UndoMove } from './undo.js';
import type { Corner, GameEvent, GameState, PlayerId, Pos, StructureSlot } from './types.js';

/** Events that are the first of a move (anything else is a consequence of a move). */
const MOVE_EVENTS = new Set([
  'passInitialRestaurant', 'placeInitialRestaurant', 'endTurn', 'chooseReserve', 'structureSubmitted', 'chooseTurnOrder',
  'recruit', 'train', 'campaign', 'produce', 'buy', 'placeHouse', 'addGarden', 'placeRestaurant', 'moveRestaurant',
  'step', 'workingEnd', 'phantomLost', 'freezer',
]);

/** Events a payday decision can produce, before the next phase starts. */
const PAYDAY_EVENTS = new Set(['fire', 'payment', 'milestone', 'paydayDone']);

export interface RebuiltHistory {
  log: UndoLog;
  moves: number;
}

/** Rebuild the full move history of a game, or explain why it could not be done. */
export function rebuildHistory(target: GameState): RebuiltHistory | { error: string } {
  const created = target.log[0];
  if (!created || created.type !== 'gameCreated') return { error: 'The game log does not start at the beginning of the game.' };
  let start: GameState;
  try {
    start = createGame({
      players: target.players.map((p) => ({ id: p.id, name: p.name })),
      seed: 1,
      variant: target.variant,
      content: target.content,
      map: target.map.tiles.map((row) => row.map((t) => ({ tileId: t.tileId, rotation: t.rotation }))),
      turnOrder: created.turnOrder as PlayerId[],
    });
  } catch (e) {
    return { error: `Could not set up the starting position: ${(e as Error).message}` };
  }
  // No randomness is used after setup, so the RNG state never changes: copy it.
  start.rngState = target.rngState;

  // Games started before every payday was logged ('paydayDone') have no such entries: leave them out of the replay too.
  const legacy = !target.log.some((e) => e.type === 'paydayDone');
  let s = start;
  const moves: UndoMove[] = [];
  const apply = (a: Action): boolean => {
    const r = tryApplyAction(s, a);
    if (!r.ok) return false;
    if (legacy) {
      r.events = r.events.filter((e) => e.type !== 'paydayDone');
      r.state.log = r.state.log.filter((e) => e.type !== 'paydayDone');
    }
    // the new events must be the next events of the log
    const from = s.log.length;
    for (let k = 0; k < r.events.length; k++) if (!sameEvent(r.events[k], target.log[from + k])) return false;
    s = r.state;
    moves.push({ player: a.player, action: a });
    return true;
  };

  for (let guard = 0; s.log.length < target.log.length; guard++) {
    if (guard > 20000) return { error: 'The log is too long to rebuild.' };
    const i = s.log.length;
    const cands = candidates(s, target, i);
    if (!cands.length || !cands.some(apply)) {
      const e = target.log[i];
      return { error: `Could not work out the move behind log entry ${i} (${e?.type}${e?.player ? ` by ${e.player}` : ''}, turn ${e?.turn}).` };
    }
  }
  // Payday choices that fired nobody and paid nothing leave no trace in the log.
  while (s.phase === 'payday') {
    const p = s.waitingFor.find((id) => !target.waitingFor.includes(id) || target.phase !== 'payday');
    if (!p || !apply({ type: 'payday', player: p, fire: [] })) break;
  }
  if (comparable(s) !== comparable(target)) return { error: 'Replaying the rebuilt moves does not land exactly on this game.' };
  return { log: { checkpoint: start, moves, unlimited: true }, moves: moves.length };
}

function sameEvent(a: GameEvent | undefined, b: GameEvent | undefined): boolean {
  return !!a && !!b && a.type === b.type && a.player === b.player && a.turn === b.turn;
}

function comparable(g: GameState): string {
  return JSON.stringify({ ...g, log: g.log.length, rngState: 0 });
}

/** Candidate moves that could have produced the log from entry i on. */
function candidates(s: GameState, target: GameState, i: number): Action[] {
  const pending = getPendingDecisions(s);
  const log = target.log;

  // Payday: each waiting player's firings are in the log; a payday with no firing and no salary leaves nothing.
  if (s.phase === 'payday') {
    const segment: GameEvent[] = [];
    for (let j = i; j < log.length && (PAYDAY_EVENTS.has(log[j].type) || log[j].type === 'fire'); j++) segment.push(log[j]);
    // games played since every payday is logged ('paydayDone'): the player is the one whose paydayDone comes first
    const done = segment.find((x) => x.type === 'paydayDone');
    const firstPlayer = (done?.player ?? segment[0]?.player) as string | undefined;
    const order = [...s.waitingFor].sort((a, b) => (a === firstPlayer ? -1 : b === firstPlayer ? 1 : 0));
    return order.map((p) => {
      // this player's firings: until another player's payday events begin
      const fire: string[] = [];
      if (p === firstPlayer) {
        for (const e of segment) {
          if (e.player !== p) break;
          if (e.type === 'fire' && e.reason === 'fired') fire.push(e.card as string);
        }
      }
      return { type: 'payday' as const, player: p, fire };
    });
  }

  // The first event of the next move (milestones and new cards can be logged before it).
  let j = i;
  while (j < log.length && !MOVE_EVENTS.has(log[j].type)) j++;
  const e = log[j];
  if (!e) return [];
  const player = e.player as PlayerId;
  if (!pending.some((d) => d.player === player)) return [];
  const t = target.players.find((p) => p.id === player)!;
  const sp = s.players.find((p) => p.id === player)!;
  const unusedAtWork = (types: string[]) =>
    s.working ? sp.cards.filter((c) => types.includes(c.type) && (c.type === 'ceo' || sp.structure.some((x) => x.cardId === c.id)) && !s.working!.used.includes(c.id)).map((c) => c.id) : [];

  switch (e.type) {
    case 'passInitialRestaurant':
      return [{ type: 'passInitialRestaurant', player }];
    case 'placeInitialRestaurant':
      return [{ type: 'placeInitialRestaurant', player, topLeft: e.topLeft as Pos, entrance: e.entrance as Corner }];
    case 'endTurn':
      return [{ type: 'endTurn', player }];
    case 'chooseReserve':
      return t.reserve !== null ? [{ type: 'chooseReserve', player, value: t.reserve }] : [];
    case 'chooseTurnOrder':
      return [{ type: 'chooseTurnOrder', player, position: e.position as number }];
    case 'structureSubmitted': {
      // the structure shows up when everyone has submitted; before that it is still pending in the game
      const reveal = log.findIndex((x, k) => k > j && x.type === 'structureRevealed' && x.player === player);
      if (reveal < 0) return t.pendingStructure ? [{ type: 'submitStructure', player, structure: t.pendingStructure.map((x) => ({ ...x })) }] : [];
      const overflowed = log.slice(j, reveal).some((x) => x.type === 'overflow' && x.player === player);
      if (!overflowed) return [{ type: 'submitStructure', player, structure: (log[reveal].structure as StructureSlot[]).map((x) => ({ ...x })) }];
      // any structure that overflows ends the same way: everyone but the CEO on the beach
      return [{ type: 'submitStructure', player, structure: sp.cards.filter((c) => c.type !== 'ceo').map((c) => ({ cardId: c.id, parent: 'ceo' })) }];
    }
    case 'recruit':
      return [{ type: 'recruit', player, employee: e.employee as never }];
    case 'train': {
      const caps = Object.entries(s.working?.trainerCapacity ?? {}).filter(([, n]) => n > 0).map(([id]) => id);
      const sets: string[][] = caps.map((id) => [id]);
      for (let a = 0; a < caps.length; a++) for (let b = a + 1; b < caps.length; b++) sets.push([caps[a], caps[b]]);
      if (caps.length > 2) sets.push(caps);
      return sets.map((trainerIds) => ({ type: 'train' as const, player, cardId: e.card as string, path: e.path as never, trainerIds }));
    }
    case 'campaign': {
      const c = e.campaign as { number: number; marketeerId: string; good: never; remaining: number; eternal: boolean; cells: Pos[]; airplane?: { side: never; offset: number } };
      const base = { type: 'placeCampaign' as const, player, marketeerId: c.marketeerId, campaignNumber: c.number, good: c.good, duration: c.eternal ? 1 : c.remaining };
      if (c.airplane) return [{ ...base, airplane: { side: c.airplane.side, offset: c.airplane.offset } }];
      const tile = marketingTile(c.number);
      const topLeft = { r: Math.min(...c.cells.map((q) => q.r)), c: Math.min(...c.cells.map((q) => q.c)) };
      const width = Math.max(...c.cells.map((q) => q.c)) - topLeft.c + 1;
      const out: Action[] = [{ ...base, board: { topLeft, rotated: width !== tile.w } }];
      if (tile.w === tile.h) out.push({ ...base, board: { topLeft, rotated: true } });
      return out;
    }
    case 'produce':
      return [{ type: 'produce', player, cardId: e.card as string, food: e.good as never }];
    case 'buy': {
      if (e.route) return [{ type: 'drive', player, cardId: e.card as string, route: e.route as Pos[] }];
      if (e.tiles) return [{ type: 'fly', player, cardId: e.card as string, tiles: e.tiles as never }];
      const drink = Object.keys(e.drinks as object)[0];
      return [{ type: 'errand', player, cardId: e.card as string, drink: drink as never }];
    }
    case 'placeHouse': {
      const house = e.cells as Pos[];
      const garden = e.garden as Pos[];
      const all = [...house, ...garden];
      const topLeft = { r: Math.min(...all.map((q) => q.r)), c: Math.min(...all.map((q) => q.c)) };
      const vertical = Math.max(...all.map((q) => q.r)) - topLeft.r === 2;
      const gardenFirst = vertical ? garden.every((q) => q.r === topLeft.r) : garden.every((q) => q.c === topLeft.c);
      return unusedAtWork(['new_business_developer']).map((cardId) => ({ type: 'placeHouse' as const, player, cardId, topLeft, vertical, gardenFirst }));
    }
    case 'addGarden': {
      const h = s.map.houses.find((x) => x.id === e.house);
      if (!h) return [];
      const g = e.garden as Pos[];
      const r0 = Math.min(...h.cells.map((q) => q.r));
      const c0 = Math.min(...h.cells.map((q) => q.c));
      const side = g[0].r < r0 ? 'N' : g[0].r > r0 + 1 ? 'S' : g[0].c < c0 ? 'W' : 'E';
      return unusedAtWork(['new_business_developer']).map((cardId) => ({ type: 'addGarden' as const, player, cardId, houseId: h.id, side }));
    }
    case 'placeRestaurant': {
      const r = e.restaurant as { topLeft: Pos; entrance: Corner; status: string };
      const type = r.status === 'coming_soon' ? 'local_manager' : 'regional_manager';
      return unusedAtWork([type]).map((cardId) => ({ type: 'placeRestaurant' as const, player, cardId, topLeft: r.topLeft, entrance: r.entrance }));
    }
    case 'moveRestaurant': {
      const r = e.restaurant as { id: string; topLeft: Pos; entrance: Corner };
      return unusedAtWork(['regional_manager']).map((cardId) => ({ type: 'moveRestaurant' as const, player, cardId, restaurantId: r.id, topLeft: r.topLeft, entrance: r.entrance }));
    }
    case 'step':
    case 'workingEnd':
    case 'phantomLost':
      return [{ type: 'endStep', player }, { type: 'endTurn', player }];
    case 'freezer':
      return [{ type: 'freezer', player, keep: { ...(e.kept as object) } }];
  }
  return [];
}
