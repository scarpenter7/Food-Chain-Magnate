// The staff board: a pop-up over the map and tray that shows every employee card as a card, with what it does.
// In the Hire step it opens on its own with a Hire button on each card you can take; it can be hidden any time and
// opened again from the top bar or the side panel. Rules come from the engine's data (EMPLOYEES, trainingPaths);
// the board only shows them.

import { EMPLOYEES, trainingPaths } from '../../engine/src/index.js';
import type { EmployeeType, GameState } from '../../engine/src/index.js';
import { moduleOn } from '../../engine/src/data/expansion.js';
import { employeePicture, familyOf } from './art.js';
import type { Family } from './art.js';
import { esc, empName, cardText } from './text.js';

export type StaffTab = 'hire' | 'all';

/** What the person at the screen may hire right now: how many hires are left and, per card, any milestone flag html. */
export interface HireNow { left: number; options: Map<EmployeeType, string> }

const LINES: { name: string; families: Family[] }[] = [
  { name: 'Management', families: ['ceo', 'management'] },
  { name: 'Kitchen', families: ['kitchen'] },
  { name: 'Drinks', families: ['drinks'] },
  { name: 'Marketing', families: ['marketing'] },
  { name: 'Hiring and training', families: ['recruiting', 'training'] },
  { name: 'Prices, service and the city', families: ['pricing', 'service', 'star', 'growth'] },
];

/** Card types in this game's content (the CEO included). */
function inGame(v: GameState): EmployeeType[] {
  return (Object.keys(EMPLOYEES) as EmployeeType[]).filter((t) => (t === 'ceo' || t in v.supply) && (!EMPLOYEES[t].module || moduleOn(v.content, EMPLOYEES[t].module!)));
}

/** How many training steps from entry level, and which cards train into this one. */
function ladder(v: GameState, types: EmployeeType[]): { depth: Map<EmployeeType, number>; from: Map<EmployeeType, EmployeeType[]> } {
  const depth = new Map<EmployeeType, number>();
  const from = new Map<EmployeeType, EmployeeType[]>();
  for (const t of types) if (EMPLOYEES[t].entryLevel) depth.set(t, 0);
  for (const t of types) {
    for (const [next] of trainingPaths(t, 1, v.content)) {
      if (!types.includes(next)) continue;
      from.set(next, [...(from.get(next) ?? []), t]);
    }
    if (EMPLOYEES[t].entryLevel) for (const path of trainingPaths(t, 8, v.content)) {
      const last = path[path.length - 1];
      if (!depth.has(last) || depth.get(last)! > path.length) depth.set(last, path.length);
    }
  }
  return { depth, from };
}

function staffCard(v: GameState, t: EmployeeType, hire: HireNow | null, info: { depth?: number; from?: EmployeeType[] }): string {
  const d = EMPLOYEES[t];
  const left = t === 'ceo' ? null : v.supply[t] ?? 0;
  const next = trainingPaths(t, 1, v.content).map((p) => p[0]).filter((x) => x in v.supply);
  // the rules, without the salary and "trains into" lines: those go in the foot
  const rules = cardText(t).filter((l) => !/salary|Entry level: no salary|Trains into/.test(l));
  const canHire = hire?.options.has(t) && hire.left > 0;
  const why = !hire ? '' : canHire ? '' : !d.entryLevel ? '' : left === 0 ? 'None left to hire' : hire.left === 0 ? 'No hires left this turn' : 'Not available';
  const tags = [
    d.entryLevel ? '<span class="stag">Entry level</span>' : info.depth ? `<span class="stag">${info.depth} training step${info.depth > 1 ? 's' : ''}</span>` : '',
    d.salary ? '<span class="stag pay">$5 salary</span>' : '<span class="stag">No salary</span>',
    d.slots ? `<span class="stag slots">${d.slots} slots</span>` : '',
    left === null ? '' : `<span class="stag${left ? '' : ' out'}">${left} left</span>`,
  ].join('');
  return `<div class="sc f-${familyOf(t)}${hire && d.entryLevel && !canHire ? ' off' : ''}${canHire ? ' can' : ''}">
<div class="scart">${employeePicture(t)}</div>
<div class="scname">${esc(d.name)}</div>
<div class="scbody"><div class="stags">${tags}</div>${rules.map((l) => `<div class="sline">${l}</div>`).join('')}
${info.from?.length ? `<div class="sline dim">Trained from ${info.from.map(empName).join(' or ')}.</div>` : ''}
${next.length ? `<div class="sline dim">Trains into ${next.map(empName).join(', ')}.</div>` : ''}</div>
${canHire ? `<button class="primary schire" data-hire="${t}">Hire ${esc(d.name)}${hire!.options.get(t) ?? ''}</button>` : why ? `<div class="scwhy">${why}</div>` : ''}</div>`;
}

/** The board's html. `hire` is null when the person at the screen cannot hire now. */
export function staffBoard(v: GameState, tab: StaffTab, hire: HireNow | null): string {
  const types = inGame(v);
  const { depth, from } = ladder(v, types);
  const showTab: StaffTab = tab === 'hire' && hire ? 'hire' : 'all';
  const tabs = hire
    ? `<div class="stabs"><button class="${showTab === 'hire' ? 'on' : ''}" data-do="staff-tab" data-tab="hire">Hire now</button><button class="${showTab === 'all' ? 'on' : ''}" data-do="staff-tab" data-tab="all">Every card</button></div>`
    : '';
  let body: string;
  if (showTab === 'hire') {
    const entry = types.filter((t) => EMPLOYEES[t].entryLevel);
    entry.sort((a, b) => Number(hire!.options.has(b)) - Number(hire!.options.has(a)));
    body = `<p class="slead">You can hire <b>${hire!.left}</b> more ${hire!.left === 1 ? 'person' : 'people'} this turn. New staff start on the <span class="kw" data-kw="beach">beach</span> and can work from next turn, or be trained first. Only entry-level cards can be hired.</p>
<div class="sgrid">${entry.map((t) => staffCard(v, t, hire, { depth: 0 })).join('')}</div>`;
  } else {
    body = LINES.map((line) => {
      const list = types.filter((t) => line.families.includes(familyOf(t)))
        .sort((a, b) => (depth.get(a) ?? (a === 'ceo' ? -1 : 9)) - (depth.get(b) ?? (b === 'ceo' ? -1 : 9)));
      if (!list.length) return '';
      return `<h3 class="sline-h">${line.name}</h3><div class="sgrid">${list.map((t) => staffCard(v, t, hire, { depth: depth.get(t), from: from.get(t) })).join('')}</div>`;
    }).join('');
  }
  return `<div class="staffboard" role="dialog" aria-label="Staff cards">
<div class="shead"><b>Staff cards</b>${tabs}<span class="dim shint">What every employee does. Hover a highlighted word to see what it means.</span><button data-do="staff-hide" title="Hide (Esc)">Hide ✕</button></div>
<div class="sscroll">${body}</div></div>`;
}
