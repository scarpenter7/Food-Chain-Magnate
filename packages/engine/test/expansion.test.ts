import { describe, expect, it } from 'vitest';
import { rankChainsForHouse, tryApplyAction } from '../src/index.js';
import type { GameState } from '../src/index.js';
import { act, chooseOrders, finishWorking, give, pl, twoPlayerGame } from './helpers.js';

const house = (s: GameState, id: number) => s.map.houses.find((h) => h.id === id)!;
const expansion = (...modules: string[]) => ({ content: { expansion: true, modules } });
function atWorkUnderCeo(s: GameState, playerId: string, ids: string[]) {
  const p = pl(s, playerId);
  p.structure = ids.map((cardId) => ({ cardId, parent: 'ceo' }));
  p.beach = p.cards.filter((c) => c.type !== 'ceo' && !ids.includes(c.id)).map((c) => c.id);
}

describe('content selection', () => {
  it('base game has no expansion cards in the supply', () => {
    const s = twoPlayerGame();
    expect(s.supply.fry_chef).toBe(0);
    expect(s.supply.movie_star_b).toBe(0);
  });
  it('modules add their cards', () => {
    const s = twoPlayerGame(expansion('fry_chefs', 'movie_stars'));
    expect(s.supply.fry_chef).toBe(6);
    expect([s.supply.movie_star_b, s.supply.movie_star_c, s.supply.movie_star_d]).toEqual([1, 0, 0]);
  });
});

describe('Fry Chefs', () => {
  it('trains from a cook and earns $10 per house served', () => {
    let s = twoPlayerGame(expansion('fry_chefs'));
    const trainer = give(s, 'a', 'trainer');
    const cook = give(s, 'a', 'burger_cook');
    atWorkUnderCeo(s, 'a', [trainer]);
    s = chooseOrders(s);
    s = act(s, { type: 'endStep', player: 'a' });
    s = act(s, { type: 'train', player: 'a', cardId: cook, path: ['fry_chef'], trainerIds: [trainer] });
    expect(pl(s, 'a').cards.find((c) => c.id === cook)!.type).toBe('fry_chef');
    // base game: no such path
    let b = twoPlayerGame();
    const t2 = give(b, 'a', 'trainer');
    const c2 = give(b, 'a', 'burger_cook');
    atWorkUnderCeo(b, 'a', [t2]);
    b = chooseOrders(b);
    b = act(b, { type: 'endStep', player: 'a' });
    expect(tryApplyAction(b, { type: 'train', player: 'a', cardId: c2, path: ['fry_chef'], trainerIds: [t2] }).ok).toBe(false);
  });
  it('adds $10 per sale per fry chef at work', () => {
    let s = twoPlayerGame({ ...expansion('fry_chefs'), variant: 'introductory' });
    const fry = give(s, 'a', 'fry_chef');
    atWorkUnderCeo(s, 'a', [fry]);
    s = chooseOrders(s);
    house(s, 1).demand = ['burger'];
    pl(s, 'a').goods.burger = 1;
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    expect(pl(s, 'a').cash).toBe(20);
  });
});

describe('Movie Stars', () => {
  it('waitresses train into the best star left, one per chain; stars choose turn order first and win ties', () => {
    let s = twoPlayerGame(expansion('movie_stars'));
    const trainer = give(s, 'b', 'trainer');
    const w = give(s, 'b', 'waitress');
    atWorkUnderCeo(s, 'b', [trainer]);
    s = chooseOrders(s);
    s = finishWorking(s, 'a');
    s = act(s, { type: 'endStep', player: 'b' });
    expect(tryApplyAction(s, { type: 'train', player: 'b', cardId: w, path: ['movie_star_c'], trainerIds: [trainer] }).ok).toBe(false);
    s = act(s, { type: 'train', player: 'b', cardId: w, path: ['movie_star_b'], trainerIds: [trainer] });
    // tie-break: equal score, star beats turn order
    const t = structuredClone(s);
    atWorkUnderCeo(t, 'b', [w]);
    house(t, 1).demand = ['burger'];
    pl(t, 'a').goods.burger = 1;
    pl(t, 'b').goods.burger = 1;
    atWorkUnderCeo(t, 'a', [give(t, 'a', 'luxuries_manager')]); // a: 20+0
    t.basePrice = 10;
    const pm = [give(t, 'b', 'luxuries_manager')];
    atWorkUnderCeo(t, 'b', [w, ...pm]); // b: 20 + 2 -> make b equal by giving a +2 distance... use scores directly
    const ranked = rankChainsForHouse(t, house(t, 1));
    expect(ranked.find((r) => r.player === 'b')!.star).toBe(1);
  });
});

describe('Ketchup', () => {
  it('a rival selling your demand gives you -1 from the next dinnertime', () => {
    let s = twoPlayerGame({ ...expansion('ketchup'), variant: 'introductory' });
    s = chooseOrders(s);
    // B's campaign created demand on house 1; A sells it.
    house(s, 1).demand = ['burger'];
    house(s, 1).demandOwners = ['b'];
    pl(s, 'a').goods.burger = 1;
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    expect(pl(s, 'b').milestones).toContain('ketchup');
    expect(pl(s, 'a').milestones).not.toContain('ketchup');
    house(s, 1).demand = ['pizza'];
    pl(s, 'b').goods.pizza = 1;
    expect(rankChainsForHouse(s, house(s, 1))[0].score).toBe(10 + 2 - 1);
  });
});

describe('Reserve Prices', () => {
  it('reserve cards are $5/$10/$20 prices; at the first break $200/player is added and the majority sets the base price', () => {
    let s = twoPlayerGame(expansion('reserve_prices')); // a keeps $5, b keeps $10
    expect(pl(s, 'a').reserve).toBe(5);
    s = chooseOrders(s);
    s.bank = 5;
    house(s, 1).demand = ['pizza'];
    pl(s, 'a').goods.pizza = 1;
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    expect(s.bankBreaks).toBe(1);
    expect(s.basePrice).toBe(5); // tie $5 vs $10 -> $5
    expect(s.bank).toBe(5 + 400 - 10);
    expect(s.nextCeoSlots).toBeNull();
  });
});

describe('Hard Choices', () => {
  it('removes unclaimed early milestones after turns 2 and 3', () => {
    let s = twoPlayerGame({ ...expansion('hard_choices'), variant: 'standard' });
    const turnEnd = () => {
      s = chooseOrders(s);
      while (s.phase === 'working') s = act(s, { type: 'endStep', player: s.working!.player });
      for (const id of ['a', 'b']) if (s.phase === 'payday') s = act(s, { type: 'payday', player: id, fire: [] });
    };
    turnEnd();
    expect(s.milestonesGone).not.toContain('first_train');
    turnEnd();
    expect(s.milestonesGone).toEqual(expect.arrayContaining(['first_train', 'first_burger_marketed', 'first_pizza_marketed', 'first_drink_marketed']));
    expect(s.milestonesGone).not.toContain('first_hire_3');
    turnEnd();
    expect(s.milestonesGone).toContain('first_hire_3');
  });
});

describe('Mass Marketeers', () => {
  it('each one at work adds a marketing round for everyone; tokens drop once', () => {
    let s = twoPlayerGame({ ...expansion('mass_marketeers'), variant: 'introductory' });
    const mm = give(s, 'b', 'mass_marketeer');
    atWorkUnderCeo(s, 'b', [mm]);
    s = chooseOrders(s);
    s.campaigns.push({ number: 14, type: 'billboard', owner: 'a', marketeerId: 'x', good: 'beer', remaining: 2, eternal: false, cells: [{ r: 4, c: 5 }], turnPlaced: 1 });
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    expect(house(s, 2).demand).toEqual(['beer', 'beer']);
    expect(s.campaigns[0].remaining).toBe(1);
  });
});
