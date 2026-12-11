// Which milestones a move would claim, found by trying the move on a copy of the game: the engine
// decides, the UI only reads the 'milestone' events that come back. Results are cached per state.

import { tryApplyAction, getPendingDecisions, MILESTONES } from '../../engine/src/index.js';
import type { Action, GameState, MilestoneId } from '../../engine/src/index.js';
import { esc } from './text.js';
import { milestoneBadge } from './art.js';

let cacheFor: GameState | null = null;
let cache = new Map<string, MilestoneId[]>();

/** Fields that only say where something goes; milestones never depend on them. */
const PLACE_FIELDS = new Set(['topLeft', 'cells', 'where', 'rotated', 'vertical', 'gardenFirst', 'route', 'tiles', 'airplane', 'entrance', 'side', 'houseId', 'restaurantId', 'duration', 'trainerIds']);
const signature = (a: Action) => JSON.stringify(a, (k, v) => (PLACE_FIELDS.has(k) ? undefined : v));

function claimsOf(s: GameState, a: Action): MilestoneId[] {
  const r = tryApplyAction(s, a);
  if (!r.ok) return [];
  let state = r.state;
  let events = r.events;
  // Structures are revealed together: let everyone else lock in an empty company, so the reveal
  // (and the "first to play an X" milestones it awards) happens in this trial game.
  if (a.type === 'submitStructure') {
    for (let guard = 0; guard < 8; guard++) {
      const d = getPendingDecisions(state).find((x) => x.kind === 'submitStructure');
      if (!d) break;
      const t = tryApplyAction(state, { type: 'submitStructure', player: d.player, structure: [] });
      if (!t.ok) break;
      state = t.state;
      events = [...events, ...t.events];
    }
  }
  return [...new Set(events.filter((e) => e.type === 'milestone' && e.player === a.player).map((e) => e.milestone as MilestoneId))];
}

/** Milestones any of these actions would claim (one trial per distinct kind of move). */
export function claims(s: GameState, actions: Action[]): MilestoneId[] {
  if (s.variant === 'introductory' || !actions.length) return [];
  if (cacheFor !== s) { cacheFor = s; cache = new Map(); }
  const out = new Set<MilestoneId>();
  const reps = new Map<string, Action>();
  for (const a of actions) { const k = signature(a); if (!reps.has(k)) reps.set(k, a); }
  for (const [k, a] of reps) {
    let got = cache.get(k);
    if (!got) { got = claimsOf(s, a); cache.set(k, got); }
    for (const m of got) out.add(m);
  }
  return sortMilestones([...out]);
}

export const msName = (m: MilestoneId) => MILESTONES[m].name;

/**
 * How milestones are shown everywhere: grouped by the part of the company they reward, and inside a
 * group in the order they tend to come up in a game (cheap, early ones first). Display only: the
 * engine's own order is untouched.
 */
export const MILESTONE_GROUPS: { name: string; ids: MilestoneId[] }[] = [
  { name: 'Staff', ids: ['first_train', 'first_hire_3', 'first_errand_boy', 'first_cart_operator', 'first_waitress', 'first_lower_prices'] },
  { name: 'Kitchen', ids: ['first_burger_produced', 'first_pizza_produced', 'first_throw_away'] },
  { name: 'Marketing', ids: ['first_billboard', 'first_radio', 'first_airplane', 'first_burger_marketed', 'first_pizza_marketed', 'first_drink_marketed', 'ketchup'] },
  { name: 'Money', ids: ['first_cash_20', 'first_salary_20', 'first_cash_100'] },
];

const RANK = new Map<MilestoneId, number>(MILESTONE_GROUPS.flatMap((g) => g.ids).map((m, i) => [m, i]));
/** A copy of the list in display order (anything not in a group goes last, as given). */
export const sortMilestones = (ms: readonly MilestoneId[]): MilestoneId[] =>
  [...ms].sort((a, b) => (RANK.get(a) ?? 999) - (RANK.get(b) ?? 999));

/** Little gold sticker for a button or card. */
export function flag(ms: MilestoneId[]): string {
  if (!ms.length) return '';
  return `<span class="msflag" data-tip="ms:${ms[0]}">★ ${ms.length > 1 ? `${ms.length} milestones` : 'Milestone'}</span>`;
}

/** Plain sentence at the top of the action panel: what is up for grabs right now. */
export function upForGrabs(ms: MilestoneId[], verb = 'This turn you can claim'): string {
  if (!ms.length) return '';
  return `<div class="grabs"><div class="gh">★ Milestone${ms.length > 1 ? 's' : ''} in reach</div><div>${verb}:</div>${ms.map((m) => `<div class="gm" data-tip="ms:${m}">${milestoneBadge(m, 18)}<b>${esc(msName(m))}</b><span>${esc(MILESTONES[m].effect)}</span></div>`).join('')}</div>`;
}
