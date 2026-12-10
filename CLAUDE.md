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
