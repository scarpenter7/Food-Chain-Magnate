# Rules decisions and open points

The engine follows the Food Chain Magnate rulebook (v3) and the designer rulings collected in the
BoardGameGeek FAQ. Where a published source did not settle a detail, the choice made is listed here.
Every item marked **UNVERIFIED** lives in one data table, so a correction is a one-line change.

## Verified from sources

- 222 employee cards; per-card counts and "1x" cards from the published card list. 1x cards: 1 copy with
  2-3 players, 2 with 4, 3 with 5.
- Entry-level cards: Management Trainee, Waitress, Pricing Manager, Recruiting Girl, Trainer, Errand Boy,
  Marketing Trainee, Kitchen Trainee (no salary). Every other card has a $5 salary.
- Map size: 2p 3x3, 3p 3x4, 4p 4x4, 5p 4x5 tiles. Bank: $50 per player ($75 introductory).
- Marketing tiles removed by player count: 2p #12, #15, #16; 3p #15, #16; 4p #16.
- Turn 1: CEO only; turn order kept; each player recruits one person.
- Starting restaurants: last to first, may pass; second round in turn order for those who passed;
  no two entrances on one tile (setup only).
- Phase 3 sub-step order: recruit, train, marketing, food & drinks, houses & gardens, restaurants.
- Hiring from an empty pile is allowed only if the hire is trained at once; only the final card of a
  multi-step training must be in stock (FAQ).
- Payday discount for recruiting managers / HR directors: their recruit capacity, minus recruits used
  beyond (recruiting girls + 1) (FAQ).
- Unit price may be negative (FAQ); a chain that cannot pay what it owes the bank goes bankrupt.
- CFO bonus is 50% of the chain's own dinnertime income incl. waitresses, rounded up.
- Radio range is the radio's tile and the 8 around it; radios need no connection to your restaurants (FAQ).
- Brand managers/directors have unlimited range but billboards and mailboxes still sit next to a road.
- Second bank break: finish dinnertime (bank pays on credit), no salaries, richest wins, ties to earlier
  turn order.

## Inferred (best reading, flag if wrong)

- **Career paths for black-card training.** The rulebook says marketeers, kitchen staff and buyers have
  their own tracks and "all other non-entry employees are trained from managers". The rulebook's
  employee menu lays cards out in columns, each one column right of the manager that trains it. Read
  that way:
  - Management Trainee -> Junior VP, New Business Developer, Luxuries Manager
  - Junior VP -> Vice President, Local Manager, Discount Manager, Recruiting Manager, Coach
  - Vice President -> Senior VP, Regional Manager
  - Senior VP -> Executive VP, CFO, HR Director, Guru
  - Recruiting Girl, Trainer, Pricing Manager and Waitress are dead ends.
  ("Management Trainee -> New Business Developer" and "Pricing Manager is a dead end" are confirmed by
  play guides.) Table: `src/data/employees.ts`.
- Manager slots: Management Trainee 2, Junior VP 3, VP 4, Senior VP 6, Executive VP 10 (EVP 10 confirmed
  by errata).
- Brand Director max campaign duration 5 (trainee 2, campaign manager 3, brand manager 4).
- Ranges are measured from open restaurants only (a "coming soon" restaurant is not yet operating).
- Unique cards ("one per player"): no base card is flagged; the rulebook mentions the symbol but the
  extracted text does not say which cards carry it.

## UNVERIFIED (printed components not published as text)

- **Map tiles** (`src/data/tiles.ts`): the 20 tiles follow the real tiles' grammar (roads leave every
  tile at the middle of an edge, 2x2 houses in the corner blocks, two bridge tiles, 16 drink sources:
  7 lemonade, 5 beer, 4 soda) but are not a transcription of the printed tiles. House numbers 1-21.
  Replace this table with the real layouts when someone transcribes them (photos of the 20 tiles are
  enough).
- **New-house tile numbers** for the new business developer: 22-29 (so new houses are served last).
- **Reserve cards** (`src/data/components.ts`): $100 = 4 CEO slots, $200 = 3, $300 = 2.
- **Marketing tile shapes and numbering**: radios #1-3 (1x1), airplanes #4-6 (cover 5, 3 and 1
  rows/columns), mailboxes #7-10 (1x1), billboards #11-16 (#11-13 are 2x1, #14-16 are 1x1).

## Engine conventions

- All randomness comes from a seeded RNG stored in the state: same seed + same actions = same game.
- Buyers: a cart/truck route is a list of road squares starting next to one of your entrances. Every
  drink source orthogonally next to any square of the route is collected once.
- Overflowing structure: allowed (it is a legal if foolish play); everyone but the CEO goes to the beach.
- Marketing campaigns keep their own cells; a campaign whose marketeer was fired keeps running.

## Ending turns and undo

Play passes to the next player only when the current player ends their turn (Sam's ruling,
2026-12-10). Until then every move of that turn can be undone; after it, nothing before can.
- Sequential choices (starting restaurant, turn-order spot) wait for an explicit `endTurn`.
- The working phase ends with the last step's end, or `endTurn` from any step (skips the rest).
- Simultaneous choices (structure, reserve card, payday, freezer) are locked in when submitted.
- A move that reveals hidden information also locks everything before it (in practice these only
  happen as a result of ending a turn). Implemented in `src/undo.ts`.

Practice mode (Sam, 2026-12-12): in a local game of one person against computer players, the person
may undo any of their moves from any earlier turn; every computer move after it is taken back and the
computers decide again. It can be chosen at setup or switched on mid-game. Switched on mid-game (or a
practice game loaded from a save with a short history), the whole move history is rebuilt from the game
log (`rebuildHistory`), so Undo reaches back to the first move of the game; if the rebuild cannot land
exactly on the current game, Undo only reaches back to when practice was switched on, and the page says so.
To make that possible every payday choice is now logged (`paydayDone`), even one that fired nobody and
paid nothing; older games, which lack it, still rebuild, though the order of silent payday choices
within one payday may come out differently (same end position).

## Expansion: The Ketchup Mechanism & Other Ideas

Choose content with `content: { expansion: true, modules: [...] }` or `presetContent(id)`.
Card counts are from the expansion component list. Implemented so far:

- **Hard Choices**: at the end of turn 2, unclaimed First burger/pizza/drink marketed and First to train
  someone are removed; at the end of turn 3, First to hire 3 people.
- **Ketchup**: when another chain sells to a house holding demand your campaign created, you gain the
  Ketchup milestone at the end of that dinnertime (one per chain, never runs out). From then on houses
  rate you at price + distance - 1. Demand tokens remember which chain's campaign placed them.
- **Fry Chefs** (6 cards): trained from a burger or pizza cook; +$10 per house served per fry chef at
  work. Counts as dinnertime income (so the CFO bonus applies). *Inferred:* salary $5.
- **Movie Stars** (B; +C with 4 players; +D with 5): trained from a waitress, best letter left first,
  one per chain. *Inferred:* the star must be at work to act: it then chooses turn order before every
  other chain and wins any tie on price + distance before waitresses are counted. Salary, no tips.
- **Reserve Prices**: each player keeps one of $5 / $10 / $20. At the first break the bank gets $200 per
  player and the most common card sets the base unit price (ties: $20, then $5, then $10). CEO slots
  stay at 3. *Inferred:* each player's three cards are one of each value.
- **Mass Marketeers** (6 cards): trained from a marketing trainee. Each one at work, in any chain, adds a
  full extra round of all campaigns in phase 6; campaign durations drop once, after the last round.

Still to implement: New Districts and Six Players (need the new tile layouts), Lobbyists, New Milestones,
Coffee, Kimchi, Sushi, Noodles, Night Shift Managers, Rural Marketeers, Gourmet Food Critics.

Drink buyers with nothing in reach (Sam, 2026-12-12): confirming a line-up warns about any cart operator,
truck driver or zeppelin pilot in it that could not reach a drink source from your open restaurants this
turn (`buyersWithoutDrinks`). The range counts First cart operator played when the line-up would claim it.
Restaurants placed this turn come after the drinks step, so they are not counted.
