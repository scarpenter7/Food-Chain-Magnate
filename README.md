# Food Chain Magnate (digital)

A digital version of Splotter's *Food Chain Magnate*, for personal play.

## Layout

- `packages/engine` — the rules engine (TypeScript, no dependencies). Everything about what is legal and
  what happens lives here. See [its README](packages/engine/README.md).
- `packages/ui` — the browser game: one HTML page (`npm run build` in `packages/ui` writes
  `dist/index.html`). People share the screen; any seat can be a computer player.
- `packages/ai` — computer players (four personalities, three difficulty levels). See
  [its README](packages/ai/README.md) and [docs/AI_STRATEGY.md](docs/AI_STRATEGY.md).
- `art/` — the illustrations (Midjourney and ComfyUI), with `scripts/art/` to make and build them. See [art/README.md](art/README.md).
- `docs/RULES_DECISIONS.md` — where the engine had to choose between readings of the rules, and which
  component data still needs checking against the printed game.

## Working on it

```
npm install
npm test
```

Other parts of the game (UI, AI players, online play) should depend on `@fcm/engine` and never
re-implement rules: ask the engine (`getLegalActions`, `rankChainsForHouse`, `housesReached`…) instead.
