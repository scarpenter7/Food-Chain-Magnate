import { rotateRows, tileDef, TILE_SIZE } from './data/tiles.js';
import type { Cell, Corner, Drink, House, MapState, Pos, Restaurant, Side, TilePos } from './types.js';

// ---------------------------------------------------------------- building

const DRINK_CHARS: Record<string, Drink> = { b: 'beer', l: 'lemonade', s: 'soda' };

export function buildMap(layout: { tileId: string; rotation: number }[][]): MapState {
  const rows = layout.length;
  const cols = layout[0].length;
  const height = rows * TILE_SIZE;
  const width = cols * TILE_SIZE;
  const cells: Cell[][] = Array.from({ length: height }, () => Array.from({ length: width }, () => ({ kind: 'empty' as const })));
  const houses: House[] = [];
  const drinks: MapState['drinks'] = [];
  let houseId = 1;

  for (let tr = 0; tr < rows; tr++) {
    for (let tc = 0; tc < cols; tc++) {
      const { tileId, rotation } = layout[tr][tc];
      const def = tileDef(tileId);
      const g = rotateRows(def.rows, rotation);
      // House numbers are listed in reading order of the unrotated tile: find each house's
      // top-left square in the unrotated tile, then follow it through the rotation.
      const unrotatedHouses = findHouseCorners(def.rows);
      const numberAt = new Map<string, number>();
      unrotatedHouses.forEach((p, i) => {
        // the 4 squares of the house, rotated; the house is identified by its rotated top-left
        const sq = [p, { r: p.r, c: p.c + 1 }, { r: p.r + 1, c: p.c }, { r: p.r + 1, c: p.c + 1 }].map((q) => rotatePos(q, rotation));
        const tl = { r: Math.min(...sq.map((q) => q.r)), c: Math.min(...sq.map((q) => q.c)) };
        numberAt.set(`${tl.r},${tl.c}`, def.houses[i]);
      });
      const seen = new Set<string>();
      for (let r = 0; r < TILE_SIZE; r++) {
        for (let c = 0; c < TILE_SIZE; c++) {
          const ch = g[r][c];
          const R = tr * TILE_SIZE + r;
          const C = tc * TILE_SIZE + c;
          if (ch === '+') cells[R][C] = { kind: 'road' };
          else if (ch === 'X') cells[R][C] = { kind: 'road', bridge: true };
          else if (DRINK_CHARS[ch]) {
            cells[R][C] = { kind: 'drink', drink: DRINK_CHARS[ch] };
            drinks.push({ pos: { r: R, c: C }, drink: DRINK_CHARS[ch] });
          } else if (ch === 'H' && !seen.has(`${r},${c}`)) {
            const number = numberAt.get(`${r},${c}`);
            if (number === undefined) throw new Error(`Tile ${tileId}: house at ${r},${c} has no number`);
            const sq = [{ r, c }, { r, c: c + 1 }, { r: r + 1, c }, { r: r + 1, c: c + 1 }];
            const house: House = { id: houseId++, number, cells: sq.map((q) => ({ r: tr * TILE_SIZE + q.r, c: tc * TILE_SIZE + q.c })), garden: null, placed: false, demand: [], demandOwners: [] };
            for (const q of sq) {
              seen.add(`${q.r},${q.c}`);
            }
            for (const q of house.cells) cells[q.r][q.c] = { kind: 'house', houseId: house.id };
            houses.push(house);
          }
        }
      }
    }
  }
  return { rows, cols, height, width, tiles: layout.map((row) => row.map((t) => ({ ...t }))), cells, houses, drinks };
}

function findHouseCorners(rows: string[]): Pos[] {
  const seen = new Set<string>();
  const out: Pos[] = [];
  for (let r = 0; r < rows.length; r++)
    for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] !== 'H' || seen.has(`${r},${c}`)) continue;
      out.push({ r, c });
      for (const [dr, dc] of [[0, 0], [0, 1], [1, 0], [1, 1]]) seen.add(`${r + dr},${c + dc}`);
    }
  return out;
}

function rotatePos(p: Pos, rotation: number): Pos {
  let q = p;
  for (let k = 0; k < ((rotation % 4) + 4) % 4; k++) q = { r: q.c, c: TILE_SIZE - 1 - q.r };
  return q;
}

// ---------------------------------------------------------------- geometry

export const DIRS: { side: Side; dr: number; dc: number }[] = [
  { side: 'N', dr: -1, dc: 0 },
  { side: 'E', dr: 0, dc: 1 },
  { side: 'S', dr: 1, dc: 0 },
  { side: 'W', dr: 0, dc: -1 },
];

export const key = (p: Pos) => `${p.r},${p.c}`;
export const samePos = (a: Pos, b: Pos) => a.r === b.r && a.c === b.c;

export function inBounds(map: MapState, p: Pos): boolean {
  return p.r >= 0 && p.c >= 0 && p.r < map.height && p.c < map.width;
}

export function tileOf(p: Pos): TilePos {
  return { tr: Math.floor(p.r / TILE_SIZE), tc: Math.floor(p.c / TILE_SIZE) };
}

export function crossing(a: Pos, b: Pos): number {
  const ta = tileOf(a);
  const tb = tileOf(b);
  return ta.tr === tb.tr && ta.tc === tb.tc ? 0 : 1;
}

export function cellAt(map: MapState, p: Pos): Cell {
  return map.cells[p.r][p.c];
}

export function isRoad(map: MapState, p: Pos): boolean {
  return inBounds(map, p) && map.cells[p.r][p.c].kind === 'road';
}

export function orthNeighbors(map: MapState, p: Pos): { pos: Pos; side: Side }[] {
  const out: { pos: Pos; side: Side }[] = [];
  for (const d of DIRS) {
    const q = { r: p.r + d.dr, c: p.c + d.dc };
    if (inBounds(map, q)) out.push({ pos: q, side: d.side });
  }
  return out;
}

export function adjacentToRoad(map: MapState, cells: Pos[]): boolean {
  return cells.some((p) => orthNeighbors(map, p).some((n) => isRoad(map, n.pos) && !cells.some((x) => samePos(x, n.pos))));
}

export function rectCells(topLeft: Pos, w: number, h: number): Pos[] {
  const out: Pos[] = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) out.push({ r: topLeft.r + r, c: topLeft.c + c });
  return out;
}

export function restaurantCells(rest: { topLeft: Pos }): Pos[] {
  return rectCells(rest.topLeft, 2, 2);
}

const CORNER_OFFSET: Record<Corner, Pos> = { NW: { r: 0, c: 0 }, NE: { r: 0, c: 1 }, SW: { r: 1, c: 0 }, SE: { r: 1, c: 1 } };
export const CORNERS: Corner[] = ['NW', 'NE', 'SW', 'SE'];

export function cornerCell(topLeft: Pos, corner: Corner): Pos {
  const o = CORNER_OFFSET[corner];
  return { r: topLeft.r + o.r, c: topLeft.c + o.c };
}

/** Entrance squares of a restaurant; a drive-in has an entrance in every corner. */
export function entranceCells(rest: Restaurant, driveIn: boolean): Pos[] {
  return driveIn ? CORNERS.map((k) => cornerCell(rest.topLeft, k)) : [cornerCell(rest.topLeft, rest.entrance)];
}

/** An entrance must touch a road square (orthogonally) outside the restaurant. */
export function entranceTouchesRoad(map: MapState, entrance: Pos): boolean {
  return orthNeighbors(map, entrance).some((n) => isRoad(map, n.pos));
}

// ---------------------------------------------------------------- road graph
// Nodes are road squares; a bridge square is two nodes, one per axis, that do not connect.

type Axis = 'h' | 'v';
const axisOf = (side: Side): Axis => (side === 'E' || side === 'W' ? 'h' : 'v');

export interface RoadNode {
  pos: Pos;
  axis: Axis | null;
}

export const nodeKey = (n: RoadNode) => `${n.pos.r},${n.pos.c},${n.axis ?? '-'}`;

function nodeFor(map: MapState, pos: Pos, enteredBy: Side): RoadNode {
  return { pos, axis: map.cells[pos.r][pos.c].bridge ? axisOf(enteredBy) : null };
}

function canExit(node: RoadNode, side: Side): boolean {
  return node.axis === null || node.axis === axisOf(side);
}

/** Road moves from a node, with the tile-border cost of each move. */
export function roadSteps(map: MapState, node: RoadNode): { node: RoadNode; side: Side; cost: number }[] {
  const out: { node: RoadNode; side: Side; cost: number }[] = [];
  for (const n of orthNeighbors(map, node.pos)) {
    if (!isRoad(map, n.pos) || !canExit(node, n.side)) continue;
    out.push({ node: nodeFor(map, n.pos, n.side), side: n.side, cost: crossing(node.pos, n.pos) });
  }
  return out;
}

/** Road nodes reachable in one step from a non-road square (house, entrance, campaign square). */
export function roadEntries(map: MapState, from: Pos): { node: RoadNode; cost: number }[] {
  const out: { node: RoadNode; cost: number }[] = [];
  for (const n of orthNeighbors(map, from)) {
    if (!isRoad(map, n.pos)) continue;
    out.push({ node: nodeFor(map, n.pos, n.side), cost: crossing(from, n.pos) });
  }
  return out;
}

/** Cheapest cost (tile borders crossed) from a set of start squares to every road node. */
export function roadDistances(map: MapState, starts: Pos[], seeds: { node: RoadNode; cost: number }[] = []): Map<string, { node: RoadNode; cost: number }> {
  const best = new Map<string, { node: RoadNode; cost: number }>();
  const deque: { node: RoadNode; cost: number }[] = [];
  const push = (node: RoadNode, cost: number) => {
    const k = nodeKey(node);
    const cur = best.get(k);
    if (cur && cur.cost <= cost) return;
    best.set(k, { node, cost });
    deque.push({ node, cost });
  };
  for (const s of starts) for (const e of roadEntries(map, s)) push(e.node, e.cost);
  for (const s of seeds) push(s.node, s.cost);
  // 0-1 BFS (costs are 0 or 1); a simple priority by re-sorting is enough for these sizes.
  while (deque.length) {
    deque.sort((a, b) => a.cost - b.cost);
    const cur = deque.shift()!;
    if (best.get(nodeKey(cur.node))!.cost < cur.cost) continue;
    for (const s of roadSteps(map, cur.node)) push(s.node, cur.cost + s.cost);
  }
  return best;
}

/** Cost to step from the road network into a target square, given road distances. */
export function costInto(map: MapState, dist: Map<string, { node: RoadNode; cost: number }>, target: Pos): number {
  let best = Infinity;
  for (const n of orthNeighbors(map, target)) {
    if (!isRoad(map, n.pos)) continue;
    // leaving the road towards target: the move goes in the opposite direction of n.side
    const exitSide = opposite(n.side);
    for (const axis of [null, 'h', 'v'] as (Axis | null)[]) {
      const d = dist.get(`${n.pos.r},${n.pos.c},${axis ?? '-'}`);
      if (!d || !canExit(d.node, exitSide)) continue;
      best = Math.min(best, d.cost + crossing(n.pos, target));
    }
  }
  return best;
}

/**
 * Road distance between two groups of squares, counted the way dinnertime counts it: tile borders crossed along roads,
 * from any square of `from` to any square of `to`. A road square in either group is already on the road (a bridge on
 * both of its axes). 0 when the groups share a square; Infinity when no road joins them.
 */
export function distanceBetween(map: MapState, from: Pos[], to: Pos[]): number {
  if (from.some((a) => to.some((b) => samePos(a, b)))) return 0;
  const seeds = from.filter((p) => isRoad(map, p)).flatMap((pos): { node: RoadNode; cost: number }[] =>
    map.cells[pos.r][pos.c].bridge ? (['h', 'v'] as Axis[]).map((axis) => ({ node: { pos, axis }, cost: 0 })) : [{ node: { pos, axis: null }, cost: 0 }]);
  const dist = roadDistances(map, from.filter((p) => !isRoad(map, p)), seeds);
  let best = Infinity;
  for (const t of to) {
    if (isRoad(map, t)) {
      for (const axis of ['-', 'h', 'v']) { const d = dist.get(`${t.r},${t.c},${axis}`); if (d) best = Math.min(best, d.cost); }
    } else best = Math.min(best, costInto(map, dist, t));
  }
  return best;
}

export function opposite(s: Side): Side {
  return ({ N: 'S', S: 'N', E: 'W', W: 'E' } as const)[s];
}

// ---------------------------------------------------------------- areas

/** Mailbox block: squares reachable from `from` without crossing a road square. */
export function blockOf(map: MapState, from: Pos[]): Set<string> {
  const seen = new Set<string>();
  const stack = from.filter((p) => !isRoad(map, p));
  for (const p of stack) seen.add(key(p));
  while (stack.length) {
    const p = stack.pop()!;
    for (const n of orthNeighbors(map, p)) {
      if (isRoad(map, n.pos) || seen.has(key(n.pos))) continue;
      seen.add(key(n.pos));
      stack.push(n.pos);
    }
  }
  return seen;
}

export function houseSquares(h: House): Pos[] {
  return h.garden ? [...h.cells, ...h.garden] : h.cells;
}
