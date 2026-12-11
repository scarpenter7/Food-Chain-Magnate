// Builds dist/index.html: one self-contained page (engine + UI + styles), the way the Mage Knight
// artifact is shipped. `--watch` rebuilds on change.
import * as esbuild from 'esbuild';
import { readFile, writeFile, mkdir, cp, stat } from 'node:fs/promises';

const watch = process.argv.includes('--watch');

async function assemble(js) {
  const css = await readFile(new URL('./src/styles.css', import.meta.url), 'utf8');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Food Chain Magnate</title>
<link rel="artifact-thumbnail" href="thumb.jpg">
<link rel="icon" type="image/png" href="favicon.png">
<meta name="claude:search" content="A playable board game page for 2 to 5 players: people share one screen or play online with friends, and any seat can be a computer player that picks and changes its own strategy, with a guided tutorial game too. Players run fast-food chains on a city map: hire and train staff, advertise, cook and sell to houses. Dark slate panels with gold accents, card-style employees, and a clickable map.">
<style>${css}</style>
</head>
<body>
<div id="app"></div>
<div id="tip"></div>
<div id="fx"></div>
<script>${js.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>
`;
  await mkdir(new URL('./dist/', import.meta.url), { recursive: true });
  await writeFile(new URL('./dist/index.html', import.meta.url), html);
  // The pictures: scripts/art/build_art.py writes them to public/art/ at the repo root; the page loads art/ beside itself.
  // Without them the page draws placeholders, so this step is optional.
  const art = new URL('../../public/art/', import.meta.url);
  if (await stat(art).then(() => true, () => false)) {
    await cp(art, new URL('./dist/art/', import.meta.url), { recursive: true });
    console.log('dist/art copied from public/art');
  }
  // The link-preview picture (art/thumb.jpg, made by scripts/art/thumbnail/make.mjs), named in the page's head.
  const thumb = new URL('../../art/thumb.jpg', import.meta.url);
  if (await stat(thumb).then(() => true, () => false)) await cp(thumb, new URL('./dist/thumb.jpg', import.meta.url));
  // The browser-tab icon: the burger from the art set (art/favicon.png).
  const fav = new URL('../../art/favicon.png', import.meta.url);
  if (await stat(fav).then(() => true, () => false)) await cp(fav, new URL('./dist/favicon.png', import.meta.url));
  console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
}

const options = {
  entryPoints: [new URL('./src/main.ts', import.meta.url).pathname],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: !watch,
  write: false,
  legalComments: 'none',
};

if (watch) {
  const ctx = await esbuild.context({
    ...options,
    plugins: [{ name: 'assemble', setup(b) { b.onEnd(async (r) => { if (r.outputFiles?.[0]) await assemble(r.outputFiles[0].text); }); } }],
  });
  await ctx.watch();
} else {
  const r = await esbuild.build(options);
  await assemble(r.outputFiles[0].text);
}
