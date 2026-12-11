# @fcm/engine — Food Chain Magnate rules engine

A pure, deterministic rules engine. No UI, no network, no dependencies. The whole game is one plain-JSON
`GameState`: store it, send it, replay it.

```ts
import { createGame, getPendingDecisions, getLegalActions, applyAction, getPlayerView } from '@fcm/engine';

let state = createGame({
  players: [{ id: 'sam', name: 'Sam' }, { id: 'ai1', name: 'Bot' }],
  seed: 1234,
  variant: 'standard',                         // or 'introductory'
  content: { expansion: false, modules: [] },  // base game; see "Content" below
});

const [decision] = getPendingDecisions(state);   // who must act, and what kind of input
const options = getLegalActions(state, decision.player);
const { state: next, events } = applyAction(state, options[0]); // throws IllegalActionError if illegal
```

## Core API

| Function | What it does |
|---|---|
| `createGame(options)` | New game: map, bank, supply, random turn order (or `turnOrder`), fixed map via `map`. |
| `getPendingDecisions(state)` | Who acts now: `placeInitialRestaurant`, `chooseReserve`, `submitStructure`, `chooseTurnOrder`, `working` (+ `step`), `payday`, `freezer`. Simultaneous phases list several players. |
| `applyAction(state, action)` | Returns `{ state, events }`. Never mutates the input. |
| `tryApplyAction(state, action)` | Same, but returns `{ ok: false, error }` instead of throwing. |
| `getLegalActions(state, player)` | Every legal action (restructuring: a few sensible structures; build others with `structureError`). |
| `getPlayerView(state, player \| null)` | Hides other players' reserve cards and unrevealed structures, and the RNG. |
| `renderAscii(state)` | Text picture of the board for logs and debugging. |

Helpers for UIs: `restaurantPlacements`, `campaignPlacements`, `enumerateRoutes`, `enumerateFlights`,
`trainingPaths`, `paydayOptions`, `unitPrice`, `salaryDue`, `openSlots`, `rankChainsForHouse`
(who would win a house right now), `housesReached` (what a campaign will hit).
AI players also use the exported board helpers (`roadDistances`, `costInto`, `houseSquares`,
`campaignCells`, `checkRoute`, `milestoneBonus`, `paydayError`…) so they measure things exactly as
the rules do.

## Undo

Players may take back their own moves as long as no new information came out since. The engine
decides; a UI or server only keeps the log:

```ts
let log = newUndoLog(state);
const r = applyAction(state, action);
log = recordMove(log, state, action, r);     // a move that reveals information starts a fresh log
state = r.state;

if (canUndo(log, 'sam', { rollBack: botIds })) {
  ({ state, log } = undoMove(log, 'sam', { rollBack: botIds })!);
}
```

Cannot be taken back: the restructuring reveal, the bank's first break (reserve cards turned up),
gaining *First to have $20* (a look at the reserves), the end of the game, and any move after which
another player made a visible move (they acted on it). `rollBack` names computer players whose later
moves are taken back too, since they simply decide again. Secret choices (structures, reserve cards)
can be changed until the last player locks in, even if others chose after you.

The log holds a full state with every secret in it: keep it where the full state lives (host/server),
never in one player's view.

## Turn flow

Setup: starting restaurants (last to first, may pass once) → reserve cards (standard only).
Each turn: 1 restructuring (simultaneous, hidden) → 2 order of business → 3 working 9-5, one player
at a time through `recruit → train → marketing → production → houses → restaurants` (send `endStep`
to move on; acting in a later step closes earlier ones) → 4 dinnertime (automatic) → 5 payday
(simultaneous) → 6 marketing (automatic) → 7 cleanup (freezer choice only if needed).

`state.log` holds every event (sales, milestones, bank breaks…) for animation and replays.

## Content: base game or expansion

`content` picks what you play with:

```ts
{ expansion: false, modules: [] }                         // base game
{ expansion: true, modules: ['new_milestones'] }          // pick modules
presetContent('asian_fusion')                             // a rulebook preset
```

`EXPANSION_MODULES` lists the 17 modules of *The Ketchup Mechanism & Other Ideas* (with `requires` /
`excludes`), and `EXPANSION_PRESETS` the rulebook combinations. Asking for a module the engine does not
play yet throws, so a game never silently runs with the wrong rules. Check `implemented` on each module.

## Data

All card, milestone, tile and setup numbers are plain tables in `src/data/`. Items not confirmed by a
published source are listed in `docs/RULES_DECISIONS.md`.

## Scripts

```
npm test          # rule tests + random full games for 2-5 players
npm run typecheck
npm run build     # emits dist/
```
