// Print what each seat did, turn by turn, for one bot game. Usage: tsx scripts/trace.ts seed persona1 persona2 ...
import { applyAction, createGame, getPendingDecisions, EMPLOYEES } from '../../engine/src/index.js';
import { createBot } from '../src/index.js';
import type { PersonalityId, Difficulty } from '../src/index.js';
const [seedArg, ...ps] = process.argv.slice(2);
const seed = Number(seedArg ?? 1);
const personas = (ps.length ? ps : ['recruiter', 'trainer']) as PersonalityId[];
const players = personas.map((_, i) => ({ id: `p${i + 1}`, name: personas[i] }));
let s = createGame({ players, seed });
const bots = personas.map((p, i) => createBot({ personality: p, difficulty: (process.env.LEVEL as Difficulty) ?? 'hard', seed: i + 1, strict: true }));
while (s.phase !== 'game_over' && s.turn <= 30) {
  const d = getPendingDecisions(s)[0];
  s = applyAction(s, bots[Number(d.player.slice(1)) - 1].chooseAction(s, d.player)).state;
}
const name = (t: string) => EMPLOYEES[t as keyof typeof EMPLOYEES]?.name ?? t;
const lines: Record<string, string[]> = {};
for (const e of s.log) {
  const p = e.player as string;
  const k = `${e.turn}:${p}`;
  const add = (x: string) => (lines[k] ??= []).push(x);
  switch (e.type) {
    case 'structureRevealed':
      add('work[' + (e.structure as { cardId: string }[]).length + ']');
      break;
    case 'recruit': add('+' + name(e.employee as string)); break;
    case 'train': add(`${name(e.from as string)}->${name(e.to as string)}`); break;
    case 'campaign': { const c = e.campaign as { type: string; good: string; number: number }; add(`AD ${c.type}#${c.number} ${c.good}`); break; }
    case 'produce': add(`make ${e.amount} ${e.good}`); break;
    case 'buy': add('buy ' + JSON.stringify(e.drinks)); break;
    case 'sale': add(`SALE h${e.number} $${e.income}`); break;
    case 'income': if (e.reason !== 'sale') add(`${e.reason} $${e.amount}`); break;
    case 'payment': add(`pay $${e.amount}`); break;
    case 'fire': add('fire ' + name(e.employee as string)); break;
    case 'milestone': add('*' + e.milestone); break;
    case 'placeRestaurant': add('NEW RESTAURANT'); break;
    case 'placeHouse': add('NEW HOUSE'); break;
    case 'bankBreak': (lines[`${e.turn}:bank`] ??= []).push('BANK BREAK ' + e.count); break;
  }
}
for (let t = 1; t <= s.turn; t++) {
  for (const p of [...players.map((x) => x.id), 'bank']) if (lines[`${t}:${p}`]) console.log(`T${t} ${p}: ${lines[`${t}:${p}`].join(', ')}`);
}
console.log('final', s.players.map((p) => `${p.name} $${p.cash}`).join(' | '), 'turn', s.turn, s.phase);
