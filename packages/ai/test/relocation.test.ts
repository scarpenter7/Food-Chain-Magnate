import { describe, expect, it } from 'vitest';
import { getPendingDecisions, rankChainsForHouse } from '../../engine/src/index.js';
import type { GameState } from '../../engine/src/index.js';
import { act, chooseOrders, give, pl, twoPlayerGame } from '../../engine/test/helpers.js';
import { createBot } from '../src/index.js';

/** Alice (a) at work with a regional manager, at the restaurants step of turn 1. */
function regionalAtRestaurants(setup: (s: GameState) => void = () => {}): GameState {
  let s = chooseOrders(twoPlayerGame());
  s = structuredClone(s);
  const id = give(s, 'a', 'regional_manager');
  pl(s, 'a').structure = [{ cardId: id, parent: 'ceo' }];
  setup(s);
  while (s.working?.player === 'a' && s.working.step !== 'restaurants') s = act(s, { type: 'endStep', player: 'a' });
  expect(getPendingDecisions(s)[0]).toMatchObject({ player: 'a', kind: 'working' });
  return s;
}

const bot = () => createBot({ personality: 'adaptive', difficulty: 'hard', seed: 1, strict: true });

describe('moving restaurants', () => {
  it('moves to serve demand tonight when it has the goods and no restaurants left', () => {
    const s = regionalAtRestaurants((s) => {
      const a = pl(s, 'a');
      a.restaurantsLeft = 0;
      a.goods.beer = 6;
      // Houses #20 and #21 (bottom right) want beer; Alice's restaurant is in the top left.
      for (const h of s.map.houses) if (h.number === 20 || h.number === 21) h.demand = ['beer', 'beer', 'beer'];
    });
    const action = bot().chooseAction(s, 'a');
    expect(action.type).toBe('moveRestaurant');
    const after = act(s, action);
    // After the move Alice is the chain those houses would buy from tonight.
    for (const h of after.map.houses.filter((x) => x.number === 20 || x.number === 21)) {
      expect(rankChainsForHouse(after, h)[0]?.player).toBe('a');
    }
    expect(s.map.houses.filter((x) => x.number >= 20).some((h) => rankChainsForHouse(s, h)[0]?.player !== 'a')).toBe(true);
  });

  it('opens a new restaurant rather than moving one while it still has restaurants to open', () => {
    const s = regionalAtRestaurants();
    const action = bot().chooseAction(s, 'a');
    expect(action.type).not.toBe('moveRestaurant');
  });

  it('does not move again once it stands on the best spot (no back-and-forth)', () => {
    const s = regionalAtRestaurants((s) => {
      pl(s, 'a').restaurantsLeft = 0;
    });
    const first = bot().chooseAction(s, 'a');
    expect(first.type).toBe('moveRestaurant');
    // Same turn, same regional manager made available again: nothing better is left.
    const after = structuredClone(act(s, first));
    after.working!.used = [];
    expect(bot().chooseAction(after, 'a').type).toBe('endStep');
  });
});
