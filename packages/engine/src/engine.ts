import type { Action } from './actions.js';
import { RESERVE_CARDS, RESERVE_PRICE_CARDS, FREEZER_CAPACITY } from './data/components.js';
import { moduleOn } from './data/expansion.js';
import {
  finishOrderChoice,
  recordOrderChoice,
  canFreeze,
  finishWorkingFor,
  paydayError,
  resolvePayday,
  revealStructures,
  startMarketing,
  startTurn,
  structureError,
  endTurn,
} from './phases.js';
import { check, fail, IllegalActionError, log, player as getPlayer, totalGoods } from './state.js';
import {
  doAddGarden,
  doDrive,
  doErrand,
  doFly,
  doMoveRestaurant,
  doPlaceCampaign,
  doPlaceHouse,
  doPlaceRestaurant,
  doProduce,
  doRecruit,
  doTrain,
  leaveStep,
  putRestaurant,
  nextRestaurantId,
  restaurantPlacementError,
} from './working.js';
import { GOODS, WORKING_STEPS } from './types.js';
import type { GameEvent, GameState, PlayerId } from './types.js';

export interface Decision {
  player: PlayerId;
  /** What kind of input is expected. */
  kind:
    | 'placeInitialRestaurant'
    | 'chooseReserve'
    | 'submitStructure'
    | 'chooseTurnOrder'
    | 'working'
    | 'payday'
    | 'freezer'
    /** The player has chosen; they confirm with `endTurn` (or undo their choice). */
    | 'endTurn';
  /** Working phase: the current sub-step. */
  step?: string;
  /** Simultaneous decision (others may act at the same time). */
  simultaneous: boolean;
}

/** Who must act now, and what kind of decision it is. Empty when the game is over. */
export function getPendingDecisions(state: GameState): Decision[] {
  if (state.awaitingEndTurn) return [{ player: state.awaitingEndTurn, kind: 'endTurn', simultaneous: false }];
  switch (state.phase) {
    case 'setup_restaurants':
      return state.setup && state.setup.queue.length ? [{ player: state.setup.queue[0], kind: 'placeInitialRestaurant', simultaneous: false }] : [];
    case 'setup_reserve':
      return state.waitingFor.map((p) => ({ player: p, kind: 'chooseReserve', simultaneous: true }));
    case 'restructuring':
      return state.waitingFor.map((p) => ({ player: p, kind: 'submitStructure', simultaneous: true }));
    case 'order_of_business':
      return state.orderQueue.length ? [{ player: state.orderQueue[0], kind: 'chooseTurnOrder', simultaneous: false }] : [];
    case 'working':
      return state.working ? [{ player: state.working.player, kind: 'working', step: state.working.step, simultaneous: false }] : [];
    case 'payday':
      return state.waitingFor.map((p) => ({ player: p, kind: 'payday', simultaneous: true }));
    case 'cleanup':
      return state.waitingFor.map((p) => ({ player: p, kind: 'freezer', simultaneous: true }));
    default:
      return [];
  }
}

export interface ApplyResult {
  state: GameState;
  /** Events produced by this action (also appended to state.log). */
  events: GameEvent[];
}

/**
 * Apply an action to a game. Pure: the input state is never modified.
 * Throws IllegalActionError when the action is not legal now.
 */
export function applyAction(state: GameState, action: Action): ApplyResult {
  const next: GameState = structuredClone(state);
  const before = next.log.length;
  dispatch(next, action);
  return { state: next, events: next.log.slice(before) };
}

/** Like applyAction, but returns an error instead of throwing. */
export function tryApplyAction(state: GameState, action: Action): ({ ok: true } & ApplyResult) | { ok: false; error: string } {
  try {
    return { ok: true, ...applyAction(state, action) };
  } catch (e) {
    if (e instanceof IllegalActionError) return { ok: false, error: e.message };
    throw e;
  }
}

function finishInitialRestaurant(state: GameState): void {
  const s = state.setup!;
  s.queue.shift();
  if (!s.queue.length && s.round === 1 && s.passed.length) {
    s.round = 2;
    s.queue = state.turnOrder.filter((id) => s.passed.includes(id));
  }
  if (!s.queue.length) {
    state.setup = null;
    if (state.variant === 'standard') {
      state.phase = 'setup_reserve';
      state.waitingFor = state.players.map((x) => x.id);
    } else startTurn(state);
  }
}

const WORKING_ACTIONS: Action['type'][] = [
  'recruit', 'train', 'placeCampaign', 'produce', 'errand', 'drive', 'fly', 'placeHouse', 'addGarden', 'placeRestaurant', 'moveRestaurant', 'endStep',
];

function dispatch(state: GameState, a: Action): void {
  check(state.phase !== 'game_over', 'The game is over');
  const p = getPlayer(state, a.player);
  const pending = getPendingDecisions(state);
  check(pending.some((d) => d.player === a.player), `It is not ${p.name}'s turn to act`);
  if (WORKING_ACTIONS.includes(a.type)) check(state.phase === 'working' && state.working?.player === p.id, 'Not your working phase');
  if (state.awaitingEndTurn) check(a.type === 'endTurn', 'End your turn, or undo your choice, first');

  switch (a.type) {
    // ------------------------------------------------ setup
    case 'placeInitialRestaurant':
    case 'passInitialRestaurant': {
      check(state.phase === 'setup_restaurants', 'Not placing starting restaurants now');
      const s = state.setup!;
      if (a.type === 'passInitialRestaurant') {
        check(s.round === 1, 'In the second round you must place your restaurant');
        s.passed.push(p.id);
        log(state, { type: 'passInitialRestaurant', player: p.id });
      } else {
        const err = restaurantPlacementError(state, a.topLeft, a.entrance, { initial: true });
        if (err) fail(err);
        putRestaurant(state, { id: nextRestaurantId(state, p), owner: p.id, topLeft: a.topLeft, entrance: a.entrance, status: 'open' });
        p.restaurantsLeft--;
        s.placed.push(p.id);
        log(state, { type: 'placeInitialRestaurant', player: p.id, topLeft: a.topLeft, entrance: a.entrance });
      }
      state.awaitingEndTurn = p.id;
      return;
    }
    case 'endTurn': {
      if (state.awaitingEndTurn === p.id) {
        state.awaitingEndTurn = null;
        log(state, { type: 'endTurn', player: p.id });
        if (state.phase === 'order_of_business') return finishOrderChoice(state);
        return finishInitialRestaurant(state);
      }
      check(state.phase === 'working' && state.working?.player === p.id, 'Nothing to end');
      const w = state.working;
      for (let i = WORKING_STEPS.indexOf(w.step); i < WORKING_STEPS.length; i++) leaveStep(state, WORKING_STEPS[i]);
      log(state, { type: 'workingEnd', player: p.id });
      finishWorkingFor(state);
      return;
    }
    case 'chooseReserve': {
      check(state.phase === 'setup_reserve', 'Not choosing reserve cards now');
      const values = moduleOn(state.content, 'reserve_prices') ? RESERVE_PRICE_CARDS : RESERVE_CARDS.map((r) => r.value);
      check(values.includes(a.value), `Choose one of your reserve cards (${values.map((v) => '$' + v).join(', ')})`);
      p.reserve = a.value;
      state.waitingFor = state.waitingFor.filter((x) => x !== p.id);
      log(state, { type: 'chooseReserve', player: p.id });
      if (!state.waitingFor.length) startTurn(state);
      return;
    }

    // ------------------------------------------------ phase 1
    case 'submitStructure': {
      check(state.phase === 'restructuring', 'Not restructuring now');
      const err = structureError(p, a.structure);
      if (err) fail(err);
      p.pendingStructure = a.structure.map((s) => ({ cardId: s.cardId, parent: s.parent }));
      state.waitingFor = state.waitingFor.filter((x) => x !== p.id);
      log(state, { type: 'structureSubmitted', player: p.id });
      if (!state.waitingFor.length) revealStructures(state);
      return;
    }

    // ------------------------------------------------ phase 2
    case 'chooseTurnOrder': {
      check(state.phase === 'order_of_business', 'Not choosing turn order now');
      check(Number.isInteger(a.position) && a.position >= 0 && a.position < state.orderChoices.length, 'No such position');
      check(state.orderChoices[a.position] === null, 'That position is taken');
      recordOrderChoice(state, p.id, a.position);
      state.awaitingEndTurn = p.id;
      return;
    }

    // ------------------------------------------------ phase 3
    case 'recruit':
      return doRecruit(state, p, a.employee);
    case 'train':
      return doTrain(state, p, a.cardId, a.path, a.trainerIds);
    case 'placeCampaign':
      return doPlaceCampaign(state, p, a);
    case 'produce':
      return doProduce(state, p, a.cardId, a.food);
    case 'errand':
      return doErrand(state, p, a.cardId, a.drink);
    case 'drive':
      return doDrive(state, p, a.cardId, a.route);
    case 'fly':
      return doFly(state, p, a.cardId, a.tiles);
    case 'placeHouse':
      return doPlaceHouse(state, p, a.cardId, a.topLeft, a.vertical, a.gardenFirst);
    case 'addGarden':
      return doAddGarden(state, p, a.cardId, a.houseId, a.side);
    case 'placeRestaurant':
      return doPlaceRestaurant(state, p, a.cardId, a.topLeft, a.entrance);
    case 'moveRestaurant':
      return doMoveRestaurant(state, p, a.cardId, a.restaurantId, a.topLeft, a.entrance);
    case 'endStep': {
      check(state.phase === 'working' && state.working, 'Not in the working phase');
      const w = state.working;
      leaveStep(state, w.step);
      const i = WORKING_STEPS.indexOf(w.step);
      if (i + 1 < WORKING_STEPS.length) {
        w.step = WORKING_STEPS[i + 1];
        log(state, { type: 'step', player: p.id, step: w.step });
      } else {
        log(state, { type: 'workingEnd', player: p.id });
        finishWorkingFor(state);
      }
      return;
    }

    // ------------------------------------------------ phase 5
    case 'payday': {
      check(state.phase === 'payday', 'Not payday');
      const err = paydayError(state, p, a.fire);
      if (err) fail(err);
      resolvePayday(state, p, a.fire);
      log(state, { type: 'paydayDone', player: p.id, fired: a.fire.length });
      state.waitingFor = state.waitingFor.filter((x) => x !== p.id);
      if (!state.waitingFor.length) startMarketing(state);
      return;
    }

    // ------------------------------------------------ phase 7
    case 'freezer': {
      check(state.phase === 'cleanup', 'Not cleaning up');
      check(canFreeze(state, p), 'You have no freezer');
      let kept = 0;
      for (const g of GOODS) {
        const n = a.keep[g] ?? 0;
        check(Number.isInteger(n) && n >= 0 && n <= p.goods[g], `You cannot keep ${n} ${g}`);
        kept += n;
      }
      check(kept <= FREEZER_CAPACITY, `The freezer holds ${FREEZER_CAPACITY}`);
      const discarded = totalGoods(p.goods) - kept;
      for (const g of GOODS) p.goods[g] = a.keep[g] ?? 0;
      log(state, { type: 'freezer', player: p.id, kept: { ...p.goods }, discarded });
      state.waitingFor = state.waitingFor.filter((x) => x !== p.id);
      if (!state.waitingFor.length) endTurn(state);
      return;
    }
  }
}
