// Tutorial for brand-new players: a short introductory game against a computer rival, with a coach
// that explains each part of the screen and each phase the first time it matters. The coach reads
// the game state to decide when a step is done, so it never fights the rules engine: every move is
// still an ordinary legal action.

import { createGame, getLegalActions, getPendingDecisions } from '../../engine/src/index.js';
import type { Action, GameState } from '../../engine/src/index.js';
import { app, act, render, startCustomGame } from './main.js';
import { esc } from './text.js';
import { previewOf } from './choices.js';

export const ME = 'p1';
export const RIVAL = 'p2';

export const tutorial = { on: false, step: 0, hidden: false, seen: new Set<string>() };

interface CoachStep {
  id: string;
  title: string;
  text: string;
  /** Element to light up; "a || b" lights the first of them that is on the page. */
  spot?: string;
  /** Show only once this is true (otherwise wait quietly). */
  when?: (s: GameState) => boolean;
  /** The step is finished when this is true; without it the learner presses Next. */
  done?: (s: GameState) => boolean;
  /** What to do, shown in bold. */
  todo?: string;
}

const me = (s: GameState) => s.players.find((p) => p.id === ME)!;
const pending = (s: GameState) => getPendingDecisions(s).find((d) => d.player === ME) ?? null;
const myKind = (s: GameState) => pending(s)?.kind ?? null;
const myLog = (s: GameState, type: string, turn?: number) => {
  let t = 0;
  for (const e of s.log) {
    if (e.type === 'turnStart') t = e.turn as number;
    if (e.type === type && e.player === ME && (turn === undefined || t === turn)) return true;
  }
  return false;
};
const anyLog = (s: GameState, type: string) => s.log.some((e) => e.type === type);

const STEPS: CoachStep[] = [
  {
    id: 'welcome', title: 'Welcome to Food Chain Magnate',
    text: 'You run a fast-food chain. You hire people, advertise burgers, pizza and drinks, and sell to the houses of the city. <b>Money is the only score.</b> This tutorial uses the shorter introductory game: it ends the first time the bank runs out of money, and the richest chain wins. Your rival is played by the computer.',
  },
  {
    id: 'map', title: 'The city', spot: '#mapwrap',
    text: 'Each white house has a number: low numbers are served first at dinner. The small cup and bottle icons are where your staff can pick up drinks. Grey strips are roads. Distance is counted along the roads, in city blocks crossed, and the closest, cheapest chain wins a sale.',
  },
  {
    id: 'restaurant', title: 'Open your first restaurant', spot: '#mapwrap',
    when: (s) => myKind(s) === 'placeInitialRestaurant',
    done: (s) => s.restaurants.some((r) => r.owner === ME),
    text: 'A restaurant sells to houses it can reach by road. Pick a spot near several houses. Its entrance (the small door marker) is where distance is measured from.',
    todo: 'Click a glowing square for the entrance, pick which way the building runs, then end your turn.',
  },
  {
    id: 'company', title: 'Your company', spot: '#tray',
    when: (s) => s.restaurants.some((r) => r.owner === ME),
    text: 'This tray is your company. Right now it is just you, the <b>CEO</b>. The CEO has 3 <span data-kw="slots">slots</span>: room for 3 people to work directly under you. Each turn, the CEO may also hire one new person. Hover any card for what it does.',
  },
  {
    id: 'structure', title: 'Who works this turn', spot: '.sidefoot',
    when: (s) => myKind(s) === 'submitStructure',
    done: (s) => myKind(s) !== 'submitStructure',
    text: 'Every turn starts with choosing, in secret, who works. People you leave out sit on the <span data-kw="beach">beach</span> and do nothing. You have nobody yet, so just lock in.',
    todo: 'Press "Lock in".',
  },
  {
    id: 'order', title: 'Turn order', spot: '.sidefoot',
    when: (s) => myKind(s) === 'chooseTurnOrder',
    done: (s) => myKind(s) !== 'chooseTurnOrder',
    text: 'The chain with the most open slots picks its place in the turn order first. Going first lets you grab the best moves; ties at dinner also go to the earlier chain.',
    todo: 'Pick a place in the turn order, then end your turn.',
  },
  {
    id: 'hire', title: '9 to 5: hire someone', spot: '.staffboard || .sidefoot',
    when: (s) => myKind(s) === 'working' && s.turn === 1,
    done: (s) => myLog(s, 'recruit', 1),
    text: 'In the 9 to 5 phase each chain takes its turn, step by step: hire, train, marketing, food and drinks, houses, restaurants. The <b>staff cards</b> show everyone you can hire and what they do. A <b>Kitchen Trainee</b> can cook one burger or one pizza each turn: a good first hire.',
    todo: 'Click "Hire Kitchen Trainee" on its card. (Hid the cards? "Staff cards" at the top brings them back.)',
  },
  {
    id: 'endturn', title: 'Finish your turn', spot: '.sidefoot',
    when: (s) => myKind(s) === 'working' && s.turn === 1,
    done: (s) => s.turn > 1 || myKind(s) !== 'working',
    text: 'New hires start on the beach, so they work from next turn. Nobody else is at work for you yet, so you are done for this turn. The coloured pills show the steps you still have something to do in (steps with nothing to do are skipped); "Done" moves on, and "End your turn" passes play on.',
    todo: 'Press "End your turn".',
  },
  {
    id: 'dinner', title: 'Dinner time',
    when: (s) => s.turn >= 2 || anyLog(s, 'noSale') || anyLog(s, 'sale'),
    text: 'After 9 to 5 comes <b>dinner</b>. Each house that wants food (<span data-kw="demand">demand</span> tokens on it) buys from the chain that has <i>everything</i> it wants and is cheapest, counting $1 per block of distance. No house wants anything yet, so nobody sold. Demand comes from marketing.',
  },
  {
    id: 'structure2', title: 'Put your hire to work', spot: '#tray',
    when: (s) => s.turn === 2 && myKind(s) === 'submitStructure',
    done: (s) => s.turn > 2 || myKind(s) !== 'submitStructure',
    text: 'Your Kitchen Trainee is already in a slot under the CEO. You can click a card and then a slot to move people around. When it looks right, lock in.',
    todo: 'Press "Lock in".',
  },
  {
    id: 'hire2', title: 'Hire a marketer', spot: '.staffboard || .sidefoot',
    when: (s) => s.turn === 2 && myKind(s) === 'working',
    done: (s) => myLog(s, 'recruit', 2) || s.turn > 2,
    text: 'Without demand there are no sales. A <b>Marketing Trainee</b> can put up a billboard that makes nearby houses want one kind of food or drink.',
    todo: 'Click "Hire Marketing Trainee" on its card.',
  },
  {
    id: 'cook', title: 'Cook', spot: '.sidefoot',
    when: (s) => s.turn === 2 && myKind(s) === 'working',
    done: (s) => myLog(s, 'produce', 2) || s.turn > 2,
    text: 'Your Kitchen Trainee is at work. Pick it in the "Food & drinks" step to make one burger or one pizza. Food you make stays with you until dinner (and is thrown away after, unless you have a freezer).',
    todo: 'Click the Kitchen Trainee, then choose burger or pizza.',
  },
  {
    id: 'rival', title: 'Keep an eye on your rival', spot: '.sidescroll',
    when: (s) => s.turn >= 2 && s.phase !== 'working' || s.turn >= 3,
    text: 'This column shows every chain: cash, price, staff, stock, who is at work and a short list of what they did this turn. Click a name to show only that chain on the map and in the log; hover a name to light up its restaurants and ads. "Company" opens their full company.',
  },
  {
    id: 'market', title: 'Advertise', spot: '#mapwrap',
    when: (s) => s.turn >= 3 && myKind(s) === 'working' && me(s).cards.some((c) => c.type === 'marketing_trainee'),
    done: (s) => myLog(s, 'campaign') || s.turn > 3,
    text: 'Start a billboard with your Marketing Trainee: choose what to advertise, how long it runs, and where. A billboard makes houses next to it want that good, one token each marketing phase. Advertise the food you cook, near your restaurant.',
    todo: 'Click the Marketing Trainee and follow the steps above your company.',
  },
  {
    id: 'free', title: 'You know the basics',
    when: (s) => s.turn >= 4 || myLog(s, 'campaign'),
    text: 'Keep cooking what you advertise and you will start selling. Hire more people and <span data-kw="slots">managers</span> to grow, and train trainees into stronger roles. Hover any card or underlined word for its rule. The full game adds milestones, salaries and a bank reserve: start a standard game when you are ready.',
  },
];

/** Tips shown once, the first time something happens later in the game. */
const TIPS: { id: string; title: string; text: string; test: (s: GameState) => boolean }[] = [
  { id: 'firstSale', title: 'Your first sale!', text: 'A house bought from you. Its price was your unit price, plus a bonus if the house has a garden. Watch the log and the "This turn" list for every sale.', test: (s) => s.log.some((e) => e.type === 'sale' && e.player === ME) },
  { id: 'rivalSale', title: 'Your rival sold', text: 'The rival reached a house first or more cheaply. Lower prices (pricing managers) or a closer restaurant win those houses back.', test: (s) => s.log.some((e) => e.type === 'sale' && e.player === RIVAL) },
  { id: 'bank', title: 'The bank is running out', text: 'When the bank cannot pay, the introductory game ends and the richest chain wins.', test: (s) => s.bank < 30 },
];

// ---------------------------------------------------------------- starting

export function startTutorial(name = 'Chef') {
  const g = createGame({
    players: [{ id: ME, name: name === 'Rival' ? 'Chef' : name }, { id: RIVAL, name: 'Rival' }],
    seed: 20261210,
    variant: 'introductory',
    turnOrder: [ME, RIVAL],
  });
  tutorial.on = true;
  tutorial.step = 0;
  tutorial.hidden = false;
  tutorial.seen = new Set();
  startCustomGame(g, { [ME]: 'red', [RIVAL]: 'blue' });
}

export function endTutorial() {
  tutorial.on = false;
  document.querySelector('.coach')?.remove();
  for (const el of document.querySelectorAll('.spot')) el.classList.remove('spot');
}

// ---------------------------------------------------------------- the computer rival

let botTimer = 0;

/** Same leaning as the engine's random-game test: cook and fetch first, then hire, train and advertise. */
function botAction(s: GameState): Action | null {
  const d = getPendingDecisions(s).find((x) => x.player === RIVAL);
  if (!d) return null;
  const actions = getLegalActions(s, RIVAL);
  if (!actions.length) return null;
  const pick = <T>(xs: T[]) => xs[Math.floor(seeded(s) * xs.length)];
  if (s.phase === 'restructuring') return actions[actions.length - 1];
  if (d.kind === 'placeInitialRestaurant') return pick(actions.filter((a) => a.type === 'placeInitialRestaurant')) ?? actions[0];
  if (d.kind === 'working') {
    const used = new Set(s.log.filter((e) => e.player === RIVAL).map((e) => e.type));
    // in step order, since acting in a later step closes the earlier ones
    for (const t of ['recruit', 'train', 'placeCampaign', 'produce', 'errand', 'drive', 'fly'] as const) {
      const xs = actions.filter((a) => a.type === t);
      if (!xs.length) continue;
      if (t === 'recruit') {
        void used;
        // a simple hiring plan: cook, then marketer, then a drinks runner, then whatever
        const want = ['kitchen_trainee', 'marketing_trainee', 'errand_boy'].find((w) => !RIVAL_HAS(s, w)) ;
        return xs.find((a) => a.type === 'recruit' && a.employee === want) ?? pick(xs);
      }
      if (t === 'placeCampaign') return bestCampaign(s, xs);
      if (t === 'produce') return xs.find((a) => a.type === 'produce' && (a.food ?? 'burger') === 'burger') ?? xs[0];
      return pick(xs);
    }
    return actions.find((a) => a.type === 'endStep') ?? actions[0];
  }
  const doing = actions.filter((a) => a.type !== 'passInitialRestaurant');
  return pick(doing.length ? doing : actions);
}
/** The rival only sells burgers: advertise burgers where the billboard reaches the most houses near home. */
function bestCampaign(s: GameState, xs: Action[]): Action {
  const home = s.restaurants.find((r) => r.owner === RIVAL);
  let best = xs[0], score = -1e9;
  for (const a of xs) {
    if (a.type !== 'placeCampaign') continue;
    const reached = previewOf(s, a)?.houses?.length ?? 0;
    const at = a.board?.topLeft;
    const far = home && at ? Math.abs(at.r - home.topLeft.r) + Math.abs(at.c - home.topLeft.c) : 0;
    const sc = reached * 10 - far + (a.good === 'burger' ? 15 : 0) + a.duration;
    if (sc > score) { score = sc; best = a; }
  }
  return best;
}
const RIVAL_HAS = (s: GameState, t: string) => {
  const p = s.players.find((x) => x.id === RIVAL)!;
  return [...p.cards, ...p.busy].some((c) => c.type === t);
};
/** Deterministic per-state pick, so a replayed tutorial plays out the same way. */
function seeded(s: GameState): number {
  let h = s.log.length * 2654435761 + s.turn * 97;
  h = (h ^ (h >>> 15)) * 2246822519;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function scheduleBot() {
  if (!tutorial.on || !app.game || botTimer) return;
  if (app.game.phase === 'game_over') return;
  if (!getPendingDecisions(app.game).some((d) => d.player === RIVAL)) return;
  botTimer = window.setTimeout(() => {
    botTimer = 0;
    if (!tutorial.on || !app.game) return;
    const a = botAction(app.game);
    if (a) act(a);
  }, app.settings.anim ? 650 : 60);
}

// ---------------------------------------------------------------- the coach

function currentStep(s: GameState): CoachStep | null {
  // skip finished steps (and steps whose moment has passed, e.g. the learner ended a turn early)
  while (tutorial.step < STEPS.length) {
    const st = STEPS[tutorial.step];
    if (st.done && st.done(s)) { tutorial.step++; continue; }
    const later = STEPS.slice(tutorial.step + 1).findIndex((x) => x.done && x.when && x.when(s) && !x.done(s));
    if (st.done && st.when && !st.when(s) && later >= 0 && s.turn > 1 && st.id !== 'restaurant') { tutorial.step++; continue; }
    return st;
  }
  return null;
}

export function renderCoach() {
  for (const el of document.querySelectorAll('.spot')) el.classList.remove('spot');
  document.querySelector('.coach')?.remove();
  if (!tutorial.on || !app.game || app.screen !== 'game') return;
  scheduleBot();
  const s = app.game;
  let st: CoachStep | null = currentStep(s);
  let tip: { id: string; title: string; text: string } | null = null;
  if (st && st.when && !st.when(s)) st = null;
  if (!st) tip = TIPS.find((t) => !tutorial.seen.has(t.id) && t.test(s)) ?? null;
  const box = document.createElement('div');
  box.className = 'coach';
  if (s.phase === 'game_over') {
    const win = s.ranking?.[0] === ME;
    box.innerHTML = `<h3>${win ? 'You won!' : 'Game over'}</h3><p>${win ? 'Your chain ended richest.' : 'Your rival ended richer this time.'} You have played a whole introductory game. The standard game adds milestones (one-off rewards for being first at something), salaries for trained staff, and a bank reserve that refills the bank once.</p><div class="cbar"><button data-do="menu-new" class="primary">Start a real game</button></div>`;
  } else if (tutorial.hidden) {
    box.classList.add('mini');
    box.innerHTML = `<button data-tut="show">Show tutorial tips</button>`;
  } else if (st) {
    const n = STEPS.indexOf(st) + 1;
    box.innerHTML = `<span class="n">${n} / ${STEPS.length}</span><h3>${esc(st.title)}</h3><p>${st.text}</p>${st.todo ? `<p class="do">${esc(st.todo)}</p>` : ''}
<div class="cbar"><button data-tut="hide" class="dim">Hide</button><button data-tut="quit" class="dim">Leave tutorial</button>${st.done ? '' : `<button data-tut="next" class="primary">${n === STEPS.length ? 'Play on' : 'Next'}</button>`}</div>`;
    if (st.spot) for (const sel of st.spot.split('||')) { const el = document.querySelector(sel.trim()); if (el) { el.classList.add('spot'); break; } }
    if (st.spot === '.sidescroll') box.classList.add('left');
  } else if (tip) {
    box.innerHTML = `<h3>${esc(tip.title)}</h3><p>${tip.text}</p><div class="cbar"><button data-tut="tip" data-id="${tip.id}" class="primary">Got it</button></div>`;
  } else {
    const waiting = getPendingDecisions(s).some((d) => d.player === RIVAL) && !pending(s);
    if (!waiting) return;
    box.classList.add('mini');
    box.innerHTML = `<span class="dim">Rival is thinking…</span>`;
  }
  document.body.appendChild(box);
}

export function tutorialHook(_event: string, _payload?: unknown) {
  // state-driven: re-checking happens in renderCoach, called by every render
}

document.addEventListener('click', (ev) => {
  const el = (ev.target as HTMLElement).closest('[data-tut]') as HTMLElement | null;
  if (!el) return;
  const what = el.dataset.tut;
  if (what === 'next') tutorial.step++;
  if (what === 'hide') tutorial.hidden = true;
  if (what === 'show') tutorial.hidden = false;
  if (what === 'tip') tutorial.seen.add(el.dataset.id!);
  if (what === 'quit') { endTutorial(); app.screen = 'setup'; app.game = null; }
  render();
});
