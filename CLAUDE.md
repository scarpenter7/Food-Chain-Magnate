# Notes for Claude sessions working in this repo

- The rules engine (`packages/engine`) is the single source of truth for game rules. UI, AI and
  networking code call it; they never re-implement a rule. Rule changes go in the engine, with a test.
- The engine is pure and deterministic: `applyAction(state, action)` returns a new state; randomness only
  from the seeded RNG in the state. Keep it that way (no `Math.random`, no `Date`).
- Game data lives in `packages/engine/src/data/`. If a number is wrong, fix the table, not the logic.
- Content choice: `content: { expansion, modules }`. Expansion modules are registered in
  `src/data/expansion.ts`; set `implemented: true` only when the module's rules and tests are in.
- Record every rules judgement call in `docs/RULES_DECISIONS.md`.
- Run `npm test` and `npm run typecheck` in `packages/engine` before committing.
- Online play (`packages/net`, `packages/ui/src/online.ts`) replays the record of actions on every page: anything that
  changes what an action does changes old games too, and a page that cannot replay a line drops the game. The engine's
  determinism is what makes it work. Run `npm test` in `packages/net` after touching the engine's actions or setup.
- An online game's screen shows only its own player's view. Keep `getPlayerView(state, viewer())` for anything a player
  should not see of the others.

