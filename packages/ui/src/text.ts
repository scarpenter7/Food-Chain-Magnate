// Words: card text (written from the engine's data, in our own words), keyword definitions, phase
// names and log lines.

import { EMPLOYEES, MILESTONES, trainingPaths } from '../../engine/src/index.js';
import type { EmployeeType, GameEvent, GameState, Good, MilestoneId, Phase, WorkingStep } from '../../engine/src/index.js';

export const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const empName = (t: EmployeeType) => EMPLOYEES[t].name;

const FOOD_WORD: Record<string, string> = { burger: 'burger', pizza: 'pizza' };
export const goodWord = (g: Good, n = 1) => (n === 1 ? g : g === 'pizza' ? 'pizzas' : g === 'lemonade' || g === 'soda' || g === 'beer' ? g : g + 's');

/** One-line summary for the card face. */
export function cardLine(t: EmployeeType): string {
  const d = EMPLOYEES[t];
  if (d.role === 'ceo') return `Boss. ${d.slots} slots; hires 1`;
  if (d.slots) return `Manager, ${d.slots} slots`;
  if (d.recruits) return `Hires ${d.recruits}`;
  if (d.trains) return `Trains ${d.trains} step${d.trains > 1 ? 's' : ''}`;
  if (d.produces) return `Makes ${d.produces.amount} ${d.produces.food === 'choice' ? 'burgers or pizzas' : d.produces.food + (d.produces.amount > 1 ? 's' : '')}`;
  if (d.buyer) return d.buyer.kind === 'errand' ? 'Fetches 1 drink' : `${d.buyer.kind === 'zeppelin' ? 'Flies' : 'Drives'} ${d.buyer.range}, ${d.buyer.perSource} per source`;
  if (d.marketing) return `${d.marketing.types.map(cap).join(', ')}; up to ${d.marketing.maxDuration} turns`;
  if (d.priceModifier) return `Unit price ${d.priceModifier > 0 ? '+' : '−'}$${Math.abs(d.priceModifier)}`;
  switch (t) {
    case 'waitress': return 'Tips at dinner; wins ties';
    case 'new_business_developer': return 'Builds a house or garden';
    case 'local_manager': return 'Opens a restaurant 3 away by road';
    case 'regional_manager': return 'Opens or moves a restaurant';
    case 'cfo': return '+50% of dinner income';
    case 'fry_chef': return '+$10 per house served';
    case 'mass_marketeer': return 'Extra marketing round';
    default: return d.starRank ? 'Picks turn order first' : '';
  }
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Full rules text for a tooltip, as a list of lines (may contain keyword markup). */
export function cardText(t: EmployeeType): string[] {
  const d = EMPLOYEES[t];
  const out: string[] = [];
  if (d.role === 'ceo') out.push(`Always at work. Has the CEO's <span class="kw" data-kw="slots">slots</span> (3 at the start) and hires 1 person per turn.`);
  else if (d.slots) out.push(`Manager with <span class="kw" data-kw="slots">${d.slots} slots</span>: up to ${d.slots} people can work under them. Managers report straight to the CEO.`);
  if (d.recruits && d.role !== 'ceo') out.push(`Hires ${d.recruits} entry-level ${d.recruits > 1 ? 'people' : 'person'} per turn.`);
  if (d.trains) out.push(`Trains people on the <span class="kw" data-kw="beach">beach</span>: ${d.trains} training step${d.trains > 1 ? 's' : ''} per turn.`);
  if (d.produces) out.push(`Makes ${d.produces.amount} ${d.produces.food === 'choice' ? 'burgers or pizzas (pick one)' : d.produces.food + 's'} each turn.`);
  if (d.buyer?.kind === 'errand') out.push('Fetches 1 drink of any kind from the store. No route needed.');
  if (d.buyer?.kind === 'road') out.push(`Drives up to ${d.buyer.range} tiles along roads from your restaurant (<span class="kw" data-kw="range">range</span>) and takes ${d.buyer.perSource} drinks from every drink source passed.`);
  if (d.buyer?.kind === 'zeppelin') out.push(`Flies over up to ${d.buyer.range} tiles, ignoring roads, and takes ${d.buyer.perSource} drinks from every source on them.`);
  if (d.marketing) {
    const range = d.marketing.range === null ? 'anywhere on the map' : `within <span class="kw" data-kw="campaignrange">range ${d.marketing.range}</span> of your restaurants`;
    out.push(`Starts one <span class="kw" data-kw="campaign">campaign</span> (${d.marketing.types.map((x) => `<span class="kw" data-kw="${x}">${x}</span>`).join(', ')}) ${range}, for up to ${d.marketing.maxDuration} turns. Away on the campaign until it ends (<span class="kw" data-kw="busy">busy</span>).`);
  }
  if (d.priceModifier) out.push(`Changes your <span class="kw" data-kw="unitprice">unit price</span> by ${d.priceModifier > 0 ? '+' : '−'}$${Math.abs(d.priceModifier)}.`);
  switch (t) {
    case 'waitress': out.push('Earns a $3 tip at dinnertime. When chains tie for a house, the one with more waitresses wins.'); break;
    case 'new_business_developer': out.push('Places a new house with a <span class="kw" data-kw="garden">garden</span>, or adds a garden to a house.'); break;
    case 'local_manager': out.push('Opens a restaurant within <span class="kw" data-kw="restaurantrange">range 3</span> of one of your open restaurants, counted along the roads connected to it: a road that does not join yours is out of reach, however close it looks. The new restaurant opens next turn. Your restaurants become <span class="kw" data-kw="drivein">drive-ins</span>.'); break;
    case 'regional_manager': out.push('Opens a restaurant anywhere, or moves one of yours. Your restaurants become <span class="kw" data-kw="drivein">drive-ins</span>.'); break;
    case 'cfo': out.push('Adds 50% (rounded up) to your dinnertime income.'); break;
    case 'fry_chef': out.push('Earns $10 for every house you sell to.'); break;
    case 'mass_marketeer': out.push('Every campaign on the map runs one extra time in the marketing phase.'); break;
  }
  if (d.starRank) out.push('Movie star: picks turn order before others, and wins waitress ties (B beats C beats D).');
  out.push(d.salary ? `Paid a <span class="kw" data-kw="salary">salary</span> of $5 every payday.` : 'Entry level: no salary.');
  const next = trainingPaths(t, 1).map((p) => empName(p[0]));
  if (next.length) out.push(`<span class="dim">Trains into: ${next.join(', ')}.</span>`);
  return out;
}

export const KEYWORDS: Record<string, [string, string]> = {
  slots: ['Slots', 'How many people can report to someone. The CEO has 3 at the start (the bank reserve can change that). Fill more than you have and everyone but the CEO ends up on the beach for the turn.'],
  sharedtile: ['Tile already taken', 'This square would do for an entrance, but another chain\'s entrance is already on this map tile. Only for the opening restaurants: two entrances may not share a map tile. Later restaurants may.'],
  beach: ['The beach', 'Cards you own that are not at work this turn. Only people on the beach can be trained.'],
  busy: ['Busy', 'A marketeer running a campaign. They come back to your hand when the campaign ends, and still draw a salary.'],
  salary: ['Salary', '$5 per paid employee every payday, including those on the beach and busy marketeers. Fire people you cannot pay.'],
  unitprice: ['Unit price', '$10 to start, changed by pricing managers and milestones. Houses pay unit price for each item; a garden doubles it.'],
  distance: ['Distance', 'How many tile edges the road crosses between the house and your restaurant entrance.'],
  range: ['Range', 'For buyers: how many tiles they can travel. For marketeers: how far from your restaurant a campaign may start. For a local manager: how far from your restaurant the new one may open. Always counted along roads connected to your restaurant.'],
  restaurantrange: ['Local manager range', 'A local manager may open a restaurant only where the road distance from an entrance of one of your open restaurants is 3 or less, counted like dinnertime distance (tile borders crossed). The road must connect to your restaurant: a dead-end road that joins no road of yours is out of reach. A regional manager may open one anywhere.'],
  drivein: ['Drive-in', 'With a local or regional manager at work, every corner of your restaurants counts as an entrance.'],
  garden: ['Garden', 'A house with a garden pays double and holds up to 5 demand instead of 3.'],
  demand: ['Demand', 'What a house wants to eat or drink. At dinnertime a house buys all of it from one chain that has everything, or nothing.'],
  milestone: ['Milestone', 'A one-off reward for being first to do something. Everyone who does it in the same turn gets it; after that it is gone.'],
  eternal: ['Eternal', 'A campaign that never runs out: its time does not count down, and its marketeer stays busy on it for good. All of a chain\'s campaigns become eternal once it reaches "First billboard placed".'],
  campaign: ['Campaign', 'An advert for one food or drink, started by a marketeer in the Marketing step of 9 to 5. At every Marketing phase (after payday) it puts demand for its item on each house it reaches, then its time runs down by a turn. Campaigns go in the order of their tile numbers, lowest first, which matters when a house is nearly full. While it runs, its marketeer is busy. Demand does not belong to anyone: the houses buy from whichever chain wins them at dinner.'],
  billboard: ['Billboard', 'A campaign on 1 or 2 empty squares next to a road. It reaches the houses touching its sides. Every marketeer can start one.'],
  mailbox: ['Mailbox', 'A campaign on 1 empty square next to a road. It reaches every house in its block: the area closed in by roads around it. Campaign Managers and up.'],
  airplane: ['Airplane', 'A campaign flown along one edge of the map, off the board, covering 1, 3 or 5 rows or columns. It reaches every house in them. Brand Managers and up, any distance from your restaurants.'],
  radio: ['Radio', 'A campaign on 1 empty square next to a road. It reaches every house on its map tile and on the 8 tiles around it, and puts 2 demand on each once its chain has "First radio campaign". Brand Directors only.'],
  campaignrange: ['Campaign range', 'How far from your restaurants a marketeer may put a campaign: the road distance from an entrance of one of your open restaurants to the campaign, counted like dinnertime distance (tile borders crossed). Brand Managers and Brand Directors may place anywhere.'],
  reserve: ['Bank reserve', 'Each chain secretly picks $100, $200 or $300. When the bank runs out, the cards are revealed: the money refills the bank and the most popular card sets CEO slots.'],
  cash: ['Cash', 'Your money. It comes from the bank at dinnertime and goes back at payday. The richest chain when the bank breaks for the second time wins.'],
  bank: ['The bank', 'Pays for every sale. When it runs out the first time, the reserve cards everyone chose are revealed and refill it; the second time, the game ends after that dinner.'],
  stock: ['Stock', 'Food and drinks your chain has made or fetched and not yet sold. Whatever is left is thrown away at cleanup, unless you have a freezer.'],
  comingsoon: ['Coming soon', 'A restaurant just opened by a local manager. It starts trading next turn: houses do not buy from it and distances are not measured from it until then.'],
  score: ['Price + distance', 'A house buys from the chain with the lowest unit price plus distance. Ties go to more waitresses, then turn order.'],
};

export const PHASES: { id: Phase; name: string; short: string }[] = [
  { id: 'restructuring', name: 'Restructuring', short: 'Restructure' },
  { id: 'order_of_business', name: 'Order of business', short: 'Order' },
  { id: 'working', name: 'Working 9 to 5', short: '9 to 5' },
  { id: 'dinnertime', name: 'Dinnertime', short: 'Dinner' },
  { id: 'payday', name: 'Payday', short: 'Payday' },
  { id: 'marketing', name: 'Marketing campaigns', short: 'Marketing' },
  { id: 'cleanup', name: 'Cleanup', short: 'Cleanup' },
];
export const phaseName = (p: Phase) =>
  PHASES.find((x) => x.id === p)?.name ?? ({ setup_restaurants: 'Opening restaurants', setup_reserve: 'Bank reserve', game_over: 'Game over' } as Record<string, string>)[p] ?? p;

export const STEP_NAMES: Record<WorkingStep, string> = {
  recruit: 'Hire', train: 'Train', marketing: 'Marketing', production: 'Food & drinks', houses: 'Houses & gardens', restaurants: 'Restaurants',
};

export const milestoneName = (m: MilestoneId) => MILESTONES[m].name;

/** A log line for an event, or null to leave it out. `who` gives a coloured name for a player id. */
export function logLine(e: GameEvent, who: (id: string) => string, state: GameState): string | null {
  const p = e.player ? who(e.player as string) : '';
  const goodsList = (g: Record<string, number> | undefined) =>
    g ? Object.entries(g).filter(([, n]) => n).map(([k, n]) => `${n} ${goodWord(k as Good, n)}`).join(', ') : '';
  switch (e.type) {
    case 'turnStart': return `<b>Turn ${e.turn}</b> begins.`;
    case 'placeInitialRestaurant': return `${p} opens their first restaurant.`;
    case 'passInitialRestaurant': return `${p} waits to open their first restaurant.`;
    case 'chooseReserve': return `${p} picks a bank reserve card.`;
    case 'overflow': return `${p} filled too many slots: everyone but the CEO goes to the beach.`;
    case 'chooseTurnOrder': return `${p} takes turn order position ${(e.position as number) + 1}.`;
    case 'workingStart': return `${p} goes to work.`;
    case 'recruit': return `${p} hires a ${empName(e.employee as EmployeeType)}${e.phantom ? ' (must be trained now)' : ''}.`;
    case 'train': return `${p} trains a ${empName(e.from as EmployeeType)} into a ${empName(e.to as EmployeeType)}.`;
    case 'campaign': {
      const c = e.campaign as { type: string; good: Good; number: number; remaining: number; eternal: boolean };
      return `${p} starts ${c.type} #${c.number} for ${c.good} (${c.eternal ? 'eternal' : c.remaining + ' turns'}).`;
    }
    case 'produce': return `${p} makes ${e.amount} ${goodWord(e.good as Good, e.amount as number)}.`;
    case 'buy': return `${p} picks up ${goodsList(e.drinks as Record<string, number>) || 'nothing'}.`;
    case 'placeHouse': return `${p} builds house ${e.number} with a garden.`;
    case 'addGarden': return `${p} adds a garden to a house.`;
    case 'placeRestaurant': return `${p} opens a new restaurant (coming soon).`;
    case 'moveRestaurant': return `${p} moves a restaurant.`;
    case 'milestone': return `${p} reaches a milestone: <b>${esc(milestoneName(e.milestone as MilestoneId))}</b>.`;
    case 'milestoneExpired': return `Milestone gone: ${esc(milestoneName(e.milestone as MilestoneId))}.`;
    case 'gainCard': return `${p} gains a ${empName(e.employee as EmployeeType)}.`;
    case 'sale': return `House ${e.number}: ${p} sells ${goodsList(e.goods as Record<string, number>)} for <b>$${e.income}</b>.`;
    case 'noSale': return `House ${e.number} finds no chain that has everything.`;
    case 'income':
      if (e.reason === 'sale') return null;
      return `${p} earns $${e.amount} (${e.reason === 'waitresses' ? 'tips' : e.reason === 'cfo' ? 'CFO' : e.reason}).`;
    case 'payment': return `${p} pays $${e.amount}${e.reason === 'salaries' ? ' in salaries' : ''}.`;
    case 'fire': return `${p} lets a ${empName(e.employee as EmployeeType)} go.`;
    case 'marketing': {
      const placed = (e.placed as { house: number; tokens: number }[]) ?? [];
      if (!placed.length) return null;
      return `Campaign #${e.campaign} (${p}) adds ${e.good} demand to ${placed.length} house${placed.length > 1 ? 's' : ''}.`;
    }
    case 'campaignEnded': return `Campaign #${e.campaign} ends; the marketeer comes back to ${p}.`;
    case 'discard': return `${p} throws away ${goodsList(e.goods as Record<string, number>)}.`;
    case 'freezer': return `${p} keeps some stock in the freezer.`;
    case 'bankBreak': return `<b>The bank breaks</b> (${e.count === 1 ? 'first time' : 'second time: the game ends'}).`;
    case 'reserveRevealed': return `Reserve cards revealed: $${e.bankAdded} added to the bank${e.ceoSlots ? `; CEOs get ${e.ceoSlots} slots` : ''}.`;
    case 'bankrupt': return `${p} goes bankrupt.`;
    case 'phantomLost': return `${p} loses an untrained hire.`;
    case 'gameOver': return `<b>Game over.</b>`;
    default: return null;
  }
}

/** What happens in each phase of a turn, for the phase tips. */
export const PHASE_HELP: Record<string, string> = {
  restructuring: 'Everyone chooses, in secret, who works this turn and who reports to whom. The rest wait on the <span class="kw" data-kw="beach">beach</span>.',
  order_of_business: 'The chain with the most open <span class="kw" data-kw="slots">slots</span> picks its place in the turn order first.',
  working: 'In turn order, each chain uses its staff, step by step: hire, train, start campaigns, make food and fetch drinks, build houses and gardens, open restaurants.',
  dinnertime: 'Each house with <span class="kw" data-kw="demand">demand</span> buys from the chain with the lowest <span class="kw" data-kw="score">price plus distance</span> that has everything it wants. The bank pays.',
  payday: 'Every chain pays a <span class="kw" data-kw="salary">salary</span> for each paid employee, or fires people it cannot pay.',
  marketing: 'Every campaign places demand on the houses it reaches; then its time runs down.',
  cleanup: 'Unsold <span class="kw" data-kw="stock">stock</span> is thrown away (except what a freezer keeps) and everyone takes their staff back.',
};

/** A term's definition with the other game terms in it highlighted, so they can be followed (one layer each). */
export function kwify(text: string, self = ''): string {
  // pieces: plain text (even) and terms already highlighted (odd), so a term is never found inside another
  let parts = [esc(text)];
  for (const [key, [name]] of Object.entries(KEYWORDS)) {
    if (key === self) continue;
    const word = name.replace(/^The /, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b(${word})\\b`, 'i');
    for (let i = 0; i < parts.length; i += 2) {
      const m = re.exec(parts[i]);
      if (!m) continue;
      parts = [...parts.slice(0, i), parts[i].slice(0, m.index), `<span class="kw" data-kw="${key}">${m[1]}</span>`, parts[i].slice(m.index + m[1].length), ...parts.slice(i + 1)];
      break;
    }
  }
  return parts.join('');
}
