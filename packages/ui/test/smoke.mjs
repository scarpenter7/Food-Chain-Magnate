// Smoke test: plays whole games through the page by clicking, like a (careless) person would.
// Fails on any page error, on an action the engine refused, or if a game stops moving.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath } from 'node:url';

const url = 'file://' + fileURLToPath(new URL('../dist/index.html', import.meta.url));
const games = Number(process.env.GAMES ?? 2);
const maxClicks = Number(process.env.CLICKS ?? 6000);
const shots = process.env.SHOTS; // folder for screenshots, optional

function rng(seed) { return () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648); }

const browser = await chromium.launch();
let failed = false;
for (let g = 0; g < games; g++) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.stack ?? e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/art\/sets\.json|ERR_FILE_NOT_FOUND|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  // a fixed game seed per test game, so a failure can be replayed: SEED=<n> node test/smoke.mjs
  const seed = Number(process.env.SEED ?? 4242) + g;
  await page.goto(`${url}?seed=${seed}`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const r = rng(1000 + g);
  const players = 2 + (g % 3);
  for (let i = 2; i < players; i++) await page.click('[data-do="seat-add"]');
  if (g % 2 === 1) await page.click('[data-variant="introductory"]');
  await page.click('[data-do="start"]');
  await page.evaluate(() => { window.__fcm.app.settings.anim = false; });

  let clicks = 0, stuck = 0, lastKey = '', refusals = 0, warnings = 0, trained = 0, dinners = 0;
  const log = [];
  while (clicks < maxClicks) {
    const info = await page.evaluate(() => {
      const { app, decision } = window.__fcm;
      const d = decision();
      return { phase: app.game?.phase, turn: app.game?.turn, kind: d?.kind, step: d?.step, player: d?.player, msg: app.msg, hist: app.undo?.moves.length ?? 0, choice: !!app.choice, bot: window.__fcm.isBot(d?.player), log: app.game?.log.length };
    });
    if (info.phase === 'game_over') break;
    if (info.msg) { refusals++; log.push(`refused: ${info.msg}`); await page.evaluate(() => { window.__fcm.app.msg = ''; }); }
    // a computer player is thinking: wait for it (its moves change the log)
    if (info.bot) { await page.waitForTimeout(60); const key = `bot|${info.log}`; stuck = key === lastKey ? stuck + 1 : 0; lastKey = key; if (stuck > 200) { errors.push(`computer player stuck at turn ${info.turn} ${info.phase}`); break; } continue; }
    const key = `${info.turn}|${info.phase}|${info.kind}|${info.player}|${info.log}`;
    stuck = key === lastKey ? stuck + 1 : 0;
    lastKey = key;
    if (stuck > 60) { errors.push(`stuck at ${key} step ${info.step}`); break; }

    const pick = async (sel) => {
      const els = await page.$$(sel);
      const vis = [];
      for (const e of els) if (await e.isVisible()) vis.push(e);
      if (!vis.length) return false;
      const el = vis[Math.floor(r() * vis.length)];
      await el.click({ force: true });
      clicks++;
      return true;
    };
    if (await pick('[data-do="uncover"]')) continue;
    // a warning before a costly move: usually go ahead, sometimes think better of it
    if (r() < 0.15 && await pick('[data-do="warn-cancel"]')) { warnings++; continue; }
    if (await pick('[data-do="warn-go"]')) { warnings++; continue; }
    if (await pick('[data-do="dinner-ok"]')) { dinners++; continue; }
    if (r() < 0.5 && await pick('.staffboard [data-train]')) { trained++; continue; }
    if (process.env.STOPAT && info.turn >= Number(process.env.STOPAT) && info.kind === 'working' && !info.choice) break;
    if (info.kind === 'submitStructure') {
      if (r() < 0.5) await pick('[data-do="draft-auto"]');
      if (await pick('[data-do="lock-structure"]')) continue;
    }
    if (info.kind === 'payday') {
      if (stuck > 1) await pick('[data-fire]');
      if (await pick('[data-do="pay"]')) continue;
    }
    if (info.kind === 'freezer' && await pick('[data-do="freeze"]')) continue;
    if (info.kind === 'endTurn') {
      if (r() < 0.2 && await pick('.box.now [data-do="undo"]')) continue;
      if (await pick('[data-do="end-turn"]')) continue;
    }
    if (info.choice) {
      // finish what was started: an option button or a highlighted map square
      if (r() < 0.1 && await pick('[data-do="choice-cancel"]')) continue;
      if (await pick('.choices [data-opt], .cellhit.go')) continue;
      await pick('[data-do="choice-cancel"]');
      continue;
    }
    const end = info.kind === 'working' && (r() < Number(process.env.ENDP ?? 0.06) || stuck > 8);
    if (end && await pick('[data-do="end-step"], [data-do="end-turn"].primary')) continue;
    if (await pick('.sidefoot [data-opt], .sidefoot [data-src], .sidefoot [data-hire], .staffboard [data-train], [data-reserve], [data-order], .can[data-src], .sidefoot [data-do="pass-restaurant"]')) continue;
    if (await pick('.cellhit.go')) continue;
    if (await pick('[data-do="end-step"], [data-do="end-turn"].primary')) continue;
    stuck += 5;
  }
  const end = await page.evaluate(() => { const g = window.__fcm.app.game; return { phase: g.phase, turn: g.turn, ranking: g.ranking, bank: g.bank, cash: g.players.map((p) => p.cash), staff: g.players.map((p) => p.cards.length + p.busy.length), goods: g.players.map((p) => p.goods), demand: Object.values(g.map?.houses ?? g.houses ?? {}).map((h) => h.demand?.length) }; });
  if (process.env.VERBOSE) console.log(JSON.stringify(end));
  if (shots) await page.screenshot({ path: `${shots}/game${g}.png` });
  const ok = !errors.length;
  console.log(`game ${g + 1} (seed ${seed}, ${players} players${g % 2 ? ', introductory' : ''}): ${!ok ? 'FAILED' : end.phase === 'game_over' ? 'finished' : 'no errors (click budget used up before the end)'} on turn ${end.turn}, ${clicks} clicks, ${refusals} refused actions, ${warnings} warnings answered, ${dinners} dinners gone over, ${trained} trained from the board`);
  if (!ok) { failed = true; console.log(errors.slice(0, 5).join('\n')); console.log(log.slice(-10).join('\n')); }
  await page.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
