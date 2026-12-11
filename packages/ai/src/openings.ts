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
/** Did a rival hire a marketing trainee on turn 1 (a billboard rush)? */
export function rivalRush(ctx: Ctx): boolean {
  return ctx.state.log.some((e) => e.type === 'recruit' && e.turn === 1 && e.player !== ctx.me.id && e.employee === 'marketing_trainee');
}

export function readMap(ctx: Ctx): Opening {
  // Only one chain gets "First billboard placed" (eternal, salary-free campaigns). If a chain ahead
  // of us in turn order already hired a marketing trainee, it will get there first.
  const rush = rivalRush(ctx);
  const billboard = bestBillboardHouses(ctx);
  const won = myHouses(ctx, 3).filter(({ house }) => ranking(ctx, house)[0]?.player === ctx.me.id);
  const near = won.filter((x) => x.dist <= 1).length;
  // Tested: rushing a billboard that reaches only one or two winnable houses loses to the
  // recruiter opening (bot tournaments, docs/AI_STRATEGY.md); keep the rush for spots that reach 3+.
  if (!rush && billboard >= 3) return 'marketer';
  if (near >= 1 || won.length >= 2) return 'recruiter';
  return 'trainer';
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
