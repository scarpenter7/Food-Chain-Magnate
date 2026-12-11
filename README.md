# Food Chain Magnate (digital)

A digital version of Splotter's *Food Chain Magnate*, for personal play.

## Layout

- `packages/engine` — the rules engine (TypeScript, no dependencies). Everything about what is legal and
  what happens lives here. See [its README](packages/engine/README.md).
- `packages/ui` — the browser game: one HTML page (`npm run build` in `packages/ui` writes
  `dist/index.html`). People share the screen; any seat can be a computer player.
- `packages/net` — online play: a game is its record of actions, kept in a shared store and replayed by the engine on
  every page (see "Playing online" below).
- `packages/site` — the game on its own site (Firebase Hosting), where online play has a store of its own.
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

## Playing online

Built the same way as Mage Knight's online play. On the first screen, set one or more seats to **Online player** and
open the game: it waits in a lobby, others find it under **Play online** and take the open seats, and seats nobody took
go to the computer when the game starts. Any mix of people at the creator's screen, people elsewhere and computer
players works, and anyone can watch. A game goes on whoever comes and goes, and only its creator can delete it.
At most 6 unfinished online games at a time.

- **Online play is a record, not a server** (`packages/net`). A game is its description (seed, variant, content, seats)
  and the list of every action taken, kept in the shared store. One page of those in the game keeps it at a time (the
  "host" in the code): it checks every action against the rules and against who sent it, runs the computer players and
  saves the record. Every other page rebuilds the same game from that record, which the deterministic engine makes
  exact. Keeping the game is a lease in the store, renewed every 3 seconds; when that page goes, another takes the game
  up from the record within seconds, and the creator takes it back when they return.
- **Secret choices** (restructuring, reserve cards, payday, the freezer) are made at the same time: a choice made on a
  game that has since moved on is still taken if it is one of these and the rules allow it, and a page whose choice
  was recorded after someone else's plays it again on top of theirs, so nobody has to choose twice.
- **Taking a move back** uses the engine's undo log, kept on every page alike: a line `{type: 'undo', player}` in the
  record takes that player's last move back, which the engine allows only during their own turn (ending the turn
  commits it). Only the player themselves can send it.
- **What a screen shows.** A screen only ever shows its own player's view (`getPlayerView`); a watcher sees nobody's
  secrets. This is for friends: every page holds the whole game, the screen simply does not show it.
- **On the Claude artifact** (`net/src/platform.ts`), the artifact's shared store keeps the record and its room carries
  what the open pages tell each other; the artifact declares `db`, `room` (topic `fcmlog`, open to Contributors) and
  `user`. Keeping a game needs permission to write the artifact's shared data; invited guests from outside cannot, so
  their moves travel through whoever can, and alone they wait.
- **On the game's own site** (https://food-chain-magnate-2b8ba.web.app, Firebase project `food-chain-magnate-2b8ba`,
  free Spark plan), the store is Firebase's Realtime Database, which every invited player may write
  (`net/src/tree.ts`), so each player takes their turn whenever they like, with nobody else there. There are no accounts:
  the first visitor sets the site up and is its owner, and hands out invite codes (Play online > Players and invite
  codes); a friend enters theirs once on each device (`net/src/account.ts`). Underneath, each browser signs in to
  Firebase anonymously. `database.rules.json` says who may read and write each part: `fcm/games`, `fcm/log`, `fcm/ref`
  (the lease), `fcm/room` and `fcm/slice` (what open pages tell each other); `codes` and `members` for invite codes.
  The site installs as an app from Chrome or Edge (it has a web app manifest), which is how to play online from the
  desktop.
- **Building and deploying the site.** `firebase.config.json` holds the project's web config (none of it is secret).
  `python3 scripts/art/build_art.py` then `npm run build:site` writes `dist/site`. `.github/workflows/deploy-site.yml`
  does both and puts the site live on every push to `main` that changes the game, using the repository secret
  `FIREBASE_SERVICE_ACCOUNT_FOOD_CHAIN_MAGNATE_2B8BA` (made once with `npx firebase-tools init hosting:github`). It does
  not publish the database rules: after changing `database.rules.json`, run `npx firebase-tools deploy --only database`.
- **Tests.** `packages/net/test` plays whole games between pages over stand-ins for both stores (`fakeclaude.ts`,
  `faketree.ts`): late arrivals, a lossy room, the keeping page vanishing, everyone leaving, secret choices made at the
  same moment, cheats. `npm run test:online` drives the real page in two browsers over the stand-in store: invite
  codes, the lobby, playing together, and each player taking turns while the other is away.

