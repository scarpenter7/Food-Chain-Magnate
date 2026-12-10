// Plain-language recaps of what each chain did: "this turn" lines on the player cards, and the
// "while you were away" digest on the hand-off screen. Built only from the engine's event log.

import { MILESTONES } from '../../engine/src/index.js';
import type { GameEvent, GameState, Good, EmployeeType, MilestoneId } from '../../engine/src/index.js';
import { empName, goodWord, esc } from './text.js';

/** Log index where the given turn starts (its turnStart event), or 0. */
export function turnStartIndex(s: GameState, turn: number): number {
  for (let i = s.log.length - 1; i >= 0; i--) if (s.log[i].type === 'turnStart' && s.log[i].turn === turn) return i;
  return 0;
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
function countList(m: Map<string, number>, name: (k: string, n: number) => string): string {
  return [...m].map(([k, n]) => (n > 1 ? `${n} ${name(k, n)}` : `a ${name(k, 1)}`)).join(', ');
}
function bump(m: Map<string, number>, k: string, n = 1) { m.set(k, (m.get(k) ?? 0) + n); }

/** Short phrases for what one player did in log[from..to). */
export function recapFor(s: GameState, player: string, from: number, to = s.log.length): string[] {
  const hired = new Map<string, number>(), made = new Map<string, number>(), drinks = new Map<string, number>(), fired = new Map<string, number>();
  const trained: string[] = [], campaigns: string[] = [], built: string[] = [], other: string[] = [];
  let sold = 0, income = 0, houses = 0, paid = 0, extra = 0;
  const milestones: string[] = [];
  for (let i = from; i < to; i++) {
    const e = s.log[i];
    if (e.player !== player) continue;
    switch (e.type) {
      case 'recruit': bump(hired, e.employee as string); break;
      case 'train': trained.push(`${empName(e.from as EmployeeType)} into ${empName(e.to as EmployeeType)}`); break;
      case 'campaign': {
        const c = e.campaign as { type: string; good: Good };
        campaigns.push(`${c.type} for ${c.good}`);
        break;
      }
      case 'produce': bump(made, e.good as string, e.amount as number); break;
      case 'buy': for (const [k, n] of Object.entries((e.drinks as Record<string, number>) ?? {})) if (n) bump(drinks, k, n); break;
      case 'placeHouse': built.push(`house ${e.number}`); break;
      case 'addGarden': built.push('a garden'); break;
      case 'placeRestaurant': built.push('a restaurant'); break;
      case 'moveRestaurant': other.push('Moved a restaurant'); break;
      case 'sale': sold += Object.values((e.goods as Record<string, number>) ?? {}).reduce((a, b) => a + b, 0); income += e.income as number; houses++; break;
      case 'income': if (e.reason !== 'sale') extra += e.amount as number; break;
      case 'payment': if (e.reason === 'salaries') paid += e.amount as number; break;
      case 'fire': bump(fired, e.employee as string); break;
      case 'milestone': milestones.push(MILESTONES[e.milestone as MilestoneId]?.name ?? String(e.milestone)); break;
      case 'bankrupt': other.push('Went bankrupt'); break;
      case 'overflow': other.push('Overfilled their company: all staff sat out'); break;
    }
  }
  const out: string[] = [];
  if (hired.size) out.push(`Hired ${countList(hired, (k) => empName(k as EmployeeType))}`);
  if (trained.length) out.push(`Trained ${trained.join(', ')}`);
  if (campaigns.length) out.push(`Marketed ${campaigns.join(', ')}`);
  if (made.size) out.push(`Made ${[...made].map(([k, n]) => `${n} ${goodWord(k as Good, n)}`).join(', ')}`);
  if (drinks.size) out.push(`Picked up ${[...drinks].map(([k, n]) => `${n} ${goodWord(k as Good, n)}`).join(', ')}`);
  if (built.length) out.push(`Built ${built.join(', ')}`);
  if (houses) out.push(`Sold ${plural(sold, 'item')} to ${plural(houses, 'house')} for <b>$${income}</b>`);
  if (extra) out.push(`Earned $${extra} in bonuses`);
  if (paid) out.push(`Paid $${paid} in salaries`);
  if (fired.size) out.push(`Let go ${countList(fired, (k) => empName(k as EmployeeType))}`);
  if (milestones.length) out.push(`<span class="msline">★ Milestone: ${milestones.map(esc).join(', ')}</span>`);
  out.push(...other);
  return out;
}

/** Things that happened to everyone (bank, reserve) in log[from..to). */
export function worldNews(s: GameState, from: number, to = s.log.length): string[] {
  const out: string[] = [];
  for (let i = from; i < to; i++) {
    const e: GameEvent = s.log[i];
    if (e.type === 'bankBreak') out.push(e.count === 1 ? 'The bank broke for the first time.' : 'The bank broke again: the game ends.');
    if (e.type === 'reserveRevealed') out.push(`Reserve cards revealed: $${e.bankAdded} added to the bank.`);
    if (e.type === 'noSale') out.push(`House ${e.number} wanted food nobody could fully supply.`);
  }
  return [...new Set(out)].map(esc);
}
