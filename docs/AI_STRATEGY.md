# AI players: strategy notes

The bots in `packages/ai` play from published strategy advice, turned into opening books and value
rules. This page lists each tip, where it came from, and where the code uses it. Bots never decide
what is legal: every rule question goes to the engine.

## Sources

- **MBG**: My Board Game Guides, *Food Chain Magnate Strategy Guide*
  (myboardgameguides.com/game-strategy/game-specific-strategy/food-chain-magnate-strategy-guide/)
- **ET-open**: Erik Twice, *Food Chain Magnate: Opening strategy for beginners* (eriktwice.com, 2022)
- **ET-miles**: Erik Twice, *Food Chain Magnate: Understanding milestones* (eriktwice.com, 2021)
- **UBG**: UltraBoardGames, *Food Chain Magnate tips*
- **Reddit**: r/boardgames Game of the Week thread, opening archetypes (guru race, recruiter spam,
  advertise-and-cook, waitress aggro)

## Tips and where they live

| Tip | Source | Code |
|---|---|---|
| The best plan depends on the board, your spot and your rivals. | UBG | `openings.ts` `readMap` (adaptive bot) |
| Place the first restaurant close to customers so you need not fight on price, and near drink sources. | MBG | `decisions.ts` `spotScore` |
| Watch the rivals who share your "island" of houses; ignore the rest. | MBG | `spotScore` (rival distance), `winChance` |
| Recruiting Girl opening: RG, RG, then hire 3 in one turn for "First to hire 3" (two free management trainees). Flexible, best when homes are clustered; usually with the $200 reserve. | MBG, ET-open | recruiter book in `bookHire`; `chooseReserve` |
| Trainer opening: "First to train" pays three salaries ($15 a turn), so you need not sell first; $300 reserve; strong in long games, weak in short ones. | MBG, ET-open | trainer book; `trainDelta` (+12 for the milestone); `chooseReserve` |
| "Hire and upgrade a marketer in round 2", then a food/drink producer: early income and milestones. | MBG (early food/drink route) | trainer book (marketing trainee trained on turn 2) |
| Marketing Trainee opening: best when one billboard reaches two houses; hire an errand boy at once to sell drinks on turn 3; $100 reserve; keep selling and expand before rivals catch up. | ET-open | marketer book; `bestBillboardHouses`; `chooseReserve` |
| First billboard: eternal campaigns and no marketeer salaries. | ET-miles | `campaignValue` (+20 and eternal duration) |
| First errand boy is one of the best milestones (two drinks per errand). Milestones claimed in the same turn go to everyone who claims them. | ET-miles | recruiter book hires an errand boy on turn 2; `pickWorkers` (+10) |
| First to train is the most important milestone. | ET-miles | `trainDelta`, `rawValue('trainer')` |
| Take at least one +$5 marketing milestone (burger / pizza / drink); price wars are hard without one. | ET-miles, ET-open | `campaignValue` (+25 and +$5 per unit) |
| First radio makes the Brand Director very strong. | ET-miles | `rawValue` marketeer radio bonus; `campaignValue` (+15, two tokens per house) |
| First burger / pizza produced gives a free cook. | ET-miles, ET-open | `produce` (+6), kitchen value (+7) |
| If someone markets, hire producers for that demand and pricing managers to push prices down. | MBG | `demandNearMe` counts every chain's demand; `bestPriceCut` |
| First to lower prices wins ties cheaply. | ET-miles | `bestPriceCut` (+7 while open) |
| Price wars: cut only as far as it wins houses. | MBG, play-testing | `bestPriceCut` (tries every count of pricing and discount managers; never below $4) |
| First waitress is minor and should not drive the plan; waitresses win ties. | ET-miles | `rawValue('waitress')` small; engine tie-break |
| Luxuries Manager only with a monopoly. | play-testing | `rawValue` pricing |
| CFO (or "First to have $100") adds 50%; rewards speed. | ET-miles | `rawValue('cfo')`, payday never keeps a CFO after the milestone |
| Do not try to do everything; focus on paying salaries. | ET-open | `canAffordSalaries`, `payday` (fires staff who cost more than they bring) |
| Each opening misses some milestones: adapt to what rivals took. | ET-open | `readMap` checks whether a rival already rushed a billboard |

## Moving restaurants

A Regional Manager may pick up one of the chain's restaurants and put it anywhere a restaurant may go
(rules: "pick up one of his restaurants already on the board and place it somewhere else and/or
rotate it"; restaurants placed or moved by a regional manager open at once, with no "coming soon").
The strategy guides say little about moving, so the bots follow these judgements
(`src/relocation.ts`):

| Judgement | Code |
|---|---|
| A move gives up every house the old spot served, so it is judged on the *change* in reach: coverage of all our restaurants after the move minus before, house by house (closer is better; houses a rival reaches first count for little; gardens, houses with demand and houses our campaigns feed count for more). | `coverage`, `moveOptions` |
| The restaurant step comes after production and before dinner, so a move can win houses *tonight* with the goods already in hand; the bot simulates the move and re-runs its dinner estimate. Moving away from tonight's buyers counts against it the same way. | `moveOptions` (`tonight`) |
| Moving a "coming soon" restaurant opens it at once. | engine rule; picked up by the dinner estimate |
| While the chain still has restaurants to open, a new restaurant adds reach without losing any, so it usually beats a move (the regional manager can do only one). | `restaurants()` compares both on one scale |
| Do not churn: a move must clear a fixed cost (campaigns were placed for the old spot, rivals' prices were judged against it). | `MOVE_CHURN` = 6 |
| Near the end, long-term reach is worth less than tonight's sales. | future part x0.3 in the end game |
| A Local or Regional Manager is worth the drive-in (an entrance at every corner) plus the best new restaurant it could open, or, for a regional manager with no restaurants left, the best move. | `restaurantManagerValue`, `moveUpside` |

Moves stay rare in bot games because a Regional Manager takes three trainings
(Management Trainee → Junior VP → VP → Regional Manager). In 24 test games bots opened 7 extra
restaurants, trained 2 Regional Managers and made 1 move.

## How a bot decides

- **Company value.** `companyValue(cards)` builds the best structure from a set of cards (managers
  give slots) and values each card against the ones already picked: the third cook is worth less
  than the first, a fourth pricing manager nothing. Hiring, training and firing all compare company
  value before and after.
- **Houses.** `winChance` compares price + distance with each rival who could make the goods a house
  wants, in the amounts it wants. Hidden structures are guessed from the rival's last turn.
- **Dinner.** `estimateDinner` walks houses in serving order with the engine's own ranking
  (`rankChainsForHouse`), guessing that rivals who have not worked yet make all they can.
  Production picks the cook/errand/route that raises tonight's estimate most.
- **Campaigns.** Every legal placement (`campaignPlacements`, `housesReached`) and good is valued:
  houses with room, the chance we win them, whether we can supply them, milestone bonuses, minus
  demand we would hand to a rival.
- **End game.** Once the reserve is in and the bank will break within about a turn and a half, hard
  and normal bots stop training, stop new campaigns, and fire staff who will not sell before the end.

## Dynamic strategy (the default bot)

Computer players in the game do not have a fixed style. Each one (`src/strategy.ts`):

1. **Opens** from the map and its rivals (`openingScores`, `readMap` in `src/openings.ts`). Each
   opening gets a score for this spot: the Recruiting Girl is the strong all-rounder and better with
   houses close by; the Trainer suits spots where early sales look hard; the billboard rush needs a
   billboard reaching houses it would win (much better at three or more) and is ruled out once a
   seat ahead already hired a marketing trainee. Each opening a seat ahead already took counts
   against it (the guides: against another Recruiting Girl, play differently). The bot then picks
   with some chance, weighted by the scores: hard bots almost always take the best, easier ones
   vary more. The die comes from the game's starting positions, so a replayed game opens the same.
   In 160 test games (2-5 bots) this gave 63% Recruiting Girl, 24% Trainer and 13% Marketing
   Trainee openings, and every bot at the table opened the same way in 31 of 160 games (it was
   148 of 160 with the earlier fixed rules). Strength was unchanged: on a fresh set of 30 games
   against the fixed bots, old 11 wins and new 10, average cash $277 and $275.
2. **From turn 4, re-scores five plans every turn** and plays the best one. A plan is a set of
   weights the rest of the bot reads: which employees it values, how many campaigns it runs, how
   hard it cuts prices, how long it keeps hiring hard.

| Plan | Chosen when | Leans towards |
|---|---|---|
| Growth | early turns, or fewer staff than rivals | recruiters, managers, "hire 3 in one turn" |
| Expansion | houses near it that it would win have no demand yet; good spots for another restaurant | marketeers, errand boys, local/regional managers, new houses |
| Supply | demand it can win (its own and rivals' campaigns) is more than it can make | cooks, chefs, carts, trucks, zeppelins |
| Price war | rivals match or beat it on price + distance at many houses near it | pricing and discount managers, waitresses |
| Long game | many turns left (big bank, slow income) and cash to carry salaries | trainers, coaches, gurus, brand directors and radio, chefs, CFO |

The plan is decided once per turn, kept for at least two turns, and then changed only when
another plan scores clearly higher (by 25% and 3 points). Easy bots keep their opening plan.
The UI shows each computer player's current plan and the reason under its name.

The fixed personalities below are still available to the API (for tests and tournaments), but
the game no longer offers them.

## Fixed personalities and difficulty

| Bot | Opening | Reserve |
|---|---|---|
| The Recruiter | Recruiting Girl, hire 3, errand boy | $200 |
| The Trainer | Trainer, marketeer trained at once | $300 |
| The Ad Man | Marketing Trainee billboard rush, errand boys | $100 |
| The Strategist | Reads the map and the rivals' first hires, then plays one of the three | by opening |

Difficulty: **easy** adds noise, sometimes takes a second-best option, ignores rivals when judging a
house, and has no end-game plan; **normal** adds a little noise; **hard** plays its best estimate.

## Tournament results (hard bots, standard rules)

`npm run tournament -- 25 all` in `packages/ai` (seeds 1000+; mixed tables rotate all five bots):

| Table | Result |
|---|---|
| Each bot vs a random player | 24-25 wins of 25 for every bot |
| 2 players, mixed | Ad Man 8/10, Dynamic 7/10, Recruiter 6/10, Trainer 3/10, Strategist 1/10 |
| 3 players, mixed | Recruiter 8/15, Ad Man 7/15, Dynamic 6/15, Strategist 3/15, Trainer 1/15 |
| 4 players, mixed | Recruiter 8/20, Ad Man 6/20, Strategist 5/20, Dynamic 3/20, Trainer 3/20 |
| Hard vs easy | hard 17/25 |

In a separate 30-game check (2-4 players, the dynamic bot against the fixed ones), the stricter
billboard rule moved the dynamic bot's average finish from the middle of the table to the top
third (average cash $215 → $286 on fresh seeds). Switching off any single plan changed little:
the opening matters most, the plans shape the middle game.

Games last 11-13 turns. The Trainer is the weakest in short games, as the guides warn.

## Known gaps

- No look-ahead past this turn's dinner; plans come from opening books and value rules.
- Expansion employees the engine does not have yet (Lobbyists etc.) are not played.
- Map tiles in the engine are not yet the printed ones (see RULES_DECISIONS.md); tuning may shift
  once they are.
