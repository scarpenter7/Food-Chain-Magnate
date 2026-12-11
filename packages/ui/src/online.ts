// Online play on the page: the Play online box on the first screen, the lobby, the panel during a game, and the
// bridge between the page and the session that keeps every page's game the same (packages/net).
//
// Two ways to reach the other players, as in Mage Knight:
// - On the Claude artifact, the platform's shared store and room (`platform.ts`). Starting and keeping a game needs
//   permission to write the artifact's shared data; invited guests play through whoever can.
// - On the game's own site (Firebase), a store of its own that every invited player may write (`tree.ts`), so each
//   player takes their turn whenever they like. Who may play is decided by invite codes (`account.ts`), set up by
//   `packages/site/src/setup.ts` before this page runs.

import type { Action, GameEvent, GameState, PlayerId } from '../../engine/src/index.js';
import { getPendingDecisions } from '../../engine/src/index.js';
import { showCode, type Account } from '../../net/src/account';
import type { Game } from '../../net/src/game';
import { connect } from '../../net/src/platform';
import type { BotStyle, Entry, GameInfo, Net, Seat } from '../../net/src/protocol';
import { Session, playerOfSeat, seatOfPlayer, type Hooks } from '../../net/src/session';
import { DIFFICULTIES } from '../../ai/src/index.js';
import type { Difficulty } from '../../ai/src/index.js';
import { COLOUR_HEX, PLAYER_COLOURS } from './art.js';
import { esc } from './text.js';
import { app, render, showHeard, startOnlineScreen, leaveToSetup } from './main.js';

/** The connection to the other players, once it is known whether there is one. */
let net: Net | null = null;
let netChecked = false;
let online: Session | null = null;
/** The games on record in the shared store. */
let games: GameInfo[] = [];
let listShown = '';
let accountShown = '';
const ONLINE = 'fcm-online';
const NICK = 'fcm-nick';
const kept = (key: string): string => { try { return localStorage.getItem(key) ?? ''; } catch { return ''; } };
const forget = (key: string): void => { try { localStorage.removeItem(key); } catch { /* nothing kept */ } };
let nick = kept(NICK);
/** The online game to go back into after a reload, until it has been found. */
let rejoin: string | null = (() => {
  try {
    const was = JSON.parse(kept(ONLINE) || 'null') as { id?: unknown } | null;
    return was && typeof was.id === 'string' && /^[a-z0-9]{6,24}$/.test(was.id) ? was.id : null;
  } catch { return null; }
})();
/** On the game's own site: the visitor's invite code and who it makes them. Absent on the artifact. */
const account: Account | null = (globalThis as { fcmOnline?: Account }).fcmOnline ?? null;
/** Who else can come into an online game from here, in a few words. */
const others = (): string => (account ? 'Anyone else with an invite code' : 'Anyone else who can open this page');
/** At most this many unfinished online games at a time. */
const MAX_ONLINE = 6;
const openGames = (): number => games.filter((g) => g.status !== 'over').length;

// ---------------------------------------------------------------- what the rest of the page asks

export const isOnline = (): boolean => !!online;
/** Whether "Online player" can be offered for a seat on the first screen. */
export const canHostOnline = (): boolean => !!net?.mayHost() && openGames() < MAX_ONLINE;
/** Who decides for this player from here: this screen, the computer here, or someone elsewhere. */
export const control = (player: PlayerId): 'local' | 'ai' | 'remote' => (online ? online.control(player) : 'local');
/** The players this screen plays in the online game. */
export const mine = (): PlayerId[] => (online ? online.mySeats().map(playerOfSeat) : []);

/** The player whose eyes this screen shows in an online game: its own, never anyone else's (null when watching). */
export function onlineViewer(): PlayerId | null {
  if (!online?.game) return null;
  const here = mine();
  const now = getPendingDecisions(online.game.state).find((d) => here.includes(d.player));
  return now?.player ?? here[0] ?? null;
}

/** Whether the computer players may move from this page now: only on the page keeping the game. */
export const runsBots = (): boolean => !online || (online.role === 'host' && online.mayAct());

/**
 * Play an action in the online game: only for a player this page decides for, and only while the connection allows.
 * Shaped like the engine's `tryApplyAction`, so the page treats it the same way.
 */
export function playOnline(a: Action): { ok: true; state: GameState; events: GameEvent[] } | { ok: false; error: string } {
  const s = online!;
  const g = s.game;
  if (!g) return { ok: false, error: 'The game has not started yet' };
  const who = s.control(a.player);
  if (who === 'remote') return { ok: false, error: 'That is not yours to play' };
  if (!s.mayAct()) return { ok: false, error: s.status() === 'Online' ? 'One moment: the last move is still on its way' : s.status() };
  let events: GameEvent[];
  try { events = g.act(a); } catch (e) { return { ok: false, error: (e as Error).message }; }
  s.local(a);
  return { ok: true, state: g.state, events };
}

/** Taking back this screen's own last move, if the engine allows it now (only within the player's own turn). */
function myUndo() {
  const s = online;
  if (!s?.game || !s.mayAct()) return null;
  return s.game.undoFor(mine());
}

export const canUndoOnline = (): boolean => !!myUndo();

export function undoOnline(): GameState | null {
  const u = myUndo();
  if (!u) return null;
  online!.game!.undo(u.player);
  online!.local(u);
  return online!.game!.state;
}

/** The computer seats of the online game, as the page keeps them (a level this page does not know plays as normal). */
const botsOf = (info: GameInfo): Record<string, { difficulty: Difficulty }> =>
  Object.fromEntries(info.seats.flatMap((s, i) => (s.kind === 'ai' ? [[playerOfSeat(i), { difficulty: (s.bot?.difficulty && s.bot.difficulty in DIFFICULTIES ? s.bot.difficulty : 'normal') as Difficulty }]] : [])));

// ---------------------------------------------------------------- the session's hooks

const hooks: Hooks = {
  load(g: Game) {
    if (!online) return;
    startOnlineScreen(g.state, botsOf(online.info));
  },
  apply(entry: Entry): number {
    const g = online?.game;
    if (!g) return 0;
    const before = g.state;
    if (entry.type === 'undo') { g.undo(entry.player); showHeard(before, g.state, [], null); return 0; }
    const events = g.act(entry);
    showHeard(before, g.state, events, entry.player);
    return app.settings.anim ? 450 : 0;
  },
  changed() {
    if (!online) return drawOnline();
    app.bots = botsOf(online.info);
    render();
  },
};

function enterOnline(session: Session): void {
  online = session;
  rejoin = null;
  try { localStorage.setItem(ONLINE, JSON.stringify({ id: session.info.id })); } catch { /* a reload will not find its way back by itself */ }
  app.colours = Object.fromEntries(session.info.seats.map((_, i) => [playerOfSeat(i), PLAYER_COLOURS[i]]));
  app.bots = botsOf(session.info);
  if (session.game) hooks.load(session.game);
  else { app.game = null; render(); }
}

/** Leave the online game for the first screen; it goes on without this player. Its creator may also delete it for everyone. */
export function leaveOnline(remove = false): void {
  const was = online;
  online = null;
  forget(ONLINE);
  if (was) { if (remove) void was.end(); else was.leave(); }
  leaveToSetup();
}

/** Start an online game from the first screen's seats. */
export function hostOnline(seats: { name: string; kind: Seat['kind']; bot?: BotStyle }[], variant: GameInfo['variant'], modules: string[]): void {
  if (!net) return;
  if (openGames() >= MAX_ONLINE) { app.msg = `There are already ${MAX_ONLINE} unfinished online games. Finish or delete one before starting another.`; render(); return; }
  readNick();
  const s = Session.host(net, hooks, {
    seats: seats.map((x) => ({ kind: x.kind, who: null, name: x.name, ...(x.bot ? { bot: x.bot } : {}) })),
    seed: Math.floor(Math.random() * 2 ** 31),
    variant,
    content: { expansion: modules.length > 0, modules: [...modules] },
  }, nick);
  enterOnline(s);
}

function readNick(): void {
  const f = document.getElementById('olnick') as HTMLInputElement | null;
  if (f && f.value.trim()) { nick = f.value.trim().slice(0, 20); try { localStorage.setItem(NICK, nick); } catch { /* not kept */ } }
  // On the game's own site a player is known by the name on their invite code, unless they give another.
  if (!nick && account?.me) nick = account.me.name.slice(0, 20);
}

// ---------------------------------------------------------------- the first screen

const hostHint = (): string => !net ? '' : `${net.mayHost()
  ? `To start an online game, set one or more seats above to <b>Online player</b> and start. ${others()} can then take those seats. The game goes on whoever comes and goes: anyone with a seat can come back to it at any time, and only you can delete it.${openGames() >= MAX_ONLINE ? ` There is room for ${MAX_ONLINE} unfinished online games, and there are that many now.` : ''}`
  : 'When someone starts an online game here, it appears below for you to join.'}${net.live ? '' : ' This page cannot reach the other players right now, so games can only be watched.'}`;

/** The Play online box on the first screen. Its parts that change by themselves are filled in by `drawOnline`. */
export function onlineSetupHtml(): string {
  const open = !!rejoin || kept('fcm-onlineopen') === '1';
  const body = !netChecked ? `<p class="dim">${rejoin ? 'Going back into your online game…' : 'Looking for the other players…'}</p>`
    : !net ? (account ? '<div id="olaccount"></div>' : '<p class="dim">Online play needs the shared page this game is hosted on, or the game\'s own site. Opened on its own like this, the game is for one screen.</p>')
    : `${account ? '<div id="olaccount"></div>' : ''}<p class="dim" id="olhint">${hostHint()}</p>
<div class="row">Your name <input id="olnick" size="14" maxlength="20" placeholder="shown to the others" value="${esc(nick || account?.me?.name || '')}"></div><div id="ollist"></div>`;
  return `<details class="onlinebox"${open ? ' open' : ''}><summary><h2>Play online</h2><span class="dim">with friends elsewhere, each at their own screen</span></summary>${body}</details>`;
}

/** Fill in the parts of the first screen that change by themselves: the invite code box and the list of games. */
export function drawOnline(fresh = false): void {
  if (fresh) { listShown = ''; accountShown = ''; }
  drawAccount();
  drawGameList();
}

/** Every game this page knows of: those on record, and those whose keeper is here now and says so. */
function listed(): GameInfo[] {
  const all = new Map(games.map((g) => [g.id, g]));
  for (const p of net?.peers() ?? []) {
    const info = p.beacon?.host !== undefined ? p.beacon.info : undefined;
    if (info && info.host === p.key && (all.get(info.id)?.rev ?? -1) < info.rev) all.set(info.id, info);
  }
  const sorted = [...all.values()].sort((a, b) => b.created - a.created);
  return [...sorted.filter((g) => g.status !== 'over'), ...sorted.filter((g) => g.status === 'over').slice(0, 4)];
}

const creatorName = (g: GameInfo): string => g.seats.find((s) => s.kind === 'local')?.name ?? 'Someone';
const seatWord = (s: Seat): string => (s.kind === 'ai' ? 'computer' : s.kind === 'remote' && s.who === null ? 'open' : esc(s.name));

function drawGameList(): void {
  const el = document.getElementById('ollist');
  if (!el || !net) return;
  const hint = document.getElementById('olhint');
  if (hint && hint.innerHTML !== hostHint()) hint.innerHTML = hostHint();
  // "Online player" is offered on the seats once it is known that this viewer may start a game.
  const may = canHostOnline();
  document.querySelectorAll<HTMLSelectElement>('select[data-seatkind]').forEach((sel) => {
    const option = sel.querySelector('option[value="remote"]');
    if (may && !option) sel.insertAdjacentHTML('beforeend', '<option value="remote">Online player</option>');
  });
  const there = new Map<string, Set<string>>();
  for (const p of net.peers()) if (p.beacon && !(p.me && p.sameTab)) { if (!there.has(p.beacon.g)) there.set(p.beacon.g, new Set()); there.get(p.beacon.g)!.add(p.key); }
  const rows = listed().map((g) => {
    const own = g.host === net!.key;
    const seat = g.seats.findIndex((s) => s.kind !== 'ai' && s.who === net!.key);
    const open = g.seats.map((s, i) => (s.kind === 'remote' && s.who === null ? i : -1)).filter((i) => i >= 0);
    const state = g.status === 'lobby' ? 'gathering players' : g.status === 'playing' ? 'in play' : 'finished';
    const n = there.get(g.id)?.size ?? 0;
    const who = n ? ` · ${n} there now` : g.status === 'over' ? '' : ' · nobody there right now';
    const go = own || seat >= 0
      ? `<button class="primary" data-ol="join" data-game="${g.id}">${g.status === 'lobby' ? 'Back to the lobby' : g.status === 'over' ? 'Look at it' : 'Continue'}</button>`
      : `${g.status !== 'over' && net!.live ? open.map((i) => `<button class="primary" data-ol="join" data-game="${g.id}" data-seat="${i}"><span class="dot" style="background:${COLOUR_HEX[PLAYER_COLOURS[i]]}"></span>Take seat ${i + 1}</button>`).join('') : ''}<button data-ol="join" data-game="${g.id}">Watch</button>`;
    const del = own ? `<button data-ol="remove" data-game="${g.id}" title="Delete this game for everyone">Delete</button>` : '';
    const list = g.seats.map((s, i) => `<span class="dot" style="background:${COLOUR_HEX[PLAYER_COLOURS[i]]}"></span>${seatWord(s)}`).join(' ');
    return `<div class="gamerow"><div><b>${own ? 'Your game' : `${esc(creatorName(g))}'s game`}</b> <span class="dim">· ${g.variant === 'introductory' ? 'introductory' : 'standard'}${g.content.modules.length ? ` + ${g.content.modules.length} module${g.content.modules.length === 1 ? '' : 's'}` : ''} · ${state}${who}</span><br><span class="dim">${list}</span></div><div class="bar">${go}${del}</div></div>`;
  }).join('') || '<p class="dim">No online games at the moment.</p>';
  if (rows === listShown && el.innerHTML) return;
  listShown = rows;
  el.innerHTML = rows;
}

// ---------------------------------------------------------------- invite codes (the game's own site)

let codeShown = false;
let madeCode: { name: string; code: string } | null = null;

function drawAccount(): void {
  const el = document.getElementById('olaccount');
  const a = account;
  if (!el || !a) return;
  const note = a.note ? `<p class="warn">${esc(a.note)}</p>` : '';
  let html = '';
  if (a.state === 'loading') html = '<p class="dim">Signing in…</p>';
  else if (a.state === 'offline') html = '<p class="dim">Online play cannot be reached right now. Check your connection, then reload the page.</p>';
  else if (a.state === 'setup') {
    html = `<p class="dim">Nobody has set this site up for online play yet. Whoever does becomes its owner, the one who hands out invite codes.</p>
<div class="row">Your name <input id="olowner" size="14" maxlength="30" value="${esc(nick)}"> <button class="primary" data-ol="claim">Set up online play</button></div>${note}`;
  } else if (a.state === 'out') {
    html = `<p class="dim">Online play here is by invitation. Enter the invite code you were given: once on each device you play on.</p>
<div class="row">Invite code <input id="olcode" size="14" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE-FGH23"> <button class="primary" data-ol="enter">Enter</button></div>${note}`;
  } else if (a.state === 'in' && a.me) {
    const me = codeShown ? `Your invite code is <b class="code">${esc(showCode(a.me.code))}</b>. Enter it on another device to play there as the same player. Anyone who has it can play as you. <button data-ol="hidecode">Hide</button>`
      : '<button data-ol="showcode" title="Your code lets you play on another device as the same player">Show my invite code</button>';
    const made = madeCode ? `<p class="made">The code for <b>${esc(madeCode.name)}</b> is <b class="code">${esc(showCode(madeCode.code))}</b> <button data-ol="copy" data-code="${esc(showCode(madeCode.code))}">Copy</button><br><span class="dim">Send it to them with the address of this page. They enter it under Play online.</span></p>` : '';
    const list = a.me.admin ? `<details class="players"${document.querySelector('details.players')?.hasAttribute('open') || madeCode ? ' open' : ''}><summary>Players and invite codes (${a.players.length})</summary>
${a.players.map((p) => `<div class="gamerow"><div><b>${esc(p.name)}</b>${p.admin ? ' <span class="dim">· owner</span>' : ''}<br><span class="code dim">${esc(showCode(p.code))}</span></div><div class="bar"><button data-ol="copy" data-code="${esc(showCode(p.code))}">Copy code</button>${p.code === a.me!.code ? '' : `<button data-ol="dropcode" data-code="${esc(p.code)}" title="This code stops working at once">Remove</button>`}</div></div>`).join('')}
<div class="row">Invite someone <input id="olnewplayer" size="14" maxlength="30" placeholder="their name"> <button data-ol="addplayer">Make a code</button></div>${made}</details>` : '';
    html = `<p class="dim">You are here as <b>${esc(a.me.name)}</b>. ${me} <button data-ol="forget" title="Stop being this player in this browser. Your code still works, here and elsewhere">Sign out on this device</button></p>${list}${note}`;
  }
  if (html === accountShown && el.innerHTML) return;
  accountShown = html;
  // What the visitor is in the middle of typing stays as it is.
  const at = document.activeElement instanceof HTMLInputElement && el.contains(document.activeElement) ? document.activeElement : null;
  const typed = at ? { id: at.id, value: at.value } : null;
  el.innerHTML = html;
  if (typed) { const back = document.getElementById(typed.id) as HTMLInputElement | null; if (back) { back.value = typed.value; back.focus(); } }
}

// ---------------------------------------------------------------- the lobby

/** Before an online game begins: who has which seat. */
export function lobbyHtml(): string {
  const s = online!;
  const host = s.role === 'host' && s.isCreator();
  const here = s.present();
  const mySeat = s.mySeat();
  const state = (seat: Seat): string => {
    if (seat.kind !== 'remote') return '';
    if (seat.who === null) return '<span class="chip">Open — waiting for a player</span>';
    if (seat.who === net!.key) return '<span class="chip gold">Taken by you</span>';
    return here.has(seat.who) ? '<span class="chip gold" title="This player is in the lobby now">✓ Taken · here</span>' : '<span class="chip" title="This player took the seat but has left the lobby for now">Taken · away</span>';
  };
  const rows = s.info.seats.map((seat, i) => {
    const who = seat.kind === 'ai' ? `<span class="dim">Computer · ${esc(seat.bot?.difficulty ?? 'normal')}</span>` : seat.kind === 'local' ? `<b>${esc(seat.name)}</b> <span class="dim">· creator</span>` : seat.who === null ? '' : `<b>${esc(seat.name)}</b>`;
    const pick = host ? `<select data-olseat="${i}" aria-label="Who plays seat ${i + 1}"><option value="remote"${seat.kind === 'remote' ? ' selected' : ''}>${seat.kind === 'remote' && seat.who ? `Online: ${esc(seat.name)}` : 'Online player'}</option><option value="ai"${seat.kind === 'ai' ? ' selected' : ''}>Computer</option><option value="local"${seat.kind === 'local' ? ' selected' : ''}>This screen</option></select>`
      : seat.kind === 'remote' && seat.who === null && net!.live ? `<button class="primary" data-ol="take" data-seat="${i}">Take this seat</button>` : i === mySeat ? '<button data-ol="take" data-seat="-1">Give it up</button>' : '';
    return `<div class="row seat"><span class="dot" style="background:${COLOUR_HEX[PLAYER_COLOURS[i]]}"></span><span style="min-width:220px">Seat ${i + 1}: ${who} ${state(seat)}</span>${pick}</div>`;
  }).join('');
  const remote = s.info.seats.filter((x) => x.kind === 'remote');
  const open = remote.filter((x) => x.who === null).length;
  const tally = !remote.length ? '' : open === 0
    ? `<p class="dim">✓ ${remote.length === 1 ? 'The online seat is taken' : `All ${remote.length} online seats are taken`}.</p>`
    : `<p class="dim">${remote.length - open} of ${remote.length} online seat${remote.length === 1 ? '' : 's'} taken. ${open === 1 ? 'The open seat goes' : `The ${open} open seats go`} to the computer if the game starts now.</p>`;
  const trouble = host && s.saveTrouble ? '<p class="warn">This game cannot be saved to the shared page, so nobody else can see it. Only the page\'s owner, or someone they have let edit it, can start an online game. Ask them to start one, and join it.</p>' : '';
  const game = `${s.info.variant === 'introductory' ? 'Introductory game' : 'Standard game'}${s.info.content.modules.length ? `, with ${s.info.content.modules.length} expansion module${s.info.content.modules.length === 1 ? '' : 's'}` : ''}.`;
  return `<div class="setup lobby"><h1>Online game</h1><p class="lead">${game} ${host ? `${others()} will find this game under <b>Play online</b> and can take an open seat.` : s.gone ? 'The game\'s creator has deleted this game.' : mySeat >= 0 ? 'You have a seat. The game begins when its creator starts it.' : 'Take an open seat to play, or stay to watch.'}</p>
${trouble}${s.note ? `<p class="warn">${esc(s.note)}</p>` : ''}${rows}${tally}
<div class="row" style="margin-top:14px">${host ? `<button class="primary" data-ol="start"${trouble ? ' disabled' : ''}>Start the game</button><button data-ol="quit" title="Come back to the lobby later from Play online">Leave for now</button><button data-ol="cancel">Cancel the game</button>` : '<button data-ol="quit">Leave</button>'}<span class="dim">${esc(s.status())} · ${here.size} here</span></div></div>`;
}

// ---------------------------------------------------------------- during the game

/** How the connection stands, who is here, and the creator's say over the seats. */
export function onlineBox(): string {
  const s = online!;
  const host = s.role === 'host' && s.isCreator();
  const creator = s.isCreator();
  const g = s.game?.state;
  const here = s.present();
  const seats = s.info.seats.map((seat, i) => {
    const id = playerOfSeat(i);
    const name = g?.players[i]?.name ?? seat.name;
    const where = seat.kind === 'ai' ? 'computer' : seat.who === null ? 'open seat' : seat.who === net!.key ? 'you' : here.has(seat.who) ? `${esc(seat.name)} · here` : `${esc(seat.name)} · away`;
    const pick = host ? `<select data-olseat="${i}" title="Who plays this chain"><option value="remote"${seat.kind === 'remote' ? ' selected' : ''}>${seat.kind === 'remote' && seat.who ? esc(seat.name) : 'Open seat'}</option><option value="ai"${seat.kind === 'ai' ? ' selected' : ''}>Computer</option><option value="local"${seat.kind === 'local' ? ' selected' : ''}>This screen</option></select>` : `<span class="dim">${where}</span>`;
    return `<div class="bar"><span class="dot" style="background:${COLOUR_HEX[PLAYER_COLOURS[seatOfPlayer(id)]]}"></span><span>${esc(name)}</span>${pick}</div>`;
  }).join('');
  return `<div class="box onlinegame"><h3>Online game</h3><div class="bar"><span class="chip${s.healthy() ? '' : ' bad'}">${esc(s.status())}</span><span class="dim">${here.size} here</span></div>
${s.note ? `<p class="warn">${esc(s.note)}</p>` : ''}${seats}
<div class="bar" style="margin-top:6px"><button data-ol="quit" title="The game goes on without you; come back to it from Play online">Leave</button>${creator ? '<button data-ol="end" title="Delete the game for everyone">Delete it for everyone</button>' : ''}</div>
<small class="dim">${creator ? 'The game goes on whoever comes and goes: anyone with a seat can leave and come back at any time, and it waits for whoever has a move to make. Only you can delete it.' : 'You can leave and come back to this game at any time, from Play online.'}</small></div>`;
}

/** The panel for a move that someone elsewhere is making. */
export function waitingHtml(player: PlayerId): string {
  const s = online!;
  const seat = s.info.seats[seatOfPlayer(player)];
  const name = s.game?.state.players.find((p) => p.id === player)?.name ?? seat?.name ?? player;
  const others = s.game ? getPendingDecisions(s.game.state).filter((d) => s.control(d.player) === 'remote').length : 0;
  const why = !seat ? '' : seat.kind === 'ai' ? 'The computer is playing this chain on another player\'s page.'
    : seat.who === null ? 'This seat is open: anyone in the game can take it from Play online, or the game\'s creator can give it to the computer.'
    : s.present().has(seat.who) ? `${esc(seat.name)} is here and choosing.` : `${esc(seat.name)} is away. The game waits for them: they can come back at any time, and you can leave and come back too.`;
  return `<h3>Waiting for ${esc(name)}${others > 1 ? ` and ${others - 1} more` : ''}</h3><p class="dim">${why}</p>`;
}

// ---------------------------------------------------------------- clicks

function twice(el: HTMLElement, fn: () => void): void {
  if (el.dataset.sure) { fn(); return; }
  const was = el.textContent;
  el.dataset.sure = '1';
  el.textContent = 'Click again to confirm';
  setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.textContent = was; } }, 4000);
}
const field = (id: string): string => (document.getElementById(id) as HTMLInputElement | null)?.value ?? '';

document.addEventListener('click', (ev) => {
  const el = (ev.target as HTMLElement).closest('[data-ol]') as HTMLElement | null;
  if (!el) return;
  const what = el.dataset.ol!;
  const s = online;
  const a = account;
  switch (what) {
    case 'join': {
      const g = listed().find((x) => x.id === el.dataset.game);
      if (!g || !net) return;
      readNick();
      const session = Session.join(net, hooks, g, nick);
      if (el.dataset.seat !== undefined) session.take(Number(el.dataset.seat), nick);
      return enterOnline(session);
    }
    case 'remove': return twice(el, () => { if (net) void net.removeGame(el.dataset.game!).catch(() => {}); });
    case 'take': readNick(); return s?.take(Number(el.dataset.seat), nick);
    case 'start': return s?.start();
    case 'quit': return leaveOnline();
    case 'cancel': return twice(el, () => leaveOnline(true));
    case 'end': return twice(el, () => leaveOnline(true));
    case 'claim': { const name = field('olowner'); if (name && !nick) { nick = name.slice(0, 20); try { localStorage.setItem(NICK, nick); } catch { /* not kept */ } } void a?.claimOwner(name); return; }
    case 'enter': void a?.enter(field('olcode')); return;
    case 'showcode': codeShown = true; return drawAccount();
    case 'hidecode': codeShown = false; return drawAccount();
    case 'forget': codeShown = false; madeCode = null; void a?.forget(); return;
    case 'addplayer': {
      const name = field('olnewplayer').trim();
      if (!name || !a) return;
      void a.addPlayer(name).then((code) => {
        madeCode = code ? { name, code } : null;
        if (!code) a.note = 'The code could not be made just now. Try again in a moment.';
        drawAccount();
      });
      return;
    }
    case 'copy': void Promise.resolve().then(() => navigator.clipboard.writeText(el.dataset.code!)).then(() => { el.textContent = 'Copied'; }, () => { el.textContent = 'Select the code and copy it'; }); return;
    case 'dropcode': return twice(el, () => { if (madeCode?.code === el.dataset.code) madeCode = null; void a?.removePlayer(el.dataset.code!); });
  }
});
document.addEventListener('change', (ev) => {
  const t = ev.target as HTMLSelectElement;
  if (t.dataset.olseat !== undefined && online) online.setSeat(Number(t.dataset.olseat), t.value as Seat['kind']);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Enter') return;
  const id = (ev.target as HTMLElement).id;
  const button = id === 'olcode' ? 'enter' : id === 'olowner' ? 'claim' : id === 'olnewplayer' ? 'addplayer' : '';
  if (button) (document.querySelector(`[data-ol="${button}"]`) as HTMLElement | null)?.click();
});
document.addEventListener('toggle', (ev) => {
  const t = ev.target as HTMLElement;
  if (t.classList?.contains('onlinebox')) { try { localStorage.setItem('fcm-onlineopen', (t as HTMLDetailsElement).open ? '1' : '0'); } catch { /* not kept */ } }
}, true);

// ---------------------------------------------------------------- finding the others

let netStops: Array<() => void> = [];
function useNet(found: Net | null): void {
  if (netChecked && found === net) return;
  netStops.forEach((stop) => stop());
  netStops = [];
  if (online && netChecked) { const was = online; online = null; was.leave(); }
  net = found;
  netChecked = true;
  games = [];
  listShown = '';
  if (net) {
    netStops.push(net.watchGames((list) => { games = list; if (!online) { rejoinOnline(); drawGameList(); } }));
    netStops.push(net.onPeers(() => { if (!online) { rejoinOnline(); drawGameList(); } }));
    // An online game that cannot be found again within a little while is given up on.
    if (rejoin) setTimeout(() => { if (rejoin) { rejoin = null; forget(ONLINE); if (!online && app.screen === 'setup') render(); } }, 15000);
  } else if (rejoin && !account) {
    // Opened on its own, with nobody to play with: the online game cannot be gone back into from here.
    rejoin = null;
    forget(ONLINE);
  }
  if (!online && app.screen === 'setup') render();
}

/** After a reload in the middle of an online game: go back into it as soon as it is seen again. */
function rejoinOnline(): void {
  if (!rejoin || !net || online || app.screen !== 'setup') return;
  const g = listed().find((x) => x.id === rejoin);
  if (!g) return;
  rejoin = null;
  enterOnline(Session.join(net, hooks, g, nick));
}

/** Whether the first screen should wait for an online game to come back rather than offer a saved one. */
export const rejoining = (): boolean => !!rejoin;

/** Look for the other players. Until the answer comes, and if it is no, the game is as it always was. */
export function startOnline(): void {
  // The page keeping a game lets it go at once when it closes, so that someone else takes it up within seconds.
  window.addEventListener('pagehide', () => online?.release());
  if (account) {
    const heard = (): void => {
      if (account.state !== 'loading' && (!netChecked || account.net !== net)) useNet(account.net);
      else if (!online) drawOnline();
    };
    account.onChange(heard);
    heard();
  } else {
    void connect((globalThis as { claude?: unknown }).claude).then(useNet);
  }
}
