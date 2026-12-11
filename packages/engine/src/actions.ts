import type { AirplanePlacement, Corner, Drink, EmployeeType, Food, Good, GoodCounts, PlayerId, Pos, Side, StructureSlot, TilePos } from './types.js';

/** Placement of a board campaign tile: top-left square and whether it is turned 90 degrees. */
export interface BoardPlacement {
  topLeft: Pos;
  rotated: boolean;
}

export type Action =
  // ---- setup
  | { type: 'placeInitialRestaurant'; player: PlayerId; topLeft: Pos; entrance: Corner }
  | { type: 'passInitialRestaurant'; player: PlayerId }
  | { type: 'chooseReserve'; player: PlayerId; value: number }
  // ---- phase 1
  | { type: 'submitStructure'; player: PlayerId; structure: StructureSlot[] }
  // ---- phase 2
  | { type: 'chooseTurnOrder'; player: PlayerId; position: number }
  // ---- phase 3 (working 9-5)
  | { type: 'recruit'; player: PlayerId; employee: EmployeeType }
  | { type: 'train'; player: PlayerId; cardId: string; path: EmployeeType[]; trainerIds: string[] }
  | {
      type: 'placeCampaign';
      player: PlayerId;
      marketeerId: string;
      campaignNumber: number;
      good: Good;
      duration: number;
      board?: BoardPlacement;
      airplane?: AirplanePlacement;
    }
  | { type: 'produce'; player: PlayerId; cardId: string; food?: Food }
  | { type: 'errand'; player: PlayerId; cardId: string; drink: Drink }
  | { type: 'drive'; player: PlayerId; cardId: string; route: Pos[] }
  | { type: 'fly'; player: PlayerId; cardId: string; tiles: TilePos[] }
  | { type: 'placeHouse'; player: PlayerId; cardId: string; topLeft: Pos; vertical: boolean; gardenFirst: boolean }
  | { type: 'addGarden'; player: PlayerId; cardId: string; houseId: number; side: Side }
  | { type: 'placeRestaurant'; player: PlayerId; cardId: string; topLeft: Pos; entrance: Corner }
  | { type: 'moveRestaurant'; player: PlayerId; cardId: string; restaurantId: string; topLeft: Pos; entrance: Corner }
  | { type: 'endStep'; player: PlayerId }
  /**
   * End your turn and pass play on. Needed after choosing a starting restaurant or a turn-order spot.
   * In the working phase it ends all remaining steps at once (ending the last step does the same).
   */
  | { type: 'endTurn'; player: PlayerId }
  // ---- phase 5
  | { type: 'payday'; player: PlayerId; fire: string[] }
  // ---- phase 7
  | { type: 'freezer'; player: PlayerId; keep: Partial<GoodCounts> };

export type ActionType = Action['type'];
