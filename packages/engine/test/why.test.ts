import { describe, expect, it } from 'vitest';
import { whyCardCannotAct } from '../src/index.js';
import type { Campaign, GameState } from '../src/index.js';
import { act, chooseOrders, give, pl, twoPlayerGame } from './helpers.js';

function atWorkUnderCeo(s: GameState, playerId: string, ids: string[]) {
  const p = pl(s, playerId);
  p.structure = ids.map((cardId) => ({ cardId, parent: 'ceo' }));
  p.beach = p.cards.filter((c) => c.type !== 'ceo' && !ids.includes(c.id)).map((c) => c.id);
}
const billboard = (n: number, r: number, c: number): Campaign => ({ number: n, type: 'billboard', owner: 'b', marketeerId: 'x', good: 'burger', remaining: 1, eternal: true, cells: [{ r, c }], turnPlaced: 1 });

describe('whyCardCannotAct', () => {
  it('a marketing trainee with every billboard on the board', () => {
    let s = twoPlayerGame();
    const m = give(s, 'a', 'marketing_trainee');
    atWorkUnderCeo(s, 'a', [m]);
    s = chooseOrders(s);
    expect(whyCardCannotAct(s, 'a', m)).toBeNull();
    // 2 players: billboards #11, #13, #14 are in the game
    s.campaigns.push(billboard(11, 14, 14), billboard(13, 14, 13), billboard(14, 13, 14));
    expect(whyCardCannotAct(s, 'a', m)).toBe('No billboards left: all 3 in this game are on the board.');
  });

  it('says when the step is over, and says nothing once the card has acted', () => {
    let s = twoPlayerGame();
    const m = give(s, 'a', 'marketing_trainee');
    const k = give(s, 'a', 'kitchen_trainee');
    atWorkUnderCeo(s, 'a', [m, k]);
    s = chooseOrders(s);
    s = act(s, { type: 'produce', player: 'a', cardId: k, food: 'burger' });
    expect(whyCardCannotAct(s, 'a', m)).toBe('The marketing step is over for this turn.');
    expect(whyCardCannotAct(s, 'a', k)).toBeNull();
  });

  it('a local manager with no restaurants left', () => {
    let s = twoPlayerGame();
    const lm = give(s, 'a', 'local_manager');
    atWorkUnderCeo(s, 'a', [lm]);
    s = chooseOrders(s);
    pl(s, 'a').restaurantsLeft = 0;
    expect(whyCardCannotAct(s, 'a', lm)).toBe('You have no restaurants left to open.');
  });

  it('only answers for the player whose working turn it is', () => {
    let s = twoPlayerGame();
    const m = give(s, 'b', 'marketing_trainee');
    atWorkUnderCeo(s, 'b', [m]);
    s = chooseOrders(s);
    expect(whyCardCannotAct(s, 'b', m)).toBeNull();
  });
});
