import { describe, expect, it } from 'vitest';
import {
  applyAction,
  createGame,
  getLegalActions,
  housesReached,
  initialSupply,
  openSlots,
  rankChainsForHouse,
  salaryDue,
  tryApplyAction,
  unitPrice,
  validateContent,
  presetContent,
  TILES,
  MILESTONE_IDS,
  EMPLOYEES,
} from '../src/index.js';
import type { Campaign, GameState } from '../src/index.js';
import { roadSteps } from '../src/map.js';
import { act, chooseOrders, finishWorking, give, pl, twoPlayerGame } from './helpers.js';

const house = (s: GameState, id: number) => s.map.houses.find((h) => h.id === id)!;

/** Put cards at work under the CEO (no managers) for rule checks. Mutates. */
function atWorkUnderCeo(s: GameState, playerId: string, ids: string[]) {
  const p = pl(s, playerId);
  p.structure = ids.map((cardId) => ({ cardId, parent: 'ceo' }));
  p.beach = p.cards.filter((c) => c.type !== 'ceo' && !ids.includes(c.id)).map((c) => c.id);
}

describe('components', () => {
  it('has the 222 base employee cards', () => {
    const total = Object.values(EMPLOYEES).filter((e) => !e.module).reduce((n, e) => n + e.count, 0);
    expect(total).toBe(222);
  });
  it('uses 1/1/2/3 copies of 1x cards for 2/3/4/5 players', () => {
    expect([2, 3, 4, 5].map((n) => initialSupply(n).cfo)).toEqual([1, 1, 2, 3]);
    expect(initialSupply(5).management_trainee).toBe(18);
  });
  it('has 18 milestones and 20 map tiles with unique house numbers and 16 drink sources', () => {
    expect(MILESTONE_IDS).toHaveLength(18);
    expect(TILES).toHaveLength(20);
    const numbers = TILES.flatMap((t) => t.houses);
    expect(new Set(numbers).size).toBe(numbers.length);
    const drinks = TILES.flatMap((t) => t.rows.join('').split('')).filter((ch) => 'bls'.includes(ch));
    expect(drinks.length).toBe(16);
  });
  it('every non-entry employee can be reached by training', () => {
    const reachable = new Set(Object.values(EMPLOYEES).flatMap((e) => e.trainsInto));
    for (const e of Object.values(EMPLOYEES)) if (!e.entryLevel && e.type !== 'ceo') expect(reachable.has(e.type), e.name).toBe(true);
  });
});

describe('setup', () => {
  it('sizes the map and bank by player count', () => {
    const s = createGame({ players: ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, name: id })), seed: 1 });
    expect([s.map.rows, s.map.cols]).toEqual([4, 5]);
    expect(s.bank).toBe(250);
    expect(s.campaignTiles).toHaveLength(16);
    const two = createGame({ players: ['a', 'b'].map((id) => ({ id, name: id })), seed: 1 });
    expect(two.campaignTiles).not.toContain(12);
    expect(two.campaignTiles).toHaveLength(13);
  });

  it('randomises the opening turn order (not seat order), the same way for the same seed', () => {
    const players = ['a', 'b', 'c', 'd'].map((id) => ({ id, name: id }));
    const first: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };
    for (let seed = 1; seed <= 400; seed++) first[createGame({ players, seed }).turnOrder[0]]++;
    for (const n of Object.values(first)) expect(n).toBeGreaterThan(60); // about 100 each
    expect(createGame({ players, seed: 9 }).turnOrder).toEqual(createGame({ players, seed: 9 }).turnOrder);
  });

    it('places starting restaurants last-to-first, with no shared entrance tile', () => {
    let s = createGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], seed: 1, turnOrder: ['a', 'b'], map: twoPlayerGame().map.tiles });
    expect(s.setup!.queue[0]).toBe('b');
    s = act(s, { type: 'placeInitialRestaurant', player: 'b', topLeft: { r: 3, c: 0 }, entrance: 'NE' });
    s = act(s, { type: 'endTurn', player: 'b' });
    // A's entrance on the same tile (0,0) is refused
    const bad = tryApplyAction(s, { type: 'placeInitialRestaurant', player: 'a', topLeft: { r: 0, c: 3 }, entrance: 'SW' });
    expect(bad.ok).toBe(false);
  });

  it('lets players pass in round 1 and forces them to place in round 2', () => {
    let s = createGame({ players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], seed: 1, turnOrder: ['a', 'b'], map: twoPlayerGame().map.tiles });
    s = act(s, { type: 'passInitialRestaurant', player: 'b' });
    s = act(s, { type: 'endTurn', player: 'b' });
    s = act(s, { type: 'placeInitialRestaurant', player: 'a', topLeft: { r: 3, c: 0 }, entrance: 'NE' });
    // play only passes on when A ends the turn
    expect(tryApplyAction(s, { type: 'passInitialRestaurant', player: 'b' }).ok).toBe(false);
    s = act(s, { type: 'endTurn', player: 'a' });
    expect(s.setup!.round).toBe(2);
    expect(tryApplyAction(s, { type: 'passInitialRestaurant', player: 'b' }).ok).toBe(false);
  });

  it('turn 1: only the CEO works, everyone has 3 open slots, order kept', () => {
    const s = twoPlayerGame();
    expect(s.turn).toBe(1);
    expect(s.phase).toBe('order_of_business');
    expect(s.orderQueue).toEqual(['a', 'b']);
    expect(openSlots(s, pl(s, 'a'))).toBe(3);
  });

  it('chooses content: base game by default, expansion modules validated', () => {
    expect(twoPlayerGame().content).toEqual({ expansion: false, modules: [] });
    expect(() => validateContent({ expansion: false, modules: ['coffee'] })).toThrow(/expansion/);
    expect(() => validateContent({ expansion: true, modules: ['six_players'] })).toThrow();
    expect(() => validateContent({ expansion: true, modules: ['coffee'] })).toThrow(/not implemented/);
    expect(() => validateContent({ expansion: true, modules: ['hard_choices', 'new_milestones'] })).toThrow(/cannot be combined/);
    expect(presetContent('asian_fusion').modules).toEqual(['sushi', 'kimchi', 'noodles', 'ketchup']);
  });
});

describe('map and roads', () => {
  it('bridges do not connect the crossing roads', () => {
    const s = twoPlayerGame();
    const fromWest = roadSteps(s.map, { pos: { r: 2, c: 12 }, axis: 'h' }).map((x) => x.node.pos);
    expect(fromWest).toContainEqual({ r: 2, c: 13 });
    expect(fromWest).not.toContainEqual({ r: 1, c: 12 });
  });
});

describe('dinnertime', () => {
  function withDemand(s: GameState, houseId: number, goods: GameState['map']['houses'][0]['demand']) {
    house(s, houseId).demand = goods;
  }

  it('picks the lowest unit price + distance (distance = tile borders crossed)', () => {
    const s = twoPlayerGame();
    withDemand(s, 1, ['burger']);
    pl(s, 'a').goods.burger = 1;
    pl(s, 'b').goods.burger = 1;
    const ranked = rankChainsForHouse(s, house(s, 1));
    expect(ranked.map((r) => [r.player, r.distance, r.score])).toEqual([['a', 0, 10], ['b', 2, 12]]);
    // B undercuts with a discount manager: price 7, score 9
    atWorkUnderCeo(s, 'b', [give(s, 'b', 'discount_manager')]);
    expect(rankChainsForHouse(s, house(s, 1))[0].player).toBe('b');
  });

  it('needs the whole order; breaks ties by waitresses, then turn order', () => {
    const s = twoPlayerGame();
    // House 4 (#8) sits in the middle: equal distance 1 to both restaurants? use any house and equalise prices
    withDemand(s, 1, ['burger', 'beer']);
    pl(s, 'a').goods.burger = 1; // no beer: cannot serve
    pl(s, 'b').goods.burger = 1;
    pl(s, 'b').goods.beer = 1;
    expect(rankChainsForHouse(s, house(s, 1)).map((r) => r.player)).toEqual(['b']);
    pl(s, 'a').goods.beer = 1;
    // make B cost the same as A: A gets +2 via a luxuries? use pricing managers: B -1 -1 to offset distance 2
    atWorkUnderCeo(s, 'b', [give(s, 'b', 'pricing_manager'), give(s, 'b', 'pricing_manager')]);
    let ranked = rankChainsForHouse(s, house(s, 1));
    expect(ranked[0].score).toBe(ranked[1].score);
    expect(ranked[0].player).toBe('a'); // turn order
    atWorkUnderCeo(s, 'b', [...pl(s, 'b').structure.map((x) => x.cardId), give(s, 'b', 'waitress')]);
    ranked = rankChainsForHouse(s, house(s, 1));
    expect(ranked[0].player).toBe('b'); // more waitresses
  });

  it('gardens double the unit price but not milestone bonuses; CFO adds 50% rounded up; waitresses tip', () => {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    const h = house(s, 1);
    h.garden = [{ r: 0, c: 3 }, { r: 1, c: 3 }];
    h.demand = ['burger', 'burger'];
    const a = pl(s, 'a');
    a.goods.burger = 2;
    a.milestones.push('first_burger_marketed');
    const cfo = give(s, 'a', 'cfo');
    const w = give(s, 'a', 'waitress');
    atWorkUnderCeo(s, 'a', [cfo, w]);
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    // sales: 2 x (10*2 + 5) = 50; waitress 3; CFO ceil(53/2) = 27
    expect(pl(s, 'a').cash).toBe(80);
    expect(h.demand).toEqual(['burger', 'burger']); // (the original object is untouched: states are immutable)
    expect(s.map.houses.find((x) => x.id === 1)!.demand).toEqual([]);
  });

  it('breaks the bank: reveals reserves, adds their money, sets CEO slots by majority (ties: higher)', () => {
    let s = twoPlayerGame(); // reserves: a=$100 (4 slots), b=$200 (3 slots)
    s = chooseOrders(s);
    s.bank = 5;
    const h = house(s, 1);
    h.demand = ['pizza'];
    pl(s, 'a').goods.pizza = 1;
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    expect(s.bankBreaks).toBe(1);
    expect(s.reserveRevealed).toBe(true);
    expect(pl(s, 'a').cash).toBe(10);
    expect(s.bank).toBe(5 + 300 - 10);
    expect(s.nextCeoSlots).toBe(4); // 1x4 vs 1x3: tie -> higher
    expect(s.phase).toBe('payday');
  });

  it('ends the game after dinnertime when the bank breaks a second time', () => {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    s.bankBreaks = 1;
    s.reserveRevealed = true;
    s.bank = 3;
    house(s, 1).demand = ['pizza'];
    pl(s, 'a').goods.pizza = 1;
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    expect(s.phase).toBe('game_over');
    expect(s.bank).toBe(-7);
    expect(s.ranking).toEqual(['a', 'b']);
  });
});

describe('marketing', () => {
  function campaign(s: GameState, c: Partial<Campaign> & Pick<Campaign, 'type' | 'number'>): Campaign {
    return { owner: 'a', marketeerId: 'x', good: 'burger', remaining: 1, eternal: false, cells: [], turnPlaced: 1, ...c };
  }
  const ids = (hs: { id: number }[]) => hs.map((h) => h.id).sort((x, y) => x - y);

  it('billboards reach orthogonally adjacent houses', () => {
    const s = twoPlayerGame();
    expect(ids(housesReached(s, campaign(s, { type: 'billboard', number: 14, cells: [{ r: 4, c: 5 }] })))).toEqual([2]);
  });
  it('mailboxes reach every house in their block (roads bound blocks, nothing else does)', () => {
    const s = twoPlayerGame();
    // The block around (8,3) wraps east under row 7's road and back up past the dead ends.
    expect(ids(housesReached(s, campaign(s, { type: 'mailbox', number: 7, cells: [{ r: 8, c: 3 }] })))).toEqual([2, 4, 5, 7, 8]);
    // The block around (0,3) is closed by roads on two sides and the board edge.
    expect(ids(housesReached(s, campaign(s, { type: 'mailbox', number: 7, cells: [{ r: 0, c: 3 }] })))).toEqual([]);
  });
  it('radios reach their tile and the 8 around it', () => {
    const s = twoPlayerGame();
    expect(ids(housesReached(s, campaign(s, { type: 'radio', number: 1, cells: [{ r: 5, c: 8 }] })))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(ids(housesReached(s, campaign(s, { type: 'radio', number: 1, cells: [{ r: 0, c: 3 }] })))).toEqual([1, 2, 3, 4]);
  });
  it('airplanes reach the rows/columns they fly over', () => {
    const s = twoPlayerGame();
    expect(ids(housesReached(s, campaign(s, { type: 'airplane', number: 6, airplane: { side: 'W', offset: 0 } })))).toEqual([1]);
    expect(ids(housesReached(s, campaign(s, { type: 'airplane', number: 5, airplane: { side: 'E', offset: 3 } })))).toEqual([2, 3, 4]);
  });

  it('places a trainee billboard in range, creates demand up to the house limit, and frees the marketeer', () => {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    // Give A a marketing trainee at work (as if hired earlier).
    const m = give(s, 'a', 'marketing_trainee');
    atWorkUnderCeo(s, 'a', [m]);
    house(s, 2).demand = ['pizza', 'pizza'];
    // out of range: far corner of the board
    expect(tryApplyAction(s, { type: 'placeCampaign', player: 'a', marketeerId: m, campaignNumber: 14, good: 'burger', duration: 2, board: { topLeft: { r: 14, c: 14 }, rotated: false } }).ok).toBe(false);
    s = act(s, { type: 'placeCampaign', player: 'a', marketeerId: m, campaignNumber: 14, good: 'burger', duration: 2, board: { topLeft: { r: 0, c: 3 }, rotated: false } });
    expect(pl(s, 'a').milestones).toEqual(expect.arrayContaining(['first_billboard', 'first_burger_marketed']));
    // first billboard makes it eternal
    expect(s.campaigns[0].eternal).toBe(true);
    expect(pl(s, 'a').busy.map((c) => c.id)).toEqual([m]);
  });

  it('runs campaigns in number order and respects the 3-token house limit', () => {
    let s = twoPlayerGame({ variant: 'introductory' });
    s = chooseOrders(s);
    s.campaigns.push(campaign(s, { type: 'billboard', number: 14, cells: [{ r: 4, c: 5 }], remaining: 2, good: 'beer' }));
    house(s, 2).demand = ['pizza', 'pizza'];
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    // dinnertime: nobody can sell; marketing adds 1 beer -> 3 tokens (full)
    expect(house(s, 2).demand).toEqual(['pizza', 'pizza', 'beer']);
    expect(s.campaigns[0].remaining).toBe(1);
  });
});

describe('working 9-5', () => {
  it('recruits entry-level staff to the beach; 3 hires claim the milestone (+2 management trainees)', () => {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    const hr = give(s, 'a', 'hr_director');
    atWorkUnderCeo(s, 'a', [hr]);
    expect(tryApplyAction(s, { type: 'recruit', player: 'a', employee: 'coach' }).ok).toBe(false);
    for (const e of ['waitress', 'trainer', 'kitchen_trainee'] as const) s = act(s, { type: 'recruit', player: 'a', employee: e });
    const a = pl(s, 'a');
    expect(a.milestones).toContain('first_hire_3');
    expect(a.cards.filter((c) => c.type === 'management_trainee')).toHaveLength(2);
    expect(a.beach).toHaveLength(5);
  });

  it('trains along career paths: a trainer does 1 step, a coach 2 on the same person', () => {
    let s = twoPlayerGame();
    const trainer = give(s, 'a', 'trainer');
    const coach = give(s, 'a', 'coach');
    const mt = give(s, 'a', 'management_trainee');
    const mt2 = give(s, 'a', 'management_trainee');
    atWorkUnderCeo(s, 'a', [trainer, coach]);
    s = chooseOrders(s);
    s = act(s, { type: 'endStep', player: 'a' }); // -> train
    expect(tryApplyAction(s, { type: 'train', player: 'a', cardId: mt, path: ['junior_vice_president', 'vice_president'], trainerIds: [trainer] }).ok).toBe(false);
    expect(tryApplyAction(s, { type: 'train', player: 'a', cardId: mt, path: ['vice_president'], trainerIds: [coach] }).ok).toBe(false);
    s = act(s, { type: 'train', player: 'a', cardId: mt, path: ['junior_vice_president', 'vice_president'], trainerIds: [coach] });
    expect(pl(s, 'a').cards.find((c) => c.id === mt)!.type).toBe('vice_president');
    // trained people cannot be trained again this turn (no $20 salary milestone)
    expect(tryApplyAction(s, { type: 'train', player: 'a', cardId: mt, path: ['senior_vice_president'], trainerIds: [trainer] }).ok).toBe(false);
    s = act(s, { type: 'train', player: 'a', cardId: mt2, path: ['luxuries_manager'], trainerIds: [trainer] });
    expect(pl(s, 'a').milestones).toContain('first_train');
    expect(s.supply.management_trainee).toBe(18);
  });

  it('can hire from an empty pile only to train the hire at once', () => {
    let s = twoPlayerGame();
    const trainer = give(s, 'a', 'trainer');
    atWorkUnderCeo(s, 'a', [trainer]);
    s = chooseOrders(s);
    s.supply.errand_boy = 0;
    s = act(s, { type: 'recruit', player: 'a', employee: 'errand_boy' });
    const phantom = pl(s, 'a').cards.find((c) => c.phantom)!;
    s = act(s, { type: 'endStep', player: 'a' });
    s = act(s, { type: 'train', player: 'a', cardId: phantom.id, path: ['cart_operator'], trainerIds: [trainer] });
    expect(s.supply.errand_boy).toBe(0);
    expect(pl(s, 'a').cards.find((c) => c.id === phantom.id)!.type).toBe('cart_operator');
  });

  it('cooks, and buyers collect drinks along roads (no U-turns, range in tile borders)', () => {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    const kt = give(s, 'a', 'kitchen_trainee');
    const cart = give(s, 'a', 'cart_operator');
    atWorkUnderCeo(s, 'a', [kt, cart]);
    s = act(s, { type: 'produce', player: 'a', cardId: kt, food: 'pizza' });
    expect(pl(s, 'a').goods.pizza).toBe(1);
    expect(pl(s, 'a').milestones).toContain('first_pizza_produced');
    expect(pl(s, 'a').cards.some((c) => c.type === 'pizza_cook')).toBe(true);
    // A's entrance (3,1): road (3,2) down to (7,2), east along row 7 into tile (1,1): lemonade at (6,4) is next to (7,4)? no: (6,4) is next to (7,4) road
    const route = [{ r: 3, c: 2 }, { r: 4, c: 2 }, { r: 5, c: 2 }, { r: 6, c: 2 }, { r: 7, c: 2 }, { r: 7, c: 3 }, { r: 7, c: 4 }];
    s = act(s, { type: 'drive', player: 'a', cardId: cart, route });
    expect(pl(s, 'a').goods.lemonade).toBe(2);
  });

  it('local managers open restaurants next turn; drive-ins have entrances in every corner', () => {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    const lm = give(s, 'a', 'local_manager');
    atWorkUnderCeo(s, 'a', [lm]);
    for (let i = 0; i < 5; i++) s = act(s, { type: 'endStep', player: 'a' });
    expect(tryApplyAction(s, { type: 'placeRestaurant', player: 'a', cardId: lm, topLeft: { r: 13, c: 13 }, entrance: 'NW' }).ok).toBe(false); // out of range
    s = act(s, { type: 'placeRestaurant', player: 'a', cardId: lm, topLeft: { r: 0, c: 3 }, entrance: 'SW' });
    expect(s.restaurants.find((r) => r.owner === 'a' && r.status === 'coming_soon')).toBeTruthy();
    expect(pl(s, 'a').restaurantsLeft).toBe(1);
  });

  it('new business developers place houses with gardens next to roads', () => {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    const nbd = give(s, 'a', 'new_business_developer');
    atWorkUnderCeo(s, 'a', [nbd]);
    for (let i = 0; i < 4; i++) s = act(s, { type: 'endStep', player: 'a' });
    s = act(s, { type: 'placeHouse', player: 'a', cardId: nbd, topLeft: { r: 8, c: 7 }, vertical: false, gardenFirst: false });
    const h = s.map.houses[s.map.houses.length - 1];
    expect(h.number).toBe(22);
    expect(h.garden).toHaveLength(2);
  });
});

describe('restructuring and order of business', () => {
  /** Play turn 1 quietly; `hire` adds cards to hands before turn 2 starts. */
  function toTurn2(hire: (s: GameState) => void): GameState {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    s = act(s, { type: 'payday', player: 'a', fire: [] });
    hire(s);
    s = act(s, { type: 'payday', player: 'b', fire: [] });
    return s;
  }

  it('overflowing the structure sends everyone but the CEO to the beach', () => {
    let ids: string[] = [];
    let s = toTurn2((x) => {
      ids = [1, 2, 3, 4].map(() => give(x, 'a', 'waitress'));
      give(x, 'b', 'waitress');
    });
    expect(s.turn).toBe(2);
    s = act(s, { type: 'submitStructure', player: 'a', structure: ids.map((cardId) => ({ cardId, parent: 'ceo' })) });
    s = act(s, { type: 'submitStructure', player: 'b', structure: [] });
    expect(pl(s, 'a').overflowed).toBe(true);
    expect(pl(s, 'a').structure).toEqual([]);
    expect(pl(s, 'a').beach).toHaveLength(4);
  });

  it('managers report to the CEO only; more open slots choose turn order first', () => {
    let mt = '', w = '', w2 = '';
    let s = toTurn2((x) => {
      mt = give(x, 'b', 'management_trainee');
      w = give(x, 'a', 'waitress');
      w2 = give(x, 'a', 'waitress');
    });
    s = act(s, { type: 'submitStructure', player: 'a', structure: [{ cardId: w, parent: 'ceo' }, { cardId: w2, parent: 'ceo' }] });
    expect(tryApplyAction(s, { type: 'submitStructure', player: 'b', structure: [{ cardId: mt, parent: w }] }).ok).toBe(false);
    s = act(s, { type: 'submitStructure', player: 'b', structure: [{ cardId: mt, parent: 'ceo' }] });
    // a: 3-2 = 1 open; b: 3-1 + 2 = 4 open -> b chooses first
    expect(s.orderQueue).toEqual(['b', 'a']);
    expect(pl(s, 'a').milestones).toContain('first_waitress');
  });
});

describe('payday', () => {
  it('charges $5 per salaried employee (beach included) minus discounts; must fire if short', () => {
    let s = twoPlayerGame();
    s = chooseOrders(s);
    const a = pl(s, 'a');
    const rm = give(s, 'a', 'recruiting_manager');
    give(s, 'a', 'burger_cook');
    give(s, 'a', 'pizza_cook');
    atWorkUnderCeo(s, 'a', [rm]);
    // 3 salaried = $15; recruiting manager unused (2 actions) = -$10
    expect(salaryDue(s, a).due).toBe(5);
    a.milestones.push('first_train');
    expect(salaryDue(s, a).due).toBe(0);
    a.milestones.pop();
    a.cash = 0;
    s = finishWorking(s, 'a');
    s = finishWorking(s, 'b');
    expect(getLegalActions(s, 'a').some((x) => x.type === 'payday' && x.fire.length === 0)).toBe(false);
    expect(tryApplyAction(s, { type: 'payday', player: 'a', fire: [] }).ok).toBe(false);
    const cook = pl(s, 'a').cards.find((c) => c.type === 'burger_cook')!.id;
    s = act(s, { type: 'payday', player: 'a', fire: [cook] });
    expect(s.supply.burger_cook).toBe(6);
  });

  it('unit price reflects pricing staff and the lower-prices milestone', () => {
    const s = twoPlayerGame();
    const a = pl(s, 'a');
    atWorkUnderCeo(s, 'a', [give(s, 'a', 'luxuries_manager'), give(s, 'a', 'pricing_manager')]);
    expect(unitPrice(s, a)).toBe(19);
    a.milestones.push('first_lower_prices');
    expect(unitPrice(s, a)).toBe(18);
  });
});

describe('immutability', () => {
  it('applyAction never changes its input', () => {
    const s = twoPlayerGame();
    const snapshot = JSON.stringify(s);
    applyAction(s, { type: 'chooseTurnOrder', player: 'a', position: 1 });
    expect(JSON.stringify(s)).toBe(snapshot);
  });
});
