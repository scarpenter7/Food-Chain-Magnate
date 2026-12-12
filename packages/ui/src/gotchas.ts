// Gotchas: moves that quietly cost a chain something it may not expect, found before the move is made so the page
// can ask "are you sure?". Every judgement comes from the engine (a trial run of the move, and its forecasts of
// dinner and payday); this file only compares the before and after and puts the difference into words.

import {
  tryApplyAction, forecastPayday, housesReached, getLegalActions, canFreeze, structureError, structureOverflows,
  EMPLOYEES, GOODS, SALARY, salaryDue, buyersWithoutDrinks,
} from '../../engine/src/index.js';
import type { Action, GameState, PlayerState, Card, EmployeeType, Good, MilestoneId } from '../../engine/src/index.js';

export type GotchaKind = 'payroll' | 'waste' | 'campaign' | 'unused' | 'beach' | 'nodrinks';
export interface Gotcha { kind: GotchaKind; title: string; html: string }

export interface Words {
  emp: (t: EmployeeType) => string;
  good: (g: Good, n: number) => string;
  milestone: (m: MilestoneId) => string;
  esc: (s: string) => string;
}

const staffOf = (p: PlayerState) => [...p.cards, ...p.busy];

export function gotchasFor(s: GameState, a: Action, w: Words): Gotcha[] {
  const r = tryApplyAction(s, a);
  if (!r.ok) return []; // the engine will refuse it with its own reason
  const after = r.state;
  const me = s.players.find((p) => p.id === a.player);
  const me2 = after.players.find((p) => p.id === a.player);
  if (!me || !me2) return [];
  const out: Gotcha[] = [];
  const newLog = after.log.slice(s.log.length);

  // ---- payroll: after this move, payday would cost more than the chain would have
  const b = forecastPayday(s, me.id);
  const f = forecastPayday(after, me.id);
  if (f && f.due > f.cash && (!b || f.due - f.cash > Math.max(0, b.due - b.cash))) {
    const why: string[] = [];
    const was = new Map(staffOf(me).map((c) => [c.id, c.type]));
    const paidAfter = new Set(salaryDue(after, me2).salaried.map((c) => c.id));
    for (const c of staffOf(me2)) {
      if (!paidAfter.has(c.id)) continue;
      const gain = newLog.find((e) => e.type === 'gainCard' && e.card === c.id);
      if (gain) why.push(`${w.esc(w.emp(c.type))} joins you from <b>${w.esc(w.milestone(gain.reason as MilestoneId))}</b>, and is paid like anyone else.`);
      else if (!was.has(c.id)) why.push(`The new ${w.esc(w.emp(c.type))} is paid a salary.`);
      else if (!EMPLOYEES[was.get(c.id)!].salary) why.push(`Trained as ${w.esc(w.emp(c.type))}, this employee starts drawing a salary.`);
    }
    if (b && f.discount < b.discount) why.push(`Your salary discount drops by $${b.discount - f.discount}.`);
    const fromDinner = f.income > 0 ? ` and about $${f.income} from dinner if it were now` : ', and nothing from dinner as things stand';
    out.push({
      kind: 'payroll',
      title: 'You could not pay everyone at payday',
      html: `${why.map((x) => `<p>${x}</p>`).join('')}<p>At payday you would owe <b>$${f.due}</b> in salaries but have about <b>$${f.cash}</b> ($${me2.cash} now${fromDinner}). You would have to fire staff until you can pay: whoever you cannot afford is lost straight away.</p><p class="dim">Dinner is an estimate: the other chains still have moves to make.</p>`,
    });
  }

  // ---- waste: food or drinks made now that would not sell at this dinner, thrown away at cleanup
  if (b && f && (a.type === 'produce' || a.type === 'errand' || a.type === 'drive' || a.type === 'fly') && !canFreeze(after, me2)) {
    const lost: string[] = [];
    for (const g of GOODS) {
      const added = me2.goods[g] - me.goods[g];
      const unsold = Math.min(added, f.leftover[g] - b.leftover[g]);
      if (added > 0 && unsold > 0) lost.push(`${unsold} ${w.esc(w.good(g, unsold))}`);
    }
    if (lost.length) {
      out.push({
        kind: 'waste',
        title: 'Some of this would be thrown away',
        html: `<p>${lost.join(' and ')} would not sell at this dinner: no house that would buy from you wants ${lost.length > 1 || !lost[0].startsWith('1 ') ? 'them' : 'it'} yet. Unsold stock is thrown away at cleanup.</p><p class="dim">Campaigns place new demand only after dinner, so this dinner's demand is already on the map.</p>`,
      });
    }
  }

  // ---- campaign: placed where it reaches no house
  if (a.type === 'placeCampaign') {
    const c = after.campaigns.find((x) => x.number === a.campaignNumber && x.owner === me.id);
    if (c && housesReached(after, c).length === 0) {
      const m = me.cards.find((x) => x.id === a.marketeerId);
      out.push({
        kind: 'campaign',
        title: 'This campaign reaches no houses',
        html: `<p>No house is in its reach right now, so it would place no demand at marketing${m ? `, while your ${w.esc(w.emp(m.type))} is busy for ${a.duration} turn${a.duration > 1 ? 's' : ''}` : ''}. It only helps if a house is built in reach before then.</p>`,
      });
    }
  }

  // ---- unused: ending the turn while staff could still act
  if (a.type === 'endTurn' && s.phase === 'working') {
    const legal = getLegalActions(s, me.id).filter((x) => x.type !== 'endTurn' && x.type !== 'endStep');
    const names = new Set<string>();
    let hire = false;
    for (const x of legal) {
      if (x.type === 'recruit') { hire = true; continue; }
      const id = 'cardId' in x ? x.cardId : 'marketeerId' in x ? x.marketeerId : null;
      const card = id ? me.cards.find((c) => c.id === id) : null;
      if (card && x.type !== 'train') names.add(w.emp(card.type));
    }
    const train = legal.some((x) => x.type === 'train');
    const bits = [...[...names].map((n) => w.esc(n)), ...(hire ? ['a hire'] : []), ...(train ? ['training'] : [])];
    if (bits.length) {
      out.push({
        kind: 'unused',
        title: 'Some of your staff have not worked yet',
        html: `<p>Still unused this turn: ${bits.join(', ')}. Ending your turn now passes play on, and they do nothing this turn.</p>`,
      });
    }
  }

  // ---- nodrinks: a drink buyer in the line-up with no drink source in reach this turn
  if (a.type === 'submitStructure') {
    const stuck = buyersWithoutDrinks(s, me.id, a.structure);
    for (const t of [...new Set(stuck.map((x) => x.type))]) {
      const n = stuck.filter((x) => x.type === t).length;
      const range = stuck.find((x) => x.type === t)!.range;
      const name = w.esc(w.emp(t));
      const how = EMPLOYEES[t].buyer!.kind === 'zeppelin'
        ? `No drink source is within ${range} tiles of your open restaurants`
        : `No drink source is within range ${range} along the roads connected to your open restaurants`;
      out.push({
        kind: 'nodrinks',
        title: `${n > 1 ? `${n} ${name}s` : `Your ${name}`} can't reach any drinks`,
        html: `<p>${how}, so ${n > 1 ? 'they' : 'this ' + name} would bring back nothing this turn${EMPLOYEES[t].salary ? `, and still ${n > 1 ? 'draw' : 'draws'} a salary at payday` : ''}. New restaurants can only be placed after the drinks step, so this won't change this turn.</p>`,
      });
    }
  }

  // ---- beach: a line-up that leaves paid staff idle while there is room for them
  if (a.type === 'submitStructure') {
    const inLineup = new Set(a.structure.map((x) => x.cardId));
    const paidNow = new Set(salaryDue(s, me).salaried.map((c) => c.id));
    const idle = me.cards.filter((c) => c.type !== 'ceo' && paidNow.has(c.id) && !inLineup.has(c.id));
    const fits = (c: Card) => {
      const parents = ['ceo', ...a.structure.filter((x) => { const k = me.cards.find((y) => y.id === x.cardId); return k && EMPLOYEES[k.type].slots; }).map((x) => x.cardId)];
      return parents.some((parent) => {
        const st = [...a.structure, { cardId: c.id, parent }];
        return !structureError(me, st) && !structureOverflows(s, me, st);
      });
    };
    const roomFor = idle.filter(fits);
    if (roomFor.length && !(after.variant === 'introductory')) {
      out.push({
        kind: 'beach',
        title: 'Paid staff left on the beach',
        html: `<p>${roomFor.map((c) => w.esc(w.emp(c.type))).join(', ')} ${roomFor.length > 1 ? 'are' : 'is'} not in this line-up though there is room, and still ${roomFor.length > 1 ? 'draw' : 'draws'} a salary at payday ($${roomFor.length * SALARY}).</p>`,
      });
    }
  }
  return out;
}
