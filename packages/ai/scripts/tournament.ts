// Bot tournaments. Usage:
//   tsx scripts/tournament.ts [games=20] [mode=all]
// mode: random (each personality vs a random agent), mixed (all personalities at one table),
//       levels (hard vs easy), all.
import { playGame, type Seat } from './play.js';
import type { PersonalityId, Difficulty } from '../src/index.js';

const games = Number(process.argv[2] ?? 20);
const mode = process.argv[3] ?? 'all';
const P: PersonalityId[] = ['dynamic', 'recruiter', 'trainer', 'marketer', 'adaptive'];
const bot = (personality: PersonalityId, difficulty: Difficulty = 'hard'): Seat => ({ kind: 'bot', personality, difficulty });

function run(label: string, tables: { seats: Seat[]; names: string[] }[]) {
  const wins = new Map<string, number>();
  const cash = new Map<string, number[]>();
  let turns = 0;
  let unfinished = 0;
  let done = 0;
  const total = tables.length;
  for (const [i, t] of tables.entries()) {
    const r = playGame(t.seats, 1000 + i, { strict: true });
    turns += r.turns;
    if (!r.ended) unfinished++;
    const winner = t.names[Number(r.ranking[0].slice(1)) - 1];
    wins.set(winner, (wins.get(winner) ?? 0) + 1);
    t.names.forEach((n, k) => (cash.get(n) ?? cash.set(n, []).get(n)!).push(r.cash[`p${k + 1}`]));
    done++;
    process.stdout.write(`\r${label}: ${done}/${total}`);
  }
  console.log(`\n${label}: avg ${(turns / total).toFixed(1)} turns, ${unfinished} unfinished`);
  for (const [n, c] of [...cash.entries()].sort()) {
    const games = c.length;
    console.log(`  ${n.padEnd(22)} wins ${(wins.get(n) ?? 0)}/${games}  avg cash $${(c.reduce((a, b) => a + b, 0) / games).toFixed(0)}`);
  }
}

if (mode === 'random' || mode === 'all') {
  for (const p of P) {
    const tables = Array.from({ length: games }, (_, i) => (i % 2 ? { seats: [bot(p), { kind: 'random' } as Seat], names: [p, 'random'] } : { seats: [{ kind: 'random' } as Seat, bot(p)], names: ['random', p] }));
    run(`${p} vs random`, tables);
  }
}
if (mode === 'mixed' || mode === 'all') {
  for (const n of [2, 3, 4]) {
    const tables = Array.from({ length: games }, (_, i) => {
      const names = Array.from({ length: n }, (_, k) => P[(i + k) % P.length]);
      return { seats: names.map((x) => bot(x)), names };
    });
    run(`mixed ${n}p`, tables);
  }
}
if (mode === 'levels' || mode === 'all') {
  const tables = Array.from({ length: games }, (_, i) => {
    const p = P[i % P.length];
    const names = i % 2 ? [`${p}-hard`, `${p}-easy`] : [`${p}-easy`, `${p}-hard`];
    return { seats: names.map((x) => bot(p, x.endsWith('hard') ? 'hard' : 'easy')), names: names.map((x) => x.replace(/^.*-/, '')) };
  });
  run('hard vs easy', tables);
}
