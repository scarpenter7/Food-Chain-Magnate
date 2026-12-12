import { describe, expect, it } from 'vitest';
import { buyersWithoutDrinks, EMPLOYEES } from '../src/index.js';
import { give, twoPlayerGame } from './helpers.js';

describe('buyersWithoutDrinks (checked before a line-up is confirmed)', () => {
  it('a cart operator that can reach a drink source is fine', () => {
    const s = twoPlayerGame();
    const cart = give(s, 'a', 'cart_operator');
    expect(buyersWithoutDrinks(s, 'a', [{ cardId: cart, parent: 'ceo' }])).toEqual([]);
  });

  it('names cart operators and truck drivers with no drink source in range, with the range they would have', () => {
    const s = twoPlayerGame();
    s.map.drinks = [];
    const cart = give(s, 'a', 'cart_operator');
    const truck = give(s, 'a', 'truck_driver');
    const errand = give(s, 'a', 'errand_boy');
    const res = buyersWithoutDrinks(s, 'a', [{ cardId: cart, parent: 'ceo' }, { cardId: truck, parent: 'ceo' }, { cardId: errand, parent: 'ceo' }]);
    // the line-up has a cart operator, so it would claim First cart operator played: +1 range
    expect(res).toEqual([
      { cardId: cart, type: 'cart_operator', range: EMPLOYEES.cart_operator.buyer!.range + 1 },
      { cardId: truck, type: 'truck_driver', range: EMPLOYEES.truck_driver.buyer!.range + 1 },
    ]);
    // without a cart operator in the line-up, no bonus
    expect(buyersWithoutDrinks(s, 'a', [{ cardId: truck, parent: 'ceo' }])[0].range).toBe(EMPLOYEES.truck_driver.buyer!.range);
  });
});
