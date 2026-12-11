# @fcm/ai — computer players for Food Chain Magnate

Bots that play any seat of a game run by `@fcm/engine`. They see only what that player may see
(`getPlayerView`), never change the game themselves, and always return a legal action.

```ts
import { createGame, applyAction } from '../../engine/src/index.js';
import { createBot, runBots } from '../../ai/src/index.js';

let state = createGame({ players: [{ id: 'sam', name: 'Sam' }, { id: 'bot', name: 'Bot' }], seed: 1 });
const bots = { bot: createBot({ personality: 'adaptive', difficulty: 'hard', seed: 42 }) };

state = runBots(state, bots);                  // bots act until a human must decide
// ...apply the human's action with applyAction, then runBots again.

const action = bots.bot.chooseAction(state, 'bot'); // or ask for one action at a time
```

## In the browser UI

The setup screen of `packages/ui` lets any seat be a computer player (difficulty only: each picks
its own strategy as the game goes, and the game shows its current plan).
Computer players act on a short timer, wait while a person is choosing, and can be paused from the
top bar or stepped one move at a time. A game of only computer players can be watched.

## Options

| Option | Values |
|---|---|
| `personality` | `dynamic` (default: picks its opening and changes plan during the game), or a fixed style for testing: `recruiter`, `trainer`, `marketer`, `adaptive` |
| `difficulty` | `easy`, `normal` (default), `hard` |
| `seed` | the bot's own dice for noise and blunders; same seed + same game = same moves |
| `strict` | throw on a bot bug instead of falling back to a safe move (tests) |

`bot.currentPlan(state, playerId)` returns the plan a dynamic bot is following and why, for display.
`PLANS`, `PERSONALITIES` and `DIFFICULTIES` hold names and one-line descriptions.

Strategy sources and how each tip is used: [docs/AI_STRATEGY.md](../../docs/AI_STRATEGY.md).

## Layout

- `src/personalities.ts` — personalities and difficulty levels
- `src/strategy.ts` — dynamic plans: scoring, choosing, keeping a plan
- `src/openings.ts` — opening books and the Strategist's map read
- `src/analysis.ts` — distances, who wins a house, production capacity, dinner estimate, price cuts
- `src/values.ts` — what each employee is worth right now
- `src/relocation.ts` — whether to open a restaurant or move one (Regional Manager), and what
  restaurant managers are worth
- `src/decisions.ts` — one function per decision (restaurant, reserve, structure, hire, train,
  campaigns, production, houses, restaurants, payday, freezer)
- `src/bot.ts` — `createBot`, `runBots`

## Scripts

```
npm test                         # full games for 2-5 bots, vs random, API checks
npm run typecheck
npm run tournament -- 24 all     # win rates: vs random, mixed tables, hard vs easy
npx tsx scripts/trace.ts 3 recruiter marketer   # turn-by-turn log of one bot game
npx tsx scripts/plans.ts 1006 4                 # each dynamic bot's plan, turn by turn
```
