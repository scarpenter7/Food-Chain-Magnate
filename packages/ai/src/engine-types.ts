// Engine types the bots use, in one place.
import type { rankChainsForHouse } from '../../engine/src/index.js';

export type {
  Action,
  Card,
  Corner,
  Decision,
  Drink,
  EmployeeType,
  Food,
  GameState,
  Good,
  GoodCounts,
  House,
  MilestoneId,
  PlayerState,
  Pos,
  StructureSlot,
} from '../../engine/src/index.js';

export type SaleCandidate = ReturnType<typeof rankChainsForHouse>[number];
