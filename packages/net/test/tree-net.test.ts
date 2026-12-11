import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getPendingDecisions } from '../../engine/src/index.js';
import type { Game } from '../src/game';
import { CHUNK, canon, type Entry, type GameInfo, type Net, type Seat } from '../src/protocol';
import { Session, seatOfPlayer, type Hooks } from '../src/session';
import { connectTree } from '../src/tree';
import { rng, step } from './agent';
import { TreeHub } from './faketree';

// Online play on the hosted site: the same sessions as on the artifact, over the realtime store. Everyone signed in
// may save, so the point of these tests is that a game needs nobody in particular: whoever is there keeps it.

/** One player's page without a screen. */
class Page {
  session!: Session;
  hooks: Hooks = {
    load: () => {},
    apply: (entry: Entry) => { const g = this.session.game!; if (entry.type === 'undo') g.undo(); else g.act(entry); return 0; },
    changed: () => {},
  };
  constructor(public net: Net, public conn: ReturnType<TreeHub['page']>) {}
  get game(): Game { return this.session.game!; }
  /** Whether a move is this page's to make now (its player's, or the computer's here). */
  turn(): 'local' | 'remote' | null {
    const g = this.session.game;
    if (!g || g.state.phase === 'game_over') return null;
    return getPendingDecisions(g.state).some((d) => this.session.control(d.player) !== 'remote') ? 'local' : 'remote';
  }
  step(rnd: () => number): boolean { return step(this.session, rnd); }
  /** Close the tab, as a player does: the session lets go first. */
  async leave(): Promise<void> {
    this.session.leave();
    await vi.advanceTimersByTimeAsync(1500);
    this.conn.close();
  }
}

const seats = (...kinds: Seat['kind'][]): Seat[] => kinds.map((kind, i) => ({ kind, who: null, name: `Chain ${i + 1}`, ...(kind === 'ai' ? { bot: { difficulty: 'normal' } } : {}) }));
const tickFor = (ms: number) => vi.advanceTimersByTimeAsync(ms);
/** The answer to something asked of the store, once the store has had time to give it. */
const got = async <T>(asked: Promise<T>): Promise<T> => { await tickFor(50); return asked; };

async function play(pages: Page[], rnd: () => number, limit = 100000): Promise<number> {
  let taken = 0;
  let idle = 0;
  while (taken < limit && idle < 400) {
    const acted = pages.some((p) => p.step(rnd));
    if (acted) { taken++; idle = 0; } else idle++;
    await tickFor(acted && taken % 7 ? 3 : 40);
    if (pages[0].session.game?.state.phase === 'game_over') break;
  }
  await tickFor(3000);
  return taken;
}

const same = (a: Page, b: Page) => {
  expect(b.session.log.length).toBe(a.session.log.length);
  expect(canon(b.game.state)).toBe(canon(a.game.state));
};

describe('online play on the hosted site', () => {
  let hub: TreeHub;
  beforeEach(() => { vi.useFakeTimers(); hub = new TreeHub(); });
  afterEach(() => { vi.useRealTimers(); });

  async function open(uid: string): Promise<Page> {
    const conn = hub.page(uid);
    const page = new Page(connectTree(conn.tree, uid), conn);
    await tickFor(30);
    return page;
  }
  async function lobby(kinds: Seat['kind'][], variant: GameInfo['variant'] = 'introductory'): Promise<{ host: Page; info: () => GameInfo }> {
    const host = await open('sam');
    host.session = Session.host(host.net, host.hooks, { seats: seats(...kinds), seed: 11, variant, content: { expansion: false, modules: [] } }, 'Sam');
    await tickFor(100);
    return { host, info: () => host.session.info };
  }
  /** The game as the store describes it, for a page that comes to it later. */
  const listed = async (page: Page, id: string): Promise<GameInfo> => {
    let found: GameInfo | undefined;
    const stop = page.net.watchGames((games) => { found = games.find((g) => g.id === id); });
    await tickFor(50);
    stop();
    return found!;
  };
  async function join(uid: string, id: string, seat?: number, nick = 'Friend'): Promise<Page> {
    const page = await open(uid);
    page.session = Session.join(page.net, page.hooks, await listed(page, id), nick);
    if (seat !== undefined) page.session.take(seat);
    await tickFor(200);
    return page;
  }
  const stored = (id: string): string[] => {
    const parts = hub.read(`fcm/log/${id}`) as { n: number; l: string[] }[] | null;
    return (parts ?? []).flatMap((p) => p.l.slice(0, p.n));
  };

  // (A game played to its end is in net.test.ts; the record and the pages are the same here, over a different store.)
  it('plays a long game between two players and a computer player, both pages in the same place', async () => {
    const { host, info } = await lobby(['local', 'remote', 'ai']);
    const friend = await join('robin', info().id, 1, 'Robin');
    expect(info().seats[1]).toMatchObject({ kind: 'remote', who: 'robin', name: 'Robin' });
    host.session.start();
    await tickFor(200);
    expect(friend.session.control('p2')).toBe('local');
    await play([host, friend], rng(5), 500);
    same(host, friend);
    expect(host.session.log.length).toBeGreaterThan(CHUNK);
    expect(stored(info().id)).toEqual(host.session.log);
    expect(hub.errors).toEqual([]);
  });

  it('lets each player take their turn with nobody else there', async () => {
    // The standard game, so that it is still going throughout.
    const { host, info } = await lobby(['local', 'remote', 'ai'], 'standard');
    const id = info().id;
    let friend = await join('robin', id, 1, 'Robin');
    host.session.start();
    await tickFor(200);
    await play([host, friend], rng(2), 60);
    // Robin closes the page. Sam plays on alone until it is Robin's turn, and closes the page too.
    await friend.leave();
    for (let i = 0; i < 2000 && host.turn() !== 'remote'; i++) { host.step(rng(i + 50)); await tickFor(20); }
    expect(host.turn()).toBe('remote');
    await tickFor(3000);
    const whenSamLeft = host.session.log.length;
    expect(stored(id)).toEqual(host.session.log);
    await host.leave();
    await tickFor(60_000);
    expect(hub.read('fcm/room')).toBeNull();

    // Hours later Robin opens the game with nobody there: the page takes the game up from the record by itself.
    await tickFor(3 * 3600_000);
    friend = await join('robin', id);
    await tickFor(8000);
    expect(friend.session.role).toBe('host');
    expect(friend.session.log.length).toBe(whenSamLeft);
    expect(friend.turn()).toBe('local');
    expect(friend.session.mayAct()).toBe(true);
    // Robin plays the turn, and the computer player after it (run on Robin's page), until Sam has a move to make.
    let moved = 0;
    const samsMove = () => getPendingDecisions(friend.game.state).some((d) => friend.session.info.seats[seatOfPlayer(d.player)].who === 'sam');
    for (let i = 0; i < 4000 && !samsMove(); i++) { if (friend.step(rng(i + 7))) moved++; await tickFor(20); }
    expect(samsMove()).toBe(true);
    expect(moved).toBeGreaterThan(0);
    await tickFor(3000);
    const whenRobinLeft = friend.session.log.length;
    expect(whenRobinLeft).toBeGreaterThan(whenSamLeft);
    expect(stored(id)).toEqual(friend.session.log);
    const robinsView = canon(friend.game.state);
    await friend.leave();

    // The next day Sam comes back to an empty game, finds Robin's turn played, and goes on.
    await tickFor(20 * 3600_000);
    const again = await join('sam', id);
    await tickFor(8000);
    expect(again.session.role).toBe('host');
    expect(again.session.log.length).toBe(whenRobinLeft);
    expect(canon(again.game.state)).toBe(robinsView);
    expect(again.turn()).toBe('local');
    expect(again.step(rng(3))).toBe(true);
    await tickFor(3000);
    expect(stored(id)).toEqual(again.session.log);
    expect(hub.errors).toEqual([]);
  });

  it('goes on when the page keeping it vanishes without a word, and hands the game back to its creator later', async () => {
    const { host, info } = await lobby(['local', 'remote', 'remote'], 'standard');
    const id = info().id;
    const ann = await join('ann', id, 1, 'Ann');
    const robin = await join('robin', id, 2, 'Robin');
    host.session.start();
    await tickFor(200);
    await play([host, ann, robin], rng(2), 120);
    for (let i = 0; i < 400 && host.turn() === 'local'; i++) { host.step(rng(i + 50)); await tickFor(40); }
    await tickFor(3000);
    const before = host.session.log.length;
    // The creator's computer loses its connection: no goodbye, the lease simply runs out.
    (host.session as unknown as { closed: boolean }).closed = true;
    host.conn.close();
    await tickFor(45_000);
    expect([ann.session.role, robin.session.role].sort()).toEqual(['guest', 'host']);
    expect(ann.session.hostHere() && robin.session.hostHere()).toBe(true);
    await play([ann, robin], rng(4), 40);
    expect(ann.session.log.length).toBeGreaterThan(before);
    same(ann, robin);
    await tickFor(3000);
    expect(stored(id)).toEqual(ann.session.log);

    // The creator comes back, catches up, and their page takes the game back.
    const again = await join('sam', id);
    await tickFor(70_000);
    expect(again.session.role).toBe('host');
    expect(ann.session.role).toBe('guest');
    expect(robin.session.role).toBe('guest');
    same(again, ann);
    await play([again, ann, robin], rng(8), 60);
    same(again, ann);
    same(again, robin);
    expect(hub.errors).toEqual([]);
  });

  it('picks up again after a page loses its connection for a while', async () => {
    const { host, info } = await lobby(['local', 'remote'], 'standard');
    const friend = await join('robin', info().id, 1, 'Robin');
    host.session.start();
    await tickFor(200);
    await play([host, friend], rng(6), 50);
    same(host, friend);
    // Robin's connection drops; the store forgets Robin's page, as it does.
    friend.conn.drop();
    await tickFor(5000);
    expect(host.session.present().has('robin')).toBe(false);
    friend.conn.back();
    await tickFor(5000);
    expect(host.session.present().has('robin')).toBe(true);
    await play([host, friend], rng(7), 50);
    same(host, friend);
    await tickFor(3000);
    expect(stored(info().id)).toEqual(host.session.log);
    expect(hub.errors).toEqual([]);
  });

  it('keeps the record right when a part is written again shorter, and sends only new lines while a part grows', async () => {
    const a = await open('sam');
    await got(a.net.saveChunk('gamegame', 0, ['a', 'b', 'c']));
    const afterFirst = hub.writes;
    await got(a.net.saveChunk('gamegame', 0, ['a', 'b', 'c', 'd']));
    expect(hub.read('fcm/log/gamegame/0')).toEqual({ n: 4, l: ['a', 'b', 'c', 'd'] });
    // Two small writes (the count and the new line), not the whole part again.
    expect(hub.writes - afterFirst).toBe(2);
    expect(await got(a.net.readLog('gamegame'))).toEqual(['a', 'b', 'c', 'd']);
    // Another page, with a shorter record that differs, writes the part whole.
    const b = await open('robin');
    await got(b.net.saveChunk('gamegame', 0, ['a', 'x']));
    expect(await got(a.net.readLog('gamegame'))).toEqual(['a', 'x']);
    // The first page's memory of what it wrote is old by now, so it does not build on it.
    await tickFor(5000);
    await got(a.net.saveChunk('gamegame', 0, ['a', 'x', 'y']));
    expect(await got(b.net.readLog('gamegame'))).toEqual(['a', 'x', 'y']);
    let seen: string[] = [];
    b.net.watchLog('gamegame', (all) => { seen = all; });
    await tickFor(50);
    expect(seen).toEqual(['a', 'x', 'y']);
  });

  it('lets only one page hold the lease on a game, and lets it go when asked', async () => {
    const a = await open('sam');
    const b = await open('robin');
    expect(await got(a.net.claim('gamegame', 10_000, 1))).toBe(true);
    expect(await got(b.net.claim('gamegame', 10_000, 2))).toBe(false);
    expect(await got(a.net.claim('gamegame', 10_000, 1))).toBe(true);
    let claim: unknown = null;
    b.net.watchClaim('gamegame', (c) => { claim = c; });
    await tickFor(50);
    expect(claim).toEqual({ k: 'sam', e: 1 });
    // Let go (a lease of one second), or simply left to run out: then it is anyone's.
    await got(a.net.claim('gamegame', 1000, 1));
    await tickFor(1500);
    expect(await got(b.net.claim('gamegame', 10_000, 2))).toBe(true);
    expect(await got(a.net.claim('gamegame', 10_000, 3))).toBe(false);
    // Another tab of the same player may take it over at once.
    const b2 = await open('robin');
    expect(await got(b2.net.claim('gamegame', 10_000, 4))).toBe(true);
  });

  it('lets only its creator delete a game, record and all', async () => {
    const { host, info } = await lobby(['local', 'remote']);
    const id = info().id;
    const friend = await join('robin', id, 1);
    host.session.start();
    await tickFor(200);
    await play([host, friend], rng(1), 20);
    void friend.session.end();
    await tickFor(200);
    expect(hub.read(`fcm/games/${id}`)).not.toBeNull();
    void host.session.end();
    await tickFor(200);
    expect(hub.read(`fcm/games/${id}`)).toBeNull();
    expect(hub.read(`fcm/log/${id}`)).toBeNull();
    expect(hub.read(`fcm/ref/${id}`)).toBeNull();
    expect(hub.errors).toEqual([]);
  });
});
