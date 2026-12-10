# Illustrations

Every picture in the game is painted: no drawn placeholders once a set is complete. The look is 1950s–60s American
magazine advertising (gouache, flat screen-printed colour, a little halftone; tomato red, mustard, teal and cream). All of it
is our own: nothing copies or echoes the published game's illustrations or any real brand.

## Making pictures

- `docs/art-prompts.html` (also published as the "Food Chain Magnate Art Prompts" page) lists every picture with its file name
  and a prompt, with a Copy button on each. `docs/art-prompts.md` is the same list as text.
- Parts 1–4 (staff, milestones, map, cards, phases, screens) are **Midjourney** prompts. Save each result in `art/midjourney/`
  under its file name: `employee-burger-chef.png`, `milestone-first-billboard.png`, `road-corner.png`. PNG, JPG and WebP all work.
- Part 5 (icons and small designs) is **ComfyUI** (SDXL, local). On the PC with ComfyUI open:

      python scripts/art/comfy_batch.py              # all of Part 5, four tries each, into art/comfy-raw/
      python scripts/art/comfy_batch.py --only food-  # just one section

  Copy the best try of each into `art/midjourney/<name>.png`. `art/comfy-raw/` is not committed.
- Cut-outs (houses, drink sources, restaurants, campaign tiles, icons, markers) are painted on plain white; the build removes it.
- The prompt list is generated: change `scripts/art/prompts.py`, then run `python3 scripts/art/prompts.py`. Once the engine
  lands, the same script checks that every employee and milestone the engine has has a prompt.

## Building a set

    python3 scripts/art/build_art.py            # needs: pip install pillow numpy scipy (rembg optional)

Each folder under `art/` with pictures in it becomes a set of visuals (its folder name, or the text in a `name.txt` inside it,
is what a Visuals menu would show). The build writes `public/art/<set>/<name>.webp` and a `manifest.json` listing every
picture with its size, plus `public/art/sets.json`; pass `--out` to write elsewhere. It prints what the set still lacks.

## For the UI

- A picture's name is `<group>-<id>`, where `<id>` is the kebab-case name of the thing in the rules: `employee-pricing-manager`,
  `milestone-first-to-have-20`, `food-burger`, `restaurant-coming-soon`. `docs/art-names.json` lists every name and its group.
- Load `manifest.json` for the chosen set; anything it lacks is drawn as a placeholder, so a set can grow a few pictures at a time.
- Nothing in a picture carries writing: names, prices, house numbers, bank values and campaign numbers are drawn by the UI on top.
- Shapes: employees 4:5 (portrait, head near the top), milestones and bank cards 4:3, phases and screens 16:9, card backs 5:7,
  everything else square. Roads are one grid square each, drawn with the road entering from the bottom (corner and end) and turned
  by the UI; ground pictures repeat without a seam.
- Restaurant colours (red, yellow, blue, green, purple, orange) are placeholders until the UI settles the player colours.
