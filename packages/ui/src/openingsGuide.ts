// The "Openings" guide: the common first-turn plans from the strategy guides, with the milestones
// each one goes for, and where every milestone stands in this game. Opened from the top bar.
// Employee and milestone names come from the engine's data, so they always match the game.

import { EMPLOYEES, MILESTONES, MILESTONE_IDS } from '../../engine/src/index.js';
import type { EmployeeType, GameState, MilestoneId } from '../../engine/src/index.js';
import { milestoneBadge } from './art.js';
import { esc } from './text.js';

const emp = (t: EmployeeType) => `<span class="kw" data-tip="emp:${t}">${esc(EMPLOYEES[t].name)}</span>`;
const ms = (m: MilestoneId) => `<span class="ogms" data-tip="ms:${m}">${milestoneBadge(m, 16)}<b>${esc(MILESTONES[m].name)}</b></span>`;

interface Opening {
  id: string;
  name: string;
  first: EmployeeType;
  /** One line under the name. */
  gist: string;
  bestWhen: string;
  reserve: string;
  length: string;
  turns: [string, string][];
  goesFor: { m: MilestoneId; why: string }[];
  misses: string;
  then: string[];
  watch: string;
  source: string;
}

const OPENINGS: Opening[] = [
  {
    id: 'recruiter',
    name: 'Recruiting Girl',
    first: 'recruiting_girl',
    gist: 'Hire fast, claim "hire 3 in one turn" and its two free managers, then react to what the others do.',
    bestWhen: 'Houses sit close together, or you are not sure yet what the others will do. The most flexible opening.',
    reserve: 'Usually $200 (lower or higher also works).',
    length: 'Best in medium and long games.',
    turns: [
      ['Turn 1', `Hire a ${emp('recruiting_girl')}.`],
      ['Turn 2', `Hire a second ${emp('recruiting_girl')} and one useful extra: a ${emp('trainer')} if nobody has one yet, a ${emp('pricing_manager')} if a price war is coming, or a marketeer for drinks, pizza or burgers.`],
      ['Turn 3', `Hire three people (your CEO plus both girls), whatever fits the board, and claim the milestone: two free ${emp('management_trainee')}s.`],
      ['After', `Hire a ${emp('trainer')} the same turn as your first food producer. Start training once a sale is certain (one drink can pay two salaries). Good targets: ${emp('coach')}, ${emp('campaign_manager')}, ${emp('new_business_developer')}.`],
    ],
    goesFor: [
      { m: 'first_hire_3', why: 'the point of the opening: two management trainees for free' },
      { m: 'first_drink_marketed', why: 'or the burger or pizza one: an extra +$5 milestone from your early marketeer' },
      { m: 'first_salary_20', why: 'lets several trainers work on one person; hard to get, but it can turn the game' },
    ],
    misses: 'Usually the very first marketing and training milestones go to faster openings.',
    then: [
      'If someone starts marketing: hire producers for what they advertise, and pricing managers to undercut them.',
      'If someone is slowly training up: train several marketeers and spread demand in one turn, then hire producers for it.',
      'If someone else also opens with a Recruiting Girl: leave company slots empty to act last, or sell a product they cannot make.',
      'Expect a stall when trained rivals arrive with zeppelins and radios: lower prices early to keep them out.',
    ],
    watch: 'Needs you to read the other players every turn.',
    source: 'Strategy guide (My Board Game Guides), Erik Twice',
  },
  {
    id: 'trainer-guru',
    name: 'Trainer: Coach or Guru',
    first: 'trainer',
    gist: 'Train first, sell later: "First to train" pays three salaries every payday while you build a strong staff.',
    bestWhen: 'Early sales look hard on this map. Good for price wars and long games.',
    reserve: 'Almost always $300 (a longer game gives training time to pay off).',
    length: 'Strong in long games, poor if the game ends early.',
    turns: [
      ['Turn 1', `Hire a ${emp('trainer')}.`],
      ['Turn 2', `Hire a ${emp('management_trainee')} and train them straight away into a ${emp('junior_vice_president')}: you are first to train.`],
      ['Turn 3', `Train the Junior VP into a ${emp('coach')} if the others are flooding the board with marketing; if there is time, into a ${emp('vice_president')} instead.`],
      ['Turn 4', `No coach? Take the Vice President on to a ${emp('guru')} (in this game that is two steps, through ${emp('senior_vice_president')}).`],
      ['After', `Use the coach or guru to grow top staff: ${emp('brand_director')} (radio), chefs, ${emp('cfo')}, ${emp('executive_vice_president')}. Train cooks, chefs and ${emp('zeppelin_pilot')}s to meet the demand your marketing makes.`],
    ],
    goesFor: [
      { m: 'first_train', why: '$15 off salaries every payday: your first three paid staff cost nothing' },
      { m: 'first_burger_marketed', why: 'or pizza or drink: the guides strongly recommend taking one +$5 marketing milestone' },
      { m: 'first_burger_produced', why: 'or pizza: a kitchen trainee\'s first food brings a free cook' },
      { m: 'first_radio', why: 'plan for it from the start: radios then place two demand per house' },
    ],
    misses: 'Quite a few early milestones, and "First to pay $20 in salaries" is almost impossible after a Trainer start.',
    then: [
      'Watch the distances between restaurants: a small price cut can hold a whole group of houses.',
      'Get discount managers for the price war, and pay salaries before anything else.',
      'Build small advantages one at a time: you cannot do everything.',
    ],
    watch: 'A fixed route with little room to change course; a fast marketing blitz can get ahead of you.',
    source: 'Strategy guide (My Board Game Guides), Erik Twice',
  },
  {
    id: 'trainer-early',
    name: 'Trainer: early marketing',
    first: 'trainer',
    gist: 'Trainer first, but upgrade a marketeer on turn 2 so money comes in early.',
    bestWhen: 'You expect a short game, or you want income and early milestones from a training start.',
    reserve: '$100 (or $200 to hedge if the others are training): a small reserve keeps the game short.',
    length: 'Good in short games, weaker in long ones.',
    turns: [
      ['Turn 1', `Hire a ${emp('trainer')}.`],
      ['Turn 2', `Hire a ${emp('marketing_trainee')} and train them at once into a ${emp('campaign_manager')}: first to train.`],
      ['Turn 3', `Pick what to sell, hire a producer for it (a ${emp('kitchen_trainee')} or an ${emp('errand_boy')}), and start a mailbox campaign.`],
    ],
    goesFor: [
      { m: 'first_train', why: '$15 off salaries every payday' },
      { m: 'first_pizza_marketed', why: 'or burger or drink: +$5 for every one you sell' },
      { m: 'first_pizza_produced', why: 'or burger: a free cook' },
    ],
    misses: 'The hiring milestones: this line skips the Recruiting Girl, so your company has less room to grow.',
    then: ['Keep the tempo: add producers for the demand you made before rivals undercut you.'],
    watch: 'Slower than the Recruiting Girl opening, and it loses steam in a long game.',
    source: 'Strategy guide (My Board Game Guides)',
  },
  {
    id: 'billboard',
    name: 'Marketing Trainee rush',
    first: 'marketing_trainee',
    gist: 'A billboard on turn 2 and errand boys selling drinks on turn 3: early money and the best early milestones.',
    bestWhen: 'Two houses are close enough that one billboard reaches both. Uncommon: only some maps allow it.',
    reserve: '$100 (a short game suits a fast start).',
    length: 'Short games; you win by taking a bigger share of the bank early.',
    turns: [
      ['Turn 1', `Hire a ${emp('marketing_trainee')}.`],
      ['Turn 2', `Place a billboard for drinks that reaches the two houses, and hire an ${emp('errand_boy')} at once.`],
      ['Turn 3', 'Sell the drinks. One billboard on two houses with two untrained employees brings in about $30 a turn.'],
    ],
    goesFor: [
      { m: 'first_billboard', why: 'your campaigns never run out and your marketeers cost no salary' },
      { m: 'first_drink_marketed', why: '+$5 for every drink sold' },
      { m: 'first_errand_boy', why: 'each errand boy brings 2 drinks; one of the best milestones' },
      { m: 'first_cash_100', why: 'the reward for the fastest player: your CEO counts as a CFO (+50%)' },
    ],
    misses: 'Milestones that need trained staff: you fall behind on hiring and training.',
    then: [
      'Push the lead before the others react: market more drinks, lower prices, open more restaurants.',
      'Then hire cooks and train some staff. Keep selling: every sale counts.',
      'About $400 usually wins.',
    ],
    watch: 'The first billboard cuts both ways: rivals with lower prices or the right goods can take your customers.',
    source: 'Erik Twice',
  },
];

/** One line per milestone: what the guides think of it (paraphrased). */
const MS_NOTES: Partial<Record<MilestoneId, string>> = {
  first_train: 'The most important milestone; the key to a training game.',
  first_hire_3: 'Strong but a little slow: it costs you the race for other early milestones.',
  first_errand_boy: 'One of the best: two drinks per errand boy, no training needed. Use it early.',
  first_burger_marketed: 'Powerful in every strategy; get at least one +$5 marketing milestone.',
  first_pizza_marketed: 'Powerful in every strategy; owning it alone wins price wars.',
  first_drink_marketed: 'The easiest +$5 to get: drinks suit an aggressive start.',
  first_billboard: 'Saves slots and salaries early; best for aggressive play.',
  first_lower_prices: 'Very important in a price war: always on, and it wins ties.',
  first_radio: 'Very strong; why the Brand Director is among the best cards. Plan for it early.',
  first_salary_20: 'Good for a mixed company in a medium game; nearly impossible after a Trainer start.',
  first_burger_produced: 'A free cook saves a training step. If you cannot pay them, they leave at once.',
  first_pizza_produced: 'A free cook saves a training step. If you cannot pay them, they leave at once.',
  first_cash_100: 'Rewards the fastest player; others should race it, not let them run away.',
  first_cash_20: 'Information: a big reserve means train now; a small one means expand fast.',
  first_throw_away: 'A freezer for mistakes and the odd extra sale.',
  first_waitress: 'Weak: selling food or training usually pays more.',
  first_cart_operator: 'Awkward: an errand boy with its milestone usually does better.',
  first_airplane: 'Rarely matters by the time airplanes appear.',
};

function milestoneTable(v: GameState): string {
  if (v.variant === 'introductory') return '<p class="dim">This is an introductory game: there are no milestones.</p>';
  const rows = MILESTONE_IDS.map((m) => {
    const owners = v.players.filter((p) => p.milestones.includes(m));
    const gone = v.milestonesGone.includes(m);
    const status = owners.length
      ? `<span class="ogtaken">${owners.map((p) => esc(p.name)).join(', ')}</span>`
      : gone
        ? '<span class="dim">gone</span>'
        : '<span class="ogopen">open</span>';
    return `<tr><td>${ms(m)}</td><td>${esc(MILESTONES[m].effect)}</td><td class="dim">${esc(MS_NOTES[m] ?? '')}</td><td>${status}</td></tr>`;
  });
  return `<table class="ogtable"><thead><tr><th>Milestone</th><th>What it gives</th><th>What the guides say</th><th>In this game</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

function openingCard(o: Opening): string {
  return `<section class="ogcard" id="og-${o.id}">
<h3>${esc(o.name)}</h3>
<p class="oggist">${esc(o.gist)}</p>
<dl class="ogfacts"><dt>Best when</dt><dd>${esc(o.bestWhen)}</dd><dt>Reserve card</dt><dd>${esc(o.reserve)}</dd><dt>Game length</dt><dd>${esc(o.length)}</dd></dl>
<h4>Turn by turn</h4>
<ol class="ogturns">${o.turns.map(([t, s]) => `<li><b>${esc(t)}</b> ${s}</li>`).join('')}</ol>
<h4>Milestones it goes for</h4>
<ul class="ogms-list">${o.goesFor.map((g) => `<li>${ms(g.m)} <span class="dim">${esc(g.why)}</span></li>`).join('')}</ul>
<p><b>Usually gives up:</b> ${esc(o.misses)}</p>
<h4>Then</h4>
<ul>${o.then.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
<p class="ogwatch"><b>Watch out:</b> ${esc(o.watch)}</p>
<p class="dim ogsrc">From: ${esc(o.source)}</p>
</section>`;
}

export function openingsBoard(v: GameState): string {
  const pick = `<table class="ogtable ogpick"><thead><tr><th>Opening</th><th>Turn 1 hire</th><th>Pick it when</th><th>Reserve</th><th>Key milestone</th></tr></thead><tbody>${OPENINGS.map(
    (o) => `<tr><td><a href="#og-${o.id}" data-og="${o.id}">${esc(o.name)}</a></td><td>${emp(o.first)}</td><td>${esc(o.bestWhen)}</td><td>${esc(o.reserve.replace(/ \(.*$/, ''))}</td><td>${ms(o.goesFor[0].m)}</td></tr>`,
  ).join('')}</tbody></table>`;
  return `<div class="staffboard openingsboard" role="dialog" aria-label="Common openings">
<div class="shead"><b>Common openings</b><span class="dim shint">How strong players usually start, and the milestones each start goes for. Hover a name to see the card.</span><button data-do="openings-hide" title="Hide (Esc)">Hide ✕</button></div>
<div class="sscroll">
<p class="slead">Food Chain Magnate is unforgiving: a slow first three turns is hard to make up. Most players open with one of these. Which one fits depends on the map, your spot on it, and what the others pick: look at the turn-1 hires before you commit.</p>
${pick}
<div class="oggrid">${OPENINGS.map(openingCard).join('')}</div>
<h3 class="sline-h">Every milestone</h3>
<p class="slead">The first player (or players, in the same turn) to do something gets the milestone; after that turn nobody else can. "Open" ones can still be claimed in this game.</p>
${milestoneTable(v)}
<p class="dim ogsrc">Sources: <a href="https://www.myboardgameguides.com/game-strategy/game-specific-strategy/food-chain-magnate-strategy-guide/">My Board Game Guides, Food Chain Magnate Strategy Guide</a>; Erik Twice, <a href="https://eriktwice.com/en/2022/10/10/food-chain-magnate-opening-strategy-for-beginners/">Opening strategy for beginners</a> and <a href="https://eriktwice.com/en/2021/06/18/food-chain-magnate-understanding-milestones/">Understanding milestones</a>. Advice paraphrased.</p>
</div></div>`;
}
