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

## Personalities and difficulty

| Bot | Opening | Reserve |
|---|---|---|
| The Recruiter | Recruiting Girl, hire 3, errand boy | $200 |
| The Trainer | Trainer, marketeer trained at once | $300 |
| The Ad Man | Marketing Trainee billboard rush, errand boys | $100 |
| The Strategist | Reads the map and the rivals' first hires, then plays one of the three | by opening |

Difficulty: **easy** adds noise, sometimes takes a second-best option, ignores rivals when judging a
house, and has no end-game plan; **normal** adds a little noise; **hard** plays its best estimate.

## Tournament results (hard bots, standard rules)

`npm run tournament -- 24 all` in `packages/ai` (24 games per line; seeds 1000+):

| Table | Result |
|---|---|
| Each personality vs a random player | 23-24 wins of 24 for every personality |
| 2 players, mixed | Strategist 9/12, Ad Man 8/12, Recruiter 5/12, Trainer 2/12 |
| 3 players, mixed | Strategist 8/18, Ad Man 6/18, Recruiter 6/18, Trainer 4/18 |
| 4 players, mixed | Recruiter 10/24, Ad Man 6/24, Strategist 5/24, Trainer 3/24 |
| Hard vs easy | hard 20/24 |

Games last 10-13 turns. The Trainer is the weakest in short games, as the guides warn.

## Known gaps

- No look-ahead past this turn's dinner; plans come from opening books and value rules.
- Expansion employees the engine does not have yet (Lobbyists etc.) are not played.
- Map tiles in the engine are not yet the printed ones (see RULES_DECISIONS.md); tuning may shift
  once they are.
