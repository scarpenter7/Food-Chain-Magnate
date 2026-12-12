// Online play through the page itself, as on the game's own site: two browsers, each with its own player, sharing a
// store that this script keeps in memory (the stand-in the unit tests use, as strict about who may write what).
// Sam sets the site up, makes Robin an invite code, opens a game with an online seat and a computer seat; Robin enters
// the code, takes the seat; they play. Then each takes turns with the other away, the way the site is meant to be used.
//
//   npx tsx test/online.mts          (SHOTS=folder for screenshots)
import * as esbuild from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { TreeHub } from '../../net/test/faketree.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const shots = process.env.SHOTS;

// The page: the game, started over the test's store.
const built = await esbuild.build({ entryPoints: [here('./online-entry.ts')], bundle: true, format: 'esm', target: 'es2022', write: false });
const css = await readFile(here('../src/styles.css'), 'utf8');
await mkdir(here('../dist/'), { recursive: true });
const page = here('../dist/online-test.html');
await writeFile(page, `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div id="app"></div><div id="tip"></div><div id="fx"></div><script type="module">${built.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></body></html>`);

// Served over http, as the site is: a page's storage then lasts across a reload.
const html = await readFile(page, 'utf8');
const server = createServer((_, res) => { res.writeHead(200, { 'content-type': 'text/html' }); res.end(html); });
await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
const url = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;

const hub = new TreeHub();
const browser = await chromium.launch();
const errors: string[] = [];
let failed = false;
const check = (ok: unknown, what: string) => { if (!ok) { failed = true; console.error(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** One browser with its own storage: the player's device. */
async function device(uid: string) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  return { context, uid, open: () => openPage(context, uid) };
}

async function openPage(context: any, uid: string) {
  const p = await context.newPage();
  const conn = hub.page(uid);
  const watches = new Map<number, () => void>();
  p.on('pageerror', (e: Error) => errors.push(`${uid}: ${e.stack ?? e}`));
  p.on('console', (m: any) => { if (m.type() === 'error' && !/art\/|Failed to load resource|ERR_FILE_NOT_FOUND/.test(m.text())) errors.push(`${uid}: ${m.text()}`); });
  let alive = true;
  await p.exposeFunction('__tree', async (op: string, args: any[]) => {
    const t = conn.tree;
    switch (op) {
      case 'set': return t.set(args[0], args[1]);
      case 'update': return t.update(args[0], args[1]);
      case 'get': return t.get(args[0]);
      case 'watch': {
        const stop = t.watch(args[0], (v) => { if (alive) p.evaluate(([id, val]: [number, unknown]) => (window as any).__treeCb?.(id, val), [args[1], v]).catch(() => {}); });
        watches.set(args[1], stop);
        return null;
      }
      case 'unwatch': watches.get(args[0])?.(); watches.delete(args[0]); return null;
      case 'swap': return t.transact(args[0], (now) => (JSON.stringify(now ?? null) === JSON.stringify(args[1] ?? null) ? args[2] : undefined));
      case 'drop': return t.dropOnLeave(args[0]);
    }
    return null;
  });
  await p.addInitScript((u: string) => { (window as any).__uid = u; }, uid);
  await p.goto(url);
  await p.waitForFunction(() => (window as any).__fcm);
  return { p, close: async () => { alive = false; await p.close(); conn.close(); } };
}

process.on('uncaughtException', (e) => { console.error(e); console.error('page errors:', errors.slice(0, 5)); process.exit(1); });
const sam = await device('browser-sam');
const robin = await device('browser-robin');
let A = await sam.open();
await A.p.evaluate(() => { (window as any).__fcm.app.settings.anim = false; });

// Sam sets the site up and makes Robin a code.
await A.p.click('details.onlinebox summary');
await A.p.waitForSelector('[data-ol="claim"]');
await A.p.fill('#olowner', 'Sam');
await A.p.click('[data-ol="claim"]');
await A.p.waitForSelector('[data-ol="addplayer"]', { state: 'attached' });
await A.p.evaluate(() => (document.querySelector('details.players') as HTMLDetailsElement).open = true);
await A.p.fill('#olnewplayer', 'Robin');
await A.p.click('[data-ol="addplayer"]');
await A.p.waitForSelector('.made .code');
const code = await A.p.textContent('.made .code');
check(/^[A-Z0-9]{5}-[A-Z0-9]{5}$/.test(code ?? ''), `an invite code is made for Robin (${code})`);
if (shots) await A.p.screenshot({ path: `${shots}/1-codes.png`, fullPage: true });

// Robin enters it.
let B = await robin.open();
await B.p.click('details.onlinebox summary');
await B.p.waitForSelector('#olcode');
await B.p.fill('#olcode', code!.toLowerCase());
await B.p.click('[data-ol="enter"]');
await B.p.waitForFunction(() => document.querySelector('#olaccount')?.textContent?.includes('You are here as Robin'));
check(true, 'Robin is in with the code');

// Sam opens a game: Sam here, an online seat, a computer player.
await A.p.waitForSelector('select[data-seatkind="1"] option[value="remote"]', { state: 'attached' });
await A.p.selectOption('select[data-seatkind="1"]', 'remote');
await A.p.click('[data-do="seat-add-bot"]');
await A.p.click('[data-variant="introductory"]');
await A.p.click('[data-do="start"]');
await A.p.waitForSelector('.lobby');
check(true, 'the game opens in a lobby');

// Robin finds it and takes the seat.
await B.p.waitForSelector('[data-ol="join"][data-seat="1"]');
await B.p.click('[data-ol="join"][data-seat="1"]');
await B.p.waitForSelector('.lobby');
await A.p.waitForFunction(() => document.querySelector('.lobby')?.textContent?.includes('Robin'));
check(true, 'Robin takes the seat and Sam sees it');
if (shots) await A.p.screenshot({ path: `${shots}/2-lobby.png` });
await A.p.click('[data-ol="start"]');
await B.p.waitForFunction(() => (window as any).__fcm.app.game);
check(true, 'the game starts on both screens');

/** Make every move this screen has to make, as an easy computer player would. Returns how many were made. */
const moves = (x: { p: any }) => x.p.evaluate(() => {
  const f = (window as any).__fcm;
  const d = f.decision();
  if (!d || !f.app.game || f.app.game.phase === 'game_over' || f.online.control(d.player) !== 'local') return 0;
  const before = f.app.game.log.length;
  try { f.act(f.suggest(d.player)); } catch { return 0; }
  return f.app.game.log.length !== before || f.app.msg ? 1 : 0;
});
const canon = (v: any): any => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
/** The game on a screen, written the same way whatever order its fields came in. */
const state = async (x: { p: any }) => JSON.stringify(canon(JSON.parse(await x.p.evaluate(() => JSON.stringify((window as any).__fcm.app.game)))));
const turn = (x: { p: any }) => x.p.evaluate(() => (window as any).__fcm.app.game?.turn ?? 0);
/** Whose move it is, as a screen sees it: 'mine', the computer's (run on this page), 'theirs' or 'none'. */
const whose = (x: { p: any }) => x.p.evaluate(() => {
  const f = (window as any).__fcm;
  const d = f.decision();
  const c = d && f.online.control(d.player);
  return !d ? 'none' : c === 'local' ? 'mine' : c === 'ai' ? 'computer' : 'theirs';
});

// Both play, at the same time, through the restructuring and payday choices made together.
for (let i = 0; i < 1500 && (await turn(A)) < 4; i++) {
  const n = (await moves(A)) + (await moves(B));
  await wait(n ? 30 : 120);
}
await wait(2500);
check((await turn(A)) >= 4, `they play together to turn ${await turn(A)}`);
check((await state(A)) === (await state(B)), 'both screens show the same game');
if (process.env.DEBUG) {
  const [a, b] = [JSON.parse(await state(A)), JSON.parse(await state(B))];
  for (const k of Object.keys(a)) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) console.log('differs:', k, JSON.stringify(a[k]).slice(0, 300), '|||', JSON.stringify(b[k]).slice(0, 300));
}
if (shots) { await A.p.screenshot({ path: `${shots}/3-sam.png` }); await B.p.screenshot({ path: `${shots}/4-robin.png` }); }

// Sam makes a move in the 9 to 5 and takes it back with the Undo button: both screens take it back.
let undone = false;
for (let i = 0; i < 600 && !undone; i++) {
  const mineNow = await A.p.evaluate(() => { const f = (window as any).__fcm; const d = f.decision(); return !!d && d.kind === 'working' && f.online.control(d.player) === 'local'; });
  if (mineNow) {
    const was = await state(A);
    await moves(A);
    await A.p.waitForTimeout(300);
    if (await A.p.isEnabled('[data-do="undo"]')) {
      if (await A.p.$('[data-do="dinner-ok"]')) await A.p.click('[data-do="dinner-ok"]'); // the dinner summary waits for "Got it"
      await A.p.click('[data-do="undo"]');
      await wait(2500);
      undone = (await state(A)) === was && (await state(B)) === was;
      break;
    }
  } else { await moves(B); await moves(A); }
  await wait(60);
}
check(undone, 'Sam takes a move back with Undo, on both screens');

// Robin closes the page. Sam plays on until Robin has a move to make, then closes too.
await B.close();
for (let i = 0; i < 800 && (await whose(A)) !== 'theirs'; i++) { await moves(A); await wait(40); }
check((await whose(A)) === 'theirs', 'Sam plays on alone until it is Robin\'s move');
if (shots) await A.p.screenshot({ path: `${shots}/5-waiting.png` });
await wait(2500);
const samLeft = await state(A);
await A.close();
await wait(3000);

// Robin comes back to an empty game, takes the move, and the computer's after it; Sam is away all the while.
B = await robin.open();
if (process.env.DEBUG) { await wait(5000); console.log(await B.p.evaluate(() => [localStorage.getItem('fcm-online'), (window as any).fcmOnline?.state, document.querySelector('.onlinebox')?.textContent?.slice(0, 400)])); }
await B.p.waitForFunction(() => (window as any).__fcm.app.game, null, { timeout: 30000 });
check(true, 'Robin\'s page goes straight back into the game after a reload');
await wait(8000);
check((await whose(B)) === 'mine', 'with nobody else there, it is Robin\'s move and Robin may make it');
let robinMoves = 0;
for (let i = 0; i < 800 && (await whose(B)) !== 'theirs'; i++) { robinMoves += await moves(B); await wait(40); }
check(robinMoves > 0 && (await whose(B)) === 'theirs', `Robin plays (${robinMoves} moves) until Sam has a move`);
await wait(2500);
const robinLeft = await state(B);
check(robinLeft !== samLeft, 'the game moved on without Sam');
await B.close();
await wait(3000);

// Sam comes back and finds it.
A = await sam.open();
await A.p.waitForFunction(() => (window as any).__fcm.app.game, null, { timeout: 30000 });
await wait(8000);
check((await state(A)) === robinLeft, 'Sam finds the game exactly as Robin left it');
check((await whose(A)) === 'mine', 'and it is Sam\'s move');
if (process.env.DEBUG) console.log(await A.p.evaluate(() => { const f = (window as any).__fcm; const d = f.decision(); return JSON.stringify({ d, bot: f.isBot(d?.player), ctl: d && f.online.control(d.player), paused: f.app.botsPaused, screen: f.app.screen, msg: f.app.msg, txt: document.querySelector('.onlinegame')?.textContent?.slice(0, 200) }); }));
if (shots) await A.p.screenshot({ path: `${shots}/6-back.png` });

check(hub.errors.length === 0, `the store's rules were kept (${hub.errors.slice(0, 3).join('; ')})`);
check(errors.length === 0, `no page errors (${errors.slice(0, 3).join('; ')})`);
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
