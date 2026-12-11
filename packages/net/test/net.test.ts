import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getLegalActions, getPendingDecisions } from '../../engine/src/index.js';
import type { Game } from '../src/game';
import { connect } from '../src/platform';
import { CHUNK, canon, type Entry, type GameInfo, type Net, type Seat } from '../src/protocol';
import { Session, play as playEntry, type Hooks } from '../src/session';
import { rng, step } from './agent';
import { Hub } from './fakeclaude';

// Online play on the Claude artifact: the shared store keeps each game's record, the room carries what the open pages
// tell each other. Guests from outside cannot write the store, so their moves travel through the page keeping the game.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/** One player's page without a screen: the session, and hooks that play entries straight onto its game. */
class Page {
  session!: Session;
  loads = 0;
  hooks: Hooks = {
    load: () => { this.loads++; },
    apply: (entry: Entry) => { playEntry(this.session.game!, entry); return 0; },
    changed: () => {},
  };
  constructor(public net: Net, public claude: Any) {}
  get game(): Game { return this.session.game!; }
  step(rnd: () => number, only?: string): boolean { return step(this.session, rnd, only); }
}

const seats = (...kinds: Seat['kind'][]): Seat[] => kinds.map((kind, i) => ({ kind, who: null, name: `Chain ${i + 1}`, ...(kind === 'ai' ? { bot: { difficulty: 'normal' } } : {}) }));
const tickFor = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const over = (p: Page) => p.session.game?.state.phase === 'game_over';

async function open(hub: Hub, options: Parameters<Hub['viewer']>[0]): Promise<Page> {
  const claude = hub.viewer(options);
  const net = await connect(claude);
  return new Page(net!, claude);
}

/** Play until the game ends or `limit` actions have been taken, letting messages travel between actions. */
async function play(pages: Page[], rnd: () => number, limit = 100000): Promise<number> {
  let taken = 0;
  let idle = 0;
  while (taken < limit && idle < 400) {
    const acted = pages.some((p) => p.step(rnd));
    if (acted) { taken++; idle = 0; } else idle++;
    await tickFor(acted && taken % 7 ? 3 : 40);
    if (over(pages[0])) break;
  }
  await tickFor(3000);
  return taken;
}

const same = (a: Page, b: Page) => {
  expect(b.session.log.length).toBe(a.session.log.length);
  expect(canon(b.game.state)).toBe(canon(a.game.state));
};

describe('online play', () => {
  let hub: Hub;
  beforeEach(() => { vi.useFakeTimers(); hub = new Hub(); });
  afterEach(() => { vi.useRealTimers(); });

  async function lobby(kinds: Seat['kind'][], variant: GameInfo['variant'] = 'introductory'): Promise<{ host: Page; info: () => GameInfo }> {
    const host = await open(hub, { id: 'u_owner', level: 'admin' });
    host.session = Session.host(host.net, host.hooks, { seats: seats(...kinds), seed: 11, variant, content: { expansion: false, modules: [] } }, 'Sam');
    await tickFor(50);
    return { host, info: () => host.session.info };
  }

  async function join(info: GameInfo, options: Parameters<Hub['viewer']>[0], seat?: number, nick = 'Friend'): Promise<Page> {
    const page = await open(hub, options);
    page.session = Session.join(page.net, page.hooks, info, nick);
    if (seat !== undefined) page.session.take(seat);
    await tickFor(100);
    return page;
  }

  it('lets an invited guest take a seat, and seats nobody took go to the computer', async () => {
    const { host, info } = await lobby(['local', 'remote', 'remote']);
    expect(info().seats.map((s) => s.name)).toEqual(['Chain 1', 'Open seat', 'Open seat']);
    const guest = await join(info(), { id: 'u_friend', guest: true }, 1, 'Robin <b>');
    expect(info().seats[1]).toMatchObject({ kind: 'remote', who: 'u_friend', name: 'Robin b' });
    expect(guest.session.mySeat()).toBe(1);
    // A second guest cannot take a seat that is taken, but can take the free one, and can move.
    const other = await join(info(), { id: null, guest: true, vouched: false }, 1);
    expect(other.session.mySeat()).toBe(-1);
    other.session.take(2);
    await tickFor(100);
    expect(other.session.mySeat()).toBe(2);
    other.session.take(-1);
    await tickFor(100);
    expect(info().seats[2].who).toBeNull();
    host.session.start();
    await tickFor(100);
    expect(info().seats.map((s) => s.kind)).toEqual(['local', 'remote', 'ai']);
    expect(info().seats[2].bot).toEqual({ difficulty: 'normal' });
    // The chains keep the names they started with.
    expect(guest.game.state.players.map((p) => p.name)).toEqual(['Chain 1', 'Robin b', 'Computer 3']);
    expect(guest.session.control('p2')).toBe('local');
    expect(guest.session.control('p1')).toBe('remote');
    expect(host.session.control('p3')).toBe('ai');
    expect(other.session.control('p3')).toBe('remote');
    expect(hub.errors).toEqual([]);
  });

  it('plays a whole game between a host, a guest and a watcher, every page ending in the same place', async () => {
    const { host, info } = await lobby(['local', 'remote', 'ai']);
    const guest = await join(info(), { id: 'u_friend', guest: true }, 1);
    const watcher = await join(info(), { id: 'u_other', guest: true });
    host.session.start();
    await tickFor(100);
    const taken = await play([host, guest], rng(5));
    expect(host.game.state.phase).toBe('game_over');
    expect(taken).toBeGreaterThan(100);
    same(host, guest);
    same(host, watcher);
    expect(info().status).toBe('over');
    // The record is kept in parts of a fixed size, and what is kept is what was played.
    const parts = [...hub.docs.entries()].filter(([path]) => path.startsWith('fcmlog/')).map(([, body]) => body);
    expect(parts.every((p) => p.e.length <= CHUNK)).toBe(true);
    expect(parts.sort((a, b) => a.i - b.i).flatMap((p) => p.e)).toEqual(host.session.log);
    expect(hub.errors).toEqual([]);
    expect(guest.session.saveTrouble).toBe(false);
  });

  it('plays the standard game, secret choices and all, with two guests choosing at the same moment', async () => {
    const { host, info } = await lobby(['local', 'remote', 'remote'], 'standard');
    const a = await join(info(), { id: 'u_a', guest: true }, 1, 'Ann');
    const b = await join(info(), { id: 'u_b', guest: true }, 2, 'Bob');
    host.session.start();
    await tickFor(100);
    const rnd = rng(21);
    let together = 0;
    for (let i = 0; i < 6000 && !over(host); i++) {
      // Whenever everyone has a secret choice to make, all three make theirs before anything travels.
      const g = host.game.state;
      const all = getPendingDecisions(g);
      if (all.length === 3 && all.every((d) => d.simultaneous)) {
        // Wait until every page has the game as it stands, then all choose at once.
        if (![host, a, b].every((p) => p.session.mayAct() && p.session.log.length === host.session.log.length)) { await tickFor(40); continue; }
        for (const p of [host, a, b]) p.step(rnd);
        together++;
        await tickFor(600);
        continue;
      }
      const acted = [host, a, b].some((p) => p.step(rnd));
      await tickFor(acted ? 5 : 40);
      if (g.turn > 6) break;
    }
    await tickFor(5000);
    expect(together).toBeGreaterThan(3);
    same(host, a);
    same(host, b);
    // Nobody had to make a choice twice.
    expect(a.session.note).toBe('');
    expect(b.session.note).toBe('');
    expect(hub.errors).toEqual([]);
  });

  it('brings a late arrival up to date, with or without the shared store', async () => {
    const { host, info } = await lobby(['local', 'remote', 'ai']);
    const guest = await join(info(), { id: 'u_friend', guest: true }, 1);
    host.session.start();
    await tickFor(100);
    await play([host, guest], rng(9), 220);
    expect(host.session.log.length).toBeGreaterThan(200);
    const viaStore = await join(info(), { id: 'u_late', guest: true, room: false });
    const viaRoom = await join(info(), { id: 'u_later', guest: true, db: false });
    await tickFor(8000);
    same(host, viaStore);
    same(host, viaRoom);
    await play([host, guest], rng(3), 40);
    await tickFor(40000);
    same(host, viaStore);
    same(host, viaRoom);
    same(host, guest);
    expect(viaStore.session.status()).toMatch(/cannot reach/);
    expect(hub.errors).toEqual([]);
  });

  it('goes on when the page keeping it closes: another player who may save takes it up, and the creator takes it back', async () => {
    const { host, info } = await lobby(['local', 'remote', 'remote'], 'standard');
    const member = await join(info(), { id: 'u_member', level: 'interact' }, 1, 'Ann');
    const friend = await join(info(), { id: 'u_friend', guest: true }, 2, 'Robin');
    host.session.start();
    await tickFor(100);
    await play([host, member, friend], rng(2), 130);
    await tickFor(2000);
    const before = host.session.log.length;
    same(host, member);
    hub.close(host.claude);
    host.session.leave();
    await tickFor(8000);
    expect(member.session.role).toBe('host');
    expect(friend.session.hostHere()).toBe(true);
    expect(member.session.log.length).toBe(before);
    await play([member, friend], rng(4), 40);
    same(member, friend);
    const stored = () => [...hub.docs.entries()].filter(([path]) => path.startsWith(`fcmlog/${info().id}`)).sort(([x], [y]) => (x < y ? -1 : 1)).flatMap(([, body]) => body.e);
    await tickFor(3000);
    expect(stored()).toEqual(member.session.log);

    const again = await open(hub, { id: 'u_owner', level: 'admin' });
    again.session = Session.join(again.net, again.hooks, structuredClone([...hub.docs.values()].find((d) => d.id === info().id)), 'Sam');
    await tickFor(10000);
    expect(again.session.role).toBe('host');
    expect(member.session.role).toBe('guest');
    same(again, member);
    await play([again, member, friend], rng(8), 60);
    same(again, member);
    same(again, friend);
    again.session.setSeat(2, 'ai');
    await tickFor(300);
    expect(friend.session.mySeat()).toBe(-1);
    expect(again.session.control('p3')).toBe('ai');
    expect(hub.errors).toEqual([]);
  });

  it('keeps a game with nobody in it, and whoever comes back first takes it up', async () => {
    const { host, info } = await lobby(['local', 'remote', 'ai']);
    const member = await join(info(), { id: 'u_member', level: 'interact' }, 1, 'Ann');
    host.session.start();
    await tickFor(100);
    await play([host, member], rng(12), 90);
    await tickFor(3000);
    const kept = host.session.log.slice();
    const state = canon(host.game.state);
    for (const p of [host, member]) { hub.close(p.claude); p.session.leave(); }
    await tickFor(60000);
    const back = await join(structuredClone([...hub.docs.values()].find((d) => d.id === info().id)), { id: 'u_member', level: 'interact' }, undefined, 'Ann');
    await tickFor(8000);
    expect(back.session.role).toBe('host');
    expect(back.session.log).toEqual(kept);
    expect(canon(back.game.state)).toBe(state);
    expect(back.session.control('p3')).toBe('ai');
    expect(back.session.control('p1')).toBe('remote');
    expect(back.session.control('p2')).toBe('local');
    expect(hub.errors).toEqual([]);
  });

  it('a player who cannot save waits for one who can, and is told so', async () => {
    const { host, info } = await lobby(['local', 'remote']);
    const friend = await join(info(), { id: 'u_friend', guest: true }, 1);
    host.session.start();
    await tickFor(100);
    await play([host, friend], rng(2), 30);
    hub.close(host.claude);
    host.session.leave();
    await tickFor(8000);
    expect(friend.session.role).toBe('guest');
    expect(friend.session.hostHere()).toBe(false);
    expect(friend.session.mayAct()).toBe(false);
    expect(friend.session.status()).toMatch(/Waiting for a player who can save/);
  });

  it('takes nothing from a guest that the rules do not allow, or that is not theirs to do', async () => {
    const { host, info } = await lobby(['local', 'remote']);
    const guest = await join(info(), { id: 'u_friend', guest: true }, 1);
    const cheat = await join(info(), { id: 'u_cheat', guest: true });
    host.session.start();
    await tickFor(100);
    // Play until it is the guest's move and only theirs.
    const mine = () => { const d = getPendingDecisions(host.game.state); return d.length === 1 && d[0].player === 'p2'; };
    for (let i = 0; i < 400 && !mine(); i++) { host.step(rng(i + 1)); guest.step(rng(i + 7)); await tickFor(30); }
    await tickFor(500);
    expect(mine()).toBe(true);
    const n = host.session.log.length;
    const legal = getLegalActions(guest.game.state, 'p2');
    // Someone without the seat sends a perfectly legal action: ignored.
    cheat.session.local(legal[0]);
    await tickFor(300);
    expect(host.session.log.length).toBe(n);
    // The guest sends something that is not a legal action at all, or one for someone else's chain: ignored.
    guest.session.local({ type: 'recruit', player: 'p2', employee: 'nobody' } as Any);
    await tickFor(300);
    expect(host.session.log.length).toBe(n);
    await tickFor(12000);
    expect(guest.session.log.length).toBe(n);
    expect(guest.session.note).toMatch(/did not reach the game/);
    expect(canon(guest.game.state)).toBe(canon(host.game.state));
    expect(guest.step(rng(1))).toBe(true);
    await tickFor(300);
    expect(host.session.log.length).toBe(n + 1);
    same(host, guest);
    expect(hub.errors).toEqual([]);
  });

  it('lets a guest take a move back, and lets the creator give a seat to the computer or reopen it', async () => {
    const { host, info } = await lobby(['local', 'remote']);
    const guest = await join(info(), { id: 'u_friend', guest: true }, 1);
    host.session.start();
    await tickFor(100);
    let undone = false;
    for (let i = 0; i < 3000 && !undone; i++) {
      const g = guest.game;
      const d = getPendingDecisions(g.state);
      if (guest.session.mayAct() && d.length === 1 && d[0].player === 'p2' && g.state.phase === 'working') {
        const hire = getLegalActions(g.state, 'p2').find((a) => a.type === 'recruit');
        if (hire) { g.act(hire); guest.session.local(hire); if (g.undoFor(['p2'])) undone = true; }
      }
      if (!undone) { host.step(rng(i + 3)); guest.step(rng(i)); }
      await tickFor(30);
    }
    expect(undone).toBe(true);
    await tickFor(300);
    same(host, guest);
    const back = guest.game.undoFor(['p2'])!;
    guest.game.undo(back.player);
    guest.session.local(back);
    await tickFor(300);
    same(host, guest);
    expect(host.session.log.at(-1)).toBe('{"player":"p2","type":"undo"}');
    host.session.setSeat(1, 'ai');
    await tickFor(200);
    expect(guest.session.mySeat()).toBe(-1);
    expect(host.session.control('p2')).toBe('ai');
    host.session.setSeat(1, 'remote');
    await tickFor(200);
    expect(info().seats[1].who).toBeNull();
    guest.session.take(1);
    await tickFor(200);
    expect(guest.session.mySeat()).toBe(1);
    expect(hub.errors).toEqual([]);
  });

  it('tells a viewer who cannot write shared data that they cannot host', async () => {
    const guest = await open(hub, { id: 'u_friend', guest: true });
    await tickFor(50);
    expect(guest.net.mayHost()).toBe(false);
    guest.session = Session.host(guest.net, guest.hooks, { seats: seats('local', 'remote'), seed: 1, variant: 'standard', content: { expansion: false, modules: [] } });
    await tickFor(100);
    expect(guest.session.saveTrouble).toBe(true);
    expect(guest.session.status()).toMatch(/cannot be saved/);
  });

  it('deletes a game and its record when its creator ends it', async () => {
    const { host, info } = await lobby(['local', 'remote']);
    const guest = await join(info(), { id: 'u_friend', guest: true }, 1);
    host.session.start();
    await tickFor(100);
    await play([host, guest], rng(2), 30);
    await host.session.end();
    hub.close(host.claude);
    await tickFor(500);
    expect([...hub.docs.keys()]).toEqual([]);
    expect(guest.session.gone).toBe(true);
    expect(guest.session.mayAct()).toBe(false);
  });
});
