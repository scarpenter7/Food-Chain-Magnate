import type { ContentOptions } from '../types.js';

/**
 * "The Ketchup Mechanism & Other Ideas" expansion. Each module can be switched on alone or
 * combined with others. `implemented` says whether the engine plays the module yet: asking for
 * a module that is not implemented fails loudly instead of silently playing the base rules.
 */
export interface ExpansionModuleDef {
  id: string;
  name: string;
  summary: string;
  /** Modules that must also be on. */
  requires?: string[];
  /** Modules that cannot be combined with this one. */
  excludes?: string[];
  implemented: boolean;
}

export const EXPANSION_MODULES: ExpansionModuleDef[] = [
  { id: 'new_districts', name: 'New Districts', summary: 'Extra map tiles: apartments (double demand, no limit), a three-lemonade tile, house 25 with a garden.', implemented: false },
  { id: 'lobbyists', name: 'Lobbyists', summary: 'Lobbyists build roads and parks; parks double (garden: triple) the price paid by adjacent houses.', implemented: false },
  { id: 'new_milestones', name: 'New Milestones', summary: 'Replaces the base milestones with a new set triggered by using cards.', excludes: ['hard_choices'], implemented: false },
  { id: 'coffee', name: 'Coffee', summary: 'Baristas and coffee shops; houses buy coffee at stops along their route.', implemented: false },
  { id: 'kimchi', name: 'Kimchi', summary: 'Kimchi masters make kimchi in cleanup; houses prefer chains that add a kimchi.', implemented: false },
  { id: 'sushi', name: 'Sushi', summary: 'Houses with gardens prefer a full sushi order.', implemented: false },
  { id: 'noodles', name: 'Noodles', summary: 'Houses that find no matching restaurant accept noodles instead.', implemented: false },
  { id: 'ketchup', name: 'Ketchup', summary: 'When a rival sells to your demand you get -1 on price+distance from then on.', implemented: false },
  { id: 'fry_chefs', name: 'Fry Chefs', summary: 'Trained from any cook; $10 per house you sell to.', implemented: false },
  { id: 'night_shift_managers', name: 'Night Shift Managers', summary: 'Employees without salary work a second shift.', implemented: false },
  { id: 'mass_marketeers', name: 'Mass Marketeers', summary: 'Each active mass marketeer adds an extra marketing phase for everyone.', implemented: false },
  { id: 'rural_marketeers', name: 'Rural Marketeers', summary: 'Giant billboards around a rural area tile; highway offramps.', implemented: false },
  { id: 'gourmet_food_critics', name: 'Gourmet Food Critics', summary: 'Gourmet guides market to every house with a garden.', implemented: false },
  { id: 'movie_stars', name: 'Movie Stars', summary: 'Waitresses trained into movie stars choose turn order first and win waitress ties.', implemented: false },
  { id: 'reserve_prices', name: 'Reserve Prices', summary: 'New reserve cards set the base unit price at the first bank break.', implemented: false },
  { id: 'hard_choices', name: 'Hard Choices', summary: 'Some base milestones are removed after turn 2 or 3.', excludes: ['new_milestones'], implemented: false },
  { id: 'six_players', name: '6 Players', summary: 'A sixth restaurant chain on a 4x6 map.', requires: ['new_districts'], implemented: false },
];

/** Combinations suggested in the expansion rulebook. */
export const EXPANSION_PRESETS: { id: string; name: string; modules: string[] }[] = [
  { id: 'starter_milestones', name: 'Suggested start: New Milestones', modules: ['new_milestones'] },
  { id: 'starter_coffee', name: 'Suggested start: Coffee', modules: ['coffee'] },
  { id: 'starter_coffee_milestones', name: 'Suggested start: Coffee + New Milestones', modules: ['coffee', 'new_milestones'] },
  { id: 'korean_city', name: 'Korean city', modules: ['new_districts', 'kimchi'] },
  { id: 'nightlife', name: 'Nightlife', modules: ['new_milestones', 'night_shift_managers'] },
  { id: 'sustenance', name: 'Sustenance', modules: ['coffee', 'fry_chefs'] },
  { id: 'upmarket_area', name: 'Upmarket Area', modules: ['new_milestones', 'new_districts', 'gourmet_food_critics', 'sushi'] },
  { id: 'city_builder', name: 'City builder', modules: ['lobbyists', 'new_districts', 'rural_marketeers'] },
  { id: 'asian_fusion', name: 'Asian Fusion', modules: ['sushi', 'kimchi', 'noodles', 'ketchup'] },
  { id: 'first_mover', name: 'First mover', modules: ['hard_choices', 'ketchup', 'movie_stars', 'lobbyists', 'reserve_prices'] },
  { id: 'overtime', name: 'Overtime', modules: ['night_shift_managers', 'mass_marketeers', 'rural_marketeers', 'new_districts', 'noodles', 'reserve_prices'] },
  {
    id: 'henri_lo',
    name: 'Henri Lo menu',
    modules: EXPANSION_MODULES.map((m) => m.id).filter((id) => id !== 'six_players' && id !== 'hard_choices'),
  },
];

export const BASE_GAME: ContentOptions = { expansion: false, modules: [] };

export function moduleDef(id: string): ExpansionModuleDef {
  const m = EXPANSION_MODULES.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown expansion module "${id}"`);
  return m;
}

/** Check a content choice and return a normalised copy. Throws on anything the engine cannot play. */
export function validateContent(content: ContentOptions): ContentOptions {
  const modules = [...new Set(content.modules)];
  if (!content.expansion && modules.length) throw new Error('Expansion modules need content.expansion = true');
  for (const id of modules) {
    const m = moduleDef(id);
    for (const r of m.requires ?? []) if (!modules.includes(r)) throw new Error(`Module "${m.name}" needs "${moduleDef(r).name}"`);
    for (const x of m.excludes ?? []) if (modules.includes(x)) throw new Error(`Module "${m.name}" cannot be combined with "${moduleDef(x).name}"`);
    if (!m.implemented) throw new Error(`Module "${m.name}" is not implemented in the rules engine yet`);
  }
  return { expansion: content.expansion, modules };
}

export function presetContent(presetId: string): ContentOptions {
  const p = EXPANSION_PRESETS.find((x) => x.id === presetId);
  if (!p) throw new Error(`Unknown preset "${presetId}"`);
  return { expansion: true, modules: [...p.modules] };
}

export function moduleOn(content: ContentOptions, id: string): boolean {
  return content.expansion && content.modules.includes(id);
}
