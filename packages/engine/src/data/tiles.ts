/**
 * Map tiles: 20 tiles of 5x5 squares. Placed at random with random rotation.
 *
 * Legend:  .  empty     +  road     X  bridge (roads cross without connecting)
 *          H  house square (houses are 2x2)
 *          b  beer source   l  lemonade source   s  soda source
 *
 * Roads leave every tile at the middle of an edge, so roads on neighbouring tiles join up
 * whatever the rotation. `houses` gives the printed number of each house on the tile, in
 * reading order of its top-left square.
 *
 * NOTE: the exact printed layouts of the retail tiles are not published as text. This set
 * follows the same grammar (road positions, 2x2 houses in the corner blocks, 16 drink
 * sources: 7 lemonade, 5 beer, 4 soda) and is meant to be replaced by a transcription of the
 * real tiles. Everything else reads this table, so swapping it changes nothing else.
 */
export interface TileDef {
  id: string;
  rows: string[];
  houses: number[];
}

export const TILES: TileDef[] = [
  { id: 't01', houses: [1, 2], rows: ['HH+..', 'HH+..', '+++++', '..+HH', '..+HH'] },
  { id: 't02', houses: [3], rows: ['HH+..', 'HH+.l', '+++++', '..+..', '..+..'] },
  { id: 't03', houses: [], rows: ['..+..', '.b+..', '++X++', '..+..', '..+..'] },
  { id: 't04', houses: [4], rows: ['HH+..', 'HH+..', '..+++', '..+.s', '..+..'] },
  { id: 't05', houses: [5], rows: ['.....', '..l..', '+++++', 'HH+..', 'HH+..'] },
  { id: 't06', houses: [6, 7], rows: ['HH+..', 'HH+..', '..+.l', 'HH+..', 'HH+..'] },
  { id: 't07', houses: [8], rows: ['.HH..', '.HH.b', '+++++', '.....', '.....'] },
  { id: 't08', houses: [9], rows: ['..+..', '..+..', '..+++', 'HH.s.', 'HH...'] },
  { id: 't09', houses: [10], rows: ['...HH', '...HH', '+++..', '.l+..', '..+..'] },
  { id: 't10', houses: [], rows: ['..+..', 's.+..', '+++++', '..+.b', '..+..'] },
  { id: 't11', houses: [11], rows: ['..+HH', '..+HH', '+++..', '..+..', '..+.l'] },
  { id: 't12', houses: [12, 13], rows: ['..+HH', '..+HH', '+++++', 'HH+..', 'HH+..'] },
  { id: 't13', houses: [14], rows: ['..+..', 's.+..', '..+..', '..+HH', '..+HH'] },
  { id: 't14', houses: [15, 16], rows: ['HH...', 'HH...', '+++++', '...HH', '...HH'] },
  { id: 't15', houses: [17], rows: ['HH+..', 'HH+..', '++X++', '..+..', '..+.l'] },
  { id: 't16', houses: [], rows: ['.....', '..l..', '+++++', '..+..', '..+.b'] },
  { id: 't17', houses: [18], rows: ['HH...', 'HH...', '..+++', '..+..', '..+..'] },
  { id: 't18', houses: [19], rows: ['..+..', '.b+..', '+++++', '..+HH', '..+HH'] },
  { id: 't19', houses: [20, 21], rows: ['..+..', '..+..', '+++++', 'HH.HH', 'HH.HH'] },
  { id: 't20', houses: [], rows: ['..+..', 'l.+..', '..+..', '..+..', '..+..'] },
];

export const TILE_SIZE = 5;

export function tileDef(id: string): TileDef {
  const t = TILES.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown tile ${id}`);
  return t;
}

/** Rotate a tile's rows clockwise `rotation` quarter turns. */
export function rotateRows(rows: string[], rotation: number): string[] {
  let g = rows.map((r) => r.split(''));
  for (let k = 0; k < ((rotation % 4) + 4) % 4; k++) {
    const n = g.length;
    const out: string[][] = Array.from({ length: n }, () => Array(n).fill('.'));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out[c][n - 1 - r] = g[r][c];
    g = out;
  }
  return g.map((r) => r.join(''));
}
