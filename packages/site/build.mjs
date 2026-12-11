// Builds the game's own site (Firebase Hosting) into dist/site at the top of the repo: the same game as the
// single-file page, started by src/main.ts, which signs the visitor in before the game runs, so that online play has a
// store of its own and needs nobody's page to be open. Built only where firebase.config.json (at the top of the repo)
// says which Firebase project the site belongs to; see firebase.config.example.json.
//
// The script is a file of its own, named for its contents, so a browser fetches it once and again only when the game
// changes. The pictures come from public/art (scripts/art/build_art.py), as for the single-file page.
import * as esbuild from 'esbuild';
import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';

const top = new URL('../../', import.meta.url);
const at = (path) => new URL(path, top);
const exists = (url) => stat(url).then(() => true, () => false);

if (!(await exists(at('firebase.config.json')))) {
  console.log('dist/site not built: there is no firebase.config.json (see firebase.config.example.json)');
  process.exit(0);
}
const config = JSON.parse(await readFile(at('firebase.config.json'), 'utf8'));
const out = at('dist/site/');

const r = await esbuild.build({
  entryPoints: [new URL('./src/main.ts', import.meta.url).pathname],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: true,
  write: false,
  legalComments: 'none',
  define: { FCM_FIREBASE: JSON.stringify(config) },
});
const code = r.outputFiles[0].text;
const name = `app.${createHash('sha256').update(code).digest('hex').slice(0, 12)}.js`;
const css = await readFile(at('packages/ui/src/styles.css'), 'utf8');
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Food Chain Magnate</title>
<meta name="theme-color" content="#13151b">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="apple-touch-icon" href="icon-192.png">
<style>${css}</style>
</head>
<body>
<div id="app"></div>
<div id="tip"></div>
<div id="fx"></div>
<script src="${name}"></script>
</body>
</html>
`;
await mkdir(out, { recursive: true });
for (const f of await readdir(out)) if (/^app\.[0-9a-f]+\.js$/.test(f)) await rm(new URL(f, out));
await cp(new URL('./public/', import.meta.url), out, { recursive: true });
await writeFile(new URL(name, out), code);
await writeFile(new URL('index.html', out), html);
if (await exists(at('public/art/'))) await cp(at('public/art/'), new URL('art/', out), { recursive: true });
else console.log('No pictures: run python3 scripts/art/build_art.py first, or the site draws placeholders');
for (const f of ['favicon.png', 'thumb.jpg']) if (await exists(at(`art/${f}`))) await cp(at(`art/${f}`), new URL(f, out));
console.log(`dist/site/index.html + ${name} ${(code.length / 1024).toFixed(0)} KB (project ${config.projectId})`);
