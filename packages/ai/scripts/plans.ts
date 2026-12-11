// Show the plan each dynamic bot follows, turn by turn. Usage: tsx scripts/plans.ts [seed] [players]
import { applyAction, createGame, getPendingDecisions } from '../../engine/src/index.js';
import { createBot } from '../src/index.js';
const seed = Number(process.argv[2] ?? 1);
const n = Number(process.argv[3] ?? 3);
const players = Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `P${i + 1}` }));
let s = createGame({ players, seed });
const bots = players.map((_, i) => createBot({ difficulty: 'hard', seed: i + 1, strict: true }));
let lastTurn = 0;
const rows: string[] = [];
while (s.phase !== 'game_over' && s.turn <= 30) {
  if (s.turn !== lastTurn && s.phase === 'restructuring') {
    lastTurn = s.turn;
    rows.push(`T${s.turn} ` + players.map((p, i) => { const c = bots[i].currentPlan(s, p.id); return `${p.id}: ${c?.name ?? '-'} (${c?.reason ?? ''})`; }).join(' | '));
  }
  const d = getPendingDecisions(s)[0];
  s = applyAction(s, bots[Number(d.player.slice(1)) - 1].chooseAction(s, d.player)).state;
}
console.log(rows.join('\n'));
console.log('final', s.players.map((p) => `${p.id} $${p.cash}`).join(' | '), 'turn', s.turn);
