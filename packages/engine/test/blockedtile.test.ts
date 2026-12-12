import { describe, expect, it } from 'vitest';
import { createGame, initialPlacementsBlockedByTile, restaurantPlacements } from '../src/index.js';
import { cornerCell, tileOf } from '../src/map.js';
import { TEST_MAP, act, twoPlayerGame } from './helpers.js';

describe('initialPlacementsBlockedByTile', () => {
  it('lists the opening spots ruled out only by an entrance already on that tile', () => {
    let s = createGame({ players: [{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }], seed: 7, turnOrder: ['a', 'b'], map: TEST_MAP });
    expect(initialPlacementsBlockedByTile(s)).toEqual([]);
    s = act(s, { type: 'placeInitialRestaurant', player: 'b', topLeft: { r: 8, c: 5 }, entrance: 'NW' });
    s = act(s, { type: 'endTurn', player: 'b' });
    const blocked = initialPlacementsBlockedByTile(s);
    expect(blocked.length).toBeGreaterThan(0);
    const taken = tileOf({ r: 8, c: 5 });
    for (const x of blocked) {
      const t = tileOf(cornerCell(x.topLeft, x.entrance));
      expect([t.tr, t.tc]).toEqual([taken.tr, taken.tc]);
    }
    // none of them is among the legal opening spots
    const legal = new Set(restaurantPlacements(s, { initial: true }).map((x) => `${x.topLeft.r},${x.topLeft.c},${x.entrance}`));
    expect(blocked.some((x) => legal.has(`${x.topLeft.r},${x.topLeft.c},${x.entrance}`))).toBe(false);
    // after the opening placements there is no such rule
    expect(initialPlacementsBlockedByTile(twoPlayerGame())).toEqual([]);
  });
});
