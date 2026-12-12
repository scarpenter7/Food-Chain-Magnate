// Opening books from the strategy guides (see docs/AI_STRATEGY.md), plus the adaptive bot's map read.

import { campaignCells, campaignPlacementError, EMPLOYEES, housesReached, marketingTile } from '../../engine/src/index.js';
import type { Campaign } from '../../engine/src/index.js';
import type { EmployeeType } from './engine-types.js';
import { type Ctx, myHouses, ranking } from './analysis.js';
import type { Opening } from './personalities.js';
import { countOwned, milestoneOpen } from './values.js';

/** Which opening this bot plays. Fixed personalities play their own; the adaptive one reads the map. */
export function openingFor(ctx: Ctx): Opening {
  if (ctx.persona.opening) return ctx.persona.opening;
  const key = 'opening';
  if (ctx.cache.has(key)) return ctx.cache.get(key) as Opening;
  // Decide from what the bot actually hired on turn 1, once it has, so the plan stays consistent.
  const first = ctx.state.log.find((e) => e.type === 'recruit' && e.player === ctx.me.id && e.turn === 1);
  let pick: Opening;
  if (first?.employee === 'marketing_trainee') pick = 'marketer';
  else if (first?.employee === 'trainer') pick = 'trainer';
  else if (first?.employee === 'recruiting_girl') pick = 'recruiter';
  else pick = readMap(ctx);
  ctx.cache.set(key, pick);
  return pick;
}

/**
 * "Marketing Trainee is best when two houses are close enough that one billboard reaches both"
 * (in play-testing it needed three);
 * "Recruiting Girl when homes are clustered"; "Trainer when early sales are difficult" (eriktwice).
 */
/** Turn-1 hires of the other chains so far (in turn order, so only seats ahead of us). */
function rivalFirstHires(ctx: Ctx): { recruiter: number; trainer: number; marketer: number } {
  const out = { recruiter: 0, trainer: 0, marketer: 0 };
  for (const e of ctx.state.log) {
    if (e.type !== 'recruit' || e.turn !== 1 || e.player === ctx.me.id) continue;
    if (e.employee === 'recruiting_girl') out.recruiter++;
    else if (e.employee === 'trainer') out.trainer++;
    else if (e.employee === 'marketing_trainee') out.marketer++;
  }
  return out;
}

/**
 * How well each opening suits this spot (higher is better; -Infinity = not possible).
 * - Recruiting Girl: the strongest all-rounder, better with houses close by; less attractive for
 *   each seat ahead that already took it (the guides: against another Recruiting Girl, play
 *   differently - act last, or sell what they cannot make).
 * - Trainer: when early sales look hard (few houses we would win), or when the recruiters are
 *   crowding each other.
 * - Marketing Trainee rush: only with a billboard reaching houses we would win, and only if no
 *   seat ahead already rushed (one chain gets "First billboard placed").
 */
export function openingScores(ctx: Ctx): Record<Opening, number> {
  const taken = rivalFirstHires(ctx);
  const billboard = bestBillboardHouses(ctx);
  const won = myHouses(ctx, 3).filter(({ house }) => ranking(ctx, house)[0]?.player === ctx.me.id);
  const near = won.filter((x) => x.dist <= 1).length;
  const recruiter = 1.0 + 0.35 * Math.min(near, 2) + 0.1 * Math.min(won.length, 5) - 0.8 * taken.recruiter;
  const trainer = 0.55 + (won.length <= 1 ? 0.6 : 0) + (near === 0 ? 0.3 : 0) + (taken.recruiter >= 2 ? 0.3 : 0) - 0.6 * taken.trainer;
  const marketer = taken.marketer || billboard === 0 ? -Infinity : billboard >= 3 ? 1.8 : billboard === 2 ? 0.9 : 0.15;
  return { recruiter, trainer, marketer };
}

/**
 * A number in [0, 1) fixed by the game and the seat, from where every restaurant started (maps and
 * spots differ from game to game): the same game replays the same choices.
 */
function seatDie(ctx: Ctx, salt: string): number {
  const start = ctx.state.restaurants.map((r) => `${r.owner}@${r.topLeft.r},${r.topLeft.c}${r.entrance}`).sort().join('|');
  let h = 2166136261;
  for (const ch of `${start}|${ctx.state.map.width}x${ctx.state.map.height}|${ctx.me.id}|${salt}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Pick an opening: usually the best-suited one, sometimes the second (more often on easier
 * levels), so tables do not all open the same way. Each seat's die comes from the game's seed.
 */
export function readMap(ctx: Ctx): Opening {
  const scores = openingScores(ctx);
  const temp = 0.35 + ctx.level.blunder * 2; // hard 0.35, normal ~0.47, easy 0.85
  const ids = Object.keys(scores) as Opening[];
  const weights = ids.map((id) => (scores[id] === -Infinity ? 0 : Math.exp(scores[id] / temp)));
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = seatDie(ctx, 'opening') * total;
  for (let i = 0; i < ids.length; i++) {
    roll -= weights[i];
    if (roll < 0) return ids[i];
  }
  return 'recruiter';
}

/** Did a rival hire a marketing trainee on turn 1 (a billboard rush)? */
export function rivalRush(ctx: Ctx): boolean {
  return rivalFirstHires(ctx).marketer > 0;
}

/** Most houses we would win that one marketing-trainee billboard could reach from our restaurant. */
export function bestBillboardHouses(ctx: Ctx): number {
  const s = ctx.state;
  const fake = { id: 'probe', type: 'marketing_trainee' as const };
  let best = 0;
  for (const n of s.campaignTiles) {
    if (marketingTile(n).type !== 'billboard' || s.campaigns.some((c) => c.number === n)) continue;
    for (let r = 0; r < s.map.height; r++)
      for (let c = 0; c < s.map.width; c++)
        for (const rotated of [false, true]) {
          const board = { topLeft: { r, c }, rotated };
          if (campaignPlacementError(s, ctx.me, fake, n, board)) continue;
          const camp: Campaign = { number: n, type: 'billboard', owner: ctx.me.id, marketeerId: 'probe', good: 'soda', remaining: 1, eternal: false, cells: campaignCells(n, board), turnPlaced: s.turn };
          const won = housesReached(s, camp).filter((h) => ranking(ctx, h)[0]?.player === ctx.me.id).length;
          best = Math.max(best, won);
        }
    break; // one billboard shape is enough for a map read
  }
  return best;
}

/**
 * The hire the opening book asks for on this turn, as the `index`-th hire of the turn, or null.
 * Books (turns 1-3):
 * - recruiter: Recruiting Girl; Recruiting Girl + Errand Boy; then three hires for "First to
 *   hire 3" (its two free Management Trainees) - two marketing trainees and a kitchen trainee.
 * - trainer: Trainer; Marketing Trainee (trained at once for "First to train"); Kitchen Trainee
 *   (its first food gives a free cook); then its own Recruiting Girl and an Errand Boy.
 * - marketer: Marketing Trainee (billboard next turn); Errand Boy (sells drinks on turn 3);
 *   Recruiting Girl, then more errand boys.
 */
export function bookHire(ctx: Ctx, index: number): EmployeeType | null {
  const opening = openingFor(ctx);
  const turn = ctx.state.turn;
  const have = (t: EmployeeType) => countOwned(ctx, t);
  const pick = (...options: EmployeeType[]) => options.find((t) => ctx.state.supply[t] > 0) ?? null;
  if (opening === 'recruiter') {
    // Two recruiting girls for "First to hire 3 people in 1 turn" (two free management trainees).
    // The errand boy on turn 2 claims "First errand boy played" (2 drinks per errand) on turn 3,
    // shared with any rival who also plays one that turn; then two marketeers and a cook.
    if (turn === 1) return pick('recruiting_girl');
    if (turn === 2) return index === 0 ? pick('recruiting_girl') : pick('errand_boy', 'marketing_trainee');
    if (turn === 3) return pick((['marketing_trainee', 'marketing_trainee', 'kitchen_trainee'] as EmployeeType[])[index] ?? 'errand_boy');
    return null;
  }
  if (opening === 'trainer') {
    // Trainer first, then "hire and upgrade a marketer in round 2" (the early-marketing trainer line):
    // the marketing trainee is trained on the spot into a campaign manager, which claims
    // "First to train" ($15 off salaries every payday) and runs mailbox campaigns from turn 3.
    if (turn === 1) return pick('trainer');
    if (turn === 2) return pick('marketing_trainee');
    if (turn === 3) return pick('kitchen_trainee');
    if (turn === 4) return index === 0 ? pick('recruiting_girl') : pick('errand_boy');
    return null;
  }
  // marketer
  if (turn === 1) return pick('marketing_trainee');
  if (turn === 2) return pick('errand_boy');
  if (turn === 3) return index === 0 ? pick('recruiting_girl', 'errand_boy') : pick('errand_boy');
  if (turn === 4 && milestoneOpen(ctx.state, 'first_lower_prices')) return index === 0 ? pick('pricing_manager') : null;
  return null;
}

/** The first hire for the adaptive bot on turn 1 (before it has a log entry to read). */
export function firstHire(ctx: Ctx): EmployeeType {
  const o = openingFor(ctx);
  return o === 'marketer' ? 'marketing_trainee' : o === 'trainer' ? 'trainer' : 'recruiting_girl';
}

export { EMPLOYEES };
