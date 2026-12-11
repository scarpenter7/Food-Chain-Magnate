// A computer player: given the game and a seat, returns one legal action.
// Bots only see what that player may see (getPlayerView) and never change the game themselves.

import { getLegalActions, getPendingDecisions, getPlayerView, tryApplyAction } from '../../engine/src/index.js';
import type { Action, GameState } from './engine-types.js';
import { type Ctx, makeCtx } from './analysis.js';
import {
  buildStructure,
  chooseReserve,
  chooseTurnOrder,
  freezer,
  houses,
  market,
  payday,
  placeInitialRestaurant,
  produce,
  recruit,
  restaurants,
  train,
} from './decisions.js';
import { firstHire, openingFor } from './openings.js';
import { DIFFICULTIES, PERSONALITIES, type Difficulty, type PersonalityId } from './personalities.js';
import type { Opening, Personality } from './personalities.js';
import { choosePlan, PLANS, planPersonality, type PlanChoice, type PlanId, type PlanMemory } from './strategy.js';

export interface BotOptions {
  personality?: PersonalityId;
  difficulty?: Difficulty;
  /** Seed for the bot's own dice (noise and blunders). Same seed, same game = same moves. */
  seed?: number;
  /** Throw on internal bot errors instead of falling back to a safe move (for tests). */
  strict?: boolean;
}

export interface Bot {
  readonly personality: PersonalityId;
  readonly difficulty: Difficulty;
  /** One legal action for `playerId`, who must have a pending decision. */
  chooseAction(state: GameState, playerId: string): Action;
  /**
   * The plan a dynamic bot is following now and why (null for fixed personalities, or before it
   * has a restaurant). Does not change the bot's memory.
   */
  currentPlan(state: GameState, playerId: string): { plan: PlanId; name: string; reason: string; blurb: string } | null;
}

function rng(seed: number): () => number {
  let a = seed >>> 0 || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createBot(options: BotOptions = {}): Bot {
  const personality = options.personality ?? 'dynamic';
  const difficulty = options.difficulty ?? 'normal';
  const rand = rng(options.seed ?? 1);
  const openings = new Map<string, Opening>();
  const plans = new Map<string, PlanMemory>();
  const dynamic = personality === 'dynamic';

  /** The bot's view of the game and, for dynamic bots, this turn's plan. */
  function context(state: GameState, playerId: string, remember: boolean): { ctx: Ctx; plan: PlanChoice | null } {
    // Keep only recent log entries: bots read income of the last turns, and copies stay cheap.
    const trimmed = { ...state, log: state.log.filter((e) => (e.turn as number) >= state.turn - 3 || e.type === 'recruit') };
    const view = getPlayerView(trimmed, playerId);
    const make = (p: Personality) => {
      const c = makeCtx(view, playerId, p, DIFFICULTIES[difficulty], rand);
      const known = openings.get(playerId);
      if (known) c.cache.set('opening', known);
      return c;
    };
    let ctx = make(PERSONALITIES[personality]);
    if (!dynamic || view.phase === 'setup_restaurants') return { ctx, plan: null };
    const memory = plans.get(playerId);
    let plan: PlanChoice;
    if (memory && (memory.decided === view.turn || !remember)) {
      // Decided once per turn, at the bot's first decision; previews report the plan in force.
      plan = { plan: memory.plan, reason: memory.reason, scores: {} as PlanChoice['scores'] };
    } else {
      plan = choosePlan(ctx, memory);
      if (remember) plans.set(playerId, { plan: plan.plan, since: memory?.plan === plan.plan ? memory.since : view.turn, decided: view.turn, reason: plan.reason });
    }
    // Play this turn with the plan's weights (fresh context: cached values depend on them).
    ctx = make(planPersonality(plan.plan, openingFor(ctx)));
    return { ctx, plan };
  }

  function decide(state: GameState, playerId: string): Action {
    const decision = getPendingDecisions(state).find((d) => d.player === playerId);
    if (!decision) throw new Error(`${playerId} has nothing to decide`);
    // The choice is made: confirm it and pass play on.
    if (decision.kind === 'endTurn') return { type: 'endTurn', player: playerId };
    const { ctx } = context(state, playerId, true);
    const view = ctx.state;
    const me = ctx.me;
    let action: Action | null = null;
    switch (decision.kind) {
      case 'placeInitialRestaurant':
        action = placeInitialRestaurant(ctx);
        break;
      case 'chooseReserve':
        action = chooseReserve(ctx);
        break;
      case 'submitStructure':
        action = { type: 'submitStructure', player: me.id, structure: buildStructure(ctx) };
        break;
      case 'chooseTurnOrder':
        action = chooseTurnOrder(ctx);
        break;
      case 'working': {
        if (view.turn === 1 && view.working!.step === 'recruit' && view.working!.recruitsUsed === 0) {
          action = { type: 'recruit', player: me.id, employee: firstHire(ctx) };
          break;
        }
        switch (view.working!.step) {
          case 'recruit': action = recruit(ctx); break;
          case 'train': action = train(ctx); break;
          case 'marketing': action = market(ctx); break;
          case 'production': action = produce(ctx); break;
          case 'houses': action = houses(ctx); break;
          case 'restaurants': action = restaurants(ctx); break;
        }
        action ??= { type: 'endStep', player: me.id };
        break;
      }
      case 'payday':
        action = payday(ctx);
        break;
      case 'freezer':
        action = freezer(ctx);
        break;
    }
    // Lock the opening once it is played (the first hire): before that, rivals' first hires can still change it.
    if (!PERSONALITIES[personality].opening && !openings.has(playerId) && state.log.some((e) => e.type === 'recruit' && e.player === playerId)) openings.set(playerId, openingFor(ctx));
    return action!;
  }

  return {
    personality,
    difficulty,
    currentPlan(state, playerId) {
      if (!dynamic || state.phase === 'setup_restaurants' || state.phase === 'game_over') return null;
      const { plan } = context(state, playerId, false);
      if (!plan) return null;
      const p = PLANS[plan.plan];
      return { plan: plan.plan, name: p.name, reason: plan.reason, blurb: p.blurb };
    },
    chooseAction(state, playerId) {
      let action: Action | null = null;
      try {
        action = decide(state, playerId);
      } catch (e) {
        if (options.strict || !(e instanceof Error) || /nothing to decide/.test(e.message)) throw e;
        action = null; // fall back below
      }
      if (action) {
        const r = tryApplyAction(state, action);
        if (r.ok) return action;
        if (options.strict) throw new Error(`Bot chose an illegal action: ${r.error} (${JSON.stringify(action)})`);
      }
      // Never get stuck: move on, or take the first legal option.
      const legal = getLegalActions(state, playerId);
      return legal.find((a) => a.type === 'endStep') ?? legal[legal.length - 1] ?? legal[0];
    },
  };
}

/** Let bots play every pending decision until a human must act (or the game ends). */
export function runBots(state: GameState, bots: Record<string, Bot>, maxActions = 100_000): GameState {
  let s = state;
  for (let i = 0; i < maxActions; i++) {
    const pending = getPendingDecisions(s).filter((d) => bots[d.player]);
    if (!pending.length || s.phase === 'game_over') return s;
    const d = pending[0];
    const action = bots[d.player].chooseAction(s, d.player);
    s = tryApplyOrThrow(s, action);
  }
  return s;
}

function tryApplyOrThrow(s: GameState, a: Action): GameState {
  const r = tryApplyAction(s, a);
  if (!r.ok) throw new Error(`Bot chose an illegal action: ${r.error} (${JSON.stringify(a)})`);
  return r.state;
}
