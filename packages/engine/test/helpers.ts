import { applyAction, createGame } from '../src/index.js';
import type { Action, EmployeeType, GameState, GameOptions } from '../src/index.js';

/**
 * Fixed 3x3 test map (2 players):
 *
 *   11+.. ..+.. ..+..
 *   11+.. s.+.. .b+..
 *   +++++ +++++ ++X++
 *   ..+22 ..+.b ..+..
 *   ..+22 ..+.. ..+..
 *
 *   33+.. .44.. ..+..
 *   33+.l .44.b l.+..
 *   +++++ +++++ ..+..
 *   ..+.. ..... ..+..
 *   ..+.. ..... ..+..
 *
 *   ..+55 ..... 77+..
 *   ..+55 ..l.. 77+..
 *   +++++ +++++ ..+++
 *   66+.. ..+.. 88+..
 *   66+.. ..+.b 88+..
 *
 * Houses (id:#number): 1:#1 2:#2 3:#3 4:#8 5:#12 6:#13 7:#20 8:#21
 */
export const TEST_MAP: GameOptions['map'] = [
  [{ tileId: 't01', rotation: 0 }, { tileId: 't10', rotation: 0 }, { tileId: 't03', rotation: 0 }],
  [{ tileId: 't02', rotation: 0 }, { tileId: 't07', rotation: 0 }, { tileId: 't20', rotation: 0 }],
  [{ tileId: 't12', rotation: 0 }, { tileId: 't16', rotation: 0 }, { tileId: 't19', rotation: 1 }],
];

export function act(state: GameState, a: Action): GameState {
  return applyAction(state, a).state;
}

/**
 * Two-player game on TEST_MAP, set up through the real setup actions:
 * A's restaurant at rows 3-4, cols 0-1 (entrance NE at 3,1); B's at rows 8-9, cols 5-6 (entrance NW at 8,5).
 * Returns the state at the start of turn 1's order of business.
 */
export function twoPlayerGame(opts: Partial<GameOptions> = {}): GameState {
  let s = createGame({
    players: [{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }],
    seed: 7,
    turnOrder: ['a', 'b'],
    map: TEST_MAP,
    ...opts,
  });
  s = act(s, { type: 'placeInitialRestaurant', player: 'b', topLeft: { r: 8, c: 5 }, entrance: 'NW' });
  s = act(s, { type: 'endTurn', player: 'b' });
  s = act(s, { type: 'placeInitialRestaurant', player: 'a', topLeft: { r: 3, c: 0 }, entrance: 'NE' });
  s = act(s, { type: 'endTurn', player: 'a' });
  if (s.phase === 'setup_reserve') {
    const prices = s.content.modules.includes('reserve_prices');
    s = act(s, { type: 'chooseReserve', player: 'a', value: prices ? 5 : 100 });
    s = act(s, { type: 'chooseReserve', player: 'b', value: prices ? 10 : 200 });
  }
  return s;
}

/** Put a card straight into a player's hand (taking it from the supply). Mutates. */
export function give(s: GameState, playerId: string, type: EmployeeType): string {
  const p = s.players.find((x) => x.id === playerId)!;
  const id = `c${s.nextCardId++}`;
  s.supply[type]--;
  p.cards.push({ id, type });
  return id;
}

export function pl(s: GameState, id: string) {
  return s.players.find((p) => p.id === id)!;
}

/** Run the order of business with both players taking the first free position. */
export function chooseOrders(s: GameState): GameState {
  while (s.phase === 'order_of_business') {
    const who = s.orderQueue[0];
    s = act(s, { type: 'chooseTurnOrder', player: who, position: s.orderChoices.indexOf(null) });
    s = act(s, { type: 'endTurn', player: who });
  }
  return s;
}

/** End working sub-steps until the given player's turn is over. */
export function finishWorking(s: GameState, playerId: string): GameState {
  while (s.phase === 'working' && s.working?.player === playerId) s = act(s, { type: 'endStep', player: playerId });
  return s;
}
