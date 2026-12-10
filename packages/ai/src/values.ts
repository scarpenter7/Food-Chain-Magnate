// What each employee is worth to a bot right now, in rough dollars per turn. Hiring, training,
// restructuring and firing all read these numbers, so the bot's plan stays consistent.

import { EMPLOYEES, hasMilestone, isManager, marketingTile, trainsInto, salaryDue } from '../../engine/src/index.js';
import type { EmployeeType, GameState, MilestoneId } from './engine-types.js';
import {
  amountOf,
  capacityOf,
  type Ctx,
  demandNearMe,
  isFood,
  myCampaignGoods,
  ownedCapacity,
  pricePressure,
  bestPriceCut,
  recentIncome,
  turnsLeft,
} from './analysis.js';
import type { Opening } from './personalities.js';
import { restaurantManagerValue } from './relocation.js';

export const SALARY = 5;

export function milestoneOpen(state: GameState, m: MilestoneId): boolean {
  return state.variant === 'standard' && !state.milestonesGone.includes(m);
}

/** Every card the player owns, including marketeers away on campaigns. */
export function owned(ctx: Ctx) {
  return [...ctx.me.cards, ...ctx.me.busy];
}

export function countOwned(ctx: Ctx, ...types: EmployeeType[]): number {
  return owned(ctx).filter((c) => types.includes(c.type)).length;
}

/** Room for non-managers in the best structure we could build with the managers we own. */
export function structureRoom(state: GameState, managerSlots: number[]): number {
  const S = state.ceoSlots;
  const slots = [...managerSlots].sort((a, b) => b - a);
  let best = S;
  let sum = 0;
  for (let m = 1; m <= Math.min(S, slots.length); m++) {
    sum += slots[m - 1];
    best = Math.max(best, S - m + sum);
  }
  return best;
}

/** Non-managers we own that would like to work, minus the room we have for them. */
export function slotShortage(ctx: Ctx, extraWorkers = 0, extraManagerSlots: number[] = []): number {
  const cards = ctx.me.cards.filter((c) => c.type !== 'ceo');
  const workers = usefulWorkers(ctx) + extraWorkers;
  const room = structureRoom(ctx.state, [...cards.filter((c) => isManager(c.type)).map((c) => EMPLOYEES[c.type].slots!), ...extraManagerSlots]);
  return workers - room;
}

/** Non-managers that would actually do something at work (extra trainers, idle marketeers... do not count). */
export function usefulWorkers(ctx: Ctx): number {
  const cards = ctx.me.cards.filter((c) => c.type !== 'ceo' && !isManager(c.type));
  const n = (f: (t: EmployeeType) => boolean) => cards.filter((c) => f(c.type)).length;
  const growing = ctx.state.turn <= ctx.persona.growthTurns;
  return (
    n((t) => !!EMPLOYEES[t].produces || !!EMPLOYEES[t].buyer || EMPLOYEES[t].role === 'waitress' || EMPLOYEES[t].role === 'cfo' || EMPLOYEES[t].role === 'restaurant_manager' || t === 'new_business_developer') +
    n((t) => !!EMPLOYEES[t].marketing && tileFree(ctx, t)) +
    Math.min(2, n((t) => EMPLOYEES[t].role === 'pricing')) +
    Math.min(2, n((t) => EMPLOYEES[t].role === 'trainer')) +
    (growing ? n((t) => EMPLOYEES[t].role === 'recruiter') : Math.min(1, n((t) => EMPLOYEES[t].role === 'recruiter')))
  );
}

/** Is there a free campaign tile this marketeer could place? */
export function tileFree(ctx: Ctx, t: EmployeeType): boolean {
  const used = new Set(ctx.state.campaigns.map((c) => c.number));
  return ctx.state.campaignTiles.some((n) => !used.has(n) && EMPLOYEES[t].marketing!.types.includes(marketingTile(n).type));
}

/** Cards in hand that would really gain from training now (a cheap rule, no recursion). */
export function worthTraining(ctx: Ctx): number {
  const short = shortfall(ctx);
  const shortage = slotShortage(ctx) > 0;
  let n = 0;
  for (const c of ctx.me.cards) {
    const t = c.type;
    if (t === 'kitchen_trainee' || t === 'burger_cook' || t === 'pizza_cook') n += short.food > 0 ? 1 : 0;
    else if (t === 'errand_boy' || t === 'cart_operator' || t === 'truck_driver') n += short.drink > 0 ? 1 : 0;
    else if (t === 'marketing_trainee' || t === 'campaign_manager' || t === 'brand_manager') n += tileFree(ctx, 'brand_director') ? 0.5 : 0;
    else if (isManager(t) && t !== 'executive_vice_president') n += shortage ? 1 : 0.3;
  }
  return n;
}

export function endgame(ctx: Ctx): boolean {
  return ctx.level.endgame && ctx.state.reserveRevealed && turnsLeft(ctx) <= 1.5;
}

export function horizon(ctx: Ctx): number {
  if (ctx.state.variant === 'introductory') return Math.min(4, Math.max(1, turnsLeft(ctx)));
  return Math.max(1, Math.min(4, turnsLeft(ctx)));
}

/** The opening a bot plays. The adaptive bot reads its starting spot (see openings.ts). */
export type OpeningPicker = (ctx: Ctx) => Opening;

/** Goods we still need capacity for: demand we can win plus what our campaigns keep adding. */
function shortfall(ctx: Ctx) {
  const demand = demandNearMe(ctx);
  const camp = myCampaignGoods(ctx);
  const cap = ownedCapacity(ctx, ctx.me);
  const food = demand.burger + demand.pizza + camp.burger + camp.pizza;
  const drink = demand.beer + demand.lemonade + demand.soda + camp.beer + camp.lemonade + camp.soda;
  const foodCap = cap.goods.burger + cap.goods.pizza + cap.foodFlex;
  const drinkCap = cap.goods.beer + cap.goods.lemonade + cap.goods.soda + cap.drinkFlex;
  return {
    food: Math.max(0, food - foodCap),
    drink: Math.max(0, drink - drinkCap),
    burger: Math.max(0, demand.burger + camp.burger - amountOf(cap, 'burger')),
    pizza: Math.max(0, demand.pizza + camp.pizza - amountOf(cap, 'pizza')),
    foodWanted: food,
    drinkWanted: drink,
  };
}

/** Our running or possible campaigns versus how many this personality likes to run. */
function campaignRoom(ctx: Ctx): number {
  const running = ctx.state.campaigns.filter((c) => c.owner === ctx.me.id && (c.eternal || c.remaining > 1)).length;
  const idle = ctx.me.cards.filter((c) => EMPLOYEES[c.type].marketing).length;
  return ctx.persona.campaigns - running - idle;
}

/** Sale value of one unit (price plus bonus), used to price production capacity. */
function unitValue(ctx: Ctx): number {
  return 10 + (ctx.me.milestones.some((m) => m.endsWith('_marketed')) ? 4 : 0);
}

/** Marginal value per turn of one more of this employee, before salary. */
export function rawValue(ctx: Ctx, t: EmployeeType): number {
  const s = ctx.state;
  const turn = s.turn;
  const short = shortfall(ctx);
  const uv = unitValue(ctx);
  const inc = recentIncome(s, ctx.me.id);
  const d = EMPLOYEES[t];
  const room = campaignRoom(ctx);
  const late = endgame(ctx);

  switch (d.role) {
    case 'kitchen': {
      if (t === 'fry_chef') return 10 * Math.max(1, inc / 30);
      const amount = d.produces!.amount;
      let need = d.produces!.food === 'choice' ? short.food : short[d.produces!.food as 'burger' | 'pizza'];
      // A first cook pays off when we plan food campaigns.
      if (need === 0 && room > 0 && !late && short.foodWanted === 0 && countOwned(ctx, 'kitchen_trainee', 'burger_cook', 'pizza_cook', 'burger_chef', 'pizza_chef') === 0) need = 1;
      let v = Math.min(amount, need) * uv;
      if (d.produces!.food === 'choice' && (milestoneOpen(s, 'first_burger_produced') || milestoneOpen(s, 'first_pizza_produced'))) v += 7;
      return v + (d.produces!.food === 'choice' ? 1.5 : 0);
    }
    case 'buyer': {
      let amount: number;
      if (d.buyer!.kind === 'errand') amount = hasMilestone(ctx.me, 'first_errand_boy') ? 2 : 1;
      else {
        const cap = capacityOf(ctx, ctx.me, [{ id: 'x', type: t }]);
        amount = Math.max(cap.goods.beer, cap.goods.lemonade, cap.goods.soda) * 0.8 + (cap.goods.beer + cap.goods.lemonade + cap.goods.soda) * 0.2;
      }
      let need = short.drink;
      if (need === 0 && room > 0 && !late && countOwned(ctx, 'errand_boy', 'cart_operator', 'truck_driver', 'zeppelin_pilot') === 0) need = 1;
      let v = Math.min(amount, need) * uv;
      if (t === 'errand_boy' && milestoneOpen(s, 'first_errand_boy')) v += 10;
      if (t === 'cart_operator' && milestoneOpen(s, 'first_cart_operator')) v += 3;
      return v + 1;
    }
    case 'marketeer': {
      if (t === 'mass_marketeer') return 2;
      if (late) return 0;
      if (!tileFree(ctx, t)) return 1;
      // Demand is only worth making if we can supply it: scale by how well production keeps up.
      const supply = Math.min(1, (short.foodWanted + short.drinkWanted - short.food - short.drink + 2) / (short.foodWanted + short.drinkWanted + 2));
      const base = (room > 0 ? 14 : 3) * (0.35 + 0.65 * supply);
      const types = d.marketing!.types;
      let v = base + d.marketing!.maxDuration * 1.5 * supply;
      if (types.includes('mailbox')) v += 3;
      if (types.includes('airplane')) v += (5 + (milestoneOpen(s, 'first_airplane') ? 2 : 0)) * supply;
      if (types.includes('radio')) v += (10 + (milestoneOpen(s, 'first_radio') ? 12 : 0)) * supply;
      if (t === 'marketing_trainee' && milestoneOpen(s, 'first_billboard')) v += 5;
      return v;
    }
    case 'waitress':
      if (t !== 'waitress') return 9; // movie star: wins ties and chooses turn order first
      return (hasMilestone(ctx.me, 'first_waitress') ? 5 : 3) + (milestoneOpen(s, 'first_waitress') ? 6 : 0) + 1;
    case 'pricing': {
      const pm = countOwned(ctx, 'pricing_manager');
      const dm = countOwned(ctx, 'discount_manager');
      const now = bestPriceCut(ctx, pm, dm).value;
      if (t === 'pricing_manager') return bestPriceCut(ctx, pm + 1, dm).value - now;
      if (t === 'discount_manager') return bestPriceCut(ctx, pm, dm + 1).value - now;
      const { behind, ahead } = pricePressure(ctx);
      return behind === 0 && ahead >= 2 ? Math.max(1, inc / 14) * 7 : -25; // luxuries: only with a monopoly
    }
    case 'recruiter': {
      const capacity = 1 + owned(ctx).reduce((n, c) => n + (EMPLOYEES[c.type].role === 'recruiter' ? EMPLOYEES[c.type].recruits! : 0), 0);
      const growth = (turn <= ctx.persona.growthTurns ? 9 : 3) * Math.pow(0.75, capacity - 1);
      if (late) return t === 'recruiting_girl' ? 0 : 5;
      if (t === 'recruiting_girl') return growth + (milestoneOpen(s, 'first_hire_3') && turn <= 4 ? 5 : 0);
      return t === 'recruiting_manager' ? growth * 1.6 + 7 : growth * 2.5 + 10; // unused recruits refund salaries
    }
    case 'trainer': {
      if (late) return 0;
      const have = owned(ctx).reduce((n, c) => n + (EMPLOYEES[c.type].trains ?? 0), 0);
      const spare = Math.max(0, worthTraining(ctx) - have);
      return 7 * Math.min(d.trains!, spare) + 1 + (milestoneOpen(s, 'first_train') && !hasMilestone(ctx.me, 'first_train') ? 12 : 0);
    }
    case 'manager': {
      const shortage = slotShortage(ctx);
      const slots = d.slots!;
      return Math.max(0, Math.min(shortage + 1, slots - 1)) * 6 + (late ? 0 : 1.5);
    }
    case 'cfo':
      return hasMilestone(ctx.me, 'first_cash_100') ? -50 : Math.max(4, inc * 0.5);
    case 'restaurant_manager': {
      if (late) return 2;
      // Drive-in plus the best new restaurant (or, for a regional manager with none left, the best move).
      return 1 + restaurantManagerValue(ctx, t as 'local_manager' | 'regional_manager');
    }
    case 'new_business_developer':
      return late ? 1 : 8;
    default:
      return 0;
  }
}

/** Value with the personality's taste applied. */
export function value(ctx: Ctx, t: EmployeeType): number {
  const v = rawValue(ctx, t);
  const like = ctx.persona.like[t] ?? 1;
  return v >= 0 ? v * like : v;
}

/** Value including what the card can be trained into later (for hires and stepping stones). */
export function careerValue(ctx: Ctx, t: EmployeeType, depth = 2): number {
  let v = value(ctx, t) - (EMPLOYEES[t].salary ? SALARY : 0);
  if (depth > 0 && !endgame(ctx)) {
    // A career only counts when we have trainers to spare for it.
    const trainers = owned(ctx).reduce((n, c) => n + (EMPLOYEES[c.type].trains ?? 0), 0);
    const waiting = ctx.me.cards.filter((c) => c.type !== 'ceo' && !EMPLOYEES[c.type].trains && trainsInto(ctx.state.content, c.type).length && careerHope(c.type)).length;
    const chance = Math.min(1, (trainers + 0.3) / (1 + waiting));
    for (const next of trainsInto(ctx.state.content, t)) {
      if (ctx.state.supply[next] <= 0) continue;
      v = Math.max(v, chance * 0.45 * careerValue(ctx, next, depth - 1) + (1 - chance * 0.45) * v);
    }
  }
  return v;
}

/** Cards usually bought to be trained further. */
function careerHope(t: EmployeeType): boolean {
  return t === 'management_trainee' || t === 'junior_vice_president' || t === 'vice_president' || t === 'senior_vice_president';
}

/** Can we carry one more salary (or `extra` salaries) without trouble? */
export function canAffordSalaries(ctx: Ctx, extra: number): boolean {
  if (ctx.state.variant === 'introductory') return true;
  const due = salaryDue(ctx.state, ctx.me).gross;
  const discount = hasMilestone(ctx.me, 'first_train') ? 15 : 0;
  const after = Math.max(0, due + extra * SALARY - discount);
  const inc = recentIncome(ctx.state, ctx.me.id);
  return ctx.me.cash + inc * 0.7 >= after + 5;
}

export function isFoodGood(g: string): boolean {
  return isFood(g as never);
}
