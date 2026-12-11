import { describe, expect, it } from 'vitest';
import { distanceBetween, houseSquares } from '../src/index.js';
import { twoPlayerGame } from './helpers.js';

// The measuring tool in the UI asks this; it must count exactly as dinnertime does (see TEST_MAP in helpers.ts).
describe('distanceBetween (the UI distance tool)', () => {
  const s = twoPlayerGame();
  const map = s.map;
  const P = (r: number, c: number) => [{ r, c }];

  it('is 0 from a square to itself and along a road inside one tile', () => {
    expect(distanceBetween(map, P(2, 0), P(2, 0))).toBe(0);
    expect(distanceBetween(map, P(2, 0), P(2, 4))).toBe(0);
  });

  it('counts one for each tile border the road crosses', () => {
    expect(distanceBetween(map, P(2, 4), P(2, 5))).toBe(1);
    expect(distanceBetween(map, P(2, 0), P(2, 9))).toBe(1);
  });

  it('is the same both ways between houses', () => {
    const [a, b, c] = map.houses;
    for (const [x, y] of [[a, b], [a, c], [b, c]]) {
      expect(distanceBetween(map, houseSquares(x), houseSquares(y))).toBe(distanceBetween(map, houseSquares(y), houseSquares(x)));
    }
  });

  it('agrees with the dinnertime count from a house to a restaurant entrance', async () => {
    const { roadDistances, costInto } = await import('../src/index.js');
    const h = map.houses[0];
    const entrance = [{ r: 0, c: 5 }];
    const dist = roadDistances(map, houseSquares(h));
    const dinner = Math.min(...entrance.map((e) => costInto(map, dist, e)));
    expect(distanceBetween(map, houseSquares(h), entrance)).toBe(dinner);
  });

  it('is Infinity when no road joins the squares', () => {
    expect(distanceBetween(map, P(9, 6), P(2, 0))).toBe(Infinity);
  });
});
