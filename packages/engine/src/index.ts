export * from './types.js';
export type { Action, ActionType, BoardPlacement } from './actions.js';
export { createGame } from './setup.js';
export { applyAction, tryApplyAction, getPendingDecisions } from './engine.js';
export type { Decision, ApplyResult } from './engine.js';
export {
  getLegalActions,
  restaurantPlacements,
  initialPlacementsBlockedByTile,
  suggestStructures,
  trainingPaths,
  campaignPlacements,
  enumerateRoutes,
  enumerateFlights,
  paydayOptions,
  whyCardCannotAct,
  buyersWithoutDrinks,
  stepOfCard,
} from './legal.js';
export { getPlayerView } from './view.js';
export { IllegalActionError, unitPrice, salaryDue, atWork, forecastBankBreak } from './state.js';
export type { BankBreakForecast } from './state.js';
export { openSlots, structureError, structureOverflows, rankChainsForHouse, housesReached, forecastDinnertime, forecastDinnerEvents, forecastContests, forecastPayday, nearestRestaurants } from './phases.js';
export type { DinnerForecast, ContestForecast, PaydayForecast, NearestRestaurant } from './phases.js';
export { EMPLOYEES, initialSupply, limitedCopies } from './data/employees.js';
export type { EmployeeDef, EmployeeRole } from './data/employees.js';
export { MILESTONES, MILESTONE_IDS } from './data/milestones.js';
export { MARKETING_TILES, PLAYER_COUNT_SETUP, RESERVE_CARDS } from './data/components.js';
export { TILES, rotateRows } from './data/tiles.js';
export { EXPANSION_MODULES, EXPANSION_PRESETS, BASE_GAME, presetContent, validateContent, moduleOn } from './data/expansion.js';
export { buildMap, tileOf, entranceCells } from './map.js';
export { renderAscii } from './debug.js';

// Helpers for AI players and UIs that need to reason about the board the way the rules do.
export { playerEntrances, milestoneBonus, hasMilestone, hasDriveIn, cfoActive, waitressPay, countAtWork } from './state.js';
export { paydayError, canFreeze, activePlayers } from './phases.js';
export { roadDistances, costInto, houseSquares, blockOf, distanceBetween } from './map.js';
export {
  campaignCells,
  availableCampaignNumbers,
  recruitCapacity,
  buyerRange,
  buyerPerSource,
  checkRoute,
  checkFlight,
  validTrainingPath,
  restaurantPlacementError,
  placeHouseError,
  newHouseCells,
  campaignPlacementError,
  ACTION_STEP,
  stepOfAction,
} from './working.js';
export { marketingTile, SALARY, FREEZER_CAPACITY, BASE_UNIT_PRICE, HOUSE_DEMAND_LIMIT, GARDEN_HOUSE_DEMAND_LIMIT } from './data/components.js';
export { isManager, trainsInto } from './data/employees.js';
export { trainingActions, greedyFreezer } from './legal.js';

// Undo of moves that reveal no new information.
export { newUndoLog, recordMove, canUndo, undoMove, revealsInformation, endsTurn } from './undo.js';
export type { UndoLog, UndoMove, UndoOptions, UndoResult } from './undo.js';
export { rebuildHistory } from './history.js';
export type { RebuiltHistory } from './history.js';
