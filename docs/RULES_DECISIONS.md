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
