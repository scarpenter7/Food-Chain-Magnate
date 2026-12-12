// Turning a long list of legal actions into a few small decisions, one at a time (Mage Knight's
// breadcrumbs). Each action type has an ordered list of facets; the UI asks the first facet that
// still has more than one value among the remaining actions. Facets with map cells are answered by
// clicking the map. Nothing here decides legality: every option comes from getLegalActions.

import type { Action } from '../../engine/src/index.js';
import { EMPLOYEES, MARKETING_TILES, housesReached, buyerPerSource } from '../../engine/src/index.js';
import type { Campaign, GameState, Pos, PlayerState } from '../../engine/src/index.js';
import { cornerCell, tileOf } from '../../engine/src/map.js';
import { newHouseCells, gardenCells, campaignCells, checkRoute, checkFlight } from '../../engine/src/working.js';
import { TILE_SIZE } from '../../engine/src/data/tiles.js';
import { goodIcon, campaignIcon } from './art.js';
import { empName, esc, cap, goodWord } from './text.js';

export interface Facet {
  key: string;
  ask: string;
  val: (a: Action) => string;
  label: (a: Action) => string;
  /** Map squares that stand for this value; when present the map is clickable for this facet. */
  cells?: (a: Action) => Pos[];
  /** Drinks a route brings back. Options that bring back no more of any drink than another option are not offered:
   *  more drinks costs nothing (only stock left unsold at cleanup is lost). Of equal hauls the shortest route stays. */
  haul?: (a: Action) => Record<string, number>;
  size?: (a: Action) => number;
}

function haulCount(state: GameState, sources: number[], per: number): Record<string, number> {
  const count: Record<string, number> = {};
  for (const i of sources) {
    const d = state.map.drinks[i].drink;
    count[d] = (count[d] ?? 0) + per;
  }
  return count;
}

/** Drop options whose haul is no better than another's in any drink (keeping one of each equal haul). */
export function bestHauls<T extends { actions: Action[] }>(facet: Facet, options: T[]): T[] {
  const h = options.map((o) => facet.haul!(o.actions[0]));
  const size = options.map((o) => facet.size?.(o.actions[0]) ?? 0);
  const drinks = [...new Set(h.flatMap((x) => Object.keys(x)))];
  const geq = (a: Record<string, number>, b: Record<string, number>) => drinks.every((d) => (a[d] ?? 0) >= (b[d] ?? 0));
  const keep = options.filter((_, i) => !options.some((__, j) => {
    if (j === i || !geq(h[j], h[i])) return false;
    const same = geq(h[i], h[j]);
    // strictly better, or the same haul by a shorter route (or the same length, listed earlier)
    return !same || size[j] < size[i] || (size[j] === size[i] && j < i);
  }));
  const total = (i: number) => Object.values(h[i]).reduce((a, b) => a + b, 0);
  return keep.sort((a, b) => total(options.indexOf(b)) - total(options.indexOf(a)));
}

export interface Preview {
  ghost: Pos[];
  garden?: Pos[];
  route?: Pos[];
  houses?: number[];
  band?: { side: string; offset: number; size: number };
  tiles?: { tr: number; tc: number }[];
}

const k = (p: Pos) => `${p.r},${p.c}`;
const DIR_WORD: Record<string, string> = { NW: 'south-east', NE: 'south-west', SW: 'north-east', SE: 'north-west' };

export const ACTION_WORD: Record<string, string> = {
  recruit: 'Hire', train: 'Train', placeCampaign: 'Start a campaign', produce: 'Make food', errand: 'Fetch a drink', drive: 'Drive for drinks',
  fly: 'Fly for drinks', placeHouse: 'Build a house', addGarden: 'Add a garden', placeRestaurant: 'Open a restaurant',
  moveRestaurant: 'Move a restaurant', placeInitialRestaurant: 'Open your first restaurant',
};

function cardName(state: GameState, player: string, id: string): string {
  const p = state.players.find((x) => x.id === player)!;
  const c = [...p.cards, ...p.busy].find((x) => x.id === id);
  return c ? empName(c.type) : id;
}

function drinksLabel(state: GameState, sources: number[], per: number): string {
  const count: Record<string, number> = {};
  for (const i of sources) {
    const d = state.map.drinks[i].drink;
    count[d] = (count[d] ?? 0) + per;
  }
  return Object.entries(count).map(([d, n]) => `${n} ${goodIcon(d as never, 15)}`).join(' ');
}

function gardenSideWord(house: Pos[], garden: Pos[]): string {
  const hr = Math.min(...house.map((q) => q.r)), hc = Math.min(...house.map((q) => q.c));
  const gr = Math.min(...garden.map((q) => q.r)), gc = Math.min(...garden.map((q) => q.c));
  if (gr < hr) return 'north'; if (gr > hr) return 'south'; if (gc < hc) return 'west'; return 'east';
}

export function facetsFor(state: GameState, type: Action['type']): Facet[] {
  switch (type) {
    case 'recruit':
      return [{ key: 'employee', ask: 'Who do you hire?', val: (a) => (a as any).employee, label: (a) => empName((a as any).employee) }];
    case 'train':
      return [
        { key: 'card', ask: 'Who do you train?', val: (a) => (a as any).cardId, label: (a) => cardName(state, a.player, (a as any).cardId) },
        { key: 'path', ask: 'Into what?', val: (a) => (a as any).path.join('>'), label: (a) => (a as any).path.map(empName).join(' → ') },
        { key: 'trainers', ask: 'Which trainer?', val: (a) => (a as any).trainerIds.join(','), label: (a) => (a as any).trainerIds.map((id: string) => cardName(state, a.player, id)).join(' + ') },
      ];
    case 'placeCampaign':
      return [
        { key: 'number', ask: 'Which campaign tile?', val: (a) => String((a as any).campaignNumber), label: (a) => {
          const t = MARKETING_TILES.find((m) => m.number === (a as any).campaignNumber)!;
          const size = t.type === 'airplane' ? `covers ${t.size}` : `${t.w}×${t.h}`;
          return `${campaignIcon(t.type)} #${t.number} <span class="kw" data-kw="${t.type}">${cap(t.type)}</span> <span class="dim">${size}</span>`;
        } },
        { key: 'good', ask: 'Advertise what?', val: (a) => (a as any).good, label: (a) => `${goodIcon((a as any).good)} ${cap((a as any).good)}` },
        { key: 'duration', ask: 'For how many turns?', val: (a) => String((a as any).duration), label: (a) => `${(a as any).duration} turn${(a as any).duration > 1 ? 's' : ''}` },
        { key: 'rotated', ask: 'Which way round?', val: (a) => ((a as any).board ? String((a as any).board.rotated) : '-'), label: (a) => ((a as any).board?.rotated ? 'Standing (tall)' : 'Lying (wide)') },
        { key: 'where', ask: 'Where? Click a glowing square (its top-left corner), or pick an edge.', val: (a) => ((a as any).board ? k((a as any).board.topLeft) : `${(a as any).airplane.side}${(a as any).airplane.offset}`),
          label: (a) => {
            const ap = (a as any).airplane;
            if (!ap) return `Square ${k((a as any).board.topLeft)}`;
            const t = MARKETING_TILES.find((m) => m.number === (a as any).campaignNumber)!;
            const along = ap.side === 'N' || ap.side === 'S' ? 'columns' : 'rows';
            return `${({ N: 'North', S: 'South', E: 'East', W: 'West' } as Record<string, string>)[ap.side]} edge, ${along} ${ap.offset + 1}–${ap.offset + t.size!}`;
          },
          cells: (a) => ((a as any).board ? [(a as any).board.topLeft] : []) },
      ];
    case 'produce':
      return [{ key: 'food', ask: 'Make what?', val: (a) => (a as any).food ?? '-', label: (a) => `${goodIcon((a as any).food)} ${cap((a as any).food ?? '')}` }];
    case 'errand':
      return [{ key: 'drink', ask: 'Fetch which drink?', val: (a) => (a as any).drink, label: (a) => {
        // how many the engine's errand gives (1, or 2 with "First errand boy played")
        const p = state.players.find((x) => x.id === a.player)!;
        const c = [...p.cards, ...p.busy].find((x) => x.id === (a as any).cardId);
        const n = c ? buyerPerSource(p, c.type) : 1;
        return `${n} ${goodIcon((a as any).drink)} ${cap(goodWord((a as any).drink, n))}`;
      } }];
    case 'drive':
      return [{ key: 'route', ask: 'Which route? Hover to see it on the map.', val: (a) => (a as any).route.map(k).join(';'), label: (a) => {
        const p = state.players.find((x) => x.id === a.player)!;
        const type = p.cards.find((c) => c.id === (a as any).cardId)!.type;
        const res = checkRoute(state, p, type, (a as any).route);
        return 'sources' in res ? `Bring back ${drinksLabel(state, res.sources, buyerPerSource(p, type))}` : 'Route';
      }, haul: (a) => {
        const p = state.players.find((x) => x.id === a.player)!;
        const type = p.cards.find((c) => c.id === (a as any).cardId)!.type;
        const res = checkRoute(state, p, type, (a as any).route);
        return 'sources' in res ? haulCount(state, res.sources, buyerPerSource(p, type)) : {};
      }, size: (a) => (a as any).route.length }];
    case 'fly':
      return [{ key: 'tiles', ask: 'Which flight? Hover to see it on the map.', val: (a) => (a as any).tiles.map((t: any) => `${t.tr},${t.tc}`).join(';'), label: (a) => {
        const p = state.players.find((x) => x.id === a.player)!;
        const type = p.cards.find((c) => c.id === (a as any).cardId)!.type;
        const res = checkFlight(state, p, type, (a as any).tiles);
        return 'sources' in res ? `Bring back ${drinksLabel(state, res.sources, buyerPerSource(p, type))}` : 'Flight';
      }, haul: (a) => {
        const p = state.players.find((x) => x.id === a.player)!;
        const type = p.cards.find((c) => c.id === (a as any).cardId)!.type;
        const res = checkFlight(state, p, type, (a as any).tiles);
        return 'sources' in res ? haulCount(state, res.sources, buyerPerSource(p, type)) : {};
      }, size: (a) => (a as any).tiles.length }];
    case 'placeHouse':
      return [
        { key: 'where', ask: 'Where does the house go? Click a glowing square (top-left of house and garden).', val: (a) => k((a as any).topLeft), label: (a) => `Square ${k((a as any).topLeft)}`, cells: (a) => [(a as any).topLeft] },
        { key: 'shape', ask: 'Garden on which side?', val: (a) => `${(a as any).vertical}${(a as any).gardenFirst}`, label: (a) => {
          const c = newHouseCells((a as any).topLeft, (a as any).vertical, (a as any).gardenFirst);
          return `Garden to the ${gardenSideWord(c.house, c.garden)}`;
        } },
      ];
    case 'addGarden':
      return [
        { key: 'house', ask: 'Which house? Click it on the map.', val: (a) => String((a as any).houseId), label: (a) => `House ${state.map.houses.find((h) => h.id === (a as any).houseId)!.number}`, cells: (a) => state.map.houses.find((h) => h.id === (a as any).houseId)!.cells },
        { key: 'side', ask: 'Garden on which side?', val: (a) => (a as any).side, label: (a) => `${({ N: 'North', E: 'East', S: 'South', W: 'West' } as Record<string, string>)[(a as any).side]}` },
      ];
    case 'moveRestaurant':
      return [
        { key: 'rest', ask: 'Which restaurant moves? Click it.', val: (a) => (a as any).restaurantId, label: (a) => `Restaurant ${(a as any).restaurantId}`, cells: (a) => {
          const r = state.restaurants.find((x) => x.id === (a as any).restaurantId)!;
          return [r.topLeft, { r: r.topLeft.r, c: r.topLeft.c + 1 }, { r: r.topLeft.r + 1, c: r.topLeft.c }, { r: r.topLeft.r + 1, c: r.topLeft.c + 1 }];
        } },
        ...restaurantFacets(),
      ];
    case 'placeRestaurant':
    case 'placeInitialRestaurant':
      return restaurantFacets();
    default:
      return [];
  }
}

function restaurantFacets(): Facet[] {
  const ent = (a: Action) => cornerCell((a as any).topLeft, (a as any).entrance);
  return [
    { key: 'entrance', ask: 'Where is the entrance? Click a glowing square.', val: (a) => k(ent(a)), label: (a) => `Entrance at ${k(ent(a))}`, cells: (a) => [ent(a)] },
    { key: 'body', ask: 'Which way does the building go? Hover to see it.', val: (a) => `${k((a as any).topLeft)}${(a as any).entrance}`, label: (a) => `Building to the ${DIR_WORD[(a as any).entrance]}` },
  ];
}

/** The ghost to draw for an action (hover preview). */
export function previewOf(state: GameState, a: Action): Preview | null {
  const rect = (tl: Pos) => [tl, { r: tl.r, c: tl.c + 1 }, { r: tl.r + 1, c: tl.c }, { r: tl.r + 1, c: tl.c + 1 }];
  switch (a.type) {
    case 'placeRestaurant':
    case 'placeInitialRestaurant':
    case 'moveRestaurant':
      return { ghost: rect(a.topLeft), route: undefined };
    case 'placeHouse': {
      const c = newHouseCells(a.topLeft, a.vertical, a.gardenFirst);
      return { ghost: c.house, garden: c.garden };
    }
    case 'addGarden': {
      const h = state.map.houses.find((x) => x.id === a.houseId)!;
      return { ghost: [], garden: gardenCells(h, a.side) };
    }
    case 'drive':
      return { ghost: [], route: a.route };
    case 'fly':
      return { ghost: [], tiles: a.tiles };
    case 'placeCampaign': {
      const t = MARKETING_TILES.find((m) => m.number === a.campaignNumber)!;
      const cells = a.board ? campaignCells(a.campaignNumber, a.board) : [];
      const fake: Campaign = { number: a.campaignNumber, type: t.type, owner: a.player, marketeerId: a.marketeerId, good: a.good, remaining: 1, eternal: false, cells, airplane: a.airplane, turnPlaced: state.turn };
      return { ghost: cells, houses: housesReached(state, fake).map((h) => h.id), band: a.airplane ? { ...a.airplane, size: t.size! } : undefined };
    }
    default:
      return null;
  }
}

// ---------------------------------------------------------------- the choice in progress

export interface Choice {
  /** What started it (a card id, 'hire', 'setup'…), for the breadcrumb. */
  title: string;
  all: Action[];
  picked: { key: string; val: string; label: string }[];
}

export interface Step {
  facet: Facet;
  options: { val: string; label: string; actions: Action[] }[];
}

export function remaining(state: GameState, c: Choice): Action[] {
  let out = c.all;
  for (const p of c.picked) {
    if (p.key === 'type') out = out.filter((a) => a.type === p.val);
    else out = out.filter((a) => {
      const f = facetsFor(state, a.type).find((x) => x.key === p.key);
      return !f || f.val(a) === p.val;
    });
  }
  return out;
}

/** The next question, or the one action left. */
export function nextStep(state: GameState, c: Choice): Step | Action {
  const rest = remaining(state, c);
  if (rest.length === 1) return rest[0];
  const types = [...new Set(rest.map((a) => a.type))];
  if (types.length > 1) {
    const facet: Facet = { key: 'type', ask: 'What do they do?', val: (a) => a.type, label: (a) => ACTION_WORD[a.type] ?? a.type };
    return { facet, options: types.map((t) => ({ val: t, label: ACTION_WORD[t] ?? t, actions: rest.filter((a) => a.type === t) })) };
  }
  for (const facet of facetsFor(state, types[0])) {
    if (c.picked.some((p) => p.key === facet.key)) continue;
    const groups = new Map<string, Action[]>();
    for (const a of rest) {
      const v = facet.val(a);
      if (!groups.has(v)) groups.set(v, []);
      groups.get(v)!.push(a);
    }
    if (groups.size <= 1) continue;
    let options = [...groups.entries()].map(([val, actions]) => ({ val, label: facet.label(actions[0]), actions }));
    if (facet.haul) {
      options = bestHauls(facet, options);
      if (options.length === 1 && options[0].actions.length === 1) return options[0].actions[0];
    }
    return { facet, options };
  }
  return rest[0];
}

/** Map squares a step can be answered with: square key -> option value. */
export function stepCells(step: Step): Map<string, string> {
  const out = new Map<string, string>();
  if (!step.facet.cells) return out;
  for (const o of step.options) for (const q of step.facet.cells(o.actions[0])) out.set(k(q), o.val);
  return out;
}

export function describe(state: GameState, a: Action): string {
  switch (a.type) {
    case 'recruit': return `Hire a ${empName(a.employee)}`;
    case 'endStep': return 'Done with this step';
    default: return esc(ACTION_WORD[a.type] ?? a.type);
  }
}

export function tilesCells(tiles: { tr: number; tc: number }[]): Pos[] {
  const out: Pos[] = [];
  for (const t of tiles) for (let r = 0; r < TILE_SIZE; r++) for (let c = 0; c < TILE_SIZE; c++) out.push({ r: t.tr * TILE_SIZE + r, c: t.tc * TILE_SIZE + c });
  return out;
}

export { tileOf };
export type { PlayerState };
