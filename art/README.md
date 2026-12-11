# Illustrations

Every picture in the game is painted: no drawn placeholders once a set is complete. The look is 1950s–60s American
magazine advertising (gouache, flat screen-printed colour, a little halftone; tomato red, mustard, teal and cream). All of it
is our own: nothing copies or echoes the published game's illustrations or any real brand.

## Making pictures

- `docs/art-prompts.html` (also published as the "Food Chain Magnate Art Prompts" page) lists every picture with its file name
  and a prompt, with a Copy button on each. `docs/art-prompts.md` is the same list as text.
- Parts 1–5 (staff, milestones, map cut-outs, cards, phases, screens, six symbols) are **Midjourney** prompts. Save each result
  in `art/midjourney/` under its file name: `employee-burger-chef.png`, `milestone-first-billboard.png`. PNG, JPG and WebP all work.
- Parts 6–7 (the map's ground materials, and the icons and small designs) are **ComfyUI** (SDXL base 1.0, local). On the PC with
  ComfyUI open:

      python scripts/art/comfy_batch.py              # all of Parts 6-7, four tries each, into art/comfy-raw/
      python scripts/art/comfy_batch.py --only food-  # just one section

  Copy the best try of each into `art/midjourney/<name>.png`. `art/comfy-raw/` is not committed. The page marks what is
  already made and which ComfyUI file it came from; those are already in `art/midjourney/`.
- Cut-outs (houses, drink sources, restaurants, campaign tiles, icons, markers) are painted on plain white; the build removes it.
- The prompt list is generated: change `scripts/art/prompts.py`, then run `python3 scripts/art/prompts.py`. Once the engine
  lands, the same script checks that every employee and milestone the engine has has a prompt.

## Building a set

    python3 scripts/art/build_art.py            # needs: pip install pillow numpy scipy (rembg optional)

Each folder under `art/` with pictures in it becomes a set of visuals (its folder name, or the text in a `name.txt` inside it,
is what a Visuals menu would show). The build writes `public/art/<set>/<name>.webp` and a `manifest.json` listing every
picture with its size, plus `public/art/sets.json`; pass `--out` to write elsewhere. It prints what the set still lacks.

## In the game

`packages/ui` loads the set from `art/` beside its page (`build.mjs` copies `public/art/` into `dist/art/`) and draws a
placeholder for anything missing, so the page still works with no pictures at all (the single-file build, the tests).
Where the pictures go: employee cards and their tooltips (portrait, with the job-family emblem), the milestone celebration
and tooltips (the scene; the trophy on small chips), the phase bar (phase icons) and phase banners (phase scenes), the
bank reserve choice (the reserve cards), the hand-off screen (card backs), the setup screen (title), the table behind
the game, the bank breaking and the final standings (victory), food icons and cash/bank symbols everywhere, and the map.

To refresh the pictures: `python3 scripts/art/build_art.py` (needs `pip install pillow numpy scipy rembg onnxruntime`;
the cut-outs take a few minutes), then `npm run build` in `packages/ui`.

## For the UI

- A picture's name is `<group>-<id>`, where `<id>` is the kebab-case name of the thing in the rules: `employee-pricing-manager`,
  `milestone-first-to-have-20`, `food-burger`, `restaurant-coming-soon`. `docs/art-names.json` lists every name and its group.
- Load `manifest.json` for the chosen set; anything it lacks is drawn as a placeholder, so a set can grow a few pictures at a time.
- Alternatives of one picture are `<name>--2`, `--3`...: the UI picks one per house/garden by a stable hash, so the city mixes them.
- On the SVG map, pictures must be SVG `<image>` elements, never HTML `<img>`: an HTML element inside an `<svg>` makes the
  browser close the `<svg>` there and everything after it vanishes (`goodSvg()` in `art.ts`).
- Nothing in a picture carries writing: names, prices, house numbers, bank values and campaign numbers are drawn by the UI on top.
- Shapes: employees 4:5 (portrait, head near the top), milestones and bank cards 4:3, phases and screens 16:9, card backs 5:7,
  everything else square.
- **The map is drawn, then filled with paint.** No square has a picture of its own, so roads and tile edges always join:
  `scripts/art/city_map.py` is the working reference. From the grid, a road square reaches out to each road neighbour and stops
  short of the others; kerbs and corners are rounded; a road heading straight at the map's edge runs off it. Asphalt fills the
  roads, pavement runs along them, and lawn, park, lot or farmland lies between, each a `ground-*` material repeated from one
  fixed map origin (never restarted per square or tile). The UI draws the centre line (dashed by map position, so it runs on
  across edges), zebra crossings at junctions, and a light halftone over everything. Sizes are given in squares at the top of
  the file. Houses, restaurants, drink sources and campaigns stand on top as cut-outs.
- Restaurant colours (red, yellow, blue, green, purple, orange) are placeholders until the UI settles the player colours.
