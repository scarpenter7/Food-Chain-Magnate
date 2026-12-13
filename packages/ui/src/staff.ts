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

export type StaffTab = 'hire' | 'train' | 'all' | 'tree';

/** What the person at the screen may hire right now: how many hires are left and, per card, any milestone flag html. */
export interface HireNow { left: number; options: Map<EmployeeType, string> }

/** What the person at the screen may train right now: per kind of trainee on the beach, what it can become. Each
 *  option's key names a training move the page keeps; flag is milestone html. note: what training now would end. */
export interface TrainNow {
  groups: { type: EmployeeType; count: number; options: { into: EmployeeType; path: EmployeeType[]; key: string; flag: string }[] }[];
  note: string;
  /** Training steps the chain's trainers have left this turn (each level climbed uses one). */
  stepsLeft: number;
}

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

let levelCache: { content: GameState['content']; depth: Map<EmployeeType, number> } | null = null;
/** How many training steps a card type is from entry level (0 for entry level; the CEO counts as highest). */
export function levelOf(v: GameState, t: EmployeeType): number {
  if (t === 'ceo') return 99;
  if (levelCache?.content !== v.content) levelCache = { content: v.content, depth: ladder(v, inGame(v)).depth };
  return levelCache.depth.get(t) ?? 0;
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

function staffCard(v: GameState, t: EmployeeType, hire: HireNow | null, info: { depth?: number; from?: EmployeeType[]; btn?: string; via?: EmployeeType[] }): string {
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
    owned && t !== 'ceo' ? `<span class="stag have${owned.get(t) ? '' : ' zero'}">You have ${owned.get(t) ?? 0}</span>` : '',
  ].join('');
  if (info.btn) {
    return `<div class="sc f-${familyOf(t)} can">
<div class="scart">${employeePicture(t)}</div>
<div class="scname">${esc(d.name)}</div>
<div class="scbody"><div class="stags">${info.via ? `<span class="stag steps${info.via.length ? ' multi' : ''}">${info.via.length + 1} training step${info.via.length ? 's' : ''}</span>` : ''}${tags}</div>${info.via?.length ? `<div class="sline via">Climbs ${info.via.length + 1} levels in one go, via ${info.via.map(empName).join(' → ')}.</div>` : ''}${rules.map((l) => `<div class="sline">${l}</div>`).join('')}
${next.length ? `<div class="sline dim">Trains into ${next.map(empName).join(', ')}.</div>` : ''}</div>${info.btn}</div>`;
  }
  return `<div class="sc f-${familyOf(t)}${hire && d.entryLevel && !canHire ? ' off' : ''}${canHire ? ' can' : ''}" id="sc-${t}">
<div class="scart">${employeePicture(t)}</div>
<div class="scname">${esc(d.name)}</div>
<div class="scbody"><div class="stags">${tags}</div>${rules.map((l) => `<div class="sline">${l}</div>`).join('')}
${info.from?.length ? `<div class="sline dim">Trained from ${info.from.map(empName).join(' or ')}.</div>` : ''}
${next.length ? `<div class="sline dim">Trains into ${next.map(empName).join(', ')}.</div>` : ''}</div>
${canHire ? `<button class="primary schire" data-hire="${t}">Hire ${esc(d.name)}${hire!.options.get(t) ?? ''}</button>` : why ? `<div class="scwhy">${why}</div>` : ''}</div>`;
}

/** Who can be trained into what: one row per kind of trainee, its card, then a card per job it can become. */
function trainBody(v: GameState, train: TrainNow): string {
  const rows = train.groups.map((g) => `<div class="trow">
<div class="tfrom">${staffCard(v, g.type, null, {})}<div class="tcount">${g.count > 1 ? `${g.count} on the beach` : 'On the beach'}</div></div>
<div class="tarrow" aria-hidden="true">→</div>
<div class="sgrid tto">${g.options.map((o) => staffCard(v, o.into, null, { via: o.path.slice(0, -1), btn: `<button class="primary schire" data-train="${esc(o.key)}">Train into ${esc(EMPLOYEES[o.into].name)} <span class="cost">· ${o.path.length} step${o.path.length > 1 ? 's' : ''}</span>${o.flag}</button>` })).join('')}</div></div>`).join('');
  return `<p class="slead"><span class="stepsleft">${train.stepsLeft} training step${train.stepsLeft === 1 ? '' : 's'} left this turn</span> Each level up the promotion tree uses one step. Pick who to train and what they become. Training happens on the <span class="kw" data-kw="beach">beach</span>: the new job starts with next turn's line-up.${train.note ? ` <b>${train.note}</b>` : ''}</p>${rows}`;
}

/** Every career: from each entry-level job, what it trains into, step by step, left to right. */
function treeBody(v: GameState, types: EmployeeType[]): string {
  const node = (t: EmployeeType, seen: Set<EmployeeType>): string => {
    const kids = seen.has(t) ? [] : trainingPaths(t, 1, v.content).map((p) => p[0]).filter((x) => types.includes(x));
    const next = new Set(seen).add(t);
    return `<li><button class="pnode f-${familyOf(t)}" data-tip="emp:${t}" data-do="staff-jump" data-t="${t}"><span class="pimg">${employeePicture(t)}</span><span class="pname">${esc(EMPLOYEES[t].name)}</span>${EMPLOYEES[t].salary ? '<span class="ppay">$5</span>' : ''}</button>${kids.length ? `<ul>${kids.map((k) => node(k, next)).join('')}</ul>` : ''}</li>`;
  };
  const roots = types.filter((t) => EMPLOYEES[t].entryLevel);
  const lines = LINES.map((line) => {
    const list = roots.filter((t) => line.families.includes(familyOf(t)));
    if (!list.length) return '';
    return `<h3 class="sline-h">${line.name}</h3>${list.map((t) => `<ul class="ptree">${node(t, new Set())}</ul>`).join('')}`;
  }).join('');
  return `<p class="slead">Who each entry-level hire can become. Each arrow is one training step; a <span class="ppay inline">$5</span> marks a job with a salary. Hover a job to read its card, or click it to jump to the full card.</p>${lines}`;
}

/** How many of each kind the person at the screen employs (at work, on the beach or on campaigns), for the cards. */
let owned: Map<EmployeeType, number> | null = null;

/** The board's html. `hire` / `train` are null when the person at the screen cannot hire / train now. */
export function staffBoard(v: GameState, tab: StaffTab, hire: HireNow | null, train: TrainNow | null = null, mine: Map<EmployeeType, number> | null = null): string {
  owned = mine;
  const types = inGame(v);
  const { depth, from } = ladder(v, types);
  const showTab: StaffTab = tab === 'hire' && !hire ? 'all' : tab === 'train' && !train ? 'all' : tab;
  const tab1 = (t: StaffTab, label: string) => `<button class="${showTab === t ? 'on' : ''}" data-do="staff-tab" data-tab="${t}">${label}</button>`;
  const tabs = `<div class="stabs">${hire ? tab1('hire', 'Hire now') : ''}${train ? tab1('train', 'Train now') : ''}${tab1('all', 'Every card')}${tab1('tree', 'Promotion tree')}</div>`;
  let body: string;
  if (showTab === 'train') body = trainBody(v, train!);
  else if (showTab === 'tree') body = treeBody(v, types);
  else if (showTab === 'hire') {
    const entry = types.filter((t) => EMPLOYEES[t].entryLevel);
    entry.sort((a, b) => Number(hire!.options.has(b)) - Number(hire!.options.has(a)));
    const staff = mine ? [...mine].filter(([t, n]) => t !== 'ceo' && n > 0).map(([t, n]) => `<span class="orgname f-${familyOf(t)}" data-tip="emp:${t}">${esc(EMPLOYEES[t].name)}${n > 1 ? ` ×${n}` : ''}</span>`).join(' ') : '';
    body = `<p class="slead">You can hire <b>${hire!.left}</b> more ${hire!.left === 1 ? 'person' : 'people'} this turn. New staff start on the <span class="kw" data-kw="beach">beach</span> and work from next turn.</p>
${mine ? `<p class="sown"><b>Your staff:</b> ${staff || '<span class="dim">only your CEO so far</span>'}</p>` : ''}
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
