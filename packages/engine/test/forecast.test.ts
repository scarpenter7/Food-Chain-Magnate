import { describe, expect, it } from 'vitest';
import { forecastDinnertime, forecastPayday, nearestRestaurants, rankChainsForHouse } from '../src/index.js';
import type { GameState } from '../src/index.js';
import { act, chooseOrders, finishWorking, give, pl, twoPlayerGame } from './helpers.js';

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

describe('forecastPayday', () => {
  it('sees that a free Burger Cook from "First burger produced" cannot be paid, and the payday agrees', () => {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    const kt = give(s, 'a', 'kitchen_trainee');
    const p = pl(s, 'a');
    p.structure = [{ cardId: kt, parent: 'ceo' }];
    p.beach = [];
    p.cash = 0;
    const before = forecastPayday(s, 'a')!;
    expect(before.due).toBe(0);
    s = act(s, { type: 'produce', player: 'a', cardId: kt, food: 'burger' });
    expect(pl(s, 'a').cards.some((c) => c.type === 'burger_cook')).toBe(true);
    const f = forecastPayday(s, 'a')!;
    expect(f.due).toBe(5);
    expect(f.cash).toBe(0);
    expect(f.income).toBe(0);
    expect(f.leftover.burger).toBe(1); // nobody wants it: thrown away at cleanup
    // the real payday: owes $5 with $0, so the cook has to go
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    expect(s.phase).toBe('payday');
    expect(pl(s, 'a').cash).toBe(f.cash);
  });

  it('is null when no payday lies ahead this turn', () => {
    const s = twoPlayerGame({ variant: 'introductory' });
    expect(forecastPayday(s, 'a')).toBeNull();
  });
});

describe('nearestRestaurants', () => {
  it('gives each house the chain whose open restaurant is fewest borders away, as dinnertime measures it', () => {
    const s = chooseOrders(twoPlayerGame());
    for (const p of s.players) p.goods.burger = 9; // so dinner's ranking lists every chain for every house
    const near = nearestRestaurants(s);
    expect(near.length).toBe(s.map.houses.length);
    for (const n of near) {
      const h = house(s, n.house);
      h.demand = ['burger'];
      const ranked = rankChainsForHouse(s, h);
      h.demand = [];
      if (n.distance === null) { expect(ranked.length).toBe(0); continue; }
      const best = Math.min(...ranked.map((r) => r.distance));
      expect(n.distance).toBe(best);
      expect(n.nearest.map((x) => x.player).sort()).toEqual(ranked.filter((r) => r.distance === best).map((r) => r.player).sort());
      for (const x of n.nearest) expect(s.restaurants.find((r) => r.id === x.restaurant)?.owner).toBe(x.player);
    }
    // houses #1 and #2 are nearer chain A in this setup
    expect(near.find((n) => n.number === 1)!.nearest.map((x) => x.player)).toContain('a');
  });
});


describe('forecastBankBreak', () => {
  it('says what the first break would add and the CEO slots it would set, and changes nothing', async () => {
    const { forecastBankBreak, getPlayerView } = await import('../src/index.js');
    const s = twoPlayerGame();
    pl(s, 'a').reserve = 100;
    pl(s, 'b').reserve = 300;
    const before = JSON.stringify(s);
    // a tie between 4 and 2 slots goes to the larger
    expect(forecastBankBreak(s)).toEqual({ bankAdded: 400, ceoSlots: 4 });
    expect(JSON.stringify(s)).toBe(before);
    // a player who may not look at the cards gets nothing; one with "First to have $20" does
    expect(forecastBankBreak(getPlayerView(s, 'a'))).toBeNull();
    pl(s, 'a').milestones.push('first_cash_20');
    expect(forecastBankBreak(getPlayerView(s, 'a'))).toEqual({ bankAdded: 400, ceoSlots: 4 });
    s.reserveRevealed = true;
    expect(forecastBankBreak(s)).toBeNull();
  });
});

describe('sale events', () => {
  it('log the parts of a sale: price × items (doubled by a garden), milestone bonuses and fry chefs', () => {
    let s = chooseOrders(twoPlayerGame());
    house(s, 1).demand = ['burger', 'burger'];
    house(s, 1).garden = []; // a garden (its squares do not matter here)
    pl(s, 'a').goods.burger = 2;
    pl(s, 'a').milestones.push('first_burger_marketed');
    const from = s.log.length;
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    const sale = s.log.slice(from).find((e) => e.type === 'sale' && e.number === 1)!;
    expect(sale.base).toBe(2 * (sale.price as number) * 2);
    expect(sale.bonus).toBe(10);
    expect(sale.fryChefs).toBe(0);
    expect(sale.income).toBe((sale.base as number) + 10);
  });
});

describe('forecastDinnerEvents', () => {
  it('gives the events dinner would log, without changing the game, and the same sales dinner then makes', async () => {
    const { forecastDinnerEvents } = await import('../src/index.js');
    let s = chooseOrders(twoPlayerGame());
    house(s, 1).demand = ['burger'];
    pl(s, 'a').goods.burger = 1;
    const before = JSON.stringify(s);
    const ev = forecastDinnerEvents(s);
    expect(JSON.stringify(s)).toBe(before);
    const sales = ev.filter((e) => e.type === 'sale');
    expect(sales.length).toBe(1);
    const from = s.log.length;
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    const real = s.log.slice(from).filter((e) => e.type === 'sale');
    expect(real.map((e) => [e.player, e.number, e.income])).toEqual(sales.map((e) => [e.player, e.number, e.income]));
    expect(forecastDinnerEvents(s)).toEqual([]);
  });
});

describe('forecastContests', () => {
  it('says who each house would buy from if every chain had plenty of stock', async () => {
    const { forecastContests, forecastDinnertime } = await import('../src/index.js');
    const s = chooseOrders(twoPlayerGame());
    house(s, 1).demand = ['burger', 'burger'];
    // nobody has burgers: dinner would sell nothing, but the contest still has a winner
    expect(forecastDinnertime(s).find((f) => f.number === 1)!.player).toBeNull();
    const before = JSON.stringify(s);
    const c = forecastContests(s).find((f) => f.number === 1)!;
    expect(JSON.stringify(s)).toBe(before);
    expect(c.ranked.length).toBe(2);
    const win = c.ranked[0];
    expect(win.score).toBeLessThanOrEqual(c.ranked[1].score);
    expect(c.income).toBe(2 * win.price * (house(s, 1).garden ? 2 : 1));
    // with the stock, dinner agrees with the contest's winner
    pl(s, 'a').goods.burger = 2;
    pl(s, 'b').goods.burger = 2;
    expect(forecastDinnertime(s).find((f) => f.number === 1)!.player).toBe(win.player);
  });
});

describe('dinner and marketing events for a replay', () => {
  it('a sale names the restaurant entrance and every chain the house could reach; an unserved house its demand', () => {
    let s = chooseOrders(twoPlayerGame());
    house(s, 1).demand = ['burger'];
    house(s, 2).demand = ['pizza'];
    pl(s, 'a').goods.burger = 1;
    const from = s.log.length;
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    const ev = s.log.slice(from);
    const sale = ev.find((e) => e.type === 'sale' && e.number === 1)!;
    expect(sale.entrance).toBeTruthy();
    expect(sale.restaurant).toBeTruthy();
    const cs = sale.contenders as { player: string; stocked: boolean }[];
    expect(cs.find((c) => c.player === 'a')!.stocked).toBe(true);
    expect(cs.find((c) => c.player === 'b')?.stocked ?? false).toBe(false);
    const none = ev.find((e) => e.type === 'noSale' && e.number === 2)!;
    expect(none.demand).toMatchObject({ pizza: 1 });
    expect((none.contenders as { stocked: boolean }[]).every((c) => !c.stocked)).toBe(true);
  });
});
