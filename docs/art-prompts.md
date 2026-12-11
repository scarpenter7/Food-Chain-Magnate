# Art prompts

Every picture the game uses, with the file name to save it under and a prompt to make it.
Save each into a folder under `art/` (`art/midjourney/` to begin with; its name is what the Visuals menu will show),
then run `python3 scripts/art/build_art.py`. A picture not made yet is drawn by the game as a placeholder, so go a few at a time.

**Two tools.** Parts 1 to 4 are Midjourney prompts. Part 5 is ComfyUI (SDXL on your PC): `python scripts/art/comfy_batch.py`
runs every prompt in it and saves four tries of each under `art/comfy-raw/`; keep the best as `art/midjourney/<name>.png`.

**Keeping one style.** Every Midjourney prompt ends with the same style line. Make one picture you love first and pass it as a
style reference on the others (`--sref` and its link); the page has a box that adds it to every prompt.

**Fewer pastes.** Each Midjourney section starts with batch prompts in curly braces: one paste starts a job for every option,
in the order of the single prompts under it (permutation prompts, Standard plan or higher, Fast mode; ten options a paste).

**No writing.** Ad art loves headlines. Every prompt ends with `--no text, lettering, words, numbers, logo, watermark`:
the game writes names, prices and numbers itself. If writing still turns up, run it again.

**Original art only.** Nothing here should copy or echo the published game's illustrations or any real brand.

Style line: `1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style`

## What is in this list

| Part | Section | What they are | Pictures | Made | Shape | File names | Tool |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Part 1 | Management | Card art | 6 | 6 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Kitchen | Card art | 5 | 5 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Drinks buyers | Card art | 4 | 4 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Marketing | Card art | 4 | 4 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Recruiting and training | Card art | 6 | 6 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Pricing and money | Card art | 4 | 4 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Growth and service | Card art | 4 | 4 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Ketchup: new food | Card art | 9 | 9 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Ketchup: new staff | Card art | 5 | 5 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Ketchup: movie stars | Card art | 3 | 3 | 4:5 | `employee-NAME` | Midjourney |
| Part 2 | Milestones | Card art | 18 | 18 | 4:3 | `milestone-NAME` | Midjourney |
| Part 2 | Ketchup: new milestones | Card art | 17 | 17 | 4:3 | `milestone-NAME` | Midjourney |
| Part 2 | Ketchup: module milestones | Card art | 4 | 4 | 4:3 | `milestone-NAME` | Midjourney |
| Part 3 | Houses and gardens | Map piece | 10 | 10 | 1:1 | `house-NAME` | Midjourney |
| Part 3 | Drink sources | Map piece | 3 | 3 | 1:1 | `drinks-NAME` | Midjourney |
| Part 3 | Restaurants | Map piece | 8 | 8 | 1:1 | `restaurant-NAME` | Midjourney |
| Part 3 | Marketing and map markers | Map piece | 8 | 8 | 1:1 | `marketing-NAME` | Midjourney |
| Part 4 | Card backs | Card back | 3 | 3 | 5:7 | `back-NAME` | Midjourney |
| Part 4 | Bank reserve cards | Card art | 4 | 4 | 4:3 | `bank-NAME` | Midjourney |
| Part 4 | Phases | Phase banner | 7 | 7 | 16:9 | `phase-NAME` | Midjourney |
| Part 4 | Screens | Screen backdrop | 4 | 4 | 16:9 | `screen-NAME` | Midjourney |
| Part 5 | Symbols | Icon | 6 | 6 | 1:1 | `various` | Midjourney |
| Part 6 | Ground materials | Map terrain | 7 | 7 | 1:1 | `ground-NAME` | ComfyUI |
| Part 7 | Food and drink | Icon | 9 | 9 | 1:1 | `food-NAME` | ComfyUI |
| Part 7 | Job families | Icon | 12 | 12 | 1:1 | `family-NAME` | ComfyUI |
| Part 7 | Game symbols | Icon | 18 | 18 | 1:1 | `icon-NAME` | ComfyUI |
| Part 7 | Phase symbols | Icon | 6 | 6 | 1:1 | `phase-icon-NAME` | ComfyUI |
| Part 7 | Markers and emblems | Token | 8 | 8 | 1:1 | `marker-NAME` | ComfyUI |

50 in part 1, 39 in part 2, 29 in part 3, 18 in part 4, 6 in part 5, 7 in part 6, 53 in part 7: 202 pictures in all, 202 made so far.

## Part 1: staff

Every employee card, base game and Ketchup. Portraits, upright. Four rungs by strength in the game: entry-level hires are gangly teenagers, trained staff are in their twenties, senior roles in their forties, and the top of each career path (CEO, Senior and Executive VPs, Brand Director, HR Director, Guru, CFO, Regional Manager, Zeppelin Pilot, the B-movie star) are silver-haired executives.

### Management

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work). **6 of 6 made.**

The CEO and the managers who widen the company. The higher the title, the older and grander the person.

Batch prompts:

```
portrait of {a beaming company founder in a sharp charcoal suit holding a hamburger aloft like a trophy one hand on his hip a powerful senior executive in their late fifties silver hair lined distinguished face immaculate expensive tailoring gold cufflinks commanding boardroom presence radiating wealth and authority, a silver-templed executive in a double-breasted suit at a desk with three telephones a powerful senior executive in their late fifties silver hair lined distinguished face immaculate expensive tailoring gold cufflinks commanding boardroom presence radiating wealth and authority, a distinguished executive in a three-piece suit with a pocket square before a window onto a city skyline a powerful senior executive in their late fifties silver hair lined distinguished face immaculate expensive tailoring gold cufflinks commanding boardroom presence radiating wealth and authority}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

```
portrait of {a young man in an oversized grey suit and skinny tie clutching a clipboard a fresh-faced teenager of about seventeen a raw beginner cheap ill-fitting clothes gangly awkward posture nervous eager grin no authority at all}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

```
portrait of {a young executive in a navy suit holding a leather briefcase and a memo a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

```
portrait of {a middle-aged executive in a pinstripe suit tapping an organisation chart with a pencil a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`employee-ceo.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a beaming company founder in a sharp charcoal suit holding a hamburger aloft like a trophy, one hand on his hip, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

`employee-management-trainee.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a young man in an oversized grey suit and skinny tie clutching a clipboard, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-junior-vice-president.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a young executive in a navy suit holding a leather briefcase and a memo, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-vice-president.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a middle-aged executive in a pinstripe suit tapping an organisation chart with a pencil, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-senior-vice-president.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a silver-templed executive in a double-breasted suit at a desk with three telephones, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

`employee-executive-vice-president.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a distinguished executive in a three-piece suit with a pocket square before a window onto a city skyline, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

### Kitchen

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work). **5 of 5 made.**

Cooks make the food. A trainee makes one; a chef makes eight and looks it.

Batch prompts:

```
portrait of {a teenage kitchen hand in a paper hat and apron holding a spatula awkwardly a fresh-faced teenager of about seventeen a raw beginner cheap ill-fitting clothes gangly awkward posture nervous eager grin no authority at all}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

```
portrait of {a short-order cook in a white apron flipping a burger patty with a spatula a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile, a pizza cook in a white apron tossing a disc of dough into the air a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

```
portrait of {a proud burger chef in a tall white toque holding a tray stacked high with burgers a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a proud moustached pizza chef in a tall white toque holding a large pizza on a wooden peel a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`employee-kitchen-trainee.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a teenage kitchen hand in a paper hat and apron holding a spatula awkwardly, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-burger-cook.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a short-order cook in a white apron flipping a burger patty with a spatula, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-burger-chef.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a proud burger chef in a tall white toque holding a tray stacked high with burgers, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-pizza-cook.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a pizza cook in a white apron tossing a disc of dough into the air, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-pizza-chef.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a proud moustached pizza chef in a tall white toque holding a large pizza on a wooden peel, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

### Drinks buyers

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work). **4 of 4 made.**

They fetch drinks from the sources on the map. Each rung reaches further, so each looks more far-travelled.

Batch prompts:

```
portrait of {a freckled delivery lad in a flat cap carrying a wooden crate of soda bottles a fresh-faced teenager of about seventeen a raw beginner cheap ill-fitting clothes gangly awkward posture nervous eager grin no authority at all}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

```
portrait of {a street vendor in a striped jacket pushing a drinks cart loaded with bottles a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

```
portrait of {a delivery driver in a peaked cap leaning on the door of a rounded delivery truck stacked with crates a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

```
portrait of {a silver-haired airship commodore in a gold-braided captain's uniform at the window of an airship gondola with crates of bottles beside him a powerful senior executive in their late fifties silver hair lined distinguished face immaculate expensive tailoring gold cufflinks commanding boardroom presence radiating wealth and authority}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

Single prompts:

`employee-errand-boy.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a freckled delivery lad in a flat cap carrying a wooden crate of soda bottles, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-cart-operator.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a street vendor in a striped jacket pushing a drinks cart loaded with bottles, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-truck-driver.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a delivery driver in a peaked cap leaning on the door of a rounded delivery truck stacked with crates, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-zeppelin-pilot.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a silver-haired airship commodore in a gold-braided captain's uniform at the window of an airship gondola with crates of bottles beside him, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

### Marketing

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work). **4 of 4 made.**

They place billboards, mailers, airplanes and radio campaigns.

Batch prompts:

```
portrait of {a young assistant in a cardigan carrying a rolled-up poster and a paste bucket a fresh-faced teenager of about seventeen a raw beginner cheap ill-fitting clothes gangly awkward posture nervous eager grin no authority at all}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

```
portrait of {an ad man in shirtsleeves with a pencil behind his ear holding up a poster sketch a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

```
portrait of {an advertising executive in a smart suit presenting a storyboard on an easel a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

```
portrait of {a glamorous advertising director in a sharp suit holding a cocktail before a wall of framed advertisements a powerful senior executive in their late fifties silver hair lined distinguished face immaculate expensive tailoring gold cufflinks commanding boardroom presence radiating wealth and authority}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

Single prompts:

`employee-marketing-trainee.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a young assistant in a cardigan carrying a rolled-up poster and a paste bucket, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-campaign-manager.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of an ad man in shirtsleeves with a pencil behind his ear holding up a poster sketch, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-brand-manager.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of an advertising executive in a smart suit presenting a storyboard on an easel, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-brand-director.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a glamorous advertising director in a sharp suit holding a cocktail before a wall of framed advertisements, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

### Recruiting and training

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work). **6 of 6 made.**

Batch prompts:

```
portrait of {a cheerful young recruiter in a cardigan holding a stack of application forms a fresh-faced teenager of about seventeen a raw beginner cheap ill-fitting clothes gangly awkward posture nervous eager grin no authority at all, a young instructor fresh out of training with a wooden pointer at a blackboard chalked with a diagram of a burger a fresh-faced teenager of about seventeen a raw beginner cheap ill-fitting clothes gangly awkward posture nervous eager grin no authority at all}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

```
portrait of {a personnel manager in a blouse and blazer shaking hands with a new hire across a desk a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile, a brisk coach in a sweater vest with a whistle and a stopwatch a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

```
portrait of {an imposing personnel director in a tailored suit beside a wall of filing cabinets a powerful senior executive in their late fifties silver hair lined distinguished face immaculate expensive tailoring gold cufflinks commanding boardroom presence radiating wealth and authority, a serene business guru in an expensive suit sitting cross-legged on a boardroom table eyes closed one hand raised a powerful senior executive in their late fifties silver hair lined distinguished face immaculate expensive tailoring gold cufflinks commanding boardroom presence radiating wealth and authority}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

Single prompts:

`employee-recruiting-girl.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a cheerful young recruiter in a cardigan holding a stack of application forms, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-recruiting-manager.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a personnel manager in a blouse and blazer shaking hands with a new hire across a desk, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-hr-director.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of an imposing personnel director in a tailored suit beside a wall of filing cabinets, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

`employee-trainer.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a young instructor fresh out of training with a wooden pointer at a blackboard chalked with a diagram of a burger, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-coach.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a brisk coach in a sweater vest with a whistle and a stopwatch, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-guru.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a serene business guru in an expensive suit sitting cross-legged on a boardroom table, eyes closed, one hand raised, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

### Pricing and money

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work). **4 of 4 made.**

Batch prompts:

```
portrait of {a clerk in sleeve garters holding up a red price tag and a pencil a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

```
portrait of {a sharp sales manager in a smart skirt suit snipping a coupon with big scissors a red sale tag pinned to her lapel a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, an elegant head waiter in a tuxedo presenting a silver cloche a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

```
portrait of {a sharp financial officer in a pinstripe suit beside an adding machine and neat stacks of banknotes a powerful senior executive in their late fifties silver hair lined distinguished face immaculate expensive tailoring gold cufflinks commanding boardroom presence radiating wealth and authority}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

Single prompts:

`employee-pricing-manager.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a clerk in sleeve garters holding up a red price tag and a pencil, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-discount-manager.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a sharp sales manager in a smart skirt suit snipping a coupon with big scissors, a red sale tag pinned to her lapel, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-luxuries-manager.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of an elegant head waiter in a tuxedo presenting a silver cloche, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-cfo.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a sharp financial officer in a pinstripe suit beside an adding machine and neat stacks of banknotes, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

### Growth and service

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work). **4 of 4 made.**

Batch prompts:

```
portrait of {a builder in a hard hat holding rolled blueprints in front of a newly built suburban house a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile, a store manager in a short-sleeved shirt and tie holding up a shop key in front of a new restaurant a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

```
portrait of {a regional director in a fine suit pointing at a wall map pinned with little flags car keys in his other hand a powerful senior executive in their late fifties silver hair lined distinguished face immaculate expensive tailoring gold cufflinks commanding boardroom presence radiating wealth and authority}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

```
portrait of {a waitress on roller skates balancing a tray of burgers and sodas a fresh-faced teenager of about seventeen a raw beginner cheap ill-fitting clothes gangly awkward posture nervous eager grin no authority at all}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

Single prompts:

`employee-new-business-developer.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a builder in a hard hat holding rolled blueprints in front of a newly built suburban house, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-local-manager.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a store manager in a short-sleeved shirt and tie holding up a shop key in front of a new restaurant, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-regional-manager.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a regional director in a fine suit pointing at a wall map pinned with little flags, car keys in his other hand, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

`employee-waitress.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a waitress on roller skates balancing a tray of burgers and sodas, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

### Ketchup: new food

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work). **9 of 9 made.**

Ketchup modules: Fry Chefs, Kimchi, Sushi, Noodles, Coffee.

Batch prompts:

```
portrait of {a veteran fry chef lifting a wire basket of golden french fries out of a fryer a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a master cook in a white jacket holding up a large earthenware jar of kimchi a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a sushi master in crisp whites presenting a wooden platter of nigiri a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a noodle master stretching long hand-pulled noodles between outstretched arms a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a smart head barista in a waistcoat behind a gleaming chrome espresso machine a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

```
portrait of {a cook in a white headband slicing fish on a wooden board a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile, a cook lifting noodles from a steaming pot with a wire strainer a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile, a barista pouring coffee from a pot into a thick diner mug a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

```
portrait of {a young counter hand in an apron holding a glass coffee pot a fresh-faced teenager of about seventeen a raw beginner cheap ill-fitting clothes gangly awkward posture nervous eager grin no authority at all}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

Single prompts:

`employee-fry-chef.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a veteran fry chef lifting a wire basket of golden french fries out of a fryer, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-kimchi-master.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a master cook in a white jacket holding up a large earthenware jar of kimchi, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-sushi-cook.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a cook in a white headband slicing fish on a wooden board, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-sushi-chef.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a sushi master in crisp whites presenting a wooden platter of nigiri, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-noodle-cook.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a cook lifting noodles from a steaming pot with a wire strainer, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-noodle-chef.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a noodle master stretching long hand-pulled noodles between outstretched arms, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-barista-trainee.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a young counter hand in an apron holding a glass coffee pot, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-barista.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a barista pouring coffee from a pot into a thick diner mug, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-lead-barista.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a smart head barista in a waistcoat behind a gleaming chrome espresso machine, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

### Ketchup: new staff

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work). **5 of 5 made.**

Ketchup modules: Night Shift Managers, Mass Marketeers, Rural Marketeers, Gourmet Food Critics, Lobbyists.

Batch prompt:

```
portrait of {a manager in a cardigan with a flashlight and a ring of keys at night beneath the glow of a neon diner sign a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, an announcer with a megaphone standing on a soapbox before a crowd a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a salesman in a straw hat leaning on a pickup truck by a farm fence with a rolled-up poster a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a stern food critic in a bow tie tasting from a fork a notebook open beside his plate a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a smooth lobbyist in a fedora shaking hands with a city councilman on the steps of city hall a rolled street plan under his arm a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`employee-night-shift-manager.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a manager in a cardigan with a flashlight and a ring of keys at night beneath the glow of a neon diner sign, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-mass-marketeer.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of an announcer with a megaphone standing on a soapbox before a crowd, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-rural-marketeer.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a salesman in a straw hat leaning on a pickup truck by a farm fence with a rolled-up poster, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-gourmet-food-critic.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a stern food critic in a bow tie tasting from a fork, a notebook open beside his plate, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-lobbyist.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a smooth lobbyist in a fedora shaking hands with a city councilman on the steps of city hall, a rolled street plan under his arm, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

### Ketchup: movie stars

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work). **3 of 3 made.**

Trained from Waitresses. The B star is the biggest draw, so the most glamorous.

Batch prompts:

```
portrait of {a hopeful starlet in a modest dress holding out a signed headshot a young adult in their mid twenties capable and practised neat pressed work clothes easy confident smile}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

```
portrait of {a rising film star in a sequined dress signing an autograph book a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

```
portrait of {a dazzling film legend in an evening gown under a spotlight amid popping flashbulbs a powerful senior executive in their late fifties silver hair lined distinguished face immaculate expensive tailoring gold cufflinks commanding boardroom presence radiating wealth and authority}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

Single prompts:

`employee-d-movie-star.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a hopeful starlet in a modest dress holding out a signed headshot, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-c-movie-star.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a rising film star in a sequined dress signing an autograph book, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-b-movie-star.png`: Card art: the picture on this employee's card (hand, company pyramid, hiring supply). **Made** (Midjourney (wave 1)).

```
portrait of a dazzling film legend in an evening gown under a spotlight amid popping flashbulbs, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

## Part 2: milestones

Every milestone, base game and Ketchup. Each one is the first time something happens, celebrated like an advertisement.

### Milestones

Aspect ratio 4:3. Save as `milestone-NAME.png` (JPG and WebP also work). **18 of 18 made.**

Each milestone is the first time something happens. The picture is that moment, celebrated like an advertisement.

Batch prompts:

```
{a sign painter on a ladder finishing a huge roadside billboard of a smiling family and a burger, a beaming trainee having a gold star pinned to her apron by an instructor, three new hires in paper hats lined up shaking hands with a manager, a family gazing hungrily at a giant burger poster in a shop window, children pressing their noses to a shop window with a poster of a steaming pizza, a couple at a soda fountain sharing a soda with two straws beneath a poster of fizzing bottles, a delivery lad on a bicycle with a basket full of bottles waving as he rides past, a shopkeeper proudly holding up the first banknote he has earned beside his cash register, a delighted tycoon fanning out a thick wad of banknotes beside an open safe, the very first burger on a plate under a spotlight while the cook applauds}, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

```
{a pizza sliding out of a brick oven on a wooden peel while two cooks cheer, a waitress tucking a generous tip into her apron pocket as a smiling customer leaves, a gleaming chrome chest freezer opened with frosty air spilling out packed with burgers and bottles, a pair of scissors cutting a big red price tag in half above a crowd of delighted shoppers, a striped drinks cart rattling down a sunny street while its vendor rings the bell, a propeller plane towing a long blank banner over a crowded beach, a family gathered around a big wooden console radio listening intently, a line of staff collecting pay envelopes at a cashier window}, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`milestone-first-billboard.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a sign painter on a ladder finishing a huge roadside billboard of a smiling family and a burger, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-train.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a beaming trainee having a gold star pinned to her apron by an instructor, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-hire-3.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
three new hires in paper hats lined up shaking hands with a manager, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-burger-marketed.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a family gazing hungrily at a giant burger poster in a shop window, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-pizza-marketed.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
children pressing their noses to a shop window with a poster of a steaming pizza, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-drink-marketed.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a couple at a soda fountain sharing a soda with two straws beneath a poster of fizzing bottles, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-errand-boy.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a delivery lad on a bicycle with a basket full of bottles waving as he rides past, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-have-20.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a shopkeeper proudly holding up the first banknote he has earned beside his cash register, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-have-100.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a delighted tycoon fanning out a thick wad of banknotes beside an open safe, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-burger-produced.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
the very first burger on a plate under a spotlight while the cook applauds, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-pizza-produced.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a pizza sliding out of a brick oven on a wooden peel while two cooks cheer, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-waitress.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a waitress tucking a generous tip into her apron pocket as a smiling customer leaves, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-throw-away.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a gleaming chrome chest freezer opened with frosty air spilling out, packed with burgers and bottles, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-lower-prices.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a pair of scissors cutting a big red price tag in half above a crowd of delighted shoppers, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-cart-operator.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a striped drinks cart rattling down a sunny street while its vendor rings the bell, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-airplane.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a propeller plane towing a long blank banner over a crowded beach, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-radio.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a family gathered around a big wooden console radio, listening intently, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-pay-20-salaries.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a line of staff collecting pay envelopes at a cashier window, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

### Ketchup: new milestones

Aspect ratio 4:3. Save as `milestone-NAME.png` (JPG and WebP also work). **17 of 17 made.**

The New Milestones module replaces the base milestones with these (the base Airplane one stays). Verify the list against the engine when it lands.

Batch prompts:

```
{an ad agency team clinking coffee cups around a layout table, a young assistant pasting a poster onto a wooden fence, a campaign manager pinning sketches to a corkboard as colleagues look on, a brand manager pulling a cloth off a new burger box design, a brand director cutting a ribbon at a product launch party, a hand passing a wrapped burger across a counter to a happy customer, a delivery lad handing a pizza box to a family at their front door, a grand opening with bunting and a ribbon cutting in front of a new drive-in restaurant, a waitress on roller skates delivering a tray to a convertible at a drive-in, children crowding around a vendor's drinks cart buying sodas}, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

```
{a tall glass of iced lemonade handed to a hot and grateful mailman, a frosty mug of beer sliding along a bar to a cheerful customer, a bottle of cola popped open with fizz spraying out, a recruiter handing a pen to an eager applicant across a desk, a trainer showing a nervous young cook how to flip a patty, bargain hunters rushing through the doors of a restaurant, a family carrying moving boxes up the path to a brand new suburban house with a picket fence}, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`milestone-first-marketeer-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
an ad agency team clinking coffee cups around a layout table, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-marketing-trainee-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a young assistant pasting a poster onto a wooden fence, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-campaign-manager-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a campaign manager pinning sketches to a corkboard as colleagues look on, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-brand-manager-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a brand manager pulling a cloth off a new burger box design, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-brand-director-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a brand director cutting a ribbon at a product launch party, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-burger-sold.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a hand passing a wrapped burger across a counter to a happy customer, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-pizza-sold.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a delivery lad handing a pizza box to a family at their front door, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-new-restaurant.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a grand opening with bunting and a ribbon cutting in front of a new drive-in restaurant, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-waitress-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a waitress on roller skates delivering a tray to a convertible at a drive-in, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-cart-operator-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
children crowding around a vendor's drinks cart buying sodas, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-lemonade-sold.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a tall glass of iced lemonade handed to a hot and grateful mailman, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-beer-sold.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a frosty mug of beer sliding along a bar to a cheerful customer, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-soda-sold.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a bottle of cola popped open with fizz spraying out, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-recruiting-girl-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a recruiter handing a pen to an eager applicant across a desk, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-trainer-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a trainer showing a nervous young cook how to flip a patty, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-discount-manager-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
bargain hunters rushing through the doors of a restaurant, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-house-built.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a family carrying moving boxes up the path to a brand new suburban house with a picket fence, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

### Ketchup: module milestones

Aspect ratio 4:3. Save as `milestone-NAME.png` (JPG and WebP also work). **4 of 4 made.**

Kept alongside either milestone set when their modules are in play.

Batch prompt:

```
{a ketchup bottle squeezed with a big red splat across a rival's burger, a steaming diner mug of coffee pushed across a counter at dawn, a farmer on a tractor looking up at a huge billboard beside a country highway, a lobbyist and a city official cutting the ribbon on a freshly paved road}, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`milestone-ketchup.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a ketchup bottle squeezed with a big red splat across a rival's burger, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-coffee-sold.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a steaming diner mug of coffee pushed across a counter at dawn, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-rural-marketeer-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a farmer on a tractor looking up at a huge billboard beside a country highway, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-lobbyist-used.png`: Card art: the picture on this milestone card. **Made** (Midjourney (wave 1)).

```
a lobbyist and a city official cutting the ribbon on a freshly paved road, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

## Part 3: the map

The cut-outs that stand on the map: houses, gardens, drink sources, restaurants and campaigns. The ground under them, roads included, is drawn by the game from painted materials (Part 6), so every road and every tile edge joins up; scripts/art/city_map.py draws a preview patch from whatever is in the folder.

### Houses and gardens

Aspect ratio 1:1. Save as `house-NAME.png` (JPG and WebP also work). **10 of 10 made.**

Cut-outs that stand on the ground (the build lifts them off white). The game mixes houses 1-6 and writes the house number itself. The apartments are the Ketchup New Districts buildings.

Batch prompt:

```
{a small pastel-blue suburban bungalow with a pitched roof, a mint-green ranch house with a carport, a pale yellow two-storey house with a porch, a coral-pink split-level house with a picture window, a cream cottage with red shutters and a chimney, a teal ranch house with a stone chimney, a back garden with a lawn a swing set and a little picket fence, a back garden with a kidney-shaped swimming pool and sun loungers, a jaunty three-storey mid-century apartment block with balconies and a flat roof, a narrow tall apartment block with a round turret slightly odd and charming}, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`house-1.png`: Map piece: a house standing on the map; the game writes its number on it. **Made** (Midjourney (wave 1), 4 versions, mixed in the game).

```
a small pastel-blue suburban bungalow with a pitched roof, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-2.png`: Map piece: a house standing on the map; the game writes its number on it. **Made** (Midjourney (wave 1), 3 versions, mixed in the game).

```
a mint-green ranch house with a carport, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-3.png`: Map piece: a house standing on the map; the game writes its number on it. **Made** (Midjourney (wave 1), 4 versions, mixed in the game).

```
a pale yellow two-storey house with a porch, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-4.png`: Map piece: a house standing on the map; the game writes its number on it. **Made** (Midjourney (wave 1), 3 versions, mixed in the game).

```
a coral-pink split-level house with a picture window, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-5.png`: Map piece: a house standing on the map; the game writes its number on it. **Made** (Midjourney (wave 1), 4 versions, mixed in the game).

```
a cream cottage with red shutters and a chimney, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-6.png`: Map piece: a house standing on the map; the game writes its number on it. **Made** (Midjourney (wave 1), 3 versions, mixed in the game).

```
a teal ranch house with a stone chimney, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-garden-1.png`: Map piece: a garden laid beside a house, which raises what it pays. **Made** (Midjourney (wave 1), 4 versions, mixed in the game).

```
a back garden with a lawn, a swing set and a little picket fence, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-garden-2.png`: Map piece: a garden laid beside a house, which raises what it pays. **Made** (Midjourney (wave 1), 4 versions, mixed in the game).

```
a back garden with a kidney-shaped swimming pool and sun loungers, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-apartment-1.png`: Map piece: an apartment building (Ketchup New Districts). **Made** (Midjourney (wave 1), 4 versions, mixed in the game).

```
a jaunty three-storey mid-century apartment block with balconies and a flat roof, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-apartment-2.png`: Map piece: an apartment building (Ketchup New Districts). **Made** (Midjourney (wave 1), 2 versions, mixed in the game).

```
a narrow tall apartment block with a round turret, slightly odd and charming, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

### Drink sources

Aspect ratio 1:1. Save as `drinks-NAME.png` (JPG and WebP also work). **3 of 3 made.**

Batch prompt:

```
{a small cola bottling plant with a tall chimney and stacked crates, a lemon grove with a striped lemonade stand, a small red-brick brewery with copper kettles and barrels}, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`drinks-soda.png`: Map piece: a drink source that buyers collect from. **Made** (Midjourney (wave 1)).

```
a small cola bottling plant with a tall chimney and stacked crates, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`drinks-lemonade.png`: Map piece: a drink source that buyers collect from. **Made** (Midjourney (wave 1)).

```
a lemon grove with a striped lemonade stand, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`drinks-beer.png`: Map piece: a drink source that buyers collect from. **Made** (Midjourney (wave 1)).

```
a small red-brick brewery with copper kettles and barrels, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

### Restaurants

Aspect ratio 1:1. Save as `restaurant-NAME.png` (JPG and WebP also work). **8 of 8 made.**

One per chain (colours are placeholders until the UI picks the player colours; the sixth is for the Ketchup 6-player chain), the Coming Soon state, and the Ketchup coffee shop.

Batch prompt:

```
{a gleaming mid-century drive-in restaurant with a swooping roof tomato-red trim and a tall blank sign, a boxy roadside burger stand with mustard-yellow walls a striped awning and a tall blank sign, a round chrome diner with a sky-blue band and a tall blank sign, a pizza parlour with green and white awnings and a tall blank sign, a futuristic space-age diner with a purple boomerang roof and a tall blank sign, a hut-shaped tiki snack bar with orange trim and a tall blank sign, a restaurant under construction with timber scaffolding a cement mixer and a blank sign, a tiny coffee kiosk with a big cup on its roof}, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`restaurant-red.png`: Map piece: a player's restaurant on the map, in its chain's colour. **Made** (Midjourney (wave 1)).

```
a gleaming mid-century drive-in restaurant with a swooping roof, tomato-red trim and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-yellow.png`: Map piece: a player's restaurant on the map, in its chain's colour. **Made** (Midjourney (wave 1)).

```
a boxy roadside burger stand with mustard-yellow walls, a striped awning and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-blue.png`: Map piece: a player's restaurant on the map, in its chain's colour. **Made** (Midjourney (wave 1)).

```
a round chrome diner with a sky-blue band and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-green.png`: Map piece: a player's restaurant on the map, in its chain's colour. **Made** (Midjourney (wave 1)).

```
a pizza parlour with green and white awnings and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-purple.png`: Map piece: a player's restaurant on the map, in its chain's colour. **Made** (Midjourney (wave 1)).

```
a futuristic space-age diner with a purple boomerang roof and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-orange.png`: Map piece: the sixth chain's restaurant (Ketchup 6 players). **Made** (Midjourney (wave 1)).

```
a hut-shaped tiki snack bar with orange trim and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-coming-soon.png`: Map piece: a restaurant placed this turn that opens next turn (Coming Soon). **Made** (Midjourney (wave 1)).

```
a restaurant under construction with timber scaffolding, a cement mixer and a blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-coffee-shop.png`: Map piece: a coffee shop beside a restaurant (Ketchup Coffee). **Made** (Midjourney (wave 1)).

```
a tiny coffee kiosk with a big cup on its roof, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

### Marketing and map markers

Aspect ratio 1:1. Save as `marketing-NAME.png` (JPG and WebP also work). **8 of 8 made.**

Campaign tiles stand on the map; Giant Billboard, Gourmet Guide and Freeway are Ketchup (Rural Marketeers, Food Critics).

Batch prompt:

```
{a roadside billboard on wooden legs with a blank cream face, a suburban mailbox on a post stuffed with colourful flyers, a propeller plane towing a long blank banner, a radio broadcast tower with a little station hut and rings of signal, an enormous highway billboard on steel scaffolding with a blank face and floodlights, a fat red restaurant guidebook with a silk bookmark, a curving freeway off-ramp with a green overhead sign that is blank, a striped wooden road barrier with an orange warning lamp}, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`marketing-billboard.png`: Map piece: a marketing campaign tile placed on the map. **Made** (Midjourney (wave 1)).

```
a roadside billboard on wooden legs with a blank cream face, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-mailbox.png`: Map piece: a marketing campaign tile placed on the map. **Made** (Midjourney (wave 1)).

```
a suburban mailbox on a post stuffed with colourful flyers, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-airplane.png`: Map piece: a marketing campaign tile placed on the map. **Made** (Midjourney (wave 1)).

```
a propeller plane towing a long blank banner, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-radio.png`: Map piece: a marketing campaign tile placed on the map. **Made** (Midjourney (wave 1)).

```
a radio broadcast tower with a little station hut and rings of signal, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-giant-billboard.png`: Map piece: a giant billboard campaign in the rural area (Ketchup Rural Marketeers). **Made** (Midjourney (wave 1)).

```
an enormous highway billboard on steel scaffolding with a blank face and floodlights, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-gourmet-guide.png`: Map piece: a gourmet guide campaign tile (Ketchup Gourmet Food Critics). **Made** (Midjourney (wave 1)).

```
a fat red restaurant guidebook with a silk bookmark, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-freeway.png`: Map piece: a freeway off-ramp linking the rural area to the city (Ketchup Rural Marketeers). **Made** (Midjourney (wave 1)).

```
a curving freeway off-ramp with a green overhead sign that is blank, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-roadworks.png`: Map marker: a road closed by roadworks (Ketchup Lobbyists). **Made** (Midjourney (wave 1)).

```
a striped wooden road barrier with an orange warning lamp, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

## Part 4: cards, phases and screens

Card backs, bank reserve cards, a scene for each phase and the big backdrops.

### Card backs

Aspect ratio 5:7. Save as `back-NAME.png` (JPG and WebP also work). **3 of 3 made.**

Upright card backs.

Batch prompt:

```
a playing card back: {a repeating pattern of tiny chef hats spatulas and stars, a repeating pattern of tiny trophies and ribbons, a repeating guilloche banknote pattern with a central rosette}, mid-century modern printed pattern, flat screen-printed colour, limited palette of tomato red, mustard yellow, teal and cream --ar 5:7 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`back-employee.png`: Card back: the face-down side of this deck. **Made** (Midjourney (wave 1)).

```
a playing card back: a repeating pattern of tiny chef hats, spatulas and stars, mid-century modern printed pattern, flat screen-printed colour, limited palette of tomato red, mustard yellow, teal and cream --ar 5:7 --no text, lettering, words, numbers, logo, watermark
```

`back-milestone.png`: Card back: the face-down side of this deck. **Made** (Midjourney (wave 1)).

```
a playing card back: a repeating pattern of tiny trophies and ribbons, mid-century modern printed pattern, flat screen-printed colour, limited palette of tomato red, mustard yellow, teal and cream --ar 5:7 --no text, lettering, words, numbers, logo, watermark
```

`back-bank-reserve.png`: Card back: the face-down side of this deck. **Made** (Midjourney (wave 1)).

```
a playing card back: a repeating guilloche banknote pattern with a central rosette, mid-century modern printed pattern, flat screen-printed colour, limited palette of tomato red, mustard yellow, teal and cream --ar 5:7 --no text, lettering, words, numbers, logo, watermark
```

### Bank reserve cards

Aspect ratio 4:3. Save as `bank-NAME.png` (JPG and WebP also work). **4 of 4 made.**

Each player secretly picks one. Reserve Prices is the Ketchup module card.

Batch prompt:

```
{a small steel cash box on a desk its lid ajar, a heavy black safe with brass dials, a grand bank vault door swung open onto stacked banknotes, a banker in a green eyeshade studying a ledger by lamplight}, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`bank-reserve-100.png`: Card art: a bank reserve card, picked in secret at the start. **Made** (Midjourney (wave 1)).

```
a small steel cash box on a desk, its lid ajar, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`bank-reserve-200.png`: Card art: a bank reserve card, picked in secret at the start. **Made** (Midjourney (wave 1)).

```
a heavy black safe with brass dials, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`bank-reserve-300.png`: Card art: a bank reserve card, picked in secret at the start. **Made** (Midjourney (wave 1)).

```
a grand bank vault door swung open onto stacked banknotes, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`bank-reserve-prices.png`: Card art: the alternate reserve card (Ketchup Reserve Prices). **Made** (Midjourney (wave 1)).

```
a banker in a green eyeshade studying a ledger by lamplight, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

### Phases

Aspect ratio 16:9. Save as `phase-NAME.png` (JPG and WebP also work). **7 of 7 made.**

Shown at the head of each phase and in the phase bar.

Batch prompt:

```
{a manager shuffling staff name cards on a big wooden org board, business rivals in suits jostling to be first through a revolving door, a busy fast-food kitchen at full tilt cooks cashiers and delivery lads all working, families streaming out of their houses at dusk toward glowing drive-in restaurants, a long queue of staff at a pay window envelopes in hand, billboards a banner plane and a radio tower over a suburb people looking up hungrily, a janitor sweeping a closed diner at night chairs stacked on tables}, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`phase-restructuring.png`: Phase banner: shown when this phase starts and at the head of the phase bar. **Made** (Midjourney (wave 1)).

```
a manager shuffling staff name cards on a big wooden org board, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-order-of-business.png`: Phase banner: shown when this phase starts and at the head of the phase bar. **Made** (Midjourney (wave 1)).

```
business rivals in suits jostling to be first through a revolving door, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-working-9-to-5.png`: Phase banner: shown when this phase starts and at the head of the phase bar. **Made** (Midjourney (wave 1)).

```
a busy fast-food kitchen at full tilt, cooks, cashiers and delivery lads all working, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-dinnertime.png`: Phase banner: shown when this phase starts and at the head of the phase bar. **Made** (Midjourney (wave 1)).

```
families streaming out of their houses at dusk toward glowing drive-in restaurants, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-payday.png`: Phase banner: shown when this phase starts and at the head of the phase bar. **Made** (Midjourney (wave 1)).

```
a long queue of staff at a pay window, envelopes in hand, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-marketing-campaigns.png`: Phase banner: shown when this phase starts and at the head of the phase bar. **Made** (Midjourney (wave 1)).

```
billboards, a banner plane and a radio tower over a suburb, people looking up hungrily, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-cleanup.png`: Phase banner: shown when this phase starts and at the head of the phase bar. **Made** (Midjourney (wave 1)).

```
a janitor sweeping a closed diner at night, chairs stacked on tables, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

### Screens

Aspect ratio 16:9. Save as `screen-NAME.png` (JPG and WebP also work). **4 of 4 made.**

Wide backdrops: the first screen, the table the game sits on, the bank breaking and the end of the game.

Batch prompt:

```
{a sweeping view of a booming 1950s suburb seen from a hill drive-ins billboards and highways under a bright sky, an executive's polished walnut desk seen from above with a blotter a coffee cup and a telephone room in the middle, a bank clerk staring at an empty vault as banknotes flutter out of the door, a triumphant tycoon on a skyscraper terrace above the city at sunset champagne in hand}, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`screen-title.png`: Screen backdrop: the title screen. **Made** (Midjourney (wave 1)).

```
a sweeping view of a booming 1950s suburb seen from a hill, drive-ins, billboards and highways under a bright sky, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`screen-table.png`: Screen backdrop: behind the board during play. **Made** (Midjourney (wave 1)).

```
an executive's polished walnut desk seen from above with a blotter, a coffee cup and a telephone, room in the middle, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`screen-bank-break.png`: Event screen: the moment the bank runs out of money for the first time. **Made** (Midjourney (wave 1)).

```
a bank clerk staring at an empty vault as banknotes flutter out of the door, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`screen-victory.png`: Screen backdrop: the end-of-game results. **Made** (Midjourney (wave 1)).

```
a triumphant tycoon on a skyscraper terrace above the city at sunset, champagne in hand, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

## Part 5: symbols (Midjourney)

Six small symbols moved over from ComfyUI, which could not make them read.

### Symbols

Aspect ratio 1:1. Save as `the file name shown.png` (JPG and WebP also work). **6 of 6 made.**

Icons that ComfyUI could not get right after three runs. Same file names as the icons they replace; the build cuts them out of the white.

Batch prompt:

```
a single flat icon of {an empty speech balloon with a bold red outline and a small pointed tail, a small suburban house with a large red plus sign floating beside it, a small suburban house seen from the front, a three-step winners podium the middle step tallest plain blank blocks, a tear-off desk calendar with blank pages the top page half torn away, a blank green paper banknote a long rectangle with an ornate border and an empty oval in the middle}, bold simple shape, thick clean outline, centred with wide empty margins on a plain white background, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark, scenery, landscape, frame, border
```

Single prompts:

`icon-demand.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (Midjourney (wave 1)).

```
a single flat icon of an empty speech balloon with a bold red outline and a small pointed tail, bold simple shape, thick clean outline, centred with wide empty margins on a plain white background, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark, scenery, landscape, frame, border
```

`family-growth.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (Midjourney (wave 1)).

```
a single flat icon of a small suburban house with a large red plus sign floating beside it, bold simple shape, thick clean outline, centred with wide empty margins on a plain white background, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark, scenery, landscape, frame, border
```

`icon-house.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (Midjourney (wave 1)).

```
a single flat icon of a small suburban house seen from the front, bold simple shape, thick clean outline, centred with wide empty margins on a plain white background, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark, scenery, landscape, frame, border
```

`phase-icon-order-of-business.png`: Icon: this phase's step in the phase bar. **Made** (Midjourney (wave 1)).

```
a single flat icon of a three-step winners podium, the middle step tallest, plain blank blocks, bold simple shape, thick clean outline, centred with wide empty margins on a plain white background, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark, scenery, landscape, frame, border
```

`marker-remove-after-turn-2.png`: Token: on milestones that leave the game after turn 2 (Ketchup New Milestones). **Made** (Midjourney (wave 1)).

```
a single flat icon of a tear-off desk calendar with blank pages, the top page half torn away, bold simple shape, thick clean outline, centred with wide empty margins on a plain white background, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark, scenery, landscape, frame, border
```

`marker-banknote.png`: Money: the face of a banknote; the game writes the amount. **Made** (Midjourney (wave 1)).

```
a single flat icon of a blank green paper banknote, a long rectangle with an ornate border and an empty oval in the middle, bold simple shape, thick clean outline, centred with wide empty margins on a plain white background, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark, scenery, landscape, frame, border
```

## Part 6: ground (ComfyUI)

The map's ground materials, painted locally in ComfyUI with SDXL base 1.0 at 1024 x 1024, 30 steps, CFG 6, dpmpp_2m karras, as the Mage Knight terrain was. Negative prompt: text, letters, numbers, watermark, horizon, sky, perspective, buildings, houses, cars, people, road markings, frame, border, vignette, photo, photorealistic, 3d render, blade of grass detail, large single object, centred subject, dark corners.

### Ground materials

Aspect ratio 1:1. Save as `ground-NAME.png` (JPG and WebP also work). **7 of 7 made.**

Materials, not pictures of places: the game cuts the roads, kerbs and pavements out of them, paints the centre lines and crossings, and lays the ground between. Its own look and negative prompt (shown in the Part intro), not the icon one. The build makes each repeat without a seam. Park and Rural are the Ketchup Lobbyists and Rural Marketeers squares.

Single prompts:

`ground-asphalt.png`: Map terrain: the road surface. The game cuts every road out of it from the grid, so roads always connect. **Made** (ComfyUI: ground-asphalt_00003_.png, greyed (SDXL painted it too blue)).

```
dark blue-grey asphalt surface with faint soft lighter patches, seamless texture, seen straight down from very high above, soft painted gouache ground like a board game map tile, flat screen-printed colour, subtle halftone grain, even all over with no focal point, fills the whole frame edge to edge, mid-century illustration, muted palette
```

`ground-pavement.png`: Map terrain: the pavement the game runs along every road's kerb. **Made** (ComfyUI: ground-pavement_00001_.png).

```
pale cream concrete paving slabs in a neat square grid with thin joints, seamless texture, seen straight down from very high above, soft painted gouache ground like a board game map tile, flat screen-printed colour, subtle halftone grain, even all over with no focal point, fills the whole frame edge to edge, mid-century illustration, muted palette
```

`ground-lawn-1.png`: Map terrain: lawn between the roads, mixed with the other lawn. **Made** (ComfyUI: ground-lawn-1_00001_.png).

```
soft green suburban lawn with gentle darker and lighter patches, seamless texture, seen straight down from very high above, soft painted gouache ground like a board game map tile, flat screen-printed colour, subtle halftone grain, even all over with no focal point, fills the whole frame edge to edge, mid-century illustration, muted palette
```

`ground-lawn-2.png`: Map terrain: lawn between the roads, mixed with the other lawn. **Made** (ComfyUI: ground-lawn-2_00002_.png).

```
soft green suburban lawn dotted with tiny round shrubs and small flower specks, seamless texture, seen straight down from very high above, soft painted gouache ground like a board game map tile, flat screen-printed colour, subtle halftone grain, even all over with no focal point, fills the whole frame edge to edge, mid-century illustration, muted palette
```

`ground-lot.png`: Map terrain: an empty lot. **Made** (ComfyUI: ground-lot_00003_.png).

```
bare sandy earth with sparse soft tufts of grass, seamless texture, seen straight down from very high above, soft painted gouache ground like a board game map tile, flat screen-printed colour, subtle halftone grain, even all over with no focal point, fills the whole frame edge to edge, mid-century illustration, muted palette
```

`ground-park.png`: Map terrain: park squares (Ketchup Lobbyists). **Made** (ComfyUI: ground-park_00003_.png).

```
city park of lawns with clusters of round tree crowns and curving gravel paths, seamless texture, seen straight down from very high above, soft painted gouache ground like a board game map tile, flat screen-printed colour, subtle halftone grain, even all over with no focal point, fills the whole frame edge to edge, mid-century illustration, muted palette
```

`ground-rural.png`: Map terrain: the rural area beyond the city (Ketchup Rural Marketeers). **Made** (ComfyUI: ground-rural_00003_.png).

```
patchwork of farm fields, golden wheat, green crop rows and pasture, seamless texture, seen straight down from very high above, soft painted gouache ground like a board game map tile, flat screen-printed colour, subtle halftone grain, even all over with no focal point, fills the whole frame edge to edge, mid-century illustration, muted palette
```

## Part 7: icons (ComfyUI)

The small things, made locally in ComfyUI with SDXL. Run them all with scripts/art/comfy_batch.py on the PC with ComfyUI, or copy one prompt at a time. Settings: SDXL base 1.0, 1024 x 1024, 30 steps, CFG 6.5, dpmpp_2m karras, four seeds each; pick the best. Negative prompt for all of them: text, letters, numbers, words, watermark, signature, photo, photorealistic, 3d render, gradient background, drop shadow, frame, border, multiple objects, cluttered, busy background, pattern, repeating pattern, wallpaper, coloured background, background panel, square backdrop, vignette, texture background, sticker, die-cut border, badge, label, packaging, brand name, photo background, landscape, scenery, sky, street, room interior.

### Food and drink

Aspect ratio 1:1. Save as `food-NAME.png` (JPG and WebP also work). **9 of 9 made.**

Goods in stock, on houses as demand and on campaigns. Each must read at the size of a letter.

Single prompts:

`food-burger.png`: Icon: this good in a restaurant's stock, as demand on houses and on campaign tiles. **Made** (ComfyUI: food-burger_00003_.png).

```
a single cheeseburger seen from the side, bun, patty, cheese and lettuce, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`food-pizza.png`: Icon: this good in a restaurant's stock, as demand on houses and on campaign tiles. **Made** (ComfyUI: food-pizza_00004_.png).

```
a single whole round pepperoni pizza seen from above, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`food-soda.png`: Icon: this good in a restaurant's stock, as demand on houses and on campaign tiles. **Made** (ComfyUI: food-soda_00003_.png).

```
a single curvy glass cola bottle, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`food-lemonade.png`: Icon: this good in a restaurant's stock, as demand on houses and on campaign tiles. **Made** (ComfyUI: food-lemonade_00003_.png).

```
a single glass of lemonade with a lemon slice, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`food-beer.png`: Icon: this good in a restaurant's stock, as demand on houses and on campaign tiles. **Made** (ComfyUI: food-beer_00004_.png).

```
a single glass beer mug with a foamy head, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`food-kimchi.png`: Icon: this good in a restaurant's stock, as demand on houses and on campaign tiles. **Made** (ComfyUI: food-kimchi_00003_.png).

```
a single small bowl heaped with red spicy fermented cabbage leaves, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`food-sushi.png`: Icon: this good in a restaurant's stock, as demand on houses and on campaign tiles. **Made** (ComfyUI: food-sushi_00003_.png).

```
a single pair of sushi pieces, small white rice blocks each topped with a slice of orange salmon, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`food-noodles.png`: Icon: this good in a restaurant's stock, as demand on houses and on campaign tiles. **Made** (ComfyUI: food-noodles_00004_.png).

```
a single bowl of noodles with chopsticks, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`food-coffee.png`: Icon: this good in a restaurant's stock, as demand on houses and on campaign tiles. **Made** (ComfyUI: food-coffee_00003_.png).

```
a single plain white coffee mug with steam rising, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

### Job families

Aspect ratio 1:1. Save as `family-NAME.png` (JPG and WebP also work). **12 of 12 made.**

The emblem on each employee card's frame, by the family it belongs to.

Single prompts:

`family-management.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-management_00002_.png).

```
a single necktie, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-kitchen.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-kitchen_00001_.png).

```
a single chef hat, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-drinks.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-drinks_00002_.png).

```
a single crate of bottles, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-marketing.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-marketing_00002_.png).

```
a single megaphone, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-recruiting.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-recruiting_00002_.png).

```
a single handshake, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-training.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-training_00001_.png).

```
a single graduation cap, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-pricing.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-pricing_00004_.png).

```
a single blank paper price tag with a string loop, shaped like a luggage tag, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-service.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-service_00004_.png).

```
a single empty round silver serving tray balanced on one raised hand, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-ceo.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-ceo_00002_.png).

```
a single top hat, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-coffee.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-coffee_00002_.png).

```
a single espresso cup, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-lobbying.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-lobbying_00002_.png).

```
a single fedora hat, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`family-star.png`: Icon: the emblem on the frame of every employee card in this job family. **Made** (ComfyUI: family-star_00001_.png).

```
a single movie camera, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

### Game symbols

Aspect ratio 1:1. Save as `icon-NAME.png` (JPG and WebP also work). **18 of 18 made.**

Small symbols beside numbers and in tips.

Single prompts:

`icon-cash.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-cash_00001_.png).

```
a single stack of green banknotes, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-salary.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-salary_00002_.png).

```
a single pay envelope, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-hire.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-hire_00002_.png).

```
a single open door, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-train.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-train_00002_.png).

```
a single stack of books with an arrow up, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-range-road.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-range-road_00003_.png).

```
a single wooden signpost with two blank arrow signs, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-range-air.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-range-air_00001_.png).

```
a single small airship, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-garden.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-garden_00002_.png).

```
a single potted flower, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-turn-order.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-turn-order_00001_.png).

```
a single ladder, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-busy.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-busy_00002_.png).

```
a single hourglass, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-freezer.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-freezer_00001_.png).

```
a single chest freezer, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-bank.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-bank_00002_.png).

```
a single bank building with columns, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-milestone.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-milestone_00002_.png).

```
a single trophy, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-ceo-slots.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-ceo-slots_00003_.png).

```
a single three plain wooden chairs in a row seen from the side, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-unit-price.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-unit-price_00003_.png).

```
a single blank paper price tag with a string loop, shaped like a luggage tag, tilted, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-distance.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-distance_00003_.png).

```
a single dotted path line winding to a red map pin, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-entrance.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-entrance_00002_.png).

```
a single door with an arrow, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-eternal.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-eternal_00002_.png).

```
a single infinity ribbon, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`icon-drive-in.png`: Icon: a small symbol beside numbers and in rules tips. **Made** (ComfyUI: icon-drive-in_00001_.png).

```
a single convertible car, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

### Phase symbols

Aspect ratio 1:1. Save as `phase-icon-NAME.png` (JPG and WebP also work). **6 of 6 made.**

The steps of the phase bar.

Single prompts:

`phase-icon-restructuring.png`: Icon: this phase's step in the phase bar. **Made** (ComfyUI: phase-icon-restructuring_00004_.png).

```
a single pyramid of six blank cards, one on top, two below, three at the bottom, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`phase-icon-working-9-to-5.png`: Icon: this phase's step in the phase bar. **Made** (ComfyUI: phase-icon-working-9-to-5_00001_.png).

```
a single punch clock, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`phase-icon-dinnertime.png`: Icon: this phase's step in the phase bar. **Made** (ComfyUI: phase-icon-dinnertime_00002_.png).

```
a single knife and fork, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`phase-icon-payday.png`: Icon: this phase's step in the phase bar. **Made** (ComfyUI: phase-icon-payday_00001_.png).

```
a single pay envelope with coins, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`phase-icon-marketing-campaigns.png`: Icon: this phase's step in the phase bar. **Made** (ComfyUI: phase-icon-marketing-campaigns_00004_.png).

```
a single roadside billboard on two wooden posts with a blank face, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`phase-icon-cleanup.png`: Icon: this phase's step in the phase bar. **Made** (ComfyUI: phase-icon-cleanup_00001_.png).

```
a single broom, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

### Markers and emblems

Aspect ratio 1:1. Save as `marker-NAME.png` (JPG and WebP also work). **8 of 8 made.**

Ketchup Hard Choices and New Milestones markers, the busy chip and the banknote (the game writes the numbers), and an emblem for each chain.

Single prompts:

`marker-milestone-depletion.png`: Token: marks a milestone type as gone (Ketchup Hard Choices). **Made** (ComfyUI: marker-milestone-depletion_00004_.png).

```
a single big red X mark painted with two brush strokes, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`marker-busy-chip.png`: Token: on a busy marketeer and their campaign; the game writes the number. **Made** (ComfyUI: marker-busy-chip_00002_.png).

```
a single round poker chip, plain face, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`marker-chain-red.png`: Emblem: this chain's badge in the player panel, turn order and score. **Made** (ComfyUI: marker-chain-red_00001_.png).

```
a single round red diner emblem with a star, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`marker-chain-yellow.png`: Emblem: this chain's badge in the player panel, turn order and score. **Made** (ComfyUI: marker-chain-yellow_00001_.png).

```
a single round yellow emblem with a burger, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`marker-chain-blue.png`: Emblem: this chain's badge in the player panel, turn order and score. **Made** (ComfyUI: marker-chain-blue_00002_.png).

```
a single round blue emblem with a rocket, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`marker-chain-green.png`: Emblem: this chain's badge in the player panel, turn order and score. **Made** (ComfyUI: marker-chain-green_00002_.png).

```
a single round green emblem with a slice of pizza, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`marker-chain-purple.png`: Emblem: this chain's badge in the player panel, turn order and score. **Made** (ComfyUI: marker-chain-purple_00002_.png).

```
a single round purple emblem with a crescent moon, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```

`marker-chain-orange.png`: Emblem: this chain's badge in the player panel, turn order and score. **Made** (ComfyUI: marker-chain-orange_00001_.png).

```
a single round orange emblem with a palm tree, flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background
```
