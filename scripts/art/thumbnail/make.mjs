// Makes art/thumb.jpg, the game page's link-preview picture (1200 x 630), from thumb.html beside this file:
//   node scripts/art/thumbnail/make.mjs        (uses playwright from packages/ui)
// The page build copies art/thumb.jpg next to index.html and names it in the page's head.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(new URL('../../../packages/ui/package.json', import.meta.url))('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(new URL('./thumb.html', import.meta.url).href);
await page.waitForTimeout(800); // fonts and pictures
const out = fileURLToPath(new URL('../../../art/thumb.jpg', import.meta.url));
await page.screenshot({ path: out, type: 'jpeg', quality: 86 });
await browser.close();
console.log(out);
