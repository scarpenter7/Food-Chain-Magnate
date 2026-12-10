import type { GameState } from './types.js';

/**
 * Plain-text picture of the board, for logs and tests.
 *   +  road   X bridge   1-9/a-z house (by id)   g garden   b/l/s drinks
 *   R/r restaurant (R = entrance)   C campaign   .  empty
 */
export function renderAscii(state: GameState): string {
  const { map } = state;
  const lines: string[] = [];
  for (let r = 0; r < map.height; r++) {
    let line = '';
    for (let c = 0; c < map.width; c++) {
      const cell = map.cells[r][c];
      let ch = '.';
      if (cell.kind === 'road') ch = cell.bridge ? 'X' : '+';
      else if (cell.kind === 'house') ch = (cell.houseId! % 36).toString(36);
      else if (cell.kind === 'garden') ch = 'g';
      else if (cell.kind === 'drink') ch = cell.drink === 'beer' ? 'b' : cell.drink === 'lemonade' ? 'l' : 's';
      else if (cell.kind === 'campaign') ch = 'C';
      else if (cell.kind === 'restaurant') {
        const rest = state.restaurants.find((x) => x.id === cell.restaurantId)!;
        const er = rest.topLeft.r + (rest.entrance[0] === 'S' ? 1 : 0);
        const ec = rest.topLeft.c + (rest.entrance[1] === 'E' ? 1 : 0);
        ch = er === r && ec === c ? 'R' : 'r';
      }
      line += ch;
      if (c % 5 === 4 && c < map.width - 1) line += ' ';
    }
    lines.push(line);
    if (r % 5 === 4 && r < map.height - 1) lines.push('');
  }
  return lines.join('\n');
}
