// Plays the tutorial the way a new player would: follow each coach step, then play on to the end.
// SHOTS=<folder> saves a screenshot of every coach step.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const url = 'file://' + fileURLToPath(new URL('../dist/index.html', import.meta.url));
const shots = process.env.SHOTS;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.stack ?? e)));
await page.goto(url);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.click('[data-do="tutorial"]');
await page.evaluate(() => { window.__fcm.app.settings.anim = false; });

let seed = 7;
const r = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const vis = async (sel) => { const out = []; for (const e of await page.$$(sel)) if (await e.isVisible()) out.push(e); return out; };
const click = async (sel, random = true) => { const els = await vis(sel); if (!els.length) return false; try { await els[random ? Math.floor(r() * els.length) : 0].click({ force: true, timeout: 2000 }); } catch { return false; } return true; };
const seen = new Set();
let i = 0, idle = 0, lastKey = '';
for (; i < 5000; i++) {
  await page.waitForTimeout(80);
  const info = await page.evaluate(() => {
    const { app, decision } = window.__fcm; const d = decision();
    return { phase: app.game?.phase, turn: app.game?.turn, kind: d?.kind, player: d?.player, choice: !!app.choice, coach: document.querySelector('.coach h3')?.textContent ?? '', n: document.querySelector('.coach .n')?.textContent ?? '', log: app.game?.log.length };
  });
  if (info.phase === 'game_over') break;
  if (info.coach && !seen.has(info.coach)) { seen.add(info.coach); console.log(`step ${info.n || '-'}: ${info.coach} (turn ${info.turn})`); if (shots) await page.screenshot({ path: `${shots}/tut-${String(seen.size).padStart(2, '0')}.png` }); }
  const key = `${info.log}|${info.coach}|${info.choice}`;
  idle = key === lastKey ? idle + 1 : 0; lastKey = key;
  if (idle > 80) { errors.push(`stuck: ${JSON.stringify(info)}`); break; }
  if (await click('.coach [data-tut="next"], .coach [data-tut="tip"]', false)) continue;
  if (info.player !== 'p1') continue; // rival's move
  const c = info.coach;
  if (info.choice) { if (await click('.choices [data-opt], .cellhit.go')) continue; await click('[data-do="choice-cancel"]'); continue; }
  if (c === 'Open your first restaurant' && await click('.cellhit.go')) continue;
  if (info.kind === 'submitStructure' && await click('[data-do="lock-structure"]')) continue;
  if (c === '9 to 5: hire someone' && await click('[data-hire="kitchen_trainee"]')) continue;
  if (c === 'Hire a marketer' && await click('[data-hire="marketing_trainee"]')) continue;
  if (c === 'Finish your turn' && await click('[data-do="end-step"], [data-do="end-turn"].primary')) continue;
  if (info.kind === 'endTurn' && await click('[data-do="end-turn"]', false)) continue; // play passes only on End turn
  if (info.kind === 'payday' && await click('[data-do="pay"]')) continue;
  if (info.kind === 'freezer' && await click('[data-do="freeze"]')) continue;
  if (info.kind === 'working' && r() < 0.1 && await click('[data-do="end-step"], [data-do="end-turn"].primary')) continue;
  if (await click('.sidefoot [data-opt], .sidefoot [data-src], .sidefoot [data-hire], [data-reserve], [data-order], .can[data-src]')) continue;
  if (await click('.cellhit.go')) continue;
  await click('[data-do="end-step"], [data-do="end-turn"].primary');
}
const end = await page.evaluate(() => ({ phase: window.__fcm.app.game?.phase, turn: window.__fcm.app.game?.turn, ranking: window.__fcm.app.game?.ranking, coach: document.querySelector('.coach h3')?.textContent }));
if (shots) await page.screenshot({ path: `${shots}/tut-end.png` });
console.log(JSON.stringify(end), `${i} loops`);
if (errors.length) console.log(errors.slice(0, 5).join('\n'));
await browser.close();
process.exit(errors.length || end.phase !== 'game_over' ? 1 : 0);
