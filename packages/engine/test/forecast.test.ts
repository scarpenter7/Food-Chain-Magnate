import { describe, expect, it } from 'vitest';
import { forecastDinnertime } from '../src/index.js';
import type { GameState } from '../src/index.js';
import { chooseOrders, finishWorking, pl, twoPlayerGame } from './helpers.js';

const house = (s: GameState, id: number) => s.map.houses.find((h) => h.id === id)!;

describe('forecastDinnertime', () => {
  it('matches the dinner that follows, stock running out house by house, and changes nothing', () => {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    // Houses #1 and #2 both want a burger. A is nearer both but has only one burger: it sells to #1 (first in
    // order), so #2 goes to B. House #3 wants pizza and nobody has any.
    house(s, 1).demand = ['burger'];
    house(s, 2).demand = ['burger'];
    house(s, 3).demand = ['pizza'];
    pl(s, 'a').goods.burger = 1;
    pl(s, 'b').goods.burger = 1;
    const before = JSON.stringify(s);
    const f = forecastDinnertime(s);
    expect(JSON.stringify(s)).toBe(before);
    expect(f.map((x) => [x.number, x.player])).toEqual([[1, 'a'], [2, 'b'], [3, null]]);
    expect(f[0].restaurant).toBe(s.restaurants.find((r) => r.owner === 'a')!.id);
    expect(f[0].entrance).not.toBeNull();

    // the real dinner agrees
    const from = s.log.length;
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    const real = s.log.slice(from).filter((e) => e.type === 'sale' || e.type === 'noSale');
    expect(real.map((e) => [e.number, e.type === 'sale' ? e.player : null])).toEqual(f.map((x) => [x.number, x.player]));
    expect(real.filter((e) => e.type === 'sale').map((e) => [e.price, e.distance, e.income])).toEqual(f.filter((x) => x.player).map((x) => [x.price, x.distance, x.income]));
  });

  it('is empty when no house has demand', () => {
    const s = chooseOrders(twoPlayerGame());
    expect(forecastDinnertime(s)).toEqual([]);
  });
});
