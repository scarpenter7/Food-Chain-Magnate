// Food Chain Magnate: the page. One app state, rendered as HTML strings; clicks are handled by one
// delegated listener reading data-* attributes. Every move comes from the engine's legal actions.

import {
  createGame, applyAction, tryApplyAction, getPendingDecisions, getLegalActions, getPlayerView,
  EMPLOYEES, MILESTONES, MILESTONE_IDS, EXPANSION_MODULES, RESERVE_CARDS, MARKETING_TILES, PLAYER_COUNT_SETUP, HOUSE_DEMAND_LIMIT, GARDEN_HOUSE_DEMAND_LIMIT, SALARY, salaryDue, unitPrice, atWork,
  rankChainsForHouse, forecastDinnertime, forecastDinnerEvents, forecastContests, forecastPayday, nearestRestaurants, housesReached, openSlots, suggestStructures, structureError, structureOverflows,
  newUndoLog, recordMove, canUndo as engineCanUndo, undoMove, rebuildHistory, whyCardCannotAct, stepOfAction, initialPlacementsBlockedByTile, availableCampaignNumbers, forecastBankBreak, hasMilestone,
} from '../../engine/src/index.js';
import type { UndoLog } from '../../engine/src/index.js';
import type { CampaignType, DinnerForecast, ContestForecast, Action, GameState, PlayerState, StructureSlot, Card, Good, Pos, GameEvent, Decision, MilestoneId, EmployeeType } from '../../engine/src/index.js';
import { paydayError, canFreeze } from '../../engine/src/phases.js';
import { RESERVE_PRICE_CARDS, FREEZER_CAPACITY } from '../../engine/src/data/components.js';
import { moduleOn } from '../../engine/src/data/expansion.js';
import { isManager } from '../../engine/src/data/employees.js';
import { GOODS, WORKING_STEPS } from '../../engine/src/types.js';
import type { WorkingStep } from '../../engine/src/types.js';
import { openingsBoard } from './openingsGuide.js';
import { loadArt, employeePicture, familyOf, goodIcon, milestoneBadge, COLOUR_HEX, PLAYER_COLOURS, ICONS, campaignIcon, hasArt, artUrl, img, PHASE_ART, employeeArtName, milestoneArtName } from './art.js';
import { esc, empName, cardLine, cardText, KEYWORDS, PHASES, PHASE_HELP, kwify, phaseName, STEP_NAMES, milestoneName, logLine, cap, goodWord } from './text.js';
import { renderMap, renderOverlay, mapSize, S as SQ, cx as sqx, cy as sqy } from './mapview.js';
import { distanceBetween, houseSquares as houseSqs, entranceCells as entrances } from '../../engine/src/index.js';
import { nextStep, stepCells, previewOf, remaining, ACTION_WORD } from './choices.js';
import type { Choice, Step, Preview } from './choices.js';
import { fxBanner, fxFloat, fxQueue, fxClear, fxMilestone, fxBusy } from './fx.js';
import { recapFor, worldNews, turnStartIndex, latestTakings, takingsFrom, MONEY_REASON } from './recap.js';
import type { Takings } from './recap.js';
import { cornerCell } from '../../engine/src/map.js';
import { claims, flag, upForGrabs, MILESTONE_GROUPS, sortMilestones } from './milestones.js';
import { initPanels, splitters, sideSplitter } from './panels.js';
import { installTips, setTipContent, refreshTips, hideTips } from './tips.js';
import { gotchasFor } from './gotchas.js';
import type { Gotcha } from './gotchas.js';
import { staffBoard, levelOf } from './staff.js';
import type { StaffTab, HireNow, TrainNow } from './staff.js';
import { tutorial, startTutorial, renderCoach, tutorialHook, ME } from './tutorial.js';
import { createBot, DIFFICULTIES } from '../../ai/src/index.js';
import type { Bot, Difficulty } from '../../ai/src/index.js';
import { isOnline, control, onlineViewer, runsBots, playOnline, canUndoOnline, undoOnline, onlineSetupHtml, drawOnline, lobbyHtml, onlineBox, waitingHtml, leaveOnline, hostOnline, canHostOnline, rejoining, startOnline } from './online.js';

// ---------------------------------------------------------------- app state

export interface Settings { cover: boolean; anim: boolean; bigText: boolean; buyers?: boolean; contests?: boolean; nearest?: boolean; beachSort?: 'level' | 'type' | 'hired'; warn?: boolean; mute?: string[] }

export const app = {
  game: null as GameState | null,
  /** Moves that can still be taken back (the engine decides: only moves that revealed nothing new). */
  undo: null as UndoLog | null,
  colours: {} as Record<string, string>,
  settings: { cover: true, anim: true, bigText: false } as Settings,
  /** The player who has passed the hand-off cover and is looking at the screen. */
  seenBy: null as string | null,
  choice: null as Choice | null,
  hover: null as Preview | null,
  draft: null as StructureSlot[] | null,
  draftFor: '' as string,
  selCard: null as string | null,
  fire: new Set<string>(),
  keep: {} as Partial<Record<Good, number>>,
  stateKey: '' as string,
  trayPlayer: null as string | null,
  inspect: null as Pos | null,
  /** The distance tool: on when not null; a and b are the two places picked (a whole house, a restaurant's entrance, or a square). */
  measure: null as null | { a: Pos | null; b: Pos | null },
  msg: '' as string,
  menu: false,
  /** Chain picked in the player list: the map dims everyone else and the log shows only them. */
  focus: null as string | null,
  /** Log length when each player last looked at the screen, for the hand-off digest. */
  seenLog: {} as Record<string, number>,
  view: { s: 1, x: 0, y: 0 },
  screen: 'setup' as 'setup' | 'game',
  /** Seats played by the computer, by player id. Each picks and changes its own strategy during the game. */
  bots: {} as Record<string, BotSeat>,
  /** The staff cards pop-up: which tab is showing, or null when hidden. */
  staff: null as StaffTab | null,
  /** The common-openings guide (top bar) is open. */
  openings: false,
  /** The marketing campaigns board (top bar) is open. */
  campaigns: false,
  /** Turn and player the staff cards last opened by themselves for (once per Hire step). */
  staffAuto: '' as string,
  staffAutoTrain: '' as string,
  /** The training moves the Train now board offers, by the key on each button. */
  trainActs: new Map<string, Action>(),
  /** <details> boxes the person opened, by name, so a redraw keeps them open. */
  opened: {} as Record<string, boolean>,
  /** At game over: the chain whose company the tray shows (null: the final standings). */
  finalView: null as string | null,
  /** A move held back by a warning, waiting for "Do it anyway" or Cancel. */
  warning: null as { action: Action; list: Gotcha[] } | null,
  /** The last dinner each person at this screen has gone over (the dinner summary waits for "Got it"). */
  dinnerSeen: {} as Record<string, number>,
  /** A step-by-step replay of the last dinner or marketing phase (over the map, with a bar in the tray). */
  replay: null as Replay | null,
  /** Computer players wait while this is on (to look at the board). */
  botsPaused: false,
};

/** A computer seat. (Saves from before dynamic strategy may still carry a `personality`; it is ignored.) */
export interface BotSeat { difficulty: Difficulty; personality?: string }

const SAVE = 'fcm-save-v1';

function save() {
  // an online game is kept by its record in the shared store, not in this browser
  if (!app.game || tutorial.on || isOnline()) return;
  try {
    localStorage.setItem(SAVE, JSON.stringify({ game: app.game, undo: app.undo, colours: app.colours, settings: app.settings, seenLog: app.seenLog, bots: app.bots }));
  } catch { /* storage full or blocked: play on */ }
}
function loadSave(): { game: GameState; undo?: UndoLog | null; colours: Record<string, string>; settings: Settings; seenLog?: Record<string, number>; bots?: Record<string, BotSeat> } | null {
  try {
    const raw = localStorage.getItem(SAVE);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
try { const s = loadSave(); if (s?.settings) app.settings = { ...app.settings, ...s.settings }; } catch { /* ignore */ }

// ---------------------------------------------------------------- helpers

const G = () => app.game!;
const playerOf = (s: GameState, id: string) => s.players.find((p) => p.id === id)!;
export const colourOf = (id: string) => app.colours[id] ?? 'red';
const hexOf = (id: string) => COLOUR_HEX[colourOf(id)];
export const who = (id: string) => {
  const p = app.game?.players.find((x) => x.id === id);
  return p ? `<b style="color:${hexOf(id)}">${esc(p.name)}</b>` : esc(id);
};
const money = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(n)}`;

export function decision(): Decision | null {
  if (!app.game) return null;
  const all = getPendingDecisions(app.game);
  // in the tutorial the screen always belongs to the learner; their decision comes first
  if (tutorial.on) return all.find((x) => x.player === ME) ?? all[0] ?? null;
  // online: this screen's own choice first, whoever else is choosing at the same time
  if (isOnline()) return all.find((x) => control(x.player) === 'local') ?? all.find((x) => !isBot(x.player)) ?? all[0] ?? null;
  // people before computer players: bots answer their own secret choices in the background
  return all.find((x) => !isBot(x.player)) ?? all[0] ?? null;
}
export const actor = () => decision()?.player ?? null;
/** The decision, if it is this screen's to make: online, someone elsewhere may be the one deciding. */
const myDecision = (): Decision | null => { const d = decision(); return d && (!isOnline() || control(d.player) === 'local') ? d : null; };
export const isBot = (id: string | null | undefined) => !!id && !tutorial.on && !!app.bots[id];
const humans = () => (app.game?.players ?? []).map((p) => p.id).filter((id) => !isBot(id));
const botIds = () => (app.game?.players ?? []).map((p) => p.id).filter((id) => isBot(id));
/** Practice mode fits a local game of one person against computer players. */
const practiceFits = () => !!app.game && !isOnline() && !tutorial.on && humans().length === 1 && botIds().length > 0;
/** Practice mode: undo any of your moves, past the end of your turn; the computer players' later moves go with it. */
const practiceOn = () => !!app.undo?.unlimited && practiceFits();
/** The player whose eyes the screen shows. While a computer player acts, the last person to look keeps the screen. */
const viewer = () => {
  if (tutorial.on) return ME;
  // online, a screen only ever shows its own player's eyes (nobody's, when watching)
  if (isOnline()) return onlineViewer();
  const a = actor();
  if (a && !isBot(a)) return a;
  const h = humans();
  return app.seenBy && !isBot(app.seenBy) ? app.seenBy : h.length === 1 ? h[0] : null;
};
const view = () => getPlayerView(G(), viewer());

function needCover(): boolean {
  if (isOnline()) return false;
  const a = actor();
  // only needed when the screen passes between two people
  return !!a && !isBot(a) && app.settings.cover && !tutorial.on && humans().length > 1 && app.seenBy !== a;
}

function resetTransient() {
  app.choice = null;
  app.hover = null;
  app.selCard = null;
  app.inspect = null;
  app.msg = '';
}

// ---------------------------------------------------------------- acting

function warningModal(): string {
  const w = app.warning;
  if (!w) return '';
  return `<div class="warnback"><div class="warnmodal" role="alertdialog" aria-labelledby="warnhead"><h3 id="warnhead">Before you do that</h3>
${w.list.map((g) => `<div class="warnitem"><h4>${esc(g.title)}</h4>${g.html}<label class="mute"><input type="checkbox" data-mute="${g.kind}"> Don't warn me about this again</label></div>`).join('')}
<div class="actions row"><button data-do="warn-cancel" class="primary">Cancel</button><button data-do="warn-go">Do it anyway</button></div></div></div>`;
}

function doCommandDinner() { const t = dinnerToShow(view()); if (t) app.dinnerSeen[t.me.id] = t.t.turn; render(); }

// ---------------------------------------------------------------- replays of dinner and marketing

interface ReplayStep { title: string; body: string; layer: string; /** Map point to bring into view when zoomed in. */ focus?: { x: number; y: number } }
interface Replay { kind: 'dinner' | 'marketing'; turn: number; steps: ReplayStep[]; i: number; playing: boolean }

const DINNER_EVENTS = new Set(['sale', 'noSale']);
/** The latest turn whose log has this phase's events, and those events (with the turn's money and campaigns ending). */
function lastPhaseEvents(v: GameState, kind: Replay['kind']): { turn: number; events: GameEvent[] } | null {
  const is = (e: GameEvent) => kind === 'dinner' ? DINNER_EVENTS.has(e.type) : e.type === 'marketing';
  let at = -1;
  for (let i = v.log.length - 1; i >= 0; i--) if (is(v.log[i])) { at = i; break; }
  if (at < 0) return null;
  let turn = 1;
  for (let i = at; i >= 0; i--) if (v.log[i].type === 'turnStart') { turn = v.log[i].turn as number; break; }
  const from = turnStartIndex(v, turn);
  let to = v.log.length;
  for (let i = at; i < v.log.length; i++) if (v.log[i].type === 'turnStart') { to = i; break; }
  const keep = kind === 'dinner' ? (e: GameEvent) => DINNER_EVENTS.has(e.type) || (e.type === 'income' && e.reason !== 'sale')
    : (e: GameEvent) => e.type === 'marketing' || e.type === 'campaignEnded';
  return { turn, events: v.log.slice(from, to).filter(keep) };
}

function replayButtons(v: GameState): string {
  if (v.phase.startsWith('setup')) return '';
  const d = lastPhaseEvents(v, 'dinner'), m = lastPhaseEvents(v, 'marketing');
  return (d ? `<button data-do="replay-dinner" class="${app.replay?.kind === 'dinner' ? 'on' : ''}" title="Step through the last dinner (turn ${d.turn}): who sold what to which house, and why">↺ Dinner</button>` : '')
    + (m ? `<button data-do="replay-marketing" class="${app.replay?.kind === 'marketing' ? 'on' : ''}" title="Step through the last marketing phase (turn ${m.turn}): which campaign put demand where">↺ Marketing</button>` : '');
}

const countsText = (g: Record<string, number> | undefined) => Object.entries(g ?? {}).filter(([, n]) => n).map(([k, n]) => `${n} ${goodIcon(k as Good, 16)} ${goodWord(k as Good, n)}`).join(', ');
const chain = (v: GameState, id: string) => `<b style="color:${hexOf(id)}">${esc(playerOf(v, id).name)}</b>`;

/** A pill over a house (its number and a short note), in a colour, with a ring round the house. */
function housePill(v: GameState, houseId: number, text: string, colour: string, dim = false): string {
  const h = v.map.houses.find((x) => x.id === houseId);
  if (!h) return '';
  const xs = h.cells.map((q) => sqx(q.c)), ys = h.cells.map((q) => sqy(q.r));
  const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs) + SQ, y1 = Math.max(...ys) + SQ;
  const label = `#${h.number} · ${text}`;
  const w = 14 + label.length * 6.9;
  return `<rect x="${x0 + 2}" y="${y0 + 2}" width="${x1 - x0 - 4}" height="${y1 - y0 - 4}" rx="8" fill="none" stroke="${colour}" stroke-width="3.5"${dim ? ' stroke-dasharray="6 4" opacity=".8"' : ''}/>`
    + `<g transform="translate(${(x0 + x1) / 2},${y0 - 8})"><rect x="${-w / 2}" y="-10" width="${w}" height="19" rx="9.5" fill="${dim ? '#2b2f38' : colour}" stroke="#fff" stroke-width="1.5"/><text x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">${esc(label)}</text></g>`;
}

/** Where a campaign stood, drawn as an outline in its owner's colour (it may have run out since). */
function campaignGhost(v: GameState, e: GameEvent): string {
  const col = hexOf(e.player as string);
  const cells = (e.cells as Pos[] | undefined) ?? [];
  const a = e.airplane as { side: string; offset: number } | null | undefined;
  const W = v.map.width * SQ, H = v.map.height * SQ;
  let r: [number, number, number, number] | null = null;
  if (a) {
    const size = MARKETING_TILES.find((t) => t.number === e.campaign)?.size ?? 1;
    r = a.side === 'N' || a.side === 'S' ? [sqx(a.offset), sqy(0), size * SQ, H] : [sqx(0), sqy(a.offset), W, size * SQ];
  } else if (cells.length) {
    const xs = cells.map((q) => sqx(q.c)), ys = cells.map((q) => sqy(q.r));
    r = [Math.min(...xs), Math.min(...ys), Math.max(...xs) + SQ - Math.min(...xs), Math.max(...ys) + SQ - Math.min(...ys)];
  }
  if (!r) return '';
  return `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="6" fill="${col}${a ? '22' : '44'}" stroke="${col}" stroke-width="4" stroke-dasharray="10 6"/>`;
}

function houseAt(v: GameState, id: number): { x: number; y: number } | undefined {
  const h = v.map.houses.find((x) => x.id === id);
  if (!h) return undefined;
  return { x: h.cells.reduce((n, q) => n + sqx(q.c), 0) / h.cells.length + SQ / 2, y: h.cells.reduce((n, q) => n + sqy(q.r), 0) / h.cells.length + SQ / 2 };
}

/** Zoomed in, a replay step brings what it is about to the middle of the map. */
function replayFocus() {
  const f = app.replay?.steps[app.replay.i].focus;
  if (!f || app.view.s <= 1.01) return;
  const { w, h } = mapSize(G());
  app.view.x = f.x - w / app.view.s / 2;
  app.view.y = f.y - h / app.view.s / 2;
  applyView();
}

function dinnerSteps(v: GameState, turn: number, events: GameEvent[]): ReplayStep[] {
  const steps: ReplayStep[] = [];
  const lines: { house: number; player: string | null; entrance: Pos | null; label: string }[] = [];
  type Contender = { player: string; price: number; distance: number; score: number; stocked: boolean };
  const contenderLines = (cs: Contender[] | undefined, winner?: string) => (cs ?? []).filter((c) => c.player !== winner).map((c) =>
    `<div class="rline">${chain(v, c.player)}: $${c.price} + ${c.distance} road = ${c.score}${c.stocked ? '' : ' <span class="dim">· did not have the whole order</span>'}</div>`).join('');
  steps.push({ title: `Dinner, turn ${turn}`, layer: '', body: 'Houses with demand buy in house-number order. Each buys its whole order from the chain with the lowest unit price + road distance (to its nearest restaurant) that has all of it; ties go to the chain with more waitresses, then turn order.' });
  for (const e of events) {
    if (e.type === 'sale') {
      const p = e.player as string;
      const parts = [`${countsText(e.goods as Record<string, number>)} at $${e.price}${e.garden ? ' ×2 (garden)' : ''} = $${e.base ?? e.income}`];
      if (e.bonus) parts.push(`+$${e.bonus} milestone bonus`);
      if (e.fryChefs) parts.push(`+$${e.fryChefs} fry chefs`);
      const sc = e.score ?? (e.price as number) + (e.distance as number);
      lines.push({ house: e.house as number, player: p, entrance: (e.entrance as Pos | null) ?? null, label: `+$${e.income}` });
      const hm = houseAt(v, e.house as number), en = e.entrance as Pos | null;
      const focus = hm && en ? { x: (hm.x + sqx(en.c) + SQ / 2) / 2, y: (hm.y + sqy(en.r) + SQ / 2) / 2 } : hm;
      steps.push({ title: `House #${e.number} buys from ${esc(playerOf(v, p).name)}`, layer: houseLines(v, [lines[lines.length - 1]]), focus,
        body: `<div class="rline">${chain(v, p)}: $${e.price} + ${e.distance} road = <b>${sc}</b>, the best with the whole order.</div><div class="rline">Paid ${parts.join(', ')}${e.bonus || e.fryChefs ? ` → <b>$${e.income}</b>` : ''}.</div>${contenderLines(e.contenders as Contender[] | undefined, p) ? `<div class="rsub">Also in reach</div>${contenderLines(e.contenders as Contender[], p)}` : ''}` });
    } else if (e.type === 'noSale') {
      const cs = e.contenders as Contender[] | undefined;
      steps.push({ title: `House #${e.number} goes hungry`, layer: housePill(v, e.house as number, 'no sale', '#9aa0aa', true), focus: houseAt(v, e.house as number),
        body: `<div class="rline">It wanted ${countsText(e.demand as Record<string, number>) || 'food'}, and no chain it could reach had the whole order.</div>${cs?.length ? `<div class="rsub">In reach</div>${contenderLines(cs)}` : cs ? '<div class="rline dim">No restaurant could reach it.</div>' : ''}` });
    }
  }
  const sum = v.players.map((q) => {
    const t = takingsFrom(events, q.id, turn);
    const extra = t.extras.map((x) => `${MONEY_REASON[x.reason] ?? x.reason} $${x.amount}`);
    return `<div class="rline">${chain(v, q.id)}: ${t.sales.length ? `${t.sales.length} house${t.sales.length === 1 ? '' : 's'}` : 'sold nothing'}${extra.length ? `, ${extra.join(', ')}` : ''} → <b>${money(t.earned)}</b></div>`;
  }).join('');
  steps.push({ title: 'All together', layer: houseLines(v, lines), body: sum });
  return steps;
}

function marketingSteps(v: GameState, turn: number, events: GameEvent[]): ReplayStep[] {
  const steps: ReplayStep[] = [];
  steps.push({ title: `Marketing, turn ${turn}`, layer: '', body: 'Campaigns run in tile-number order, #1 first. Each puts its item on every house it reaches, up to 3 demand per house (5 with a garden); a full house takes no more.' });
  const multi = events.some((e) => (e.round as number) > 1);
  const all: string[] = [];
  for (const e of events.filter((x) => x.type === 'marketing')) {
    const p = e.player as string;
    const kind = (e.kind as string | undefined) ?? MARKETING_TILES.find((t) => t.number === e.campaign)?.type ?? 'campaign';
    const placed = (e.placed as { house: number; tokens: number }[]) ?? [];
    const full = (e.full as number[] | undefined) ?? [];
    const g = e.good as Good;
    const num = (id: number) => v.map.houses.find((h) => h.id === id)?.number ?? id;
    const pills = placed.map((x) => housePill(v, x.house, `+${x.tokens} ${goodWord(g, x.tokens)}`, '#2f8f4a')).join('') + full.map((id) => housePill(v, id, 'full', '#9aa0aa', true)).join('');
    all.push(pills);
    const mids = placed.map((x) => houseAt(v, x.house)).filter((x): x is { x: number; y: number } => !!x);
    const focus = mids.length ? { x: mids.reduce((n, q) => n + q.x, 0) / mids.length, y: mids.reduce((n, q) => n + q.y, 0) / mids.length } : undefined;
    steps.push({ title: `#${e.campaign} ${cap(kind)} · ${esc(playerOf(v, p).name)}${multi ? ` · round ${e.round}` : ''}`, layer: campaignGhost(v, e) + pills, focus,
      body: `<div class="rline">${chain(v, p)} advertises ${goodIcon(g, 16)} ${esc(g)}.</div><div class="rline">${placed.length ? `Demand added at house${placed.length === 1 ? '' : 's'} ${placed.map((x) => `#${num(x.house)}${x.tokens > 1 ? ` (+${x.tokens})` : ''}`).join(', ')}.` : 'It added no demand.'}${full.length ? ` Already full: ${full.map((id) => `#${num(id)}`).join(', ')}.` : ''}</div>` });
  }
  const ended = events.filter((x) => x.type === 'campaignEnded');
  steps.push({ title: 'After marketing', layer: all.join(''), body: ended.length ? `<div class="rline">Ran out and came off the board: ${ended.map((e) => `#${e.campaign} (${chain(v, e.player as string)})`).join(', ')}. Their marketeers are back.</div>` : '<div class="rline">Every campaign has turns left.</div>' });
  return steps;
}

let replayTimer = 0;
function startReplay(kind: Replay['kind']) {
  const v = view();
  const f = lastPhaseEvents(v, kind);
  if (!f) return;
  app.settings.buyers = app.settings.contests = app.settings.nearest = false;
  app.replay = { kind, turn: f.turn, i: 0, playing: false, steps: kind === 'dinner' ? dinnerSteps(v, f.turn, f.events) : marketingSteps(v, f.turn, f.events) };
}
function stopReplay() { app.replay = null; clearTimeout(replayTimer); }
function replayGo(d: number) {
  const r = app.replay;
  if (!r) return;
  r.i = Math.max(0, Math.min(r.steps.length - 1, r.i + d));
  if (d < 0) r.playing = false;
}
/** Playing: one step every few seconds, stopping at the end. */
function replayTick() {
  clearTimeout(replayTimer);
  if (!app.replay?.playing) return;
  replayTimer = window.setTimeout(() => {
    const r = app.replay;
    if (!r?.playing) return;
    if (r.i >= r.steps.length - 1) { r.playing = false; render(); return; }
    r.i++;
    render();
    replayFocus();
    replayTick();
  }, 2600);
}

function replayLayer(): string {
  const r = app.replay;
  return r ? `<g class="replaylayer" pointer-events="none">${r.steps[r.i].layer}</g>` : '';
}

function replayBar(v: GameState): string {
  const r = app.replay;
  if (!r) return '';
  void v;
  const st = r.steps[r.i];
  return `<div class="choices replaybar"><div class="q"><b>${st.title}</b> <span class="dim">· step ${r.i + 1} of ${r.steps.length}</span></div>
<div class="rbody">${st.body}</div>
<div class="bar"><button data-do="replay-prev"${r.i === 0 ? ' disabled' : ''}>‹ Back</button><button data-do="replay-next" class="primary"${r.i >= r.steps.length - 1 ? ' disabled' : ''}>Next ›</button><button data-do="replay-play">${r.playing ? '❚❚ Pause' : '▶ Play'}</button><button data-do="replay-close">Close replay</button><span class="dim">← → to step, Esc to close</span></div></div>`;
}

/** After dinner: what the chain at the screen made, house by house, and what payday takes; waits for "Got it". */
function dinnerToShow(v: GameState): { me: PlayerState; t: Takings } | null {
  const id = viewer();
  if (!id || isBot(id) || tutorial.on || v.phase === 'game_over' || v.phase.startsWith('setup') || app.warning) return null;
  const me = v.players.find((x) => x.id === id);
  const t = me ? latestTakings(v, id) : null;
  if (!me || !t || (app.dinnerSeen[id] ?? 0) >= t.turn) return null;
  // nothing to go over when no chain sold anything
  if (!v.players.some((q) => latestTakings(v, q.id)?.sales.length)) return null;
  return { me, t };
}

function dinnerModal(v: GameState): string {
  const d = dinnerToShow(v);
  if (!d) return '';
  const { me, t } = d;
  const rivals = v.players.filter((q) => q.id !== me.id).map((q) => {
    const r = latestTakings(v, q.id)!;
    const n = r.sales.length;
    return `<div class="tline"><span class="dot" style="background:${hexOf(q.id)}"></span> ${esc(q.name)}: ${n ? `${n} house${n === 1 ? '' : 's'}, <b>${money(r.earned)}</b>` : 'sold nothing'}</div>`;
  }).join('');
  // payday still to come this turn: what the salaries will take
  let pay = '';
  if (v.phase === 'payday' && v.variant !== 'introductory' && !t.costs.length) {
    const { due } = salaryDue(v, me);
    pay = `<div class="tline">Payday next: salaries <b>−${money(due)}</b>, leaving you <b>${money(me.cash - due)}</b>${due > me.cash ? ' (you will have to fire people)' : ''}.</div>`;
  }
  return `<div class="warnback"><div class="warnmodal dinnermodal" role="dialog" aria-labelledby="dinnerhead"><h3 id="dinnerhead">Dinner, turn ${t.turn}</h3>
<div class="dinnerbig">${t.sales.length || t.earned ? `You made <b>${money(t.earned)}</b>` : 'No house bought from you tonight'}</div>
<div class="warnitem">${takingsLines(t)}${pay}</div>
${rivals ? `<div class="warnitem"><h4>Your rivals</h4>${rivals}</div>` : ''}
<div class="actions row"><button data-do="dinner-ok" class="primary">Got it ›</button><button data-do="dinner-replay">Replay it step by step</button></div></div></div>`;
}

/** Moves worth a second look before they are made (see gotchas.ts): people's own moves, outside the tutorial. */
function warningsFor(a: Action): Gotcha[] {
  if (app.settings.warn === false || tutorial.on || isBot(a.player) || !app.game) return [];
  if (['payday', 'freezer', 'chooseReserve', 'chooseTurnOrder', 'placeInitialRestaurant', 'passInitialRestaurant', 'endStep'].includes(a.type)) return [];
  try {
    const mute = new Set(app.settings.mute ?? []);
    return gotchasFor(G(), a, { emp: empName, good: goodWord, milestone: milestoneName, esc }).filter((g) => !mute.has(g.kind));
  } catch { return []; } // a check that fails never blocks a move
}

export function act(a: Action, checked = false) {
  if (!isBot(a.player)) hideTips(); // a move made: what was being explained has changed
  if (!checked) {
    const list = warningsFor(a);
    if (list.length) { app.warning = { action: a, list }; render(); return; }
  }
  const before = G();
  const r = isOnline() ? playOnline(a) : tryApplyAction(before, a);
  if (!r.ok) {
    app.msg = r.error;
    render();
    return;
  }
  app.undo = recordMove(app.undo ?? newUndoLog(before), before, a, r);
  app.game = r.state;
  if (!isBot(a.player)) app.seenLog[a.player] = r.state.log.length;
  // keep a half-built choice (e.g. a structure draft) when it was a computer player who moved
  if (!isBot(a.player)) resetTransient(); else app.msg = '';
  if (actor() && actor() === a.player && !isBot(a.player)) app.seenBy = a.player; // same player keeps going: no cover
  save();
  render();
  animate(before, r.state, r.events);
  tutorialHook('action', a);
}

/** Undo works only inside your own turn: once you end your turn, play passes on and it is locked in. */
/** Practice mode: work out every move so far from the game's log, so Undo can go back into earlier turns
 *  (also of a game that was not in practice mode until now). Keeps the current log if that fails. */
function withFullHistory() {
  const g = app.game;
  if (!g || !app.undo?.unlimited || app.undo.checkpoint.log.length <= 1) return;
  const r = rebuildHistory(g);
  if ('error' in r) { app.msg = `Practice: Undo can only go back to when practice was switched on (${r.error}).`; return; }
  app.undo = r.log;
}

function canUndo(): boolean {
  if (isOnline()) return canUndoOnline();
  if (practiceOn()) return !!app.undo && engineCanUndo(app.undo, humans()[0], { rollBack: botIds() });
  const who = actor();
  if (!who || isBot(who) || !app.game || !app.undo) return false;
  if (!engineCanUndo(app.undo, who)) return false;
  // only skips of empty steps since the turn began: nothing of yours to take back
  if (app.undo.moves.every((m) => m.action.type === 'endStep')) {
    const c = app.undo.checkpoint;
    return !!c.working && stepsWithMoves(c, who).includes(c.working.step);
  }
  return true;
}

function undo() {
  if (!canUndo()) return;
  undoOnce();
  // a step with nothing to do is skipped by itself: take that skip back too, with the move before it
  for (let i = 0; i < 8 && needsAdvance() && canUndo(); i++) undoOnce();
  render();
}

function undoOnce() {
  if (isOnline()) {
    // online, the move taken back is recorded like any other, and every page takes it back the same way
    const st = undoOnline();
    if (!st) return;
    app.game = st;
  } else {
    const r = practiceOn() ? undoMove(app.undo!, humans()[0], { rollBack: botIds() }) : undoMove(app.undo!, actor()!);
    if (!r) return;
    app.game = r.state;
    app.undo = r.log;
  }
  resetTransient();
  fxClear();
  save();
}

// ---------------------------------------------------------------- motion

function animate(before: GameState, after: GameState, events: GameEvent[]) {
  if (!app.settings.anim) {
    // milestones are always celebrated (as a still card when motion is off)
    const ms = events.filter((e) => e.type === 'milestone');
    fxQueue(ms.map((e) => () => { const m = e.milestone as MilestoneId; fxMilestone(milestoneBadge(m, 96), MILESTONES[m].name, MILESTONES[m].effect, playerOf(after, e.player as string).name, hexOf(e.player as string), true); return 2300; }));
    return;
  }
  const steps: (() => number)[] = [];
  const scene = (name: string) => (hasArt(name) ? artUrl(name)! : '');
  const banner = (title: string, sub = '', pic = '') => steps.push(() => { fxBanner(title, sub, pic); return pic ? 1900 : 1300; });
  let phase = before.phase;
  for (const e of events) {
    if (e.type === 'turnStart') banner(`Turn ${e.turn}`, (e.turn as number) === 1 ? 'Everyone starts with just a CEO' : 'Restructuring', scene('phase-restructuring'));
    if (e.type === 'bankBreak') banner('The bank breaks!', e.count === 1 ? 'Reserve cards are revealed' : 'The game ends after this dinner', scene('screen-bank-break'));
    if (e.type === 'milestone') {
      const id = e.player as string;
      const m = e.milestone as MilestoneId;
      steps.push(() => { fxMilestone(milestoneBadge(m, 96), MILESTONES[m].name, MILESTONES[m].effect, playerOf(after, id).name, hexOf(id)); return 2750; });
    }
    if (e.type === 'sale') {
      if (phase !== 'dinnertime') { phase = 'dinnertime'; banner('Dinnertime', 'Houses buy from the best chain', scene('phase-dinnertime')); }
      steps.push(() => {
        fxFloat(`[data-house="${e.house}"]`, `+$${e.income}`, 'gold', hexOf(e.player as string));
        return 650;
      });
    }
    if (e.type === 'noSale' && phase !== 'dinnertime') { phase = 'dinnertime'; banner('Dinnertime', 'Houses buy from the best chain', scene('phase-dinnertime')); }
    if (e.type === 'marketing') {
      const placed = (e.placed as { house: number; tokens: number }[]) ?? [];
      if (phase !== 'marketing') { phase = 'marketing'; banner('Marketing', 'Campaigns create demand', scene('phase-marketing-campaigns')); }
      if (placed.length) steps.push(() => {
        for (const p of placed) fxFloat(`[data-house="${p.house}"]`, `+${p.tokens} ${e.good}`, 'good');
        return 600;
      });
    }
    if (e.type === 'payment' && e.reason === 'salaries' && phase !== 'payday') { phase = 'payday'; }
  }
  if (before.phase !== after.phase && ['restructuring', 'order_of_business', 'working', 'payday', 'cleanup'].includes(after.phase) && !events.some((e) => e.type === 'turnStart'))
    banner(phaseName(after.phase), '', scene('phase-' + PHASE_ART[after.phase]));
  if (after.phase === 'game_over') banner('Game over', `${playerOf(after, after.ranking![0]).name} wins`, scene('screen-victory'));
  fxQueue(steps);
}

// ---------------------------------------------------------------- computer players

const botCache = new Map<string, Bot>();
let botTimer = 0;

function botFor(id: string): Bot {
  const seat = app.bots[id];
  const key = `${id}|${seat.difficulty}`;
  let b = botCache.get(key);
  if (!b) {
    b = createBot({ difficulty: seat.difficulty, seed: 7919 * (Number(id.replace(/\D/g, '')) || 1) });
    botCache.set(key, b);
  }
  return b;
}

/** Let one computer player act after a short pause, so people can follow along. */
function scheduleBots() {
  if (botTimer || tutorial.on || app.botsPaused || !app.game || app.screen !== 'game' || app.game.phase === 'game_over') return;
  // online, the computer players move only on the page keeping the game
  if (!runsBots()) return;
  const d = getPendingDecisions(app.game).find((x) => isBot(x.player));
  if (!d) return;
  // While a person is choosing (including secret choices made at the same time), the computer players
  // wait, so the page never redraws under someone's hand. They answer right after.
  if (decision() && !isBot(decision()!.player)) return;
  botTimer = window.setTimeout(() => {
    botTimer = 0;
    if (!app.game || app.botsPaused || tutorial.on || app.screen !== 'game' || !runsBots()) return;
    // let the last move's animation (sales, a milestone) finish before the next move, so nothing piles up
    if (fxBusy()) { botTimer = window.setTimeout(() => { botTimer = 0; scheduleBots(); }, 150); return; }
    const now = getPendingDecisions(app.game).find((x) => isBot(x.player));
    if (!now) return;
    let a: Action;
    try {
      a = botFor(now.player).chooseAction(app.game, now.player);
    } catch (e) {
      app.msg = `A computer player got stuck: ${(e as Error).message}`;
      app.botsPaused = true;
      return render();
    }
    act(a);
  }, app.settings.anim ? 550 : 40);
}


// ---------------------------------------------------------------- rendering

const root = () => document.getElementById('app')!;

/** Scrollable parts of the page, whose position a redraw keeps (the page is redrawn whole after every move, the
 *  computer players' included). Tray rows are kept per company and the staff board per tab. */
const SCROLLERS = ['.sidescroll', '.sidefoot', '.trayin', '.log', '.org', '.hand', '.staffboard .sscroll', '.ptree', '.inspect', '.warnmodal'];
function scrollKey(sel: string, i: number): string {
  const tray = sel === '.org' || sel === '.hand' || sel === '.trayin' ? `@${app.trayPlayer ?? ''}` : '';
  const board = sel.startsWith('.staffboard') || sel === '.ptree' ? `@${app.campaigns ? 'campaigns' : app.staff ?? ''}` : '';
  return `${sel}#${i}${tray}${board}`;
}

export function render() {
  renderPage();
  autoAdvance();
}
function renderPage() {
  const kept = new Map<string, [number, number]>();
  for (const sel of SCROLLERS) document.querySelectorAll(sel).forEach((el, i) => { if (el.scrollTop || el.scrollLeft) kept.set(scrollKey(sel, i), [el.scrollTop, el.scrollLeft]); });
  renderInner();
  for (const sel of SCROLLERS) document.querySelectorAll(sel).forEach((el, i) => { const k = kept.get(scrollKey(sel, i)); if (k) { el.scrollTop = k[0]; el.scrollLeft = k[1]; } });
  refreshTips(); // a tip whose thing was redrawn away gives way to what is under the pointer now
}
function renderInner() {
  document.body.classList.toggle('big-text', app.settings.bigText);
  document.body.classList.toggle('still', !app.settings.anim); // Motion off: nothing bounces
  if (isOnline() && !app.game) {
    root().innerHTML = lobbyHtml();
    return;
  }
  if (app.screen === 'setup' || !app.game) {
    root().innerHTML = setupScreen();
    drawOnline(true);
    renderCoach();
    return;
  }
  scheduleBots();
  const s = G();
  // reset per-decision drafts when the decision changes
  const d = decision();
  const key = `${s.turn}|${s.phase}|${d?.player}|${d?.kind}`;
  if (key !== app.stateKey) {
    app.stateKey = key;
    app.fire = new Set();
    app.keep = {};
    if (d?.kind !== 'submitStructure') app.draft = null;
    if (d?.kind === 'freezer') app.keep = greedyKeep(playerOf(s, d.player));
  }
  if (needCover()) {
    root().innerHTML = cover();
    renderCoach();
    return;
  }
  if (d?.kind === 'submitStructure' && app.draftFor !== `${s.turn}|${d.player}`) {
    const p = playerOf(s, d.player);
    const last = lastStructure(s, p);
    // first time (or last turn's people are gone): start from a sensible full company, not an empty one
    app.draft = last.length ? withNewcomers(s, p, last) : (suggestStructures(s, p).at(-1) ?? []);
    app.draftFor = `${s.turn}|${d.player}`;
  }
  const v = view();
  const hire = hireNow(v);
  if (hire && d && app.staffAuto !== `${s.turn}|${d.player}`) { app.staffAuto = `${s.turn}|${d.player}`; app.staff = 'hire'; }
  if (app.staff === 'hire' && !hire) app.staff = null; // opened for hiring: hiring is over
  const train = trainNow(v);
  // once hiring is done, the board opens again for training (once per turn)
  if (train && !hire && d && app.staffAutoTrain !== `${s.turn}|${d.player}`) { app.staffAutoTrain = `${s.turn}|${d.player}`; app.staff = 'train'; }
  if (app.staff === 'train' && !train) app.staff = hire ? 'hire' : null;
  root().innerHTML = `<div class="layout">
<div class="topbar">${topbar(v)}</div>
<div class="mapwrap${app.focus ? ` focus-on` : ''}" id="mapwrap" ${app.focus ? `data-focusp="${app.focus}"` : ''}>${mapHtml(v)}<div class="mapctl"><button data-do="zoom-in" title="Zoom in">+</button><button data-do="zoom-out" title="Zoom out">−</button><button data-do="zoom-fit" title="Fit">Fit</button><button data-do="measure" class="${app.measure ? 'on' : ''}" title="Measure the road distance between two places (as dinnertime counts it)">⟷ Distance</button><button data-do="buyers" class="${app.settings.buyers ? 'on' : ''}" title="Show which restaurant each house would buy from if dinner were now">Who buys where</button><button data-do="contests" class="${app.settings.contests ? 'on' : ''}" title="Show who each house would buy from if every chain had plenty of stock: price + distance alone">Who wins where</button><button data-do="nearest" class="${app.settings.nearest ? 'on' : ''}" title="Show which open restaurant each house is nearest by road (tile borders crossed)">Nearest restaurant</button>${replayButtons(v)}</div>${buyersKey(v)}${contestsKey(v)}${nearestKey(v)}${inspectPanel(v)}${caption(v)}</div>
<div class="tray" id="tray">${replayBar(v)}${choiceBar(v)}<div class="trayin">${tray(v)}</div></div>
<div class="side"><div class="sidescroll">${isOnline() ? onlineBox() : ''}${record(v)}</div>${sideSplitter()}<div class="sidefoot">${nowPanel(v)}</div><div class="undobar">${undoButton()}</div></div>
${app.openings ? openingsBoard(v) : app.campaigns && !activeChoice() && !app.measure ? campaignBoard(v) : app.staff && !activeChoice() && !app.measure ? staffBoard(v, app.staff, hire, train, ownedBy(v, myDecision()?.player ?? viewer())) : ''}${splitters()}</div>${warningModal()}${dinnerModal(v)}`; // stands aside while a choice or the distance tool uses the map and tray
  applyView();
  drawOverlay();
  if (app.focus) for (const el of document.querySelectorAll('#mapwrap [data-owner]')) el.classList.toggle('lit', el.getAttribute('data-owner') === app.focus);
  renderCoach();
}

/** "While you were away": what every other chain did since this player last looked. Public facts only. */
function awayDigest(a: string): string {
  const s = G();
  const since = app.seenLog[a];
  if (since === undefined || since >= s.log.length) return '';
  const rows = s.turnOrder.filter((id) => id !== a).map((id) => {
    const lines = recapFor(s, id, since);
    return `<div class="awayp"><div class="awayh"><span class="dot" style="background:${hexOf(id)}"></span>${who(id)} <span class="dim">${money(playerOf(s, id).cash)}</span></div>${lines.length ? lines.map((l) => `<div>${l}</div>`).join('') : '<div class="dim">Nothing new.</div>'}</div>`;
  }).join('');
  if (!rows.includes('<div>') && !worldNews(s, since).length) return '';
  const mine = recapFor(s, a, since).filter((l) => /Sold|Paid|bonuses|milestone/i.test(l));
  const news = worldNews(s, since);
  return `<div class="away"><h3>While you were away</h3>${rows}${mine.length ? `<div class="awayp"><div class="awayh">You</div>${mine.map((l) => `<div>${l}</div>`).join('')}</div>` : ''}${news.map((n) => `<div class="news">${n}</div>`).join('')}</div>`;
}

function cover(): string {
  const a = actor()!;
  const d = decision()!;
  const p = playerOf(G(), a);
  const what = d.kind === 'submitStructure' ? 'set up your company for this turn in secret' : d.kind === 'chooseReserve' ? 'pick your bank reserve card in secret'
    : d.kind === 'payday' ? 'pay salaries' : d.kind === 'freezer' ? 'decide what goes in the freezer' : d.kind === 'chooseTurnOrder' ? 'pick your place in the turn order'
    : d.kind === 'placeInitialRestaurant' ? 'open your first restaurant' : 'take your turn';
  return `<div class="cover">${hasArt('back-employee') ? `<div class="backs">${img('back-employee')}${img('back-milestone')}${img('back-bank-reserve')}</div>` : ''}<span class="dot" style="width:46px;height:46px;background:${hexOf(a)}"></span>
<div class="who" style="color:${hexOf(a)}">${esc(p.name)}</div><p>Pass the screen to ${esc(p.name)}. ${esc(p.name)}, it's time to ${what}.</p>
${awayDigest(a)}<button class="primary" data-do="uncover">I'm ${esc(p.name)}, show my screen</button>
<button data-do="menu-new" class="dim" style="margin-top:30px">Back to the start screen</button></div>`;
}

// ---- top bar

function topbar(v: GameState): string {
  const d = decision();
  const turn = d ? `<span class="dot" style="background:${hexOf(d.player)}"></span>${esc(playerOf(v, d.player).name)}${d.simultaneous && v.waitingFor.length > 1 ? ` <small class="dim">(+${v.waitingFor.length - 1} more)</small>` : ''}` : '';
  return `<span class="round">${v.phase.startsWith('setup') ? 'Setting up' : `Turn ${v.turn}`}</span>
<span class="chip" data-tip="phase:${v.phase}">${esc(phaseName(v.phase))}</span>
<span class="chip" data-tip="kw:bank">${ICONS.bank} Bank ${money(v.bank)}${v.bankBreaks ? ` · broke ${v.bankBreaks}×` : ''}</span>${reserveForecastChip(v)}
<span class="chip" data-tip="kw:slots">CEO slots ${v.ceoSlots}${v.nextCeoSlots && v.nextCeoSlots !== v.ceoSlots ? ` → ${v.nextCeoSlots}` : ''}</span>
${practiceFits() ? `<button class="tb${practiceOn() ? ' on' : ''}" data-do="toggle-practice" title="${practiceOn() ? 'Practice is on: Undo can go back past the end of your turn, into earlier turns. Click to turn it off (everything so far is then locked in).' : 'Turn on practice: Undo can go back past the end of your turn, into earlier turns; the computer players then decide again. Moves already locked in before now stay locked.'}">${practiceOn() ? 'Practice on' : 'Practice off'}</button>` : ''}
<button class="tb${app.staff ? ' on' : ''}" data-do="staff-toggle" title="Every employee card and what it does">Staff cards</button>
<button class="tb${app.campaigns ? ' on' : ''}" data-do="campaigns-toggle" title="Every marketing tile: which are free, what each kind does, and how campaigns work">Campaigns</button>
<button class="tb${app.openings ? ' on' : ''}" data-do="openings-toggle" title="The common ways to start a game, and the milestones each one goes for">Openings</button>
<button class="tb" data-do="toggle-anim">${app.settings.anim ? 'Motion on' : 'Motion off'}</button>
<button class="tb" data-do="toggle-text">${app.settings.bigText ? 'Text: large' : 'Text: normal'}</button>
<button class="tb" data-do="toggle-warn" title="Ask before a move that would quietly cost you: staff you could not pay, stock thrown away, a campaign that reaches nobody, staff left unused, a cart operator that can reach no drinks">${app.settings.warn === false ? 'Warnings off' : (app.settings.mute ?? []).length ? 'Warnings: some' : 'Warnings on'}</button>
${Object.keys(app.bots).length && !tutorial.on ? `<button class="tb" data-do="toggle-bots" title="Pause or resume the computer players">${app.botsPaused ? '▶ Computer players' : '⏸ Computer players'}</button>` : ''}
<button class="tb" data-do="menu-new"${isOnline() ? ' title="Leave the online game: it goes on, and you can come back to it from Play online"' : ''}>${isOnline() ? 'Leave' : 'Menu'}</button>
<span class="turn">${turn}</span>`;
}

// ---- map

function currentStep(): Step | null {
  const c = activeChoice();
  if (!c) return null;
  const st = nextStep(G(), c);
  return 'facet' in st ? st : null;
}

function activeChoice(): Choice | null {
  if (app.choice) return app.choice;
  const d = myDecision();
  if (d?.kind === 'placeInitialRestaurant') {
    const all = getLegalActions(G(), d.player).filter((a) => a.type === 'placeInitialRestaurant');
    if (all.length) return { title: 'First restaurant', all, picked: [] };
  }
  return null;
}

function mapHtml(v: GameState): string {
  const st = currentStep();
  const go = st ? new Set(stepCells(st).keys()) : new Set<string>();
  // opening restaurant: entrances ruled out only because another entrance is already on that map tile
  const blocked = new Map<string, string>();
  if (st?.facet.key === 'entrance' && st.options[0]?.actions[0]?.type === 'placeInitialRestaurant')
    for (const x of initialPlacementsBlockedByTile(G())) {
      const e = cornerCell(x.topLeft, x.entrance);
      blocked.set(`${e.r},${e.c}`, 'kw:sharedtile');
    }
  return renderMap(v, { colour: colourOf, go, blocked, edges: st ? edgeOptions(st) : [], selected: app.inspect, under: app.replay ? replayLayer() : buyersLayer(v) + contestsLayer(v) + nearestLayer(v) });
}

// ---- who buys where: what dinnertime would do now (the engine plays it out on a copy)

let forecastCache: { s: GameState; f: DinnerForecast[] } | null = null;
/** What dinner would do now. Played out on the full game (a player's view hides the rivals' reserve cards, which a
 *  bank break during dinner turns over); only the sales are shown, and they do not depend on anything hidden. */
function forecast(_v?: GameState): DinnerForecast[] {
  const s = G();
  if (forecastCache?.s !== s) {
    let f: DinnerForecast[] = [];
    try { f = forecastDinnertime(s); } catch { /* never let a preview break the page */ }
    forecastCache = { s, f };
  }
  return forecastCache.f;
}

function buyersLayer(v: GameState): string {
  if (!app.settings.buyers || v.phase === 'game_over' || v.phase.startsWith('setup')) return '';
  return houseLines(v, forecast(v).map((e) => ({ house: e.house, player: e.player, entrance: e.entrance, label: e.player ? `+$${e.income}` : 'no sale' })));
}

let contestCache: { s: GameState; f: ContestForecast[] } | null = null;
/** Who each house with demand would buy from if every chain had plenty of stock (the engine's forecastContests). */
function contests(): ContestForecast[] {
  const s = G();
  if (contestCache?.s !== s) {
    let f: ContestForecast[] = [];
    try { f = forecastContests(s); } catch { /* never let a preview break the page */ }
    contestCache = { s, f };
  }
  return contestCache.f;
}

function contestsLayer(v: GameState): string {
  if (!app.settings.contests || v.phase === 'game_over' || v.phase.startsWith('setup')) return '';
  return houseLines(v, contests().map((e) => {
    const w = e.ranked[0];
    // a close call is worth seeing: how far ahead the winner is of the next chain (price + distance)
    const lead = e.ranked[1] ? e.ranked[1].score - w.score : null;
    return { house: e.house, player: w?.player ?? null, entrance: e.entrance, label: w ? `$${e.income}${lead === 0 ? ' · tie' : lead !== null && lead <= 2 ? ` · by ${lead}` : ''}` : 'nobody reaches' };
  }));
}

/** A line from each house to the restaurant entrance it goes to, with a pill over the house (its number and a label). */
function houseLines(v: GameState, f: { house: number; player: string | null; entrance: Pos | null; label: string }[]): string {
  const mid = (cells: Pos[]) => ({ x: cells.reduce((n, q) => n + sqx(q.c), 0) / cells.length + SQ / 2, y: cells.reduce((n, q) => n + sqy(q.r), 0) / cells.length + SQ / 2 });
  const lines: string[] = [];
  const pills: string[] = [];
  for (const e of f) {
    const h = v.map.houses.find((x) => x.id === e.house);
    if (!h) continue;
    const a = mid(h.cells);
    if (!e.player || !e.entrance) {
      // the pill sits over the house's number tag, so it carries the number itself
      const nl = `#${h.number} · ${e.label}`;
      const nw = 14 + nl.length * 6.6;
      pills.push(`<g transform="translate(${a.x},${a.y - 22})"><rect x="${-nw / 2}" y="-10" width="${nw}" height="19" rx="9.5" fill="#2b2f38" stroke="#9aa0aa" stroke-width="1.5"/><text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#d8dbe0">${nl}</text></g>`);
      continue;
    }
    const col = hexOf(e.player);
    const b = { x: sqx(e.entrance.c) + SQ / 2, y: sqy(e.entrance.r) + SQ / 2 };
    // a gentle bend, so lines to the same restaurant fan out instead of lying on top of each other
    const mx = (a.x + b.x) / 2 - (b.y - a.y) * 0.18, my = (a.y + b.y) / 2 + (b.x - a.x) * 0.18;
    const d = `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`;
    lines.push(`<path d="${d}" fill="none" stroke="#0009" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="9 5"/><circle cx="${b.x}" cy="${b.y}" r="6" fill="${col}" stroke="#fff" stroke-width="2"/><circle cx="${a.x}" cy="${a.y}" r="4" fill="${col}" stroke="#fff" stroke-width="1.5"/>`);
    const label = `#${h.number} · ${e.label}`;
    const w = 14 + label.length * 6.9;
    pills.push(`<g transform="translate(${a.x},${a.y - 22})"><rect x="${-w / 2}" y="-10" width="${w}" height="19" rx="9.5" fill="${col}" stroke="#fff" stroke-width="1.5"/><text x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">${label}</text></g>`);
  }
  return `<g class="buyers" pointer-events="none">${lines.join('')}${pills.join('')}</g>`;
}

// ---- nearest restaurant: which open restaurant each house is closest to by road (the engine measures it)

const houseMid = (cells: Pos[]) => ({ x: cells.reduce((n, q) => n + sqx(q.c), 0) / cells.length + SQ / 2, y: cells.reduce((n, q) => n + sqy(q.r), 0) / cells.length + SQ / 2 });
function mapLine(a: { x: number; y: number }, b: { x: number; y: number }, col: string, dash = '9 5'): string {
  const mx = (a.x + b.x) / 2 - (b.y - a.y) * 0.18, my = (a.y + b.y) / 2 + (b.x - a.x) * 0.18;
  const d = `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`;
  return `<path d="${d}" fill="none" stroke="#0009" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${dash}"/><circle cx="${b.x}" cy="${b.y}" r="6" fill="${col}" stroke="#fff" stroke-width="2"/><circle cx="${a.x}" cy="${a.y}" r="4" fill="${col}" stroke="#fff" stroke-width="1.5"/>`;
}
function mapPill(a: { x: number; y: number }, label: string, fill: string, stroke = '#fff'): string {
  const w = 14 + label.length * 7;
  return `<g transform="translate(${a.x},${a.y - 22})"><rect x="${-w / 2}" y="-10" width="${w}" height="19" rx="9.5" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><text x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">${esc(label)}</text></g>`;
}

let nearestCache: { s: GameState; n: ReturnType<typeof nearestRestaurants> } | null = null;
function nearest(v: GameState) {
  if (nearestCache?.s !== v) { let n: ReturnType<typeof nearestRestaurants> = []; try { n = nearestRestaurants(v); } catch { /* preview only */ } nearestCache = { s: v, n }; }
  return nearestCache.n;
}

function nearestLayer(v: GameState): string {
  if (!app.settings.nearest || v.phase.startsWith('setup') && !v.restaurants.length) return '';
  const lines: string[] = [];
  const pills: string[] = [];
  for (const n of nearest(v)) {
    const h = v.map.houses.find((x) => x.id === n.house);
    if (!h) continue;
    const a = houseMid(h.cells);
    if (n.distance === null) { pills.push(mapPill(a, 'no road', '#2b2f38', '#9aa0aa')); continue; }
    for (const x of n.nearest) lines.push(mapLine(a, { x: sqx(x.entrance.c) + SQ / 2, y: sqy(x.entrance.r) + SQ / 2 }, hexOf(x.player), n.nearest.length > 1 ? '4 4' : '9 5'));
    pills.push(mapPill(a, `${n.distance}${n.nearest.length > 1 ? ' · tie' : ''}`, n.nearest.length > 1 ? '#555b66' : hexOf(n.nearest[0].player)));
  }
  return `<g class="buyers" pointer-events="none">${lines.join('')}${pills.join('')}</g>`;
}

function nearestKey(v: GameState): string {
  if (!app.settings.nearest) return '';
  const n = nearest(v);
  const ties = n.filter((x) => x.nearest.length > 1).length;
  return `<div class="buyerskey"><b>Nearest restaurant</b>: each house's line goes to the open restaurant fewest tile borders away by road, as dinnertime counts distance; the number is that distance${ties ? `, and ${ties} house${ties > 1 ? 's are' : ' is'} tied (a line to each)` : ''}. Price and stock are not counted here: <button class="see" data-do="buyers">Who buys where</button> shows who would actually sell.</div>`;
}

/** The note on the map while the lines are shown. */
function buyersKey(v: GameState): string {
  if (!app.settings.buyers || v.phase === 'game_over' || v.phase.startsWith('setup')) return '';
  const f = forecast(v);
  const sold = f.filter((e) => e.player);
  return `<div class="buyerskey"><b>Who buys where</b> if dinner were now: ${f.length ? `${sold.length} of ${f.length} house${f.length > 1 ? 's' : ''} with demand would buy` : 'no house wants anything yet'}. Houses buy in number order, so stock can run out before later houses. <button class="see" data-do="house-rules">How houses choose ›</button></div>`;
}

function contestsKey(v: GameState): string {
  if (!app.settings.contests || v.phase === 'game_over' || v.phase.startsWith('setup')) return '';
  const f = contests();
  const wins = new Map<string, number>();
  for (const e of f) if (e.ranked[0]) wins.set(e.ranked[0].player, (wins.get(e.ranked[0].player) ?? 0) + 1);
  const tally = [...wins].map(([id, n]) => `<span class="dot" style="background:${hexOf(id)}"></span> ${esc(playerOf(v, id).name)} ${n}`).join(' · ');
  return `<div class="buyerskey"><b>Who wins where</b> if every chain had plenty of stock: the lowest unit price + distance wins each house, nothing runs out. ${f.length ? `${tally || 'No chain reaches a house with demand.'}. The pill shows what the house would pay; "by N" marks a close call, "tie" one settled by the tie-breaks` : 'No house wants anything yet'}. <button class="see" data-do="house-rules">How houses choose ›</button></div>`;
}

/** How marketing campaigns work (on the campaigns board). The marketeer table is written from the engine's data, the
 *  rest from its marketing phase. */
function marketingRulesBody(v: GameState): string {
  const marketeers = (Object.keys(EMPLOYEES) as EmployeeType[]).filter((t) => EMPLOYEES[t].marketing && (!EMPLOYEES[t].module || moduleOn(v.content, EMPLOYEES[t].module!)));
  const mRow = (t: EmployeeType) => {
    const m = EMPLOYEES[t].marketing!;
    return `<tr><td><span class="orgname f-${familyOf(t)}" data-tip="emp:${t}">${esc(EMPLOYEES[t].name)}</span></td><td>${m.types.map((x) => `<span class="kw" data-kw="${x}">${x}</span>`).join(', ')}</td><td>${m.range === null ? 'anywhere' : `<span class="kw" data-kw="campaignrange">${m.range}</span> by road`}</td><td>${m.maxDuration} turns</td></tr>`;
  };
  const mass = moduleOn(v.content, 'mass_marketeers') ? '<li>Every <span class="orgname f-marketing" data-tip="emp:mass_marketeer">Mass Marketeer</span> at work, in any chain, adds a whole extra round of marketing.</li>' : '';
  return `<h3 class="sline-h">How marketing campaigns work</h3><div class="mrules"><ol>
<li>In the <b>Marketing</b> step of 9 to 5, a marketeer at work starts one <span class="kw" data-kw="campaign">campaign</span>: you pick a free tile, the food or drink to advertise and how many turns it runs (up to the marketeer's limit). The marketeer is <span class="kw" data-kw="busy">busy</span> until it ends.</li>
<li>At every <b>Marketing phase</b> (after payday), campaigns go in tile-number order, #1 first (that is the only difference between tiles of one kind and size). Each puts <b>1 <span class="kw" data-kw="demand">demand</span></b> for its item on every house it reaches (radio: 2, with "First radio campaign"). A house holds at most ${HOUSE_DEMAND_LIMIT} (${GARDEN_HOUSE_DEMAND_LIMIT} with a <span class="kw" data-kw="garden">garden</span>); a full house takes no more.</li>
${mass}<li>Then each campaign's time drops by one turn; at none left it is taken off and its marketeer comes back. <span class="kw" data-kw="eternal">Eternal</span> campaigns never run out.</li>
<li>Demand belongs to nobody: at dinner the house buys from whichever chain wins it. Advertising what you cannot sell feeds your rivals.</li>
</ol>
<table class="rtable"><thead><tr><th>Marketeer</th><th>Can start</th><th>Range</th><th>Longest</th></tr></thead><tbody>${marketeers.map(mRow).join('')}</tbody></table>
<div class="dim">Hover a campaign on the map to see the houses it reaches.</div></div>`;
}

const CAMPAIGN_WHAT: Record<CampaignType, { goes: string; reaches: string }> = {
  billboard: { goes: 'On empty squares next to a road', reaches: 'Houses touching its sides' },
  mailbox: { goes: 'On 1 empty square next to a road', reaches: 'Every house in its block (closed in by roads)' },
  airplane: { goes: 'Off the board, along one edge', reaches: 'Every house in the rows or columns it covers' },
  radio: { goes: 'On 1 empty square next to a road', reaches: 'Every house on its map tile and the 8 around it' },
};

/** The marketing campaigns board (top bar): every tile of the game, which are still free and what each kind does,
 *  then how campaigns work. Free tiles and running campaigns are the engine's (campaignTiles, campaigns). */
function campaignBoard(v: GameState): string {
  // campaignTiles: the tiles in this game; the engine says which of them no campaign is using
  const inGame = new Set(v.campaignTiles);
  const free = new Set(availableCampaignNumbers(v));
  const running = new Map(v.campaigns.map((c) => [c.number, c]));
  const shape = (t: (typeof MARKETING_TILES)[number]) => t.type === 'airplane' ? `${t.size} row${t.size === 1 ? '' : 's'} or column${t.size === 1 ? '' : 's'} wide` : t.w * t.h > 1 ? '2 squares' : '1 square';
  const tileCard = (t: (typeof MARKETING_TILES)[number]) => {
    const c = running.get(t.number);
    let state: string; let cls: string;
    if (free.has(t.number)) { state = '<span class="mfree">Free</span>'; cls = 'free'; }
    else if (c) { state = `${who(c.owner)} · ${goodIcon(c.good, 14)} ${esc(c.good)} · ${c.eternal ? '<span class="kw" data-kw="eternal">eternal</span>' : `${c.remaining} turn${c.remaining === 1 ? '' : 's'} left`}`; cls = 'used'; }
    else if (!inGame.has(t.number)) { state = `<span class="dim">Not used with ${v.players.length} players</span>`; cls = 'out'; }
    else { state = '<span class="dim">In use</span>'; cls = 'used'; }
    return `<div class="mtile ${cls}"><div class="mnum">#${t.number}</div><div class="micon">${campaignIcon(t.type, 34)}</div><div class="mshape">${shape(t)}</div><div class="mstate">${state}</div></div>`;
  };
  const types: CampaignType[] = ['billboard', 'mailbox', 'radio', 'airplane'];
  const rows = types.map((type) => {
    const ts = MARKETING_TILES.filter((t) => t.type === type);
    const left = ts.filter((t) => free.has(t.number)).length;
    const w = CAMPAIGN_WHAT[type];
    return `<div class="mrow"><div class="mwhat"><h3 class="sline-h">${campaignIcon(type, 18)} <span class="kw" data-kw="${type}">${cap(type)}</span> <span class="dim">· ${left} of ${ts.filter((t) => inGame.has(t.number)).length} free</span></h3>
<div><b>Goes:</b> ${w.goes}.</div><div><b>Reaches:</b> ${w.reaches}.</div></div><div class="mtiles">${ts.map(tileCard).join('')}</div></div>`;
  }).join('');
  const totalFree = free.size;
  return `<div class="staffboard mktboard" role="dialog" aria-label="Marketing campaigns">
<div class="shead"><b>Marketing campaigns</b><span class="dim shint">${totalFree} tile${totalFree === 1 ? '' : 's'} free. Lower numbers run first at Marketing. Hover a highlighted word to see what it means.</span><button data-do="campaigns-hide" title="Hide (Esc)">Hide ✕</button></div>
<div class="sscroll">${rows}${marketingRulesBody(v)}</div></div>`;
}

/** The reference card: how a house picks where to eat (the engine's rules, in words). */
function houseRulesCard(v: GameState): string {
  const stars = moduleOn(v.content, 'movie_stars');
  const ketchup = moduleOn(v.content, 'ketchup');
  return `<details class="box rulescard" data-details="house-rules"${app.opened['house-rules'] ? ' open' : ''}><summary><h2 style="display:inline">How houses choose a restaurant</h2></summary>
<ol>
<li>At <b>dinnertime</b> houses buy one at a time, <b>lowest house number first</b>.</li>
<li>A house buys its <b>whole <span class="kw" data-kw="demand">demand</span></b> from one chain, or nothing. Only chains with every item in <span class="kw" data-kw="stock">stock</span> can sell to it.</li>
<li>Of those, it picks the lowest <span class="kw" data-kw="score">unit price + distance</span>. Distance counts the tile borders the road crosses from the house to the chain's nearest open restaurant entrance (with a <span class="kw" data-kw="drivein">drive-in</span>, any corner of the restaurant).${ketchup ? ' A chain with the Ketchup milestone counts 1 less.' : ''}</li>
<li>Ties go to ${stars ? 'the better movie star, then ' : ''}the chain with <b>more waitresses</b> at work, then to the chain <b>earlier in turn order</b>.</li>
<li>The winner is paid unit price × items (×2 for a house with a <span class="kw" data-kw="garden">garden</span>), plus $5 per item it has a "first … marketed" milestone for. The items leave its stock, so later houses may go elsewhere.</li>
<li>A house nobody can serve keeps its demand for next turn. <span class="kw" data-kw="comingsoon">Coming soon</span> restaurants do not sell.</li>
</ol>
<div class="dim">Turn on <b>Who buys where</b> on the map to see what dinner would do right now.</div></details>`;
}

function drawOverlay() {
  const g = document.getElementById('overlay');
  if (!g) return;
  let p = app.hover;
  if (!p && app.inspect) p = inspectPreview(app.inspect);
  g.innerHTML = app.measure ? measureMarks(G()) : renderOverlay(G(), p);
}

function inspectPreview(q: Pos): Preview | null {
  const cell = G().map.cells[q.r][q.c];
  if (cell.kind === 'campaign') {
    const c = G().campaigns.find((x) => x.number === cell.campaignNumber);
    if (c) return { ghost: [], houses: housesReached(G(), c).map((h) => h.id) };
  }
  return null;
}

function applyView() {
  const svg = document.getElementById('mapsvg') as unknown as SVGSVGElement | null;
  if (!svg) return;
  const { w, h } = mapSize(G());
  const s = app.view.s;
  const vw = w / s, vh = h / s;
  app.view.x = Math.max(-w * 0.25, Math.min(w - vw + w * 0.25, app.view.x));
  app.view.y = Math.max(-h * 0.25, Math.min(h - vh + h * 0.25, app.view.y));
  svg.setAttribute('viewBox', `${app.view.x} ${app.view.y} ${vw} ${vh}`);
}

/** People not at work, in the order chosen: highest level first (then grouped by kind), by kind, or as hired. */
function sortCards(v: GameState, cards: Card[]): Card[] {
  const how = app.settings.beachSort ?? 'level';
  if (how === 'hired') return cards;
  const name = (c: Card) => EMPLOYEES[c.type].name;
  return [...cards].sort((a, b) => (how === 'level' ? levelOf(v, b.type) - levelOf(v, a.type) : 0) || name(a).localeCompare(name(b)));
}
function sortPicker(): string {
  const how = app.settings.beachSort ?? 'level';
  const opt = (k: string, label: string, tip: string) => `<button class="sortopt${how === k ? ' on' : ''}" data-sort="${k}" title="${tip}">${label}</button>`;
  return `<span class="sortby">Sort: ${opt('level', 'Level', 'Most trained first')}${opt('type', 'Kind', 'Grouped by kind, A to Z')}${opt('hired', 'Hired', 'In the order you got them')}</span>`;
}

/** Undo sits in the bottom right corner, under the action panel. */
function undoButton(): string {
  return `<button class="tb undo" data-do="undo" ${canUndo() ? '' : 'disabled'} title="${practiceOn() ? 'Practice: take back your last move, even from earlier turns (the computer players decide again)' : 'Take back your last move this turn (ending your turn locks your moves in)'}">↶ Undo</button>`;
}

function caption(v: GameState): string {
  if (app.measure) return `<div class="caption measure">${measureText(v)}</div>`;
  const st = currentStep();
  if (st) return ''; // the choice bar above the tray asks the question; saying it twice only covers the map
  const d = decision();
  if (d?.kind === 'working' && v.working) return `<div class="caption"><b>${esc(STEP_NAMES[v.working.step])}</b> Click a glowing card in your company, or a button on the right.</div>`;
  return '';
}

// ---- the distance tool: road distance between two places, counted by the engine exactly as at dinnertime

/** What a clicked square stands for: the whole house (garden included), a restaurant's entrance, or the square itself. */
function measurePlace(v: GameState, q: Pos): { cells: Pos[]; name: string } {
  const cell = v.map.cells[q.r][q.c];
  if (cell.kind === 'house' || cell.kind === 'garden') {
    const h = v.map.houses.find((x) => (cell.houseId ? x.id === cell.houseId : x.garden?.some((g) => g.r === q.r && g.c === q.c)));
    if (h) return { cells: houseSqs(h), name: `House ${h.number}` };
  }
  if (cell.kind === 'restaurant') {
    const r = v.restaurants.find((x) => x.id === cell.restaurantId);
    if (r) return { cells: entrances(r, false), name: `${esc(playerOf(v, r.owner).name)}'s restaurant` };
  }
  if (cell.kind === 'drink') return { cells: [q], name: `${cap(cell.drink ?? 'drink')} source` };
  return { cells: [q], name: cell.kind === 'road' ? 'Road' : 'Square' };
}

function measureText(v: GameState): string {
  const m = app.measure!;
  if (!m.a) return '<b>Distance</b> Click the first place: a house, a restaurant, a road or any square. <span class="dim">Esc to stop</span>';
  const A = measurePlace(v, m.a);
  if (!m.b) return `<b>Distance</b> From ${A.name}: now click the second place.`;
  const B = measurePlace(v, m.b);
  const d = distanceBetween(v.map, A.cells, B.cells);
  const what = d === Infinity ? 'no road joins them' : `<b class="big">${d}</b> tile border${d === 1 ? '' : 's'} by road`;
  return `<b>Distance</b> ${A.name} → ${B.name}: ${what}. <span class="dim">Click again to measure another</span>`;
}

function measureMarks(v: GameState): string {
  const m = app.measure;
  if (!m) return '';
  const box = (cells: Pos[], colour: string) => cells.map((q) => `<rect x="${sqx(q.c) + 1.5}" y="${sqy(q.r) + 1.5}" width="${SQ - 3}" height="${SQ - 3}" rx="4" fill="${colour}33" stroke="${colour}" stroke-width="3" pointer-events="none"/>`).join('');
  return (m.a ? box(measurePlace(v, m.a).cells, '#ffd76a') : '') + (m.b ? box(measurePlace(v, m.b).cells, '#7fe0ff') : '');
}

function inspectPanel(v: GameState): string {
  const q = app.inspect;
  if (!q) return '';
  const { title, rows } = cellInfo(v, q);
  return `<div class="inspect"><div class="ihead"><b>${esc(title)}</b><button data-do="close-inspect">✕</button></div>${rows.join('')}</div>`;
}

/** What is on a map square, in words: for the inspect panel (click) and the hover tip. */
function cellInfo(v: GameState, q: Pos): { title: string; rows: string[]; kind: string } {
  const cell = v.map.cells[q.r][q.c];
  const rows: string[] = [];
  let title = 'Square';
  if (cell.kind === 'house' || cell.kind === 'garden') {
    const h = v.map.houses.find((x) => (cell.houseId ? x.id === cell.houseId : x.garden?.some((g) => g.r === q.r && g.c === q.c)));
    if (h) {
      title = `House ${h.number}`;
      rows.push(`<div>${h.garden ? '<span class="kw" data-kw="garden">Garden</span>: pays double, holds 5 demand.' : 'No garden: holds 3 demand.'}</div>`);
      rows.push(`<div><span class="kw" data-kw="demand">Demand</span>: ${h.demand.length ? h.demand.map((g) => goodIcon(g)).join(' ') : '<span class="dim">none yet</span>'}</div>`);
      if (h.demand.length) {
        // what dinner would do now (stock running out house by house), and the full ranking for comparison
        const ranked = rankChainsForHouse(v, h);
        const fc = v.phase.startsWith('setup') || v.phase === 'game_over' ? undefined : forecast(v).find((e) => e.house === h.id);
        const win = fc?.player ? ranked.find((r) => r.player === fc.player) : ranked[0];
        if (fc && !fc.player) rows.push(ranked.length ? `<div>Would buy nothing if dinner were now: ${ranked.map((r) => who(r.player)).join(', ')} would have sold out to earlier houses.</div>` : '<div class="dim">No chain has everything it wants yet.</div>');
        else if (win) {
          rows.push(`<div>Would buy from ${who(win.player)} if dinner were now: $${win.price} + ${win.distance} = <span class="kw" data-kw="score">${win.score}</span>${fc ? `, earning $${fc.income}` : ''}.</div>`);
          const sold = ranked.filter((r) => ranked.indexOf(r) < ranked.indexOf(win));
          if (sold.length) rows.push(`<div class="dim">${sold.map((r) => `${who(r.player)} (${r.score})`).join(', ')} would score better but will have sold out to earlier houses.</div>`);
          rows.push(...ranked.filter((r) => ranked.indexOf(r) > ranked.indexOf(win)).map((r) => `<div class="dim">then ${who(r.player)}: ${r.score}</div>`));
        } else rows.push('<div class="dim">No chain has everything it wants yet.</div>');
      }
    }
  } else if (cell.kind === 'restaurant') {
    const r = v.restaurants.find((x) => x.id === cell.restaurantId);
    if (r) {
      title = 'Restaurant';
      const p = playerOf(v, r.owner);
      rows.push(`<div>${who(r.owner)}'s restaurant${r.status === 'coming_soon' ? ': opens next turn' : ''}.</div><div>Unit price $${unitPrice(v, p)}.</div>`);
    }
  } else if (cell.kind === 'drink') {
    title = `${cap(cell.drink!)} source`;
    rows.push(`<div>Buyers who pass by pick up ${cell.drink}. ${goodIcon(cell.drink!, 22)}</div>`);
  } else if (cell.kind === 'campaign') {
    const c = v.campaigns.find((x) => x.number === cell.campaignNumber);
    if (c) {
      title = `${cap(c.type)} #${c.number}`;
      const reached = housesReached(G(), c);
      const per = c.type === 'radio' && playerOf(v, c.owner).milestones.includes('first_radio') ? 2 : 1;
      rows.push(`<div>${who(c.owner)}'s <span class="kw" data-kw="${c.type}">${c.type}</span> advertises ${goodIcon(c.good)} ${c.good}; ${c.eternal ? '<span class="kw" data-kw="eternal">eternal</span>' : `${c.remaining} turn${c.remaining > 1 ? 's' : ''} left`}.</div>`);
      rows.push(`<div>${reached.length ? `Reaches ${reached.length} house${reached.length > 1 ? 's' : ''} (${reached.map((h) => '#' + h.number).join(', ')}): at the next Marketing phase each gets ${per} more ${c.good} <span class="kw" data-kw="demand">demand</span>, up to its limit.` : 'Reaches no house yet.'}</div><div class="dim">Gold outlines: houses it reaches. <button class="see" data-do="marketing-rules">How campaigns work ›</button></div>`);
    }
  } else if (cell.kind === 'road') {
    title = 'Road';
    rows.push('<div class="dim">Distance counts the tile borders a road crosses.</div>');
  } else rows.push('<div class="dim">Empty lot.</div>');
  return { title, rows, kind: cell.kind };
}

// ---- choice bar

/** An airplane's place is picked on the map's margin: each row or column along an edge stands for the band that has
 *  it nearest its middle (so pointing at a row puts the plane around it). */
function edgeOptions(st: Step): { side: string; i: number; val: string }[] {
  const planes = st.options.filter((o) => (o.actions[0] as { airplane?: unknown }).airplane);
  if (st.facet.key !== 'where' || !planes.length) return [];
  const best = new Map<string, { val: string; off: number }>();
  for (const o of planes) {
    const a = o.actions[0] as Extract<Action, { type: 'placeCampaign' }>;
    const { side, offset } = a.airplane!;
    const size = MARKETING_TILES.find((t) => t.number === a.campaignNumber)!.size!;
    const mid = offset + (size - 1) / 2;
    for (let i = offset; i < offset + size; i++) {
      const k = `${side}${i}`;
      const was = best.get(k);
      if (!was || Math.abs(mid - i) < was.off) best.set(k, { val: o.val, off: Math.abs(mid - i) });
    }
  }
  return [...best].map(([k, b]) => ({ side: k[0], i: Number(k.slice(1)), val: b.val }));
}

function choiceBar(v: GameState): string {
  const c = activeChoice();
  if (!c) return app.msg ? `<div class="choices"><span class="warn">${esc(app.msg)}</span><button data-do="clear-msg">OK</button></div>` : '';
  const st = nextStep(v, c);
  if (!('facet' in st)) return '';
  const crumbs = c.picked.map((p) => `<span>${p.label}</span>`).join('<i>›</i>');
  // Choices with a place on the map are picked there (the squares glow); only the rest (an airplane's edge) get buttons.
  const onMap = new Set(stepCells(st).values());
  const edges = edgeOptions(st);
  for (const e of edges) onMap.add(e.val);
  // a milestone every option would claim is said once, not on every button
  const msOf = new Map(st.options.map((o) => [o.val, claims(G(), o.actions)]));
  const common = [...(msOf.get(st.options[0]?.val) ?? [])].filter((m) => st.options.every((o) => msOf.get(o.val)!.includes(m)));
  const button = (o: (typeof st.options)[number]) => { const ms = msOf.get(o.val)!.filter((m) => !common.includes(m)); return `<button data-opt="${esc(o.val)}" class="${ms.length ? 'msbtn' : ''}">${o.label}${flag(ms)}</button>`; };
  const where = edges.length ? 'Point along an edge of the board (the glowing strips around it) to see the rows or columns the plane covers; click to place it.'
    : onMap.size ? `${onMap.size === 1 ? 'One place glows' : `${onMap.size} places glow`} on the map.` : '';
  const buttons = (where ? `<span class="dim">${where}</span>` : '') + (common.length ? `<span class="msnote">Any choice here claims ${flag(common)}</span>` : '')
    + st.options.filter((o) => !onMap.has(o.val)).map(button).join('');
  const camp = c.all[0]?.type === 'placeCampaign';
  const help = camp && st.facet.key === 'number' ? '<div class="dim chint">Tiles of one kind and size work the same: the number is the order campaigns run in at Marketing, lowest first. A lower number puts its demand on a house before the others fill it up, so take the lowest free one.</div>' : '';
  return `<div class="choices"><b class="q">${esc(c.title)}: ${st.facet.ask}</b>${help}${crumbs ? `<div class="crumbs">${crumbs}</div>` : ''}${buttons}
${c.picked.length ? '<button data-do="choice-back">‹ Back</button>' : ''}${app.choice ? '<button data-do="choice-cancel">Cancel</button>' : ''}${app.msg ? `<span class="warn">${esc(app.msg)}</span>` : ''}</div>`;
}

function pickOption(val: string) {
  const c = activeChoice();
  if (!c) return;
  const st = nextStep(G(), c);
  if (!('facet' in st)) return;
  const o = st.options.find((x) => x.val === val);
  if (!o) return;
  const next: Choice = { ...c, picked: [...c.picked, { key: st.facet.key, val, label: o.label }] };
  app.hover = null;
  const after = nextStep(G(), next);
  if ('facet' in after) {
    app.choice = next;
    render();
  } else act(after);
}

// ---- cards

function face(card: Card | { id: string; type: EmployeeType }, opts: { cls?: string; mini?: boolean; flag?: string; attrs?: string; why?: string | null } = {}): string {
  const d = EMPLOYEES[card.type];
  const fam = familyOf(card.type);
  const badge = d.slots ? `<span class="badge slots">${d.slots}</span>` : '';
  const pay = d.salary ? '<span class="badge pay" title="Salary $5">$5</span>' : '';
  return `<div class="face card f-${fam}${opts.mini ? ' mini' : ''} ${opts.cls ?? ''}" data-tip="emp:${card.type}" data-card="${card.id}" ${opts.attrs ?? ''}>
<div class="cart">${employeePicture(card.type)}${badge}${pay}${opts.flag ? `<span class="flag">${opts.flag}</span>` : ''}</div>
<div class="cname">${esc(d.name)}</div><div class="cfx">${esc(cardLine(card.type))}</div>${opts.why ? `<div class="why" title="${esc(opts.why)}">Can't act: ${esc(opts.why)}</div>` : ''}</div>`;
}

/** Cards that have something to do now (working phase), by card id -> actions. */
let legalCache: { s: GameState; player: string; acts: Action[] } | null = null;
/** The engine's legal moves for a player now (kept for the state, since several parts of the page ask). */
function legalNow(player: string): Action[] {
  const s = G();
  if (legalCache?.s !== s || legalCache.player !== player) legalCache = { s, player, acts: getLegalActions(s, player, { allDurations: true }) };
  return legalCache.acts;
}

/** Steps of this 9 to 5 turn in which the chain at the screen still has something it can do, in order. */
function stepsWithMoves(state: GameState = G(), player: string | undefined = myDecision()?.player): WorkingStep[] {
  if (!player || state.phase !== 'working' || !state.working) return [];
  const acts = state === G() ? legalNow(player) : getLegalActions(state, player);
  const set = new Set(acts.map(stepOfAction).filter(Boolean));
  return WORKING_STEPS.filter((x) => set.has(x));
}

/** The current step has nothing to do but a later one has: the page moves on by itself (steps with nothing to do are
 *  never shown). Only for a person's own turn; computer players step on their own. */
function needsAdvance(): boolean {
  const d = myDecision();
  if (d?.kind !== 'working' || isBot(d.player) || !app.game?.working || (isOnline() && control(d.player) !== 'local')) return false;
  const ahead = stepsWithMoves();
  return ahead.length > 0 && !ahead.includes(app.game.working.step);
}
let advancing = false;
function autoAdvance(): void {
  if (advancing || !needsAdvance() || app.warning || activeChoice()) return;
  advancing = true;
  setTimeout(() => { advancing = false; if (needsAdvance()) act({ type: 'endStep', player: myDecision()!.player }, true); }, 0);
}

function workingSources(): Map<string, Action[]> {
  const d = myDecision();
  const out = new Map<string, Action[]>();
  if (d?.kind !== 'working') return out;
  const now = G().working?.step;
  for (const a of legalNow(d.player)) {
    // only the step you are in: later steps' moves are offered when you get there
    if (stepOfAction(a) !== now) continue;
    let src = '';
    switch (a.type) {
      case 'endStep': continue;
      case 'recruit': src = 'hire'; break;
      case 'train': src = a.cardId; break;
      case 'placeCampaign': src = a.marketeerId; break;
      default: src = (a as { cardId: string }).cardId;
    }
    if (!out.has(src)) out.set(src, []);
    out.get(src)!.push(a);
  }
  return out;
}

function startSource(src: string) {
  const all = workingSources().get(src);
  if (!all) return;
  const p = playerOf(G(), actor()!);
  const card = [...p.cards, ...p.busy].find((c) => c.id === src);
  const title = src === 'hire' ? 'Hire' : card ? empName(card.type) : 'Choose';
  if (all.length === 1) return act(all[0]);
  app.choice = { title, all, picked: [] };
  app.inspect = null;
  render();
}

// ---- the tray: the company

function tray(v: GameState): string {
  const d = decision();
  // game over: the final standings, or a chain's company opened from them (or from its Company button)
  if (v.phase === 'game_over' && !app.finalView) return finalTable(v);
  const building = d?.kind === 'submitStructure' && d.player === viewer();
  // your line-up editor, unless you opened a rival's company to look at its staff (your draft is kept meanwhile)
  if (building && (!app.trayPlayer || app.trayPlayer === d.player)) return builder(v, playerOf(v, d.player));
  const id = (v.phase === 'game_over' ? app.finalView : null) ?? app.trayPlayer ?? viewer() ?? v.turnOrder[0];
  const p = playerOf(v, id);
  const mine = d?.kind === 'working' && d.player === id;
  const sources = mine ? workingSources() : new Map<string, Action[]>();
  const used = new Set(v.working?.player === id ? v.working.used : []);
  // the engine says why a card at work has nothing to do (no billboards left, nothing in range...)
  const why = (c: Card) => (mine && !sources.has(c.id) ? whyCardCannotAct(G(), id, c.id) : null);
  const cardCls = (c: Card) => (sources.has(c.id) ? (claims(G(), sources.get(c.id)!).length ? 'can msc' : 'can') : used.has(c.id) ? 'used idle' : why(c) ? 'idle blocked' : 'idle');
  const ceo = p.cards.find((c) => c.type === 'ceo');
  const hidden = lineupSecret(v, p);
  const struct = p.structure;
  const byParent = (parent: string) => struct.filter((s) => s.parent === parent).map((s) => p.cards.find((c) => c.id === s.cardId)).filter(Boolean) as Card[];
  const unit = (c: Card): string => (isManager(c.type) ? `<div class="unit">${face(c, { cls: cardCls(c), why: why(c) })}<div class="under">${byParent(c.id).map((x) => face(x, { cls: cardCls(x), mini: true, why: why(x) })).join('')}</div></div>` : face(c, { cls: cardCls(c), why: why(c) }));
  const beach = p.beach.map((bid) => p.cards.find((c) => c.id === bid)).filter(Boolean) as Card[];
  const hireBtn = sources.has('hire') ? `<button class="primary" data-src="hire">Hire (${hiresLeft(v, p)} left)</button>`
    : building && id !== d.player ? `<button class="primary" data-tray="${d.player}">‹ Back to my line-up</button>`
    : v.phase === 'game_over' ? '<button class="primary" data-tray="standings">‹ Final standings</button>' : '';
  return `<div class="trayhead"><span class="dot" style="background:${hexOf(id)}"></span><b class="t">${esc(possessive(p.name))} company</b>
<span class="chip big" data-tip="kw:cash">${ICONS.cash} ${money(p.cash)}</span>
<span class="chip" data-tip="kw:unitprice">Unit price $${unitPrice(v, p)}</span>${payChip(v, p, true)}
<span class="chip">${ICONS.restaurant(hexOf(id), colourOf(id))} ${p.restaurantsLeft} to open</span>
${stockBlock(p)}${onTrackChip(v, p)}${hireBtn}
${v.players.length > 1 ? `<span style="margin-left:auto" class="bar">${v.players.map((q) => `<button class="tb" data-tray="${q.id}" ${q.id === id ? 'disabled' : ''}><span class="dot" style="background:${hexOf(q.id)}"></span></button>`).join('')}</span>` : ''}</div>
${hidden ? secretStaff(p) : `<div class="org">${ceo ? `<div class="unit">${face(ceo, { cls: cardCls(ceo) })}<div class="under">${byParent('ceo').map(unit).join('')}</div></div>` : ''}
${beach.length ? `<div class="sep"></div><div class="handcol"><div class="rowlabel"><span data-tip="kw:beach">On the beach (${beach.length})</span>${sortPicker()}</div><div class="hand">${sortCards(v, beach).map((c) => face(c, { cls: sources.has(c.id) ? 'can' : 'idle', mini: true })).join('')}</div></div>` : ''}
${p.busy.length ? `<div class="sep"></div><div><div class="rowlabel" data-tip="kw:busy">On campaigns</div><div class="hand">${p.busy.map((c) => face(c, { cls: 'idle used', mini: true, flag: 'busy' })).join('')}</div></div>` : ''}
${!struct.length && !beach.length && v.phase !== 'restructuring' ? '' : ''}</div>`}`;
}

/** During restructuring every line-up is empty until all are revealed together (the engine clears them when the
 *  turn starts): a rival's employees are public then, but who will work under whom is not. */
function lineupSecret(v: GameState, p: PlayerState): boolean {
  return v.phase === 'restructuring' && p.id !== viewer();
}

/** A rival choosing its line-up: everyone it employs is public, only who works under whom stays secret. */
function secretStaff(p: PlayerState): string {
  const staff = p.cards.filter((c) => c.type !== 'ceo');
  const ceo = p.cards.find((c) => c.type === 'ceo');
  return `<div class="org secret"><div class="unit">${ceo ? face(ceo, { cls: 'idle' }) : ''}</div>
<div><div class="rowlabel">Their staff <span class="dim">· this turn's line-up stays secret until everyone has locked in</span></div>
<div class="hand">${staff.length ? staff.map((c) => face(c, { cls: 'idle', mini: true })).join('') : '<span class="dim">Only the CEO.</span>'}</div></div>
${p.busy.length ? `<div class="sep"></div><div><div class="rowlabel" data-tip="kw:busy">On campaigns</div><div class="hand">${p.busy.map((c) => face(c, { cls: 'idle used', mini: true, flag: 'busy' })).join('')}</div></div>` : ''}</div>`;
}

function hiresLeft(v: GameState, p: PlayerState): number {
  return workingSources().get('hire') ? new Set(workingSources().get('hire')!.map((a) => (a as { employee: string }).employee)).size && remainingHires(v, p) : 0;
}
/** Training the person at the screen can do right now, for the Train now board (null if none). Every option is one
 *  of the engine's legal training moves: per trainee kind and final job, the one with the fewest steps. */
function trainNow(v: GameState): TrainNow | null {
  const d = myDecision();
  if (d?.kind !== 'working' || app.bots[d.player]) return null;
  const p = playerOf(v, d.player);
  const groups = new Map<EmployeeType, TrainNow['groups'][number]>();
  app.trainActs = new Map();
  let first: Action | null = null;
  for (const [src, acts] of workingSources()) {
    if (acts[0]?.type !== 'train') continue;
    const c = p.cards.find((x) => x.id === src);
    if (!c) continue;
    const g = groups.get(c.type);
    if (g) { g.count++; continue; } // the same kind again: one row, the first card trains
    const best = new Map<EmployeeType, Extract<Action, { type: 'train' }>>();
    for (const a of acts as Extract<Action, { type: 'train' }>[]) {
      const end = a.path[a.path.length - 1];
      const b = best.get(end);
      if (!b || a.path.length < b.path.length || (a.path.length === b.path.length && a.trainerIds.length < b.trainerIds.length)) best.set(end, a);
    }
    const options = [...best.values()].sort((x, y) => x.path.length - y.path.length).map((a) => {
      const key = `${a.cardId}|${a.path.join('>')}`;
      app.trainActs.set(key, a);
      first ??= a;
      return { into: a.path[a.path.length - 1], path: a.path, key, flag: flag(claims(G(), [a])) };
    });
    groups.set(c.type, { type: c.type, count: 1, options });
  }
  if (!groups.size) return null;
  void first;
  const stepsLeft = Object.values(v.working?.trainerCapacity ?? {}).reduce((n, x) => n + x, 0);
  return { groups: [...groups.values()], note: '', stepsLeft };
}

/** How many of each kind a chain employs, counting the beach and campaigns too (null without a chain at the screen). */
function ownedBy(v: GameState, id: string | null | undefined): Map<EmployeeType, number> | null {
  const p = id ? v.players.find((x) => x.id === id) : undefined;
  if (!p || app.bots[p.id]) return null;
  const m = new Map<EmployeeType, number>();
  for (const c of [...p.cards, ...p.busy]) m.set(c.type, (m.get(c.type) ?? 0) + 1);
  return m;
}

/** Hiring the person at the screen can do right now (null if none, or a computer player is deciding). */
function hireNow(v: GameState): HireNow | null {
  const d = myDecision();
  if (d?.kind !== 'working' || app.bots[d.player]) return null;
  const hires = workingSources().get('hire');
  if (!hires?.length) return null;
  const options = new Map<EmployeeType, string>();
  for (const a of hires) {
    const t = (a as { employee: EmployeeType }).employee;
    if (!options.has(t)) options.set(t, flag(claims(G(), hires.filter((x) => (x as { employee: string }).employee === t))));
  }
  return { left: remainingHires(v, playerOf(v, d.player)), options };
}

function remainingHires(v: GameState, p: PlayerState): number {
  let cap = 0;
  for (const c of atWork(p)) cap += EMPLOYEES[c.type].recruits ?? 0;
  return Math.max(0, cap - (v.working?.recruitsUsed ?? 0));
}

/** Who is at work for a chain this turn (public once structures are revealed). */
function lineup(v: GameState, p: PlayerState): string {
  if (lineupSecret(v, p)) {
    const counts = new Map<EmployeeType, number>();
    for (const c of p.cards) if (c.type !== 'ceo') counts.set(c.type, (counts.get(c.type) ?? 0) + 1);
    const items = [...counts].map(([t, n]) => `<span class="mini f-${familyOf(t)}" data-tip="emp:${t}">${esc(EMPLOYEES[t].name)}${n > 1 ? ` ×${n}` : ''}</span>`).join('');
    return `<div class="lineup"><span class="lbl" title="Their line-up is secret until everyone locks in">Staff</span>${items || '<span class="dim">only the CEO</span>'}</div>`;
  }
  if (!p.structure.length) return '';
  const counts = new Map<EmployeeType, number>();
  for (const sl of p.structure) {
    const c = p.cards.find((x) => x.id === sl.cardId);
    if (c && c.type !== 'ceo') counts.set(c.type, (counts.get(c.type) ?? 0) + 1);
  }
  const ads = v.campaigns.filter((c) => c.owner === p.id).length;
  const items = [...counts].map(([t, n]) => `<span class="mini f-${familyOf(t)}" data-tip="emp:${t}">${esc(EMPLOYEES[t].name)}${n > 1 ? ` ×${n}` : ''}</span>`).join('');
  return `<div class="lineup"><span class="lbl">At work</span>${items || '<span class="dim">only the CEO</span>'}${ads ? `<span class="mini ads">${ads} ad${ads > 1 ? 's' : ''} running</span>` : ''}</div>`;
}

/** What this chain did this turn (or last turn, before they have done anything this turn). */
function recapBlock(v: GameState, p: PlayerState): string {
  if (v.turn < 1) return '';
  // money in and out is shown by the takings line above
  const notMoney = (ls: string[]) => ls.filter((l) => !/^(Sold|Earned|Paid) /.test(l));
  let lines = notMoney(recapFor(v, p.id, turnStartIndex(v, v.turn)));
  let label = 'This turn';
  if (!lines.length && v.turn > 1) {
    lines = notMoney(recapFor(v, p.id, turnStartIndex(v, v.turn - 1), turnStartIndex(v, v.turn)));
    label = 'Last turn';
  }
  if (!lines.length) return '';
  return `<div class="recap"><span class="lbl">${label}</span>${lines.map((l) => `<div>${l}</div>`).join('')}</div>`;
}

const goodsWords = (g: Record<string, number>) => Object.entries(g).filter(([, n]) => n).map(([k, n]) => `${n} ${goodWord(k as Good, n)}`).join(' and ');

/** Players panel: what a chain made at the latest dinner and how (each house, tips, CFO), less what it paid. */
function takingsBlock(v: GameState, p: PlayerState): string {
  const t = latestTakings(v, p.id);
  if (!t) return '';
  const parts = [
    ...t.sales.map((x) => `house ${x.number} $${x.income}`),
    ...t.extras.map((x) => `${MONEY_REASON[x.reason] ?? x.reason} $${x.amount}`),
  ];
  const out = t.costs.map((x) => `${MONEY_REASON[x.reason] ?? x.reason} −$${x.amount}`);
  const net = t.earned - t.paid;
  const head = `<span class="lbl">Turn ${t.turn} dinner &amp; payday</span>`;
  if (!parts.length && !out.length) return `<div class="takings" data-tip="earn:${p.id}">${head}<span class="dim">Sold nothing, paid nothing.</span></div>`;
  return `<div class="takings" data-tip="earn:${p.id}">${head}<b class="${net >= 0 ? 'up' : 'down'}">${net >= 0 ? '+' : '−'}$${Math.abs(net)}</b> ${parts.length ? `made $${t.earned}: ${parts.join(', ')}` : '<span class="dim">sold nothing</span>'}${out.length ? `; ${out.join(', ')}` : ''}</div>`;
}

function takingsTip(v: GameState, p: PlayerState): string {
  const t = latestTakings(v, p.id);
  if (!t) return '';
  return `<div class="tipmain"><div class="ttitle">${esc(possessive(p.name))} money, turn ${t.turn}</div>${takingsLines(t)}</div>`;
}

/** Each house a chain sold to (items × price, garden, milestone bonus, fry chefs), tips and CFO, and money paid out. */
function takingsLines(t: Takings, soon = false): string {
  const sale = (x: Takings['sales'][number]) => {
    const bits = [`${goodsWords(x.goods)} at $${x.price}${x.garden ? ' ×2 (<span class="kw" data-kw="garden">garden</span>)' : ''} = $${x.base}`];
    if (x.bonus) bits.push(`+$${x.bonus} from a "First … marketed" milestone`);
    if (x.fryChefs) bits.push(`+$${x.fryChefs} fry chefs`);
    return `<div class="tline">House ${x.number}: ${bits.join(', ')}${x.bonus || x.fryChefs ? ` → <b>$${x.income}</b>` : ''}</div>`;
  };
  const extra = (x: { reason: string; amount: number }) => `<div class="tline">${x.reason === 'cfo' ? `<span class="orgname f-${familyOf('cfo')}" data-tip="emp:cfo">CFO</span>: +50% of the rest` : x.reason === 'waitresses' ? 'Waitress tips' : esc(MONEY_REASON[x.reason] ?? x.reason)}: <b>$${x.amount}</b></div>`;
  const cost = (x: { reason: string; amount: number }) => `<div class="tline">${esc(cap(MONEY_REASON[x.reason] ?? x.reason))}: <b>−$${x.amount}</b></div>`;
  return `${t.sales.length ? t.sales.map(sale).join('') : `<div class="tline dim">No house ${soon ? 'would buy' : 'bought'} from this chain.</div>`}${t.extras.map(extra).join('')}
<div class="tline">${soon ? 'Would make' : 'Made'} <b>$${t.earned}</b>${t.paid ? `, paid <b>$${t.paid}</b>: net <b>${t.earned - t.paid >= 0 ? '+' : '−'}$${Math.abs(t.earned - t.paid)}</b>` : ''}.</div>${t.costs.map(cost).join('')}`;
}

// ---- on track: what tonight's dinner would bring if it started now (the engine plays it out on a copy)

let dinnerEventsCache: { s: GameState; ev: GameState['log'] } | null = null;
function dinnerEvents(): GameState['log'] {
  const s = G();
  if (dinnerEventsCache?.s !== s) {
    let ev: GameState['log'] = [];
    try { ev = forecastDinnerEvents(s); } catch { /* a preview never breaks the page */ }
    dinnerEventsCache = { s, ev };
  }
  return dinnerEventsCache.ev;
}

function onTrack(v: GameState, p: PlayerState): Takings | null {
  if (v.phase.startsWith('setup') || v.phase === 'game_over') return null;
  const ev = dinnerEvents();
  return ev.length ? takingsFrom(ev, p.id, v.turn) : null;
}

/** Company header, next to the stock: what this chain is on track to sell at dinner and for how much. */
function onTrackChip(v: GameState, p: PlayerState): string {
  const t = onTrack(v, p);
  if (!t) return '';
  const n = t.sales.length;
  const sold = soldGoods(t);
  // each good it would sell, out of what it has
  const goods = GOODS.filter((g) => sold[g]).map((g) => `<span class="otg">${goodIcon(g, 18)}<b>${sold[g]}</b><i>/${p.goods[g]}</i></span>`).join('');
  return `<span class="chip ontrack${n ? '' : ' none'}" data-tip="ontrack:${p.id}"><span class="lbl">On track</span>${n ? `${n} house${n === 1 ? '' : 's'}${goods ? ` · ${goods}` : ''} · <b>${money(t.earned)}</b>` : 'no sales'}</span>`;
}

/** Food and drinks a chain's sales take out of its stock. */
function soldGoods(t: Takings): Record<Good, number> {
  const out = Object.fromEntries(GOODS.map((g) => [g, 0])) as Record<Good, number>;
  for (const x of t.sales) for (const [g, k] of Object.entries(x.goods)) out[g as Good] += k;
  return out;
}

function onTrackTip(v: GameState, p: PlayerState): string {
  const t = onTrack(v, p);
  if (!t) return '';
  const sold = soldGoods(t);
  const left = GOODS.filter((g) => p.goods[g] - sold[g] > 0).map((g) => `${p.goods[g] - sold[g]} ${goodWord(g, p.goods[g] - sold[g])}`);
  const used = GOODS.filter((g) => sold[g]).map((g) => `${sold[g]} of ${p.goods[g]} ${goodWord(g, p.goods[g])}`);
  return `<div class="tipmain"><div class="ttitle">If dinner started now</div>${takingsLines(t, true)}
${used.length ? `<div class="tline">From ${p.id === viewer() ? "your" : "its"} stock: ${used.join(', ')}.${left.length ? ` Left over: ${left.join(', ')}.` : ' Nothing left over.'}</div>` : ''}
<div class="tline dim">Changes as chains make food, fetch drinks, market and set prices before dinner. Turn on "Who buys where" to see it on the map.</div></div>`;
}

/** A chain's salaries: what it would pay at payday (public: everyone's staff is on the table). */
function payChip(v: GameState, p: PlayerState, long = false): string {
  if (v.variant === 'introductory') return '';
  const { due } = salaryDue(v, p);
  return `<span class="chip pay${due > p.cash ? ' short' : ''}" data-tip="pay:${p.id}">${long ? 'Salaries' : 'Pay'} $${due}</span>`;
}

function payTip(v: GameState, p: PlayerState): string {
  const { gross, discount, due, salaried } = salaryDue(v, p);
  const byType = new Map<EmployeeType, number>();
  for (const c of salaried) byType.set(c.type, (byType.get(c.type) ?? 0) + 1);
  const list = [...byType].map(([t, n]) => `<span class="orgname f-${familyOf(t)}" data-tip="emp:${t}">${n > 1 ? `${n}× ` : ''}${esc(empName(t))}</span>`).join(' ');
  const f = due > 0 && app.game && app.game.phase !== 'payday' ? forecastPaydayCached(p.id) : null;
  const ahead = f ? `<div class="tline">If dinner were now: about <b>$${f.cash}</b> at payday ($${p.cash} now + $${f.income} from dinner), against $${f.due} owed.${f.due > f.cash ? ' <b class="bad">Short: someone would have to be fired.</b>' : ''}</div>` : '';
  return `<div class="tipmain"><div class="ttitle">${esc(possessive(p.name))} <span class="kw" data-kw="salary">salaries</span></div>
<div class="tline">${salaried.length} paid employee${salaried.length === 1 ? '' : 's'} × $${SALARY} = $${gross}${discount ? `, less $${discount} in discounts` : ''}: <b>$${due}</b> at each payday.</div>
${list ? `<div class="tline">${list}</div>` : '<div class="tline dim">Nobody on a salary: trainees and the CEO are free.</div>'}${ahead}
<div class="tline dim">Everyone with a salary is paid, on the beach or at work. Whoever cannot be paid is fired.</div></div>`;
}

let paydayCache: { s: GameState; f: Map<string, ReturnType<typeof forecastPayday>> } | null = null;
function forecastPaydayCached(id: string) {
  const s = G();
  if (paydayCache?.s !== s) paydayCache = { s, f: new Map() };
  if (!paydayCache.f.has(id)) { let f = null; try { f = forecastPayday(s, id); } catch { /* preview only */ } paydayCache.f.set(id, f); }
  return paydayCache.f.get(id)!;
}

/** The company's food and drinks, big, for the tray header. */
function stockBlock(p: PlayerState): string {
  const has = GOODS.filter((g) => p.goods[g]);
  return `<span class="stock" data-tip="stock:${p.id}"><span class="lbl">Stock</span>${has.length ? has.map((g) => `<span class="sgood">${goodIcon(g, 34)}<b>${p.goods[g]}</b></span>`).join('') : '<span class="none">none</span>'}</span>`;
}

function goodsChips(p: PlayerState): string {
  return GOODS.filter((g) => p.goods[g]).map((g) => `<span class="good" data-tip="stock:${p.id}">${goodIcon(g, 20)}${p.goods[g]}</span>`).join('') || '<span class="dim" style="font-size:12px" data-kw="stock">no stock</span>';
}

// ---- restructuring: building the company in secret

function lastStructure(s: GameState, p: PlayerState): StructureSlot[] {
  const ev = [...s.log].reverse().find((e) => e.type === 'structureRevealed' && e.player === p.id);
  const prev = (ev?.structure as StructureSlot[] | undefined) ?? [];
  const owned = new Set(p.cards.map((c) => c.id));
  let out = prev.filter((x) => owned.has(x.cardId) && (x.parent === 'ceo' || owned.has(x.parent)));
  out = out.filter((x) => x.parent === 'ceo' || out.some((y) => y.cardId === x.parent));
  return structureError(p, out) ? [] : out;
}

const possessive = (name: string) => (name === 'You' ? 'Your' : `${name}'s`);

/** Last turn's company, plus anyone new placed in free slots where they fit without going over. */
function withNewcomers(s: GameState, p: PlayerState, base: StructureSlot[]): StructureSlot[] {
  let out = [...base];
  const placed = new Set(out.map((x) => x.cardId));
  const fresh = p.cards.filter((c) => c.type !== 'ceo' && !placed.has(c.id));
  // managers first, so workers can go under them
  fresh.sort((a, b) => Number(isManager(b.type)) - Number(isManager(a.type)));
  for (const c of fresh) {
    const parents = ['ceo', ...out.filter((x) => isManager(p.cards.find((k) => k.id === x.cardId)?.type ?? 'ceo')).map((x) => x.cardId)];
    for (const parent of parents.reverse()) {
      const next = [...out, { cardId: c.id, parent }];
      if (!structureError(p, next) && !structureOverflows(s, p, next)) { out = next; break; }
    }
  }
  return out;
}

function builder(v: GameState, p: PlayerState): string {
  const draft = app.draft ?? [];
  const inDraft = new Set(draft.map((x) => x.cardId));
  const card = (id: string) => p.cards.find((c) => c.id === id)!;
  const ceo = p.cards.find((c) => c.type === 'ceo')!;
  const sel = app.selCard ? card(app.selCard) : null;
  const selManager = sel ? isManager(sel.type) : false;
  const under = (parent: string) => draft.filter((x) => x.parent === parent).map((x) => card(x.cardId));
  const slotBoxes = (parent: string, n: number, filled: number) => {
    const out: string[] = [];
    const droppable = sel && (parent === 'ceo' || !selManager);
    for (let i = filled; i < n; i++) out.push(`<div class="slot${droppable ? ' drop' : ''}" data-drop="${parent}">${droppable ? 'Put here' : 'Open slot'}</div>`);
    // no spot past the limit (overfilling sends everyone but the CEO to the beach): just say it is full
    if (n > 0 && filled >= n) out.push(`<span class="fulltag" data-tip="kw:slots">Full</span>`);
    return out.join('');
  };
  const ceoKids = under('ceo');
  const unit = (c: Card) => {
    if (!isManager(c.type)) return face(c, { cls: 'sel-able', attrs: 'data-unplace="1"' });
    const kids = under(c.id);
    const n = EMPLOYEES[c.type].slots!;
    return `<div class="unit">${face(c, { attrs: 'data-unplace="1"' })}<div class="under">${kids.map((k) => face(k, { mini: true, attrs: 'data-unplace="1"' })).join('')}${slotBoxes(c.id, n, kids.length)}</div></div>`;
  };
  const hand = p.cards.filter((c) => c.type !== 'ceo' && !inDraft.has(c.id));
  const over = structureOverflows(v, p, draft);
  return `<div class="trayhead"><span class="dot" style="background:${hexOf(p.id)}"></span><b class="t">Set up ${esc(possessive(p.name))} company</b>
${stockBlock(p)}<span class="dim">Click a card, then a slot. Click a placed card to take it off. Only people at work act this turn.</span>
${over ? '<span class="chip bad">Over the limit: everyone but the CEO would sit on the beach</span>' : ''}</div>
<div class="org"><div class="unit">${face(ceo, { cls: 'idle' })}<div class="under">${ceoKids.map(unit).join('')}${slotBoxes('ceo', v.ceoSlots, ceoKids.length)}</div></div>
<div class="sep"></div><div class="handcol"><div class="rowlabel">Not at work (${hand.length})${sortPicker()}</div><div class="hand">${sortCards(v, hand).map((c) => face(c, { cls: app.selCard === c.id ? 'sel' : 'can', mini: true, attrs: 'data-pick="1"' })).join('') || '<span class="dim">Everyone is placed.</span>'}</div></div>
${p.busy.length ? `<div class="sep"></div><div><div class="rowlabel" data-tip="kw:busy">On campaigns</div><div class="hand">${p.busy.map((c) => face(c, { cls: 'idle used', mini: true, flag: 'busy' })).join('')}</div></div>` : ''}</div>`;
}

function placeInDraft(parent: string) {
  if (!app.selCard) return;
  const draft = (app.draft ?? []).filter((x) => x.cardId !== app.selCard);
  draft.push({ cardId: app.selCard, parent });
  app.draft = draft;
  app.selCard = null;
  render();
  tutorialHook('draft');
}
function unplace(id: string) {
  app.draft = (app.draft ?? []).filter((x) => x.cardId !== id && x.parent !== id);
  render();
}

// ---- side column: the record of play

/** The chain at the screen has "First to have $20" and the reserve cards are still face down: it may look at them. */
function peeksReserves(v: GameState): boolean {
  const me = viewer();
  const p = me ? v.players.find((x) => x.id === me) : undefined;
  return !!p && !v.reserveRevealed && v.variant !== 'introductory' && hasMilestone(p, 'first_cash_20');
}

/** Top bar: what the reserve cards would do at the first bank break, for a chain that may look at them. */
function reserveForecastChip(v: GameState): string {
  if (!peeksReserves(v)) return '';
  const f = forecastBankBreak(v);
  if (!f) return '';
  const then = f.ceoSlots !== undefined ? `CEO slots ${f.ceoSlots}` : f.basePrice !== undefined ? `base price $${f.basePrice}` : '';
  return `<span class="chip peek" data-tip="ms:first_cash_20">👁 Reserves: +${money(f.bankAdded)} at the break${then ? `, then ${then}` : ''}</span>`;
}

function record(v: GameState): string {
  const d = decision();
  const players = v.turnOrder.map((id) => playerOf(v, id)).map((p, i) => {
    // a rival's card you see only through "First to have $20" is marked, and its tip says why you can see it
    const peeked = p.id !== viewer() && peeksReserves(v);
    const reserve = p.reserve === null ? '' : p.reserve === -1 ? '<span class="chip" data-tip="kw:reserve">reserve ?</span>'
      : peeked ? `<span class="chip peek" data-tip="ms:first_cash_20">👁 reserve $${p.reserve}</span>` : `<span class="chip" data-tip="kw:reserve">reserve $${p.reserve}</span>`;
    return `<div class="player${d?.player === p.id ? ' cur' : ''}${app.focus === p.id ? ' focus' : ''}" data-hoverp="${p.id}"><div class="phead"><span class="dim">${i + 1}.</span><span class="dot" style="background:${hexOf(p.id)}"></span><button class="pname" data-focus="${p.id}" title="Show only ${esc(p.name)} on the map and in the log"><b>${esc(p.name)}</b></button>${isBot(p.id) ? `<span class="chip bot" title="Computer player: it keeps its plans to itself">Computer · ${esc(app.bots[p.id].difficulty)}</span>` : ''}${d?.player === p.id ? '<span class="chip now">deciding</span>' : ''}${p.bankrupt ? '<span class="chip bad">bankrupt</span>' : ''}
<button class="see" data-tray="${p.id}">Company</button></div>
<div class="bar"><span class="chip big">${ICONS.cash} ${money(p.cash)}</span><span class="chip" data-tip="kw:unitprice">$${unitPrice(v, p)}</span>${payChip(v, p)}
<span class="chip" data-tip="rest:${p.id}">${ICONS.restaurant(hexOf(p.id), colourOf(p.id))} ${v.restaurants.filter((r) => r.owner === p.id).length}</span>
<button class="chip linkchip" data-tray="${p.id}" data-tip="staff:${p.id}">${p.cards.length + p.busy.length} staff</button>${v.phase === 'order_of_business' || v.phase === 'restructuring' ? '' : `<span class="chip" data-tip="kw:slots">${openSlots(v, p)} open slots</span>`}${reserve}</div>
<div class="bar" style="margin-top:3px">${goodsChips(p)} ${sortMilestones(p.milestones).map((m) => `<span data-tip="ms:${m}">${milestoneBadge(m)}</span>`).join('')}</div>
${takingsBlock(v, p)}${lineup(v, p)}${recapBlock(v, p)}</div>`;
  }).join('');
  const msChip = (m: MilestoneId) => {
    const gone = v.milestonesGone.includes(m);
    const owners = v.players.filter((p) => p.milestones.includes(m));
    return `<span class="chip ms${gone ? ' gone' : ''}" data-tip="ms:${m}">${milestoneBadge(m, 14)} ${esc(MILESTONES[m].name.replace(/^First (to )?/, ''))}${owners.map((p) => `<span class="dot" style="width:9px;height:9px;background:${hexOf(p.id)}"></span>`).join('')}</span>`;
  };
  // grouped by what they reward (staff, kitchen, marketing, money); Ketchup only when that module is in play
  const inPlay = (m: MilestoneId) => (MILESTONE_IDS as readonly MilestoneId[]).includes(m) || (m === 'ketchup' && moduleOn(v.content, 'ketchup'));
  const ms = MILESTONE_GROUPS.map((g) => ({ ...g, ids: g.ids.filter(inPlay) })).filter((g) => g.ids.length)
    .map((g) => `<div class="msgroup"><span class="msg">${g.name}</span><div class="bar">${g.ids.map(msChip).join('')}</div></div>`).join('');
  const supply = (Object.keys(v.supply) as EmployeeType[]).filter((t) => EMPLOYEES[t] && (!EMPLOYEES[t].module || moduleOn(v.content, EMPLOYEES[t].module!)) && t !== 'ceo')
    .map((t) => `<tr data-tip="emp:${t}"><td>${esc(EMPLOYEES[t].name)}</td><td class="${v.supply[t] ? '' : 'out'}">${v.supply[t]}</td></tr>`).join('');
  const f = app.focus;
  const log = v.log.slice(-240).filter((e) => !f || !e.player || e.player === f || e.type === 'turnStart').map((e) => logLine(e, who, v)).filter(Boolean).reverse().slice(0, 80).map((l) => `<div>${l}</div>`).join('');
  const logHead = f ? `Game log: ${who(f)} only` : 'Game log';
  const logFocus = f ? `<div class="logfocus"><button class="see" data-focus="${f}">Show everyone</button></div>` : '';
  return `<div class="box"><h2>Chains, in turn order</h2>${players}</div>
<div class="box"><h2 data-tip="kw:milestone">Milestones</h2>${v.variant === 'introductory' ? '<div class="bar"><span class="dim">Not used in the introductory game.</span></div>' : ms}</div>
<details class="box" data-details="log"${app.opened.log === false ? '' : ' open'}><summary><h2 style="display:inline">${logHead}</h2></summary>${logFocus}<div class="log">${log}</div></details>
${houseRulesCard(v)}
<details class="box" data-details="supply"${app.opened.supply ? ' open' : ''}><summary><h2 style="display:inline">Employees left to hire or train</h2></summary><table class="supply">${supply}</table></details>`;
}

// ---- side column: what you can do now

function phasePills(v: GameState): string {
  return `<div class="phases">${PHASES.map((p) => `<span class="phase${p.id === v.phase ? ' on' : ''}" data-tip="phase:${p.id}">${img('phase-icon-' + PHASE_ART[p.id], 'pi')}${p.short}</span>`).join('<i>›</i>')}</div>`;
}

function nowPanel(v: GameState): string {
  const d = decision();
  if (!d) {
    if (v.phase === 'game_over') return `<div class="box now"><h3>Game over</h3><p>${who(v.ranking![0])} wins with ${money(playerOf(v, v.ranking![0]).cash)}.</p><button class="primary" data-do="menu-new">New game</button></div>`;
    return `<div class="box now">${phasePills(v)}<p>Working…</p></div>`;
  }
  if (isOnline() && control(d.player) === 'remote') return `<div class="box now">${phasePills(v)}${waitingHtml(d.player)}</div>`;
  if (tutorial.on && d.player !== ME) return `<div class="box now">${phasePills(v)}<h3>${who(d.player)} is playing</h3><p>Watch the map and the log: their moves appear as they make them.</p></div>`;
  if (isBot(d.player)) {
    const seat = app.bots[d.player];
    // its plan stays a mystery: only its moves are shown
    return `<div class="box now">${phasePills(v)}<h3>${who(d.player)} is playing</h3><p class="dim">Computer player, ${esc(seat.difficulty)}.</p>
<p class="dim">${app.botsPaused ? 'Computer players are paused.' : 'Watch the map and the log: their moves appear as they make them.'}</p>
<div class="actions"><button data-do="toggle-bots">${app.botsPaused ? '▶ Resume' : '⏸ Pause'}</button>${app.botsPaused ? '<button data-do="bot-step">Next move</button>' : ''}</div></div>`;
  }
  const p = playerOf(v, d.player);
  const head = (title: string, text: string) => `${phasePills(v)}<h3>${title}</h3><p>${text}</p>`;
  let body = '';
  switch (d.kind) {
    case 'placeInitialRestaurant': {
      const canPass = getLegalActions(G(), d.player).some((a) => a.type === 'passInitialRestaurant');
      body = head(`${who(p.id)}: open your first restaurant`, 'Click a glowing square for its entrance, then pick which way the building runs. Restaurants open in reverse turn order; no two entrances may share a tile.')
        + (canPass ? `<div class="actions"><button data-do="pass-restaurant">Wait: place mine after the others</button></div>` : '');
      break;
    }
    case 'chooseReserve': {
      const prices = moduleOn(v.content, 'reserve_prices');
      const opts = prices ? RESERVE_PRICE_CARDS.map((x) => ({ v: x, t: `Sets the base unit price to $${x} if most agree` })) : RESERVE_CARDS.map((r) => ({ v: r.value, t: `If most pick this: ${r.ceoSlots} CEO slots after the bank breaks` }));
      body = head(`${who(p.id)}: pick a bank reserve card`, 'Chosen in secret. When the bank first runs out, everyone\'s card is revealed and added to the bank. <span class="kw" data-kw="reserve">More</span>')
        + (hasArt('bank-reserve-100')
          ? `<div class="reserves">${opts.map((o) => `<button data-reserve="${o.v}" class="reserve">${img(prices ? 'bank-reserve-prices' : `bank-reserve-${o.v}`) || img('back-bank-reserve')}<b>$${o.v}</b><span class="dim">${o.t}</span></button>`).join('')}</div>`
          : `<div class="actions">${opts.map((o) => `<button data-reserve="${o.v}"><b>$${o.v}</b> <span class="dim">${o.t}</span></button>`).join('')}</div>`);
      break;
    }
    case 'submitStructure': {
      const draft = app.draft ?? [];
      const err = structureError(G().players.find((x) => x.id === p.id)!, draft);
      const over = structureOverflows(G(), playerOf(G(), p.id), draft);
      const lockMs = err ? [] : claims(G(), [{ type: 'submitStructure', player: p.id, structure: draft }]);
      body = head(`${who(p.id)}: restructure`, v.turn === 1 ? 'Turn 1: you only have your CEO. Lock in and hire your first employee in the 9 to 5 phase.' : `Choose who works this turn, in secret. The CEO has ${v.ceoSlots} <span class="kw" data-kw="slots">slots</span>; managers add more for people under them. Everyone else waits on the <span class="kw" data-kw="beach">beach</span>.`)
        + (err ? `<div class="warn">${esc(err)}</div>` : '') + (over ? '<div class="warn">Too many people for the slots: if you lock this in, only your CEO works this turn.</div>' : '')
        + structureGrabs(p, draft, !!err)
        + `<div class="actions"><button class="primary${lockMs.length ? ' msbtn' : ''}" data-do="lock-structure" ${err ? 'disabled' : ''}>Lock in (${draft.length} at work) and end your turn${flag(lockMs)}</button>
<div class="bar"><button data-do="draft-auto">Fill slots for me</button><button data-do="draft-last">Same as last turn</button><button data-do="draft-clear">Clear</button></div></div>`;
      break;
    }
    case 'chooseTurnOrder': {
      const ev = [...v.log].reverse().find((e) => e.type === 'orderOfBusiness');
      const slots = (ev?.openSlots ?? {}) as Record<string, number>;
      body = head(`${who(p.id)}: pick your turn order`, `Chains with the most open slots pick first. You have ${slots[p.id] ?? openSlots(v, p)} open slots.`)
        + `<div class="actions">${v.orderChoices.map((c, i) => c === null ? `<button data-order="${i}">Go ${ordinal(i + 1)}</button>` : `<button disabled>${ordinal(i + 1)}: ${esc(playerOf(v, c).name)}</button>`).join('')}</div>`;
      break;
    }
    case 'endTurn': {
      const mine = [...v.log].reverse().find((e) => e.player === p.id && ['placeInitialRestaurant', 'passInitialRestaurant', 'chooseTurnOrder'].includes(e.type));
      const what = !mine ? 'Your choice is made.'
        : mine.type === 'placeInitialRestaurant' ? 'Your first restaurant is on the map.'
        : mine.type === 'passInitialRestaurant' ? 'You chose to open after the others.'
        : `You chose to go ${ordinal((mine.position as number) + 1)}.`;
      // a one-move turn (opening restaurant, turn order): confirming the move passes play on
      body = head(`${who(p.id)}: confirm?`, `${what} Play passes to the next player when you confirm; until then you can still undo it.`)
        + `<div class="actions"><button class="primary" data-do="end-turn">Confirm ›</button><button data-do="undo">↶ Undo</button></div>`;
      break;
    }
    case 'working':
      body = workingPanel(v, p);
      break;
    case 'payday':
      body = paydayPanel(v, p);
      break;
    case 'freezer':
      body = freezerPanel(v, p);
      break;
  }
  return `<div class="box now">${body}</div>`;
}

const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

function workingPanel(v: GameState, p: PlayerState): string {
  const w = v.working!;
  const si = WORKING_STEPS.indexOf(w.step);
  // only steps with something to do this turn are shown (the current one, and those ahead with moves)
  const ahead = stepsWithMoves();
  const shown = WORKING_STEPS.filter((x) => x === w.step || (ahead.includes(x) && WORKING_STEPS.indexOf(x) > si));
  const steps = `<div class="steps">${shown.map((x) => `<span class="${x === w.step ? 'on' : ''}">${STEP_NAMES[x]}</span>`).join('')}</div>`;
  const sources = workingSources();
  const groups: string[] = [];
  if (sources.has('hire')) {
    const opts = [...new Set(sources.get('hire')!.map((a) => (a as { employee: EmployeeType }).employee))];
    const hires = sources.get('hire')!;
    groups.push(`<div class="grp">Hire · ${remainingHires(v, p)} left <button class="see" data-do="${app.staff ? 'staff-hide' : 'staff-hire'}">${app.staff ? 'Hide the cards' : 'Show the cards'}</button></div><div class="bar">${opts.map((t) => { const ms = claims(G(), hires.filter((a) => (a as { employee: string }).employee === t)); return `<button data-hire="${t}" data-tip="emp:${t}" class="${ms.length ? 'msbtn' : ''}">${esc(EMPLOYEES[t].name)}${flag(ms)}</button>`; }).join('')}</div>`);
  }
  const staff: string[] = [];
  let trainees = 0;
  let trainMs: MilestoneId[] = [];
  for (const [src, acts] of sources) {
    if (src === 'hire') continue;
    if (acts[0]?.type === 'train') { trainees++; trainMs = [...new Set([...trainMs, ...claims(G(), acts)])]; continue; }
    const c = [...p.cards, ...p.busy].find((x) => x.id === src);
    if (!c) continue;
    const words = [...new Set(acts.map((a) => ACTION_WORD[a.type] ?? a.type))].join(' / ');
    const ms = claims(G(), acts);
    staff.push(`<button data-src="${src}" data-tip="emp:${c.type}" class="${ms.length ? 'msbtn' : ''}">${esc(`${empName(c.type)}: ${words.toLowerCase()}`)}${flag(ms)}</button>`);
  }
  if (trainees) {
    const open = app.staff === 'train';
    groups.push(`<div class="grp">Train</div><button data-do="${open ? 'staff-hide' : 'staff-train'}" class="${trainMs.length ? 'msbtn' : ''}">${open ? 'Hide the training cards' : `Train: ${trainees} ${trainees === 1 ? 'person' : 'people'} on the beach · show the cards`}${flag(trainMs)}</button>`);
  }
  const mktBtn = w.step === 'marketing' ? ` <button class="see" data-do="campaigns-toggle">${app.campaigns ? 'Hide the campaigns' : 'Show the campaigns'}</button>` : '';
  if (staff.length) groups.push(`<div class="grp">Your staff at work${mktBtn}</div>${staff.join('')}`);
  // Cards at work that cannot act, and why (the engine decides)
  const blocked = atWork(p).filter((c) => !sources.has(c.id)).map((c) => ({ c, why: whyCardCannotAct(G(), p.id, c.id) })).filter((x) => x.why && !/step is over/.test(x.why));
  if (blocked.length) groups.push(`<div class="grp">Can't act this turn</div>${blocked.map((x) => `<div class="blockedline" data-tip="emp:${x.c.type}"><b>${esc(empName(x.c.type))}</b>: ${esc(x.why!)}</div>`).join('')}`);
  // the next step with something to do; with none left, the turn can only end
  const next = ahead.find((x) => WORKING_STEPS.indexOf(x) > si);
  const endMs = claims(G(), [{ type: next ? 'endStep' : 'endTurn', player: p.id } as Action]);
  const grabs = claims(G(), [...sources.values()].flat()).concat(endMs);
  const doneBtn = next
    ? `<button class="primary${endMs.length ? ' msbtn' : ''}" data-do="end-step">Done: on to ${STEP_NAMES[next]} ›${flag(endMs)}</button><button data-do="end-turn" title="Skip the remaining steps and pass play on">End your turn now</button>`
    : `<button class="primary${endMs.length ? ' msbtn' : ''}" data-do="end-turn">End your turn ›${flag(endMs)}</button>`;
  return `${phasePills(v)}<h3>${who(p.id)}: working 9 to 5</h3>${steps}${upForGrabs([...new Set(grabs)], 'One of your moves right now would claim')}
<p>Each person at work acts once. Steps where you have nothing to do are skipped.</p>
<div class="actions">${groups.join('') || '<span class="dim">Nobody has anything left to do this turn.</span>'}
<div class="grp">&nbsp;</div>${doneBtn}
<p class="dim">You can undo any move until you end your turn.</p></div>`;
}

/** Milestones this line-up claims when revealed, and any a fuller line-up could claim instead. */
function structureGrabs(p: PlayerState, draft: StructureSlot[], bad: boolean): string {
  const real = playerOf(G(), p.id);
  const now = bad ? [] : claims(G(), [{ type: 'submitStructure', player: p.id, structure: draft }]);
  const best = suggestStructures(G(), real).at(-1) ?? [];
  const could = claims(G(), [{ type: 'submitStructure', player: p.id, structure: best }]).filter((m) => !now.includes(m));
  return upForGrabs(now, 'Locking in this company claims') + (could.length ? upForGrabs(could, 'Not in this line-up, but "Fill slots for me" would claim') : '');
}

function paydayPanel(v: GameState, p: PlayerState): string {
  const real = playerOf(G(), p.id);
  const fire = [...app.fire];
  const due = salaryDue(G(), real, fire);
  const err = paydayError(G(), real, fire);
  // only people who draw a salary (as the engine counts it): firing someone unpaid gains nothing
  const paid = salaryDue(G(), real).salaried;
  const unpaidMkt = [...real.cards, ...real.busy].filter((c) => EMPLOYEES[c.type].salary && !paid.some((x) => x.id === c.id));
  const list = paid.map((c) => `<button data-fire="${c.id}" data-tip="emp:${c.type}" class="${app.fire.has(c.id) ? 'danger' : ''}">${app.fire.has(c.id) ? 'Fire' : 'Keep'}: ${esc(empName(c.type))}${real.busy.some((b) => b.id === c.id) ? ' <span class="dim">(busy)</span>' : ''}</button>`).join('');
  const payMs = err ? [] : claims(G(), [{ type: 'payday', player: p.id, fire }]);
  return `${phasePills(v)}<h3>${who(p.id)}: payday</h3>${upForGrabs(payMs, 'Paying these salaries claims')}
<p>Every paid employee costs <span class="kw" data-kw="salary">$5</span>, at work or not. You may fire anyone with a salary${real.busy.length ? ' (firing a busy marketeer ends their campaign)' : ''}.${unpaidMkt.length ? ` Your ${unpaidMkt.length === 1 ? 'marketeer draws' : `${unpaidMkt.length} marketeers draw`} no salary (<b>${esc(MILESTONES.first_billboard.name)}</b>), so there is nothing to gain by firing them.` : ''}</p>
<div class="bar"><span class="chip">Salaries $${due.gross}</span>${due.discount ? `<span class="chip gold">Discount −$${due.discount}</span>` : ''}<span class="chip big">You pay $${due.due}</span><span class="chip">Cash ${money(real.cash)}</span></div>
${err ? `<div class="warn">${esc(err)}</div>` : ''}
<div class="actions">${list ? `<div class="grp">Tap to fire</div>${list}` : '<span class="dim">Nobody on a salary.</span>'}
<button class="primary${payMs.length ? ' msbtn' : ''}" data-do="pay" ${err ? 'disabled' : ''}>Pay $${due.due}${fire.length ? ` and fire ${fire.length}` : ''}, end your turn${flag(payMs)}</button></div>`;
}

function greedyKeep(p: PlayerState): Partial<Record<Good, number>> {
  const keep: Partial<Record<Good, number>> = {};
  let room = FREEZER_CAPACITY;
  for (const g of GOODS) { const n = Math.min(room, p.goods[g]); if (n) keep[g] = n; room -= n; }
  return keep;
}

function freezerPanel(v: GameState, p: PlayerState): string {
  const total = GOODS.reduce((n, g) => n + (app.keep[g] ?? 0), 0);
  const rows = GOODS.filter((g) => p.goods[g]).map((g) => `<div class="bar">${goodIcon(g, 18)} <b style="min-width:70px">${cap(g)}</b>
<button data-keep="${g}" data-d="-1">−</button><span class="chip">${app.keep[g] ?? 0} / ${p.goods[g]}</span><button data-keep="${g}" data-d="1">+</button></div>`).join('');
  const frMs = total > FREEZER_CAPACITY ? [] : claims(G(), [{ type: 'freezer', player: p.id, keep: { ...app.keep } }]);
  return `${phasePills(v)}<h3>${who(p.id)}: cleanup</h3>${upForGrabs(frMs, 'Throwing this away claims')}<p>Your freezer keeps up to ${FREEZER_CAPACITY} items. Everything else is thrown away.</p>${rows}
<div class="actions"><button class="primary${frMs.length ? ' msbtn' : ''}" data-do="freeze" ${total > FREEZER_CAPACITY ? 'disabled' : ''}>Keep ${total}, throw the rest away, end your turn${flag(frMs)}</button></div>`;
}

function finalTable(v: GameState): string {
  const rows = v.ranking!.map((id, i) => {
    const p = playerOf(v, id);
    return `<tr class="${i === 0 ? 'win' : ''}" data-tray="${id}" title="See ${esc(possessive(p.name))} company"><td>${i + 1}</td><td>${who(id)}</td><td>${money(p.cash)}</td><td>${p.cards.length + p.busy.length}</td><td>${v.restaurants.filter((r) => r.owner === id).length}</td><td>${p.milestones.length}</td><td><button class="see" data-tray="${id}">Company ›</button></td></tr>`;
  }).join('');
  return `${img('screen-victory', 'victory')}<div class="trayhead"><b class="t">Final standings</b><span class="dim">Click a chain to see its company.</span></div><table class="final"><tr><th>#</th><th>Chain</th><th>Cash</th><th>Staff</th><th>Restaurants</th><th>Milestones</th><th></th></tr>${rows}</table>`;
}

// ---------------------------------------------------------------- setup screen

/** A seat on the first screen: a person here, a computer player, or (online) someone elsewhere. */
interface SeatSetup { name: string; bot?: BotSeat; remote?: boolean }
let seats: SeatSetup[] = [{ name: 'Sam' }, { name: 'Computer 1', bot: { difficulty: 'normal' } }];
/** Next free "Computer N" name. */
const computerName = () => { let n = 1; while (seats.some((x) => x.name === `Computer ${n}`)) n++; return `Computer ${n}`; };
const DIFFICULTY_IDS = Object.keys(DIFFICULTIES) as Difficulty[];
let variant: 'standard' | 'introductory' = 'standard';
let modules: string[] = [];
let practice = false;

function setupScreen(): string {
  const saved = loadSave();
  const seatRows = seats.map((s, i) => `<div class="row seat"><span class="dot" style="background:${COLOUR_HEX[PLAYER_COLOURS[i]]}"></span>
<input data-seat="${i}" value="${esc(s.name)}" maxlength="18" aria-label="Name of player ${i + 1}">
<select data-seatkind="${i}" aria-label="Who plays seat ${i + 1}"><option value="human" ${s.bot || s.remote ? '' : 'selected'}>Person</option><option value="bot" ${s.bot ? 'selected' : ''}>Computer</option>${canHostOnline() || s.remote ? `<option value="remote" ${s.remote ? 'selected' : ''}>Online player</option>` : ''}</select>
${s.bot ? `<select data-seatlevel="${i}" aria-label="Computer player difficulty">${DIFFICULTY_IDS.map((id) => `<option value="${id}" ${s.bot!.difficulty === id ? 'selected' : ''}>${cap(id)}</option>`).join('')}</select>` : ''}
${seats.length > 2 ? `<button data-do="seat-remove" data-i="${i}" title="Remove">✕</button>` : ''}
</div>`).join('');
  const mods = EXPANSION_MODULES.filter((m) => m.implemented).map((m) => `<label><input type="checkbox" data-mod="${m.id}" ${modules.includes(m.id) ? 'checked' : ''}><span>${esc(m.name)}<small class="dim">${esc(m.summary)}</small></span></label>`).join('');
  return `<div class="setup">${img('screen-title', 'hero')}<h1>Food Chain Magnate</h1>
<p class="lead">Run a fast-food chain: hire and train staff, market burgers, pizza and drinks, and sell to the houses of the city. The richest chain when the bank runs out of money for the second time wins.</p>
${saved?.game && !rejoining() ? `<div class="row"><button class="primary" data-do="continue">Continue the saved game</button><span class="dim">Turn ${saved.game.turn}, ${saved.game.players.map((p) => esc(p.name)).join(', ')}</span></div>` : ''}
<div class="row"><button data-do="tutorial">New to the game? Play the tutorial</button></div>
<h2>Players (2–5)</h2><p class="dim">People share this screen. Computer players take their own turns and pick their own strategy as the game goes, from the map and what their rivals do.</p>${seatRows}
${seats.length < 5 ? '<div class="row"><button data-do="seat-add">+ Add a person</button><button data-do="seat-add-bot">+ Add a computer player</button></div>' : ''}
<h2>Game</h2><div class="row"><label><input type="radio" name="variant" data-variant="standard" ${variant === 'standard' ? 'checked' : ''}> Standard</label>
<label><input type="radio" name="variant" data-variant="introductory" ${variant === 'introductory' ? 'checked' : ''}> Introductory <small class="dim">(no milestones, no salaries, no reserve; ends when the bank first breaks)</small></label></div>
${variant === 'standard' ? `<details><summary class="dim">Expansion modules</summary><div class="mods">${mods}</div></details>` : ''}
${setupPracticeFits() ? `<h2>Practice</h2><div class="row"><label><input type="checkbox" data-set="practice" ${practice ? 'checked' : ''}> Undo any move <small class="dim">(also past the end of your turn and into earlier turns; the computer players' moves after it are taken back and they decide again)</small></label></div>` : ''}
<h2>Screen</h2><div class="row"><label><input type="checkbox" data-set="cover" ${app.settings.cover ? 'checked' : ''}> Hand-off screen between players (hides secret choices)</label></div>
<div class="row" style="margin-top:14px"><button class="primary" data-do="start">${seats.some((x) => x.remote) ? 'Open an online game' : seats.every((x) => x.bot) ? 'Watch the computer players' : 'Start the game'}</button></div>
${app.msg && app.screen === 'setup' ? `<div class="warn">${esc(app.msg)}</div>` : ''}${onlineSetupHtml()}</div>`;
}

/** Practice fits one person (on this screen) against computer players. */
function setupPracticeFits(): boolean {
  return !seats.some((x) => x.remote) && seats.filter((x) => !x.bot).length === 1 && seats.some((x) => x.bot);
}

function startGame() {
  if (seats.some((x) => x.remote)) {
    // someone elsewhere plays a seat: the game opens in a lobby, where they take their seats
    return hostOnline(seats.map((x, i) => ({ name: x.name.trim() || `Player ${i + 1}`, kind: x.remote ? 'remote' : x.bot ? 'ai' : 'local', ...(x.bot ? { bot: { difficulty: x.bot.difficulty } } : {}) })), variant, modules);
  }
  const players = seats.map((s, i) => ({ id: `p${i + 1}`, name: s.name.trim() || `Player ${i + 1}` }));
  const content = { expansion: modules.length > 0, modules: [...modules] };
  // ?seed=123 in the page address replays the same map and turn order (used by the smoke test)
  const fixedSeed = Number(new URLSearchParams(location.search).get('seed'));
  app.finalView = null;
  app.game = createGame({ players, seed: Number.isFinite(fixedSeed) && fixedSeed > 0 ? fixedSeed : Math.floor(Math.random() * 2 ** 31), variant, content });
  app.colours = Object.fromEntries(players.map((p, i) => [p.id, PLAYER_COLOURS[i]]));
  app.bots = Object.fromEntries(seats.flatMap((s, i) => (s.bot ? [[players[i].id, { difficulty: s.bot.difficulty }]] : [])));
  app.botsPaused = false;
  app.undo = newUndoLog(app.game!, { unlimited: practice && setupPracticeFits() });
  app.seenBy = null;
  app.seenLog = {};
  app.focus = null;
  app.screen = 'game';
  app.view = { s: 1, x: 0, y: 0 };
  resetTransient();
  save();
  render();
  fxBanner('Food Chain Magnate', 'Open your first restaurants');
}

export function startCustomGame(g: GameState, colours: Record<string, string>) {
  app.finalView = null;
  app.game = g;
  app.bots = {};
  app.botsPaused = false;
  app.colours = colours;
  app.undo = newUndoLog(g);
  app.seenBy = null;
  app.seenLog = {};
  app.focus = null;
  app.screen = 'game';
  app.view = { s: 1, x: 0, y: 0 };
  resetTransient();
  render();
}

// ---------------------------------------------------------------- events

document.addEventListener('click', (ev) => {
  const t = ev.target as HTMLElement;
  if (dragMoved) { dragMoved = false; return; }
  // openings guide: its table of contents scrolls within the panel (no change to the page address)
  const og = t.closest('[data-og]') as HTMLElement | null;
  if (og) { ev.preventDefault(); document.getElementById(`og-${og.dataset.og}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  const el = t.closest('[data-do],[data-opt],[data-src],[data-hire],[data-train],[data-reserve],[data-order],[data-fire],[data-keep],[data-tray],[data-focus],[data-drop],[data-pick],[data-unplace],[data-cell],[data-card],[data-sort]') as HTMLElement | null;
  if (!el) return;
  const ds = el.dataset;
  if (ds.sort) { app.settings.beachSort = ds.sort as Settings['beachSort']; save(); return render(); }
  const d = decision();
  if (ds.do) return doCommand(ds.do, el);
  if (ds.opt !== undefined) return pickOption(ds.opt);
  if (ds.src) return startSource(ds.src);
  if (ds.hire) return act({ type: 'recruit', player: d!.player, employee: ds.hire as EmployeeType });
  if (ds.train) { const a = app.trainActs.get(ds.train); if (a) return act(a); return; }
  if (ds.reserve) return act({ type: 'chooseReserve', player: d!.player, value: Number(ds.reserve) });
  if (ds.order) return act({ type: 'chooseTurnOrder', player: d!.player, position: Number(ds.order) });
  if (ds.fire) { app.fire.has(ds.fire) ? app.fire.delete(ds.fire) : app.fire.add(ds.fire); return render(); }
  if (ds.keep) {
    const g = ds.keep as Good;
    const p = playerOf(G(), d!.player);
    app.keep[g] = Math.max(0, Math.min(p.goods[g], (app.keep[g] ?? 0) + Number(ds.d)));
    return render();
  }
  if (ds.focus) { app.focus = app.focus === ds.focus ? null : ds.focus; return render(); }
  if (ds.tray && app.game?.phase === 'game_over') { app.finalView = ds.tray === 'standings' ? null : ds.tray; return render(); }
  if (ds.tray) { app.trayPlayer = ds.tray === viewer() ? null : ds.tray; return render(); }
  if (ds.drop) return placeInDraft(ds.drop);
  if (ds.pick !== undefined) { app.selCard = app.selCard === ds.card ? null : ds.card!; return render(); }
  if (ds.unplace !== undefined) return unplace(ds.card!);
  if (ds.cell && app.measure) {
    const [r, c] = ds.cell.split(',').map(Number);
    const m = app.measure;
    if (!m.a || m.b) app.measure = { a: { r, c }, b: null }; else m.b = { r, c };
    return render();
  }
  if (ds.cell) {
    const st = currentStep();
    if (st) {
      const val = stepCells(st).get(ds.cell);
      if (val) return pickOption(val);
    }
    const [r, c] = ds.cell.split(',').map(Number);
    app.inspect = app.inspect && app.inspect.r === r && app.inspect.c === c ? null : { r, c };
    return render();
  }
  if (ds.card) {
    const sources = workingSources();
    if (sources.has(ds.card)) return startSource(ds.card);
  }
});

function doCommand(cmd: string, el: HTMLElement) {
  const d = decision();
  switch (cmd) {
    case 'start': return startGame();
    case 'continue': {
      const s = loadSave();
      if (!s) return;
      app.game = s.game; app.undo = s.undo ?? newUndoLog(s.game); app.colours = s.colours; app.screen = 'game'; app.seenBy = null; app.seenLog = s.seenLog ?? {}; app.focus = null;
      app.bots = s.bots ?? {}; app.botsPaused = false;
      resetTransient();
      if (practiceFits()) withFullHistory();
      return render();
    }
    case 'tutorial': return startTutorial(seats[0]?.name.trim() || 'Chef');
    case 'seat-add': seats.push({ name: `Player ${seats.length + 1}` }); return render();
    case 'seat-add-bot': {
      seats.push({ name: computerName(), bot: { difficulty: 'normal' } });
      return render();
    }
    case 'toggle-bots': app.botsPaused = !app.botsPaused; return render();
    case 'toggle-practice': {
      if (!practiceFits() || !app.undo) return;
      // on: keep what can still be undone and stop locking turns in; off: lock in everything so far
      if (practiceOn()) app.undo = newUndoLog(G());
      else {
        app.undo = { ...app.undo, unlimited: true };
        withFullHistory();
      }
      save();
      return render();
    }
    case 'bot-step': {
      // one computer move while paused
      const g = app.game;
      const next = g && getPendingDecisions(g).find((x) => isBot(x.player));
      if (next) act(botFor(next.player).chooseAction(g!, next.player));
      return;
    }
    case 'seat-remove': seats.splice(Number(el.dataset.i), 1); return render();
    case 'uncover': app.seenBy = actor(); app.trayPlayer = null; app.seenLog[app.seenBy!] = G().log.length; save(); render(); tutorialHook('uncover'); return;
    case 'menu-new':
      if (isOnline()) return leaveOnline();
      if (app.game && app.game.phase !== 'game_over' && !tutorial.on && !confirmLeave()) return;
      tutorial.on = false;
      app.screen = 'setup';
      fxClear();
      return render();
    case 'undo': return undo();
    case 'toggle-anim': app.settings.anim = !app.settings.anim; save(); return render();
    case 'toggle-text': app.settings.bigText = !app.settings.bigText; save(); return render();
    case 'zoom-in': return zoom(1.25);
    case 'zoom-out': return zoom(0.8);
    case 'zoom-fit': app.view = { s: 1, x: 0, y: 0 }; return applyView();
    case 'dinner-replay': { const t = dinnerToShow(view()); if (t) app.dinnerSeen[t.me.id] = t.t.turn; startReplay('dinner'); return render(); }
    case 'replay-dinner': case 'replay-marketing': {
      const kind = cmd === 'replay-dinner' ? 'dinner' : 'marketing';
      if (app.replay?.kind === kind) stopReplay(); else startReplay(kind);
      return render();
    }
    case 'replay-next': replayGo(1); render(); return replayFocus();
    case 'replay-prev': replayGo(-1); render(); return replayFocus();
    case 'replay-play': app.replay && (app.replay.playing = !app.replay.playing); if (app.replay?.playing && app.replay.i >= app.replay.steps.length - 1) app.replay.i = 0; replayTick(); return render();
    case 'replay-close': stopReplay(); return render();
    case 'dinner-ok': { const t = dinnerToShow(view()); if (t) app.dinnerSeen[t.me.id] = t.t.turn; return render(); }
    case 'warn-go': case 'warn-cancel': {
      const w = app.warning;
      const muted = [...document.querySelectorAll<HTMLInputElement>('.warnmodal [data-mute]')].filter((x) => x.checked).map((x) => x.dataset.mute!);
      if (muted.length) { app.settings.mute = [...new Set([...(app.settings.mute ?? []), ...muted])]; save(); }
      app.warning = null;
      if (cmd === 'warn-go' && w) return act(w.action, true);
      return render();
    }
    case 'toggle-warn': app.settings.warn = app.settings.warn === false; if (app.settings.warn) app.settings.mute = []; save(); return render();
    case 'buyers': case 'contests': case 'nearest': {
      // one map tool at a time
      const on = !app.settings[cmd as 'buyers' | 'contests' | 'nearest'];
      app.settings.buyers = app.settings.contests = app.settings.nearest = false;
      app.settings[cmd as 'buyers' | 'contests' | 'nearest'] = on;
      save(); return render();
    }
    case 'marketing-rules': case 'campaigns-toggle': app.campaigns = cmd === 'marketing-rules' ? true : !app.campaigns; if (app.campaigns) { app.staff = null; app.openings = false; } return render();
    case 'campaigns-hide': app.campaigns = false; return render();
    case 'house-rules': { app.opened['house-rules'] = true; render(); document.querySelector('[data-details="house-rules"]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    case 'measure': app.measure = app.measure ? null : { a: null, b: null }; app.inspect = null; return render();
    case 'close-inspect': app.inspect = null; return render();
    case 'staff-hide': app.staff = null; return render();
    case 'openings-toggle': app.openings = !app.openings; if (app.openings) { app.staff = null; app.campaigns = false; } return render();
    case 'openings-hide': app.openings = false; return render();
    case 'staff-toggle': app.staff = app.staff ? null : hireNow(view()) ? 'hire' : trainNow(view()) ? 'train' : 'all'; app.openings = false; app.campaigns = false; return render();
    case 'staff-hire': app.staff = 'hire'; return render();
    case 'staff-train': app.staff = 'train'; return render();
    case 'staff-jump': { app.staff = 'all'; render(); document.getElementById(`sc-${el.dataset.t}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); document.getElementById(`sc-${el.dataset.t}`)?.classList.add('flash'); return; }
    case 'staff-tab': app.staff = el.dataset.tab as StaffTab; return render();
    case 'clear-msg': app.msg = ''; return render();
    case 'choice-cancel': app.choice = null; app.hover = null; app.msg = ''; return render();
    case 'choice-back': {
      const c = activeChoice();
      if (c) { app.choice = { ...c, picked: c.picked.slice(0, -1) }; app.hover = null; render(); }
      return;
    }
    case 'pass-restaurant': return act({ type: 'passInitialRestaurant', player: d!.player });
    case 'end-step': return act({ type: 'endStep', player: d!.player });
    case 'end-turn': return act({ type: 'endTurn', player: d!.player });
    case 'lock-structure': return act({ type: 'submitStructure', player: d!.player, structure: app.draft ?? [] });
    case 'draft-clear': app.draft = []; app.selCard = null; return render();
    case 'draft-last': app.draft = lastStructure(G(), playerOf(G(), d!.player)); return render();
    case 'draft-auto': {
      const s = suggestStructures(G(), playerOf(G(), d!.player));
      app.draft = s[s.length - 1] ?? [];
      render();
      tutorialHook('draft');
      return;
    }
    case 'pay': return act({ type: 'payday', player: d!.player, fire: [...app.fire] });
    case 'freeze': return act({ type: 'freezer', player: d!.player, keep: { ...app.keep } });
  }
}

function confirmLeave(): boolean {
  // The game is saved after every move, so leaving loses nothing.
  return true;
}

// ---- map: hover previews, pan and zoom

// <details> boxes remember being opened, so the page's redraws do not close them
document.addEventListener('toggle', (ev) => {
  const d = ev.target as HTMLDetailsElement;
  if (d.dataset?.details) app.opened[d.dataset.details] = d.open;
}, true);

document.addEventListener('mouseover', (ev) => {
  const t = ev.target as HTMLElement;
  const opt = t.closest('[data-opt]') as HTMLElement | null;
  const cell = t.closest('[data-cell]') as HTMLElement | null;
  let p: Preview | null = null;
  const c = activeChoice();
  if (c && (opt || cell)) {
    const st = nextStep(G(), c);
    if ('facet' in st) {
      const val = opt ? opt.dataset.opt : stepCells(st).get(cell!.dataset.cell!);
      const o = st.options.find((x) => x.val === val);
      if (o) p = previewOf(G(), o.actions[0]);
    }
  }
  if (!c && cell && !app.measure) { const [r, cc] = cell.dataset.cell!.split(',').map(Number); p = inspectPreview({ r, c: cc }); }
  if (p !== app.hover && (p || app.hover)) {
    app.hover = p;
    drawOverlay();
  }
  // hovering a chain in the player list lights up its restaurants, ads and demand on the map
  const hp = (t.closest('[data-hoverp]') as HTMLElement | null)?.dataset.hoverp ?? null;
  const mw = document.getElementById('mapwrap');
  if (mw && (mw.dataset.hoverp ?? null) !== hp) {
    if (hp) mw.dataset.hoverp = hp; else delete mw.dataset.hoverp;
    mw.classList.toggle('hover-on', !!hp);
    mw.style.setProperty('--hp', hp ?? '');
    for (const el of mw.querySelectorAll('[data-owner]')) el.classList.toggle('lit', !!hp && el.getAttribute('data-owner') === hp);
  }
});

let drag: { x: number; y: number; vx: number; vy: number } | null = null;
let dragMoved = false;
document.addEventListener('pointerdown', (ev) => {
  const wrap = (ev.target as HTMLElement).closest('#mapwrap');
  if (!wrap || (ev.target as HTMLElement).closest('button,.inspect')) return;
  drag = { x: ev.clientX, y: ev.clientY, vx: app.view.x, vy: app.view.y };
  dragMoved = false;
});
document.addEventListener('pointermove', (ev) => {
  if (!drag || app.view.s <= 1) return;
  const svg = document.getElementById('mapsvg');
  if (!svg) return;
  const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 5) dragMoved = true;
  if (!dragMoved) return;
  const { w } = mapSize(G());
  const k = w / app.view.s / svg.clientWidth;
  app.view.x = drag.vx - dx * k;
  app.view.y = drag.vy - dy * k;
  applyView();
});
document.addEventListener('pointerup', () => { drag = null; setTimeout(() => { dragMoved = false; }, 0); });
document.addEventListener('wheel', (ev) => {
  if (!(ev.target as HTMLElement).closest('#mapwrap')) return;
  ev.preventDefault();
  zoom(ev.deltaY < 0 ? 1.15 : 1 / 1.15);
}, { passive: false });

function zoom(f: number) {
  if (!app.game) return;
  const { w, h } = mapSize(G());
  const old = app.view.s;
  const s = Math.max(1, Math.min(4, old * f));
  const cxm = app.view.x + w / old / 2, cym = app.view.y + h / old / 2;
  app.view = { s, x: cxm - w / s / 2, y: cym - h / s / 2 };
  if (s === 1) app.view = { s: 1, x: 0, y: 0 };
  applyView();
}

document.addEventListener('input', (ev) => {
  const t = ev.target as HTMLInputElement;
  if (t.dataset.seat !== undefined) seats[Number(t.dataset.seat)].name = t.value;
});
document.addEventListener('change', (ev) => {
  const t = ev.target as HTMLSelectElement;
  const seat = (k: string | undefined) => (k === undefined ? null : seats[Number(k)]);
  const a = seat(t.dataset.seatkind);
  if (a) {
    const wasDefault = a.bot ? /^Computer \d$/.test(a.name) : /^Player \d$/.test(a.name);
    a.bot = t.value === 'bot' ? { difficulty: 'normal' } : undefined;
    a.remote = t.value === 'remote' || undefined;
    if (wasDefault) a.name = a.bot ? computerName() : `Player ${seats.indexOf(a) + 1}`;
    return render();
  }
  const c = seat(t.dataset.seatlevel);
  if (c?.bot) { c.bot.difficulty = t.value as Difficulty; return render(); }
});
document.addEventListener('change', (ev) => {
  const t = ev.target as HTMLInputElement;
  if (t.dataset.variant) { variant = t.dataset.variant as typeof variant; render(); }
  if (t.dataset.mod) { modules = t.checked ? [...modules, t.dataset.mod] : modules.filter((m) => m !== t.dataset.mod); }
  if (t.dataset.set === 'cover') { app.settings.cover = t.checked; save(); }
  if (t.dataset.set === 'practice') { practice = t.checked; }
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && app.warning) { app.warning = null; render(); return; }
  if (app.replay && !app.warning && !dinnerToShow(view())) {
    if (ev.key === 'ArrowRight') { replayGo(1); render(); replayFocus(); return; }
    if (ev.key === 'ArrowLeft') { replayGo(-1); render(); replayFocus(); return; }
    if (ev.key === 'Escape') { stopReplay(); render(); return; }
  }
  if ((ev.key === 'Escape' || ev.key === 'Enter') && dinnerToShow(view())) { doCommandDinner(); return; }
  if (ev.key === 'Escape' && app.measure) { app.measure = null; render(); return; }
  if (ev.key === 'Escape' && app.openings) { app.openings = false; render(); return; }
  if (ev.key === 'Escape' && app.campaigns && !app.choice) { app.campaigns = false; render(); return; }
  if (ev.key === 'Escape' && app.staff && !app.choice) { app.staff = null; render(); return; }
  if (ev.key === 'Escape') { if (app.choice) doCommand('choice-cancel', document.body); else if (app.inspect) doCommand('close-inspect', document.body); }
  if ((ev.ctrlKey || ev.metaKey) && ev.key === 'z') { ev.preventDefault(); undo(); }
});

// ---------------------------------------------------------------- tooltips

function tipContent(key: string): string | null {
  const [kind, id] = key.split(':');
  if (kind === 'emp') {
    const t = id as EmployeeType;
    return `<div class="tipmain">${img(employeeArtName(t), 'tippic')}<div class="ttitle">${esc(EMPLOYEES[t].name)}</div><div class="tsub">${t === 'ceo' ? 'Every chain has one' : `${EMPLOYEES[t].entryLevel ? 'Entry level' : 'Trained'}${app.game ? ` · ${app.game.supply[t] ?? 0} left in the supply` : ''}`}</div>${cardText(t).map((l) => `<div class="tline">${l}</div>`).join('')}</div>`;
  }
  if (kind === 'kw') {
    const k = KEYWORDS[id];
    return k ? `<div class="tipbox term"><b>${esc(k[0])}</b>${kwify(k[1], id)}</div>` : null;
  }
  if (kind === 'ms') {
    const m = MILESTONES[id as MilestoneId];
    const gone = app.game?.milestonesGone.includes(id as MilestoneId);
    return `<div class="tipmain">${img(milestoneArtName(id as MilestoneId), 'tippic wide')}<div class="ttitle">${esc(m.name)}</div><div class="tsub"><span class="kw" data-kw="milestone">Milestone</span> · ${gone ? 'gone: someone reached it in an earlier turn' : 'still available'}</div><div class="tline"><b>When:</b> ${esc(m.trigger)}</div><div class="tline"><b>Reward:</b> ${esc(m.effect)}</div></div>`;
  }
  if (!app.game) return null;
  const v = view();
  if (kind === 'staff') return staffTip(v, playerOf(v, id));
  if (kind === 'pay') return payTip(v, playerOf(v, id));
  if (kind === 'earn') return takingsTip(v, playerOf(v, id));
  if (kind === 'ontrack') return onTrackTip(v, playerOf(v, id));
  if (kind === 'rest') {
    const p = playerOf(v, id);
    const mine = v.restaurants.filter((r) => r.owner === id);
    const soon = mine.filter((r) => r.status === 'coming_soon').length;
    return `<div class="tipmain"><div class="ttitle">${esc(possessive(p.name))} restaurants</div><div class="tline">${mine.length - soon} open on the map${soon ? `, ${soon} <span class="kw" data-kw="comingsoon">coming soon</span>` : ''}; ${p.restaurantsLeft} more can still be opened.</div><div class="tline dim">Hover the chain's row to light its restaurants on the map.</div></div>`;
  }
  if (kind === 'stock') {
    const p = playerOf(v, id);
    const has = GOODS.filter((g) => p.goods[g]);
    return `<div class="tipmain"><div class="ttitle">${esc(possessive(p.name))} <span class="kw" data-kw="stock">stock</span></div><div class="tline">${has.length ? has.map((g) => `${goodIcon(g)} ${p.goods[g]} ${goodWord(g, p.goods[g])}`).join('<br>') : 'Nothing in stock.'}</div></div>`;
  }
  if (kind === 'phase') {
    const ph = PHASES.find((x) => x.id === id);
    return ph ? `<div class="tipmain">${img('phase-' + PHASE_ART[ph.id], 'tippic wide')}<div class="ttitle">${esc(ph.name)}</div><div class="tline">${PHASE_HELP[ph.id] ?? ''}</div>${ph.id === v.phase ? '<div class="tsub">Happening now.</div>' : ''}</div>` : null;
  }
  return null;
}

/** A chain's company at a glance, for its staff chip: who reports to whom, who waits on the beach, who is busy. Public. */
function staffTip(v: GameState, p: PlayerState): string {
  const hidden = lineupSecret(v, p);
  const name = (c: Card | undefined) => (c ? `<span class="orgname f-${familyOf(c.type)}" data-tip="emp:${c.type}">${esc(empName(c.type))}</span>` : '');
  const card = (cid: string) => p.cards.find((c) => c.id === cid) ?? p.busy.find((c) => c.id === cid);
  const under = (parent: string) => p.structure.filter((sl) => sl.parent === parent).map((sl) => card(sl.cardId)).filter(Boolean) as Card[];
  const ceo = p.cards.find((c) => c.type === 'ceo');
  const branch = (c: Card): string => {
    const kids = isManager(c.type) ? under(c.id) : [];
    return `<li>${name(c)}${kids.length ? `<ul>${kids.map((k) => `<li>${name(k)}</li>`).join('')}</ul>` : ''}</li>`;
  };
  const beach = p.beach.map(card).filter(Boolean) as Card[];
  const staffList = p.cards.filter((c) => c.type !== 'ceo').map(name).join(' ');
  const org = hidden ? `<div class="tline">${staffList || '<span class="dim">Only the CEO.</span>'}</div><div class="tline dim">This turn's line-up stays secret until everyone has locked in.</div>`
    : `<ul class="orgtree"><li>${name(ceo)}${under('ceo').length ? `<ul>${under('ceo').map(branch).join('')}</ul>` : ''}</li></ul>`;
  return `<div class="tipmain"><div class="ttitle">${esc(possessive(p.name))} company</div><div class="tsub">${p.cards.length + p.busy.length} staff · click to open it in the tray</div>${org}
${beach.length ? `<div class="tline"><span class="kw" data-kw="beach">On the beach</span>: ${beach.map(name).join(', ')}</div>` : ''}
${p.busy.length ? `<div class="tline"><span class="kw" data-kw="busy">On campaigns</span>: ${p.busy.map(name).join(', ')}</div>` : ''}</div>`;
}

/** What a hover tip shows for an element (tips.ts does the showing): a term, a prepared panel, or a map square. */
function tipFor(el: Element): string | null {
  const kw = el.getAttribute('data-kw');
  if (kw) return KEYWORDS[kw] ? `<div class="tipbox term"><b>${esc(KEYWORDS[kw][0])}</b>${kwify(KEYWORDS[kw][1], kw)}</div>` : null;
  const key = el.getAttribute('data-tip');
  if (key) return tipContent(key);
  const cell = el.getAttribute('data-cell');
  if (cell && app.game && app.screen === 'game') {
    const [r, c] = cell.split(',').map(Number);
    const v = view();
    if (!v.map.cells[r]?.[c]) return null;
    const { title, rows, kind } = cellInfo(v, { r, c });
    if (kind === 'road' || kind === 'empty' || kind === 'lot') return null;
    if (rows.some((x) => x.includes('Empty lot'))) return null;
    return `<div class="tipmain"><div class="ttitle">${esc(title)}</div>${rows.map((x) => `<div class="tline">${x}</div>`).join('')}</div>`;
  }
  return null;
}

// ---------------------------------------------------------------- start

export { G, playerOf, viewer, nowPanel };
void applyAction; void canFreeze; void goodWord; void campaignIcon; void remaining;

// ---------------------------------------------------------------- online play (online.ts)

/** A move made elsewhere in an online game, now played here too: shown as a computer player's move is. */
export function showHeard(before: GameState, after: GameState, events: GameEvent[], player: string | null) {
  app.game = after;
  app.msg = '';
  // a move taken back elsewhere may change what this screen is choosing
  if (player === null) resetTransient();
  render();
  if (events.length) animate(before, after, events);
}

/** An online game is on screen from here on (or again, after catching up). */
export function startOnlineScreen(g: GameState, bots: Record<string, BotSeat>) {
  const first = app.screen !== 'game' || !app.game;
  app.game = g;
  app.bots = bots;
  app.botsPaused = false;
  app.undo = null;
  app.seenBy = null;
  app.screen = 'game';
  if (first) { app.focus = null; app.view = { s: 1, x: 0, y: 0 }; resetTransient(); }
  render();
}

/** Back to the first screen after leaving an online game. */
export function leaveToSetup() {
  app.game = null;
  app.screen = 'setup';
  app.bots = {};
  resetTransient();
  fxClear();
  render();
}

(window as unknown as { __fcm: unknown }).__fcm = {
  app, decision, actor, isBot, act,
  /** For tests: a move for this player, as an easy computer player would make it. */
  suggest: (id: string) => createBot({ difficulty: 'easy', seed: 1 }).chooseAction(G(), id),
  online: { isOnline, control, render },
};
render();
startOnline();
initPanels();
installTips();
setTipContent(tipFor);
loadArt().then((ok) => {
  if (!ok) return;
  if (hasArt('screen-table')) document.body.style.setProperty('--table', `url("${artUrl('screen-table')}")`);
  render();
});
