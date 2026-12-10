import type { CampaignType, EmployeeType, Food } from '../types.js';

/**
 * Employee card data for the base game (222 cards).
 *
 * Card counts and the "1x" markers come from the published card list.
 * 1x cards: only 1 copy is used with 2-3 players, 2 with 4 players, 3 with 5 players.
 *
 * Career paths (trainsInto): marketeers, kitchen staff and buyers have their own tracks;
 * every other non-entry employee is trained from a manager (black card). The arrows below
 * follow the rulebook's employee menu, where each card sits one column to the right of the
 * manager it is trained from. See docs/RULES_DECISIONS.md.
 */
export type EmployeeRole =
  | 'ceo'
  | 'manager'
  | 'waitress'
  | 'new_business_developer'
  | 'restaurant_manager'
  | 'cfo'
  | 'pricing'
  | 'recruiter'
  | 'trainer'
  | 'buyer'
  | 'marketeer'
  | 'kitchen';

export interface EmployeeDef {
  type: EmployeeType;
  name: string;
  role: EmployeeRole;
  entryLevel: boolean;
  salary: boolean;
  count: number;
  /** "1x" card: copies used depend on player count. */
  limited: boolean;
  trainsInto: EmployeeType[];
  /** Manager slots (managers and CEO). */
  slots?: number;
  /** Recruit actions. */
  recruits?: number;
  /** Training steps. */
  trains?: number;
  /** Kitchen output. */
  produces?: { food: Food | 'choice'; amount: number };
  /** Buyers. */
  buyer?: { kind: 'errand' | 'road' | 'zeppelin'; range: number; perSource: number };
  /** Marketeers. */
  marketing?: { types: CampaignType[]; range: number | null; maxDuration: number };
  /** Unit price modifier. */
  priceModifier?: number;
}

const E = (d: EmployeeDef) => d;

export const EMPLOYEES: Record<EmployeeType, EmployeeDef> = {
  ceo: E({ type: 'ceo', name: 'CEO', role: 'ceo', entryLevel: false, salary: false, count: 0, limited: false, trainsInto: [], slots: 3, recruits: 1 }),

  // Management (black cards)
  management_trainee: E({ type: 'management_trainee', name: 'Management Trainee', role: 'manager', entryLevel: true, salary: false, count: 18, limited: false, slots: 2,
    trainsInto: ['junior_vice_president', 'new_business_developer', 'luxuries_manager'] }),
  junior_vice_president: E({ type: 'junior_vice_president', name: 'Junior Vice President', role: 'manager', entryLevel: false, salary: true, count: 12, limited: false, slots: 3,
    trainsInto: ['vice_president', 'local_manager', 'discount_manager', 'recruiting_manager', 'coach'] }),
  vice_president: E({ type: 'vice_president', name: 'Vice President', role: 'manager', entryLevel: false, salary: true, count: 6, limited: false, slots: 4,
    trainsInto: ['senior_vice_president', 'regional_manager'] }),
  senior_vice_president: E({ type: 'senior_vice_president', name: 'Senior Vice President', role: 'manager', entryLevel: false, salary: true, count: 6, limited: false, slots: 6,
    trainsInto: ['executive_vice_president', 'cfo', 'hr_director', 'guru'] }),
  executive_vice_president: E({ type: 'executive_vice_president', name: 'Executive Vice President', role: 'manager', entryLevel: false, salary: true, count: 3, limited: true, slots: 10, trainsInto: [] }),

  // Income / expansion
  waitress: E({ type: 'waitress', name: 'Waitress', role: 'waitress', entryLevel: true, salary: false, count: 12, limited: false, trainsInto: [] }),
  new_business_developer: E({ type: 'new_business_developer', name: 'New Business Developer', role: 'new_business_developer', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: [] }),
  local_manager: E({ type: 'local_manager', name: 'Local Manager', role: 'restaurant_manager', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: [] }),
  regional_manager: E({ type: 'regional_manager', name: 'Regional Manager', role: 'restaurant_manager', entryLevel: false, salary: true, count: 3, limited: true, trainsInto: [] }),
  cfo: E({ type: 'cfo', name: 'CFO', role: 'cfo', entryLevel: false, salary: true, count: 3, limited: true, trainsInto: [] }),

  // Pricing
  pricing_manager: E({ type: 'pricing_manager', name: 'Pricing Manager', role: 'pricing', entryLevel: true, salary: false, count: 12, limited: false, trainsInto: [], priceModifier: -1 }),
  discount_manager: E({ type: 'discount_manager', name: 'Discount Manager', role: 'pricing', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: [], priceModifier: -3 }),
  luxuries_manager: E({ type: 'luxuries_manager', name: 'Luxuries Manager', role: 'pricing', entryLevel: false, salary: true, count: 3, limited: true, trainsInto: [], priceModifier: 10 }),

  // Recruiting
  recruiting_girl: E({ type: 'recruiting_girl', name: 'Recruiting Girl', role: 'recruiter', entryLevel: true, salary: false, count: 12, limited: false, trainsInto: [], recruits: 1 }),
  recruiting_manager: E({ type: 'recruiting_manager', name: 'Recruiting Manager', role: 'recruiter', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: [], recruits: 2 }),
  hr_director: E({ type: 'hr_director', name: 'HR Director', role: 'recruiter', entryLevel: false, salary: true, count: 3, limited: true, trainsInto: [], recruits: 4 }),

  // Training
  trainer: E({ type: 'trainer', name: 'Trainer', role: 'trainer', entryLevel: true, salary: false, count: 12, limited: false, trainsInto: [], trains: 1 }),
  coach: E({ type: 'coach', name: 'Coach', role: 'trainer', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: [], trains: 2 }),
  guru: E({ type: 'guru', name: 'Guru', role: 'trainer', entryLevel: false, salary: true, count: 3, limited: true, trainsInto: [], trains: 3 }),

  // Buyers
  errand_boy: E({ type: 'errand_boy', name: 'Errand Boy', role: 'buyer', entryLevel: true, salary: false, count: 12, limited: false, trainsInto: ['cart_operator'],
    buyer: { kind: 'errand', range: 0, perSource: 1 } }),
  cart_operator: E({ type: 'cart_operator', name: 'Cart Operator', role: 'buyer', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: ['truck_driver'],
    buyer: { kind: 'road', range: 2, perSource: 2 } }),
  truck_driver: E({ type: 'truck_driver', name: 'Truck Driver', role: 'buyer', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: ['zeppelin_pilot'],
    buyer: { kind: 'road', range: 3, perSource: 3 } }),
  zeppelin_pilot: E({ type: 'zeppelin_pilot', name: 'Zeppelin Pilot', role: 'buyer', entryLevel: false, salary: true, count: 3, limited: true, trainsInto: [],
    buyer: { kind: 'zeppelin', range: 4, perSource: 2 } }),

  // Marketing
  marketing_trainee: E({ type: 'marketing_trainee', name: 'Marketing Trainee', role: 'marketeer', entryLevel: true, salary: false, count: 12, limited: false, trainsInto: ['campaign_manager'],
    marketing: { types: ['billboard'], range: 2, maxDuration: 2 } }),
  campaign_manager: E({ type: 'campaign_manager', name: 'Campaign Manager', role: 'marketeer', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: ['brand_manager'],
    marketing: { types: ['billboard', 'mailbox'], range: 3, maxDuration: 3 } }),
  brand_manager: E({ type: 'brand_manager', name: 'Brand Manager', role: 'marketeer', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: ['brand_director'],
    marketing: { types: ['billboard', 'mailbox', 'airplane'], range: null, maxDuration: 4 } }),
  brand_director: E({ type: 'brand_director', name: 'Brand Director', role: 'marketeer', entryLevel: false, salary: true, count: 3, limited: true, trainsInto: [],
    marketing: { types: ['billboard', 'mailbox', 'airplane', 'radio'], range: null, maxDuration: 5 } }),

  // Kitchen
  kitchen_trainee: E({ type: 'kitchen_trainee', name: 'Kitchen Trainee', role: 'kitchen', entryLevel: true, salary: false, count: 12, limited: false, trainsInto: ['burger_cook', 'pizza_cook'],
    produces: { food: 'choice', amount: 1 } }),
  burger_cook: E({ type: 'burger_cook', name: 'Burger Cook', role: 'kitchen', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: ['burger_chef'],
    produces: { food: 'burger', amount: 3 } }),
  burger_chef: E({ type: 'burger_chef', name: 'Burger Chef', role: 'kitchen', entryLevel: false, salary: true, count: 3, limited: true, trainsInto: [],
    produces: { food: 'burger', amount: 8 } }),
  pizza_cook: E({ type: 'pizza_cook', name: 'Pizza Cook', role: 'kitchen', entryLevel: false, salary: true, count: 6, limited: false, trainsInto: ['pizza_chef'],
    produces: { food: 'pizza', amount: 3 } }),
  pizza_chef: E({ type: 'pizza_chef', name: 'Pizza Chef', role: 'kitchen', entryLevel: false, salary: true, count: 3, limited: true, trainsInto: [],
    produces: { food: 'pizza', amount: 8 } }),
};

export const EMPLOYEE_TYPES = Object.keys(EMPLOYEES).filter((t) => t !== 'ceo') as EmployeeType[];

export function isManager(t: EmployeeType): boolean {
  return EMPLOYEES[t].role === 'manager';
}

/** Copies of a "1x" card used for a player count. */
export function limitedCopies(playerCount: number): number {
  if (playerCount <= 3) return 1;
  if (playerCount === 4) return 2;
  return 3;
}

export function initialSupply(playerCount: number): Record<EmployeeType, number> {
  const s = {} as Record<EmployeeType, number>;
  for (const t of Object.keys(EMPLOYEES) as EmployeeType[]) {
    const d = EMPLOYEES[t];
    s[t] = d.limited ? Math.min(d.count, limitedCopies(playerCount)) : d.count;
  }
  s.ceo = 0;
  return s;
}

/** Marketeers whose salary is waived by the "First billboard placed" milestone. */
export const SALARIED_MARKETEERS: EmployeeType[] = ['campaign_manager', 'brand_manager', 'brand_director'];
