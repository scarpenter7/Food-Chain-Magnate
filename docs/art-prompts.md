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

| Part | Section | Pictures | Shape | File names | Tool |
| --- | --- | --- | --- | --- | --- |
| Part 1 | Management | 6 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Kitchen | 5 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Drinks buyers | 4 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Marketing | 4 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Recruiting and training | 6 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Pricing and money | 4 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Growth and service | 4 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Ketchup: new food | 9 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Ketchup: new staff | 5 | 4:5 | `employee-NAME` | Midjourney |
| Part 1 | Ketchup: movie stars | 3 | 4:5 | `employee-NAME` | Midjourney |
| Part 2 | Milestones | 18 | 4:3 | `milestone-NAME` | Midjourney |
| Part 2 | Ketchup: new milestones | 17 | 4:3 | `milestone-NAME` | Midjourney |
| Part 2 | Ketchup: module milestones | 4 | 4:3 | `milestone-NAME` | Midjourney |
| Part 3 | Roads | 5 | 1:1 | `road-NAME` | Midjourney |
| Part 3 | Ground | 6 | 1:1 | `ground-NAME` | Midjourney |
| Part 3 | Houses and gardens | 10 | 1:1 | `house-NAME` | Midjourney |
| Part 3 | Drink sources | 3 | 1:1 | `drinks-NAME` | Midjourney |
| Part 3 | Restaurants | 8 | 1:1 | `restaurant-NAME` | Midjourney |
| Part 3 | Marketing and map markers | 8 | 1:1 | `marketing-NAME` | Midjourney |
| Part 4 | Card backs | 3 | 5:7 | `back-NAME` | Midjourney |
| Part 4 | Bank reserve cards | 4 | 4:3 | `bank-NAME` | Midjourney |
| Part 4 | Phases | 7 | 16:9 | `phase-NAME` | Midjourney |
| Part 4 | Screens | 4 | 16:9 | `screen-NAME` | Midjourney |
| Part 5 | Food and drink | 9 | 1:1 | `food-NAME` | ComfyUI |
| Part 5 | Job families | 13 | 1:1 | `family-NAME` | ComfyUI |
| Part 5 | Game symbols | 20 | 1:1 | `icon-NAME` | ComfyUI |
| Part 5 | Phase symbols | 7 | 1:1 | `phase-icon-NAME` | ComfyUI |
| Part 5 | Markers and emblems | 10 | 1:1 | `marker-NAME` | ComfyUI |

50 in part 1, 39 in part 2, 40 in part 3, 18 in part 4, 59 in part 5: 206 pictures in all.

## Part 1: staff

Every employee card, base game and Ketchup. Portraits, upright. Four rungs by strength in the game: entry-level hires are gangly teenagers, trained staff are in their twenties, senior roles in their forties, and the top of each career path (CEO, Senior and Executive VPs, Brand Director, HR Director, Guru, CFO, Regional Manager, Zeppelin Pilot, the B-movie star) are silver-haired executives.

### Management

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work).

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

`employee-ceo.png`

```
portrait of a beaming company founder in a sharp charcoal suit holding a hamburger aloft like a trophy, one hand on his hip, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

`employee-management-trainee.png`

```
portrait of a young man in an oversized grey suit and skinny tie clutching a clipboard, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-junior-vice-president.png`

```
portrait of a young executive in a navy suit holding a leather briefcase and a memo, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-vice-president.png`

```
portrait of a middle-aged executive in a pinstripe suit tapping an organisation chart with a pencil, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-senior-vice-president.png`

```
portrait of a silver-templed executive in a double-breasted suit at a desk with three telephones, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

`employee-executive-vice-president.png`

```
portrait of a distinguished executive in a three-piece suit with a pocket square before a window onto a city skyline, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

### Kitchen

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work).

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

`employee-kitchen-trainee.png`

```
portrait of a teenage kitchen hand in a paper hat and apron holding a spatula awkwardly, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-burger-cook.png`

```
portrait of a short-order cook in a white apron flipping a burger patty with a spatula, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-burger-chef.png`

```
portrait of a proud burger chef in a tall white toque holding a tray stacked high with burgers, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-pizza-cook.png`

```
portrait of a pizza cook in a white apron tossing a disc of dough into the air, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-pizza-chef.png`

```
portrait of a proud moustached pizza chef in a tall white toque holding a large pizza on a wooden peel, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

### Drinks buyers

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work).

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

`employee-errand-boy.png`

```
portrait of a freckled delivery lad in a flat cap carrying a wooden crate of soda bottles, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-cart-operator.png`

```
portrait of a street vendor in a striped jacket pushing a drinks cart loaded with bottles, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-truck-driver.png`

```
portrait of a delivery driver in a peaked cap leaning on the door of a rounded delivery truck stacked with crates, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-zeppelin-pilot.png`

```
portrait of a silver-haired airship commodore in a gold-braided captain's uniform at the window of an airship gondola with crates of bottles beside him, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

### Marketing

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work).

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

`employee-marketing-trainee.png`

```
portrait of a young assistant in a cardigan carrying a rolled-up poster and a paste bucket, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-campaign-manager.png`

```
portrait of an ad man in shirtsleeves with a pencil behind his ear holding up a poster sketch, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-brand-manager.png`

```
portrait of an advertising executive in a smart suit presenting a storyboard on an easel, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-brand-director.png`

```
portrait of a glamorous advertising director in a sharp suit holding a cocktail before a wall of framed advertisements, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

### Recruiting and training

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work).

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

`employee-recruiting-girl.png`

```
portrait of a cheerful young recruiter in a cardigan holding a stack of application forms, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-recruiting-manager.png`

```
portrait of a personnel manager in a blouse and blazer shaking hands with a new hire across a desk, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-hr-director.png`

```
portrait of an imposing personnel director in a tailored suit beside a wall of filing cabinets, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

`employee-trainer.png`

```
portrait of a young instructor fresh out of training with a wooden pointer at a blackboard chalked with a diagram of a burger, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-coach.png`

```
portrait of a brisk coach in a sweater vest with a whistle and a stopwatch, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-guru.png`

```
portrait of a serene business guru in an expensive suit sitting cross-legged on a boardroom table, eyes closed, one hand raised, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

### Pricing and money

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work).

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

`employee-pricing-manager.png`

```
portrait of a clerk in sleeve garters holding up a red price tag and a pencil, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-discount-manager.png`

```
portrait of a sharp sales manager in a smart skirt suit snipping a coupon with big scissors, a red sale tag pinned to her lapel, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-luxuries-manager.png`

```
portrait of an elegant head waiter in a tuxedo presenting a silver cloche, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-cfo.png`

```
portrait of a sharp financial officer in a pinstripe suit beside an adding machine and neat stacks of banknotes, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

### Growth and service

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work).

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

`employee-new-business-developer.png`

```
portrait of a builder in a hard hat holding rolled blueprints in front of a newly built suburban house, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-local-manager.png`

```
portrait of a store manager in a short-sleeved shirt and tie holding up a shop key in front of a new restaurant, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-regional-manager.png`

```
portrait of a regional director in a fine suit pointing at a wall map pinned with little flags, car keys in his other hand, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

`employee-waitress.png`

```
portrait of a waitress on roller skates balancing a tray of burgers and sodas, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

### Ketchup: new food

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work).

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

`employee-fry-chef.png`

```
portrait of a veteran fry chef lifting a wire basket of golden french fries out of a fryer, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-kimchi-master.png`

```
portrait of a master cook in a white jacket holding up a large earthenware jar of kimchi, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-sushi-cook.png`

```
portrait of a cook in a white headband slicing fish on a wooden board, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-sushi-chef.png`

```
portrait of a sushi master in crisp whites presenting a wooden platter of nigiri, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-noodle-cook.png`

```
portrait of a cook lifting noodles from a steaming pot with a wire strainer, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-noodle-chef.png`

```
portrait of a noodle master stretching long hand-pulled noodles between outstretched arms, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-barista-trainee.png`

```
portrait of a young counter hand in an apron holding a glass coffee pot, a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair, wrinkles, beard, tailored suit
```

`employee-barista.png`

```
portrait of a barista pouring coffee from a pot into a thick diner mug, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-lead-barista.png`

```
portrait of a smart head barista in a waistcoat behind a gleaming chrome espresso machine, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

### Ketchup: new staff

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work).

Ketchup modules: Night Shift Managers, Mass Marketeers, Rural Marketeers, Gourmet Food Critics, Lobbyists.

Batch prompt:

```
portrait of {a manager in a cardigan with a flashlight and a ring of keys at night beneath the glow of a neon diner sign a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, an announcer with a megaphone standing on a soapbox before a crowd a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a salesman in a straw hat leaning on a pickup truck by a farm fence with a rolled-up poster a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a stern food critic in a bow tie tasting from a fork a notebook open beside his plate a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing, a smooth lobbyist in a fedora shaking hands with a city councilman on the steps of city hall a rolled street plan under his arm a seasoned professional in their forties greying at the temples well-tailored clothes self-assured senior manager bearing}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`employee-night-shift-manager.png`

```
portrait of a manager in a cardigan with a flashlight and a ring of keys at night beneath the glow of a neon diner sign, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-mass-marketeer.png`

```
portrait of an announcer with a megaphone standing on a soapbox before a crowd, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-rural-marketeer.png`

```
portrait of a salesman in a straw hat leaning on a pickup truck by a farm fence with a rolled-up poster, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-gourmet-food-critic.png`

```
portrait of a stern food critic in a bow tie tasting from a fork, a notebook open beside his plate, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-lobbyist.png`

```
portrait of a smooth lobbyist in a fedora shaking hands with a city councilman on the steps of city hall, a rolled street plan under his arm, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

### Ketchup: movie stars

Aspect ratio 4:5. Save as `employee-NAME.png` (JPG and WebP also work).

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

`employee-d-movie-star.png`

```
portrait of a hopeful starlet in a modest dress holding out a signed headshot, a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, grey hair
```

`employee-c-movie-star.png`

```
portrait of a rising film star in a sequined dress signing an autograph book, a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark
```

`employee-b-movie-star.png`

```
portrait of a dazzling film legend in an evening gown under a spotlight amid popping flashbulbs, a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, commanding boardroom presence, radiating wealth and authority, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, plain cream backdrop, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:5 --no text, lettering, words, numbers, logo, watermark, young face, teenager
```

## Part 2: milestones

Every milestone, base game and Ketchup. Each one is the first time something happens, celebrated like an advertisement.

### Milestones

Aspect ratio 4:3. Save as `milestone-NAME.png` (JPG and WebP also work).

Each milestone is the first time something happens. The picture is that moment, celebrated like an advertisement.

Batch prompts:

```
{a sign painter on a ladder finishing a huge roadside billboard of a smiling family and a burger, a beaming trainee having a gold star pinned to her apron by an instructor, three new hires in paper hats lined up shaking hands with a manager, a family gazing hungrily at a giant burger poster in a shop window, children pressing their noses to a shop window with a poster of a steaming pizza, a couple at a soda fountain sharing a soda with two straws beneath a poster of fizzing bottles, a delivery lad on a bicycle with a basket full of bottles waving as he rides past, a shopkeeper proudly holding up the first banknote he has earned beside his cash register, a delighted tycoon fanning out a thick wad of banknotes beside an open safe, the very first burger on a plate under a spotlight while the cook applauds}, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

```
{a pizza sliding out of a brick oven on a wooden peel while two cooks cheer, a waitress tucking a generous tip into her apron pocket as a smiling customer leaves, a gleaming chrome chest freezer opened with frosty air spilling out packed with burgers and bottles, a pair of scissors cutting a big red price tag in half above a crowd of delighted shoppers, a striped drinks cart rattling down a sunny street while its vendor rings the bell, a propeller plane towing a long blank banner over a crowded beach, a family gathered around a big wooden console radio listening intently, a line of staff collecting pay envelopes at a cashier window}, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`milestone-first-billboard.png`

```
a sign painter on a ladder finishing a huge roadside billboard of a smiling family and a burger, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-train.png`

```
a beaming trainee having a gold star pinned to her apron by an instructor, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-hire-3.png`

```
three new hires in paper hats lined up shaking hands with a manager, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-burger-marketed.png`

```
a family gazing hungrily at a giant burger poster in a shop window, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-pizza-marketed.png`

```
children pressing their noses to a shop window with a poster of a steaming pizza, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-drink-marketed.png`

```
a couple at a soda fountain sharing a soda with two straws beneath a poster of fizzing bottles, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-errand-boy.png`

```
a delivery lad on a bicycle with a basket full of bottles waving as he rides past, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-have-20.png`

```
a shopkeeper proudly holding up the first banknote he has earned beside his cash register, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-have-100.png`

```
a delighted tycoon fanning out a thick wad of banknotes beside an open safe, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-burger-produced.png`

```
the very first burger on a plate under a spotlight while the cook applauds, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-pizza-produced.png`

```
a pizza sliding out of a brick oven on a wooden peel while two cooks cheer, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-waitress.png`

```
a waitress tucking a generous tip into her apron pocket as a smiling customer leaves, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-throw-away.png`

```
a gleaming chrome chest freezer opened with frosty air spilling out, packed with burgers and bottles, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-lower-prices.png`

```
a pair of scissors cutting a big red price tag in half above a crowd of delighted shoppers, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-cart-operator.png`

```
a striped drinks cart rattling down a sunny street while its vendor rings the bell, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-airplane.png`

```
a propeller plane towing a long blank banner over a crowded beach, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-radio.png`

```
a family gathered around a big wooden console radio, listening intently, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-to-pay-20-salaries.png`

```
a line of staff collecting pay envelopes at a cashier window, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

### Ketchup: new milestones

Aspect ratio 4:3. Save as `milestone-NAME.png` (JPG and WebP also work).

The New Milestones module replaces the base milestones with these (the base Airplane one stays). Verify the list against the engine when it lands.

Batch prompts:

```
{an ad agency team clinking coffee cups around a layout table, a young assistant pasting a poster onto a wooden fence, a campaign manager pinning sketches to a corkboard as colleagues look on, a brand manager pulling a cloth off a new burger box design, a brand director cutting a ribbon at a product launch party, a hand passing a wrapped burger across a counter to a happy customer, a delivery lad handing a pizza box to a family at their front door, a grand opening with bunting and a ribbon cutting in front of a new drive-in restaurant, a waitress on roller skates delivering a tray to a convertible at a drive-in, children crowding around a vendor's drinks cart buying sodas}, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

```
{a tall glass of iced lemonade handed to a hot and grateful mailman, a frosty mug of beer sliding along a bar to a cheerful customer, a bottle of cola popped open with fizz spraying out, a recruiter handing a pen to an eager applicant across a desk, a trainer showing a nervous young cook how to flip a patty, bargain hunters rushing through the doors of a restaurant, a family carrying moving boxes up the path to a brand new suburban house with a picket fence}, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`milestone-first-marketeer-used.png`

```
an ad agency team clinking coffee cups around a layout table, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-marketing-trainee-used.png`

```
a young assistant pasting a poster onto a wooden fence, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-campaign-manager-used.png`

```
a campaign manager pinning sketches to a corkboard as colleagues look on, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-brand-manager-used.png`

```
a brand manager pulling a cloth off a new burger box design, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-brand-director-used.png`

```
a brand director cutting a ribbon at a product launch party, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-burger-sold.png`

```
a hand passing a wrapped burger across a counter to a happy customer, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-pizza-sold.png`

```
a delivery lad handing a pizza box to a family at their front door, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-new-restaurant.png`

```
a grand opening with bunting and a ribbon cutting in front of a new drive-in restaurant, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-waitress-used.png`

```
a waitress on roller skates delivering a tray to a convertible at a drive-in, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-cart-operator-used.png`

```
children crowding around a vendor's drinks cart buying sodas, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-lemonade-sold.png`

```
a tall glass of iced lemonade handed to a hot and grateful mailman, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-beer-sold.png`

```
a frosty mug of beer sliding along a bar to a cheerful customer, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-soda-sold.png`

```
a bottle of cola popped open with fizz spraying out, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-recruiting-girl-used.png`

```
a recruiter handing a pen to an eager applicant across a desk, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-trainer-used.png`

```
a trainer showing a nervous young cook how to flip a patty, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-discount-manager-used.png`

```
bargain hunters rushing through the doors of a restaurant, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-house-built.png`

```
a family carrying moving boxes up the path to a brand new suburban house with a picket fence, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

### Ketchup: module milestones

Aspect ratio 4:3. Save as `milestone-NAME.png` (JPG and WebP also work).

Kept alongside either milestone set when their modules are in play.

Batch prompt:

```
{a ketchup bottle squeezed with a big red splat across a rival's burger, a steaming diner mug of coffee pushed across a counter at dawn, a farmer on a tractor looking up at a huge billboard beside a country highway, a lobbyist and a city official cutting the ribbon on a freshly paved road}, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`milestone-ketchup.png`

```
a ketchup bottle squeezed with a big red splat across a rival's burger, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-coffee-sold.png`

```
a steaming diner mug of coffee pushed across a counter at dawn, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-rural-marketeer-used.png`

```
a farmer on a tractor looking up at a huge billboard beside a country highway, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`milestone-first-lobbyist-used.png`

```
a lobbyist and a city official cutting the ribbon on a freshly paved road, a proud first-time moment, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

## Part 3: the map

Road squares and seamless ground (Midjourney --tile), and the cut-outs that stand on them: houses, gardens, drink sources, restaurants and campaigns.

### Roads

Aspect ratio 1:1. Save as `road-NAME.png` (JPG and WebP also work).

One square of the city grid each. The game turns them to fit, so keep each road centred and meeting the edges squarely. Lobbyists lay these too.

Batch prompt:

```
top-down view of {a single city road square one straight asphalt road running top to bottom through the middle edge to edge cream sidewalks on both sides lawn beyond, a single city road square an asphalt road entering from the bottom edge and turning to leave by the right edge cream sidewalks lawn beyond, a single city road square asphalt roads meeting in a T junction entering from the left right and bottom edges cream sidewalks lawn beyond, a single city road square two asphalt roads crossing at a four-way intersection cream sidewalks at the corners, a single city road square an asphalt road entering from the bottom edge and ending in a rounded cul-de-sac cream sidewalks lawn beyond}, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`road-straight.png`

```
top-down view of a single city road square, one straight asphalt road running top to bottom through the middle edge to edge, cream sidewalks on both sides, lawn beyond, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`road-corner.png`

```
top-down view of a single city road square, an asphalt road entering from the bottom edge and turning to leave by the right edge, cream sidewalks, lawn beyond, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`road-tee.png`

```
top-down view of a single city road square, asphalt roads meeting in a T junction, entering from the left, right and bottom edges, cream sidewalks, lawn beyond, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`road-cross.png`

```
top-down view of a single city road square, two asphalt roads crossing at a four-way intersection, cream sidewalks at the corners, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`road-end.png`

```
top-down view of a single city road square, an asphalt road entering from the bottom edge and ending in a rounded cul-de-sac, cream sidewalks, lawn beyond, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

### Ground

Aspect ratio 1:1. Save as `ground-NAME.png` (JPG and WebP also work).

Seamless ground under everything that is not road. Park and Rural are the Ketchup Lobbyists and Rural Marketeers tiles.

Batch prompt:

```
top-down view of {neat suburban lawn with a few shrubs, neat suburban lawn with a flower border, an empty city lot of packed earth and patchy grass, cream concrete pavement slabs, a small city park with lawns paths trees and a round fountain, patchwork farm fields with a red barn and a dirt track}, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --tile --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`ground-lawn-1.png`

```
top-down view of neat suburban lawn with a few shrubs, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --tile --no text, lettering, words, numbers, logo, watermark
```

`ground-lawn-2.png`

```
top-down view of neat suburban lawn with a flower border, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --tile --no text, lettering, words, numbers, logo, watermark
```

`ground-lot.png`

```
top-down view of an empty city lot of packed earth and patchy grass, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --tile --no text, lettering, words, numbers, logo, watermark
```

`ground-pavement.png`

```
top-down view of cream concrete pavement slabs, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --tile --no text, lettering, words, numbers, logo, watermark
```

`ground-park.png`

```
top-down view of a small city park with lawns, paths, trees and a round fountain, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --tile --no text, lettering, words, numbers, logo, watermark
```

`ground-rural.png`

```
top-down view of patchwork farm fields with a red barn and a dirt track, flat map illustration, seen straight from above, fills the whole frame edge to edge, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --tile --no text, lettering, words, numbers, logo, watermark
```

### Houses and gardens

Aspect ratio 1:1. Save as `house-NAME.png` (JPG and WebP also work).

Cut-outs that stand on the ground (the build lifts them off white). The game mixes houses 1-6 and writes the house number itself. The apartments are the Ketchup New Districts buildings.

Batch prompt:

```
{a small pastel-blue suburban bungalow with a pitched roof, a mint-green ranch house with a carport, a pale yellow two-storey house with a porch, a coral-pink split-level house with a picture window, a cream cottage with red shutters and a chimney, a teal ranch house with a stone chimney, a back garden with a lawn a swing set and a little picket fence, a back garden with a kidney-shaped swimming pool and sun loungers, a jaunty three-storey mid-century apartment block with balconies and a flat roof, a narrow tall apartment block with a round turret slightly odd and charming}, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`house-1.png`

```
a small pastel-blue suburban bungalow with a pitched roof, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-2.png`

```
a mint-green ranch house with a carport, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-3.png`

```
a pale yellow two-storey house with a porch, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-4.png`

```
a coral-pink split-level house with a picture window, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-5.png`

```
a cream cottage with red shutters and a chimney, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-6.png`

```
a teal ranch house with a stone chimney, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-garden-1.png`

```
a back garden with a lawn, a swing set and a little picket fence, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-garden-2.png`

```
a back garden with a kidney-shaped swimming pool and sun loungers, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-apartment-1.png`

```
a jaunty three-storey mid-century apartment block with balconies and a flat roof, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`house-apartment-2.png`

```
a narrow tall apartment block with a round turret, slightly odd and charming, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

### Drink sources

Aspect ratio 1:1. Save as `drinks-NAME.png` (JPG and WebP also work).

Batch prompt:

```
{a small cola bottling plant with a tall chimney and stacked crates, a lemon grove with a striped lemonade stand, a small red-brick brewery with copper kettles and barrels}, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`drinks-soda.png`

```
a small cola bottling plant with a tall chimney and stacked crates, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`drinks-lemonade.png`

```
a lemon grove with a striped lemonade stand, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`drinks-beer.png`

```
a small red-brick brewery with copper kettles and barrels, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

### Restaurants

Aspect ratio 1:1. Save as `restaurant-NAME.png` (JPG and WebP also work).

One per chain (colours are placeholders until the UI picks the player colours; the sixth is for the Ketchup 6-player chain), the Coming Soon state, and the Ketchup coffee shop.

Batch prompt:

```
{a gleaming mid-century drive-in restaurant with a swooping roof tomato-red trim and a tall blank sign, a boxy roadside burger stand with mustard-yellow walls a striped awning and a tall blank sign, a round chrome diner with a sky-blue band and a tall blank sign, a pizza parlour with green and white awnings and a tall blank sign, a futuristic space-age diner with a purple boomerang roof and a tall blank sign, a hut-shaped tiki snack bar with orange trim and a tall blank sign, a restaurant under construction with timber scaffolding a cement mixer and a blank sign, a tiny coffee kiosk with a big cup on its roof}, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`restaurant-red.png`

```
a gleaming mid-century drive-in restaurant with a swooping roof, tomato-red trim and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-yellow.png`

```
a boxy roadside burger stand with mustard-yellow walls, a striped awning and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-blue.png`

```
a round chrome diner with a sky-blue band and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-green.png`

```
a pizza parlour with green and white awnings and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-purple.png`

```
a futuristic space-age diner with a purple boomerang roof and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-orange.png`

```
a hut-shaped tiki snack bar with orange trim and a tall blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-coming-soon.png`

```
a restaurant under construction with timber scaffolding, a cement mixer and a blank sign, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`restaurant-coffee-shop.png`

```
a tiny coffee kiosk with a big cup on its roof, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

### Marketing and map markers

Aspect ratio 1:1. Save as `marketing-NAME.png` (JPG and WebP also work).

Campaign tiles stand on the map; Giant Billboard, Gourmet Guide and Freeway are Ketchup (Rural Marketeers, Food Critics).

Batch prompt:

```
{a roadside billboard on wooden legs with a blank cream face, a suburban mailbox on a post stuffed with colourful flyers, a propeller plane towing a long blank banner, a radio broadcast tower with a little station hut and rings of signal, an enormous highway billboard on steel scaffolding with a blank face and floodlights, a fat red restaurant guidebook with a silk bookmark, a curving freeway off-ramp with a green overhead sign that is blank, a striped wooden road barrier with an orange warning lamp}, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`marketing-billboard.png`

```
a roadside billboard on wooden legs with a blank cream face, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-mailbox.png`

```
a suburban mailbox on a post stuffed with colourful flyers, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-airplane.png`

```
a propeller plane towing a long blank banner, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-radio.png`

```
a radio broadcast tower with a little station hut and rings of signal, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-giant-billboard.png`

```
an enormous highway billboard on steel scaffolding with a blank face and floodlights, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-gourmet-guide.png`

```
a fat red restaurant guidebook with a silk bookmark, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-freeway.png`

```
a curving freeway off-ramp with a green overhead sign that is blank, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

`marketing-roadworks.png`

```
a striped wooden road barrier with an orange warning lamp, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 1:1 --no text, lettering, words, numbers, logo, watermark
```

## Part 4: cards, phases and screens

Card backs, bank reserve cards, a scene for each phase and the big backdrops.

### Card backs

Aspect ratio 5:7. Save as `back-NAME.png` (JPG and WebP also work).

Upright card backs.

Batch prompt:

```
a playing card back: {a repeating pattern of tiny chef hats spatulas and stars, a repeating pattern of tiny trophies and ribbons, a repeating guilloche banknote pattern with a central rosette}, mid-century modern printed pattern, flat screen-printed colour, limited palette of tomato red, mustard yellow, teal and cream --ar 5:7 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`back-employee.png`

```
a playing card back: a repeating pattern of tiny chef hats, spatulas and stars, mid-century modern printed pattern, flat screen-printed colour, limited palette of tomato red, mustard yellow, teal and cream --ar 5:7 --no text, lettering, words, numbers, logo, watermark
```

`back-milestone.png`

```
a playing card back: a repeating pattern of tiny trophies and ribbons, mid-century modern printed pattern, flat screen-printed colour, limited palette of tomato red, mustard yellow, teal and cream --ar 5:7 --no text, lettering, words, numbers, logo, watermark
```

`back-bank-reserve.png`

```
a playing card back: a repeating guilloche banknote pattern with a central rosette, mid-century modern printed pattern, flat screen-printed colour, limited palette of tomato red, mustard yellow, teal and cream --ar 5:7 --no text, lettering, words, numbers, logo, watermark
```

### Bank reserve cards

Aspect ratio 4:3. Save as `bank-NAME.png` (JPG and WebP also work).

Each player secretly picks one. Reserve Prices is the Ketchup module card.

Batch prompt:

```
{a small steel cash box on a desk its lid ajar, a heavy black safe with brass dials, a grand bank vault door swung open onto stacked banknotes, a banker in a green eyeshade studying a ledger by lamplight}, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`bank-reserve-100.png`

```
a small steel cash box on a desk, its lid ajar, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`bank-reserve-200.png`

```
a heavy black safe with brass dials, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`bank-reserve-300.png`

```
a grand bank vault door swung open onto stacked banknotes, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

`bank-reserve-prices.png`

```
a banker in a green eyeshade studying a ledger by lamplight, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 4:3 --no text, lettering, words, numbers, logo, watermark
```

### Phases

Aspect ratio 16:9. Save as `phase-NAME.png` (JPG and WebP also work).

Shown at the head of each phase and in the phase bar.

Batch prompt:

```
{a manager shuffling staff name cards on a big wooden org board, business rivals in suits jostling to be first through a revolving door, a busy fast-food kitchen at full tilt cooks cashiers and delivery lads all working, families streaming out of their houses at dusk toward glowing drive-in restaurants, a long queue of staff at a pay window envelopes in hand, billboards a banner plane and a radio tower over a suburb people looking up hungrily, a janitor sweeping a closed diner at night chairs stacked on tables}, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`phase-restructuring.png`

```
a manager shuffling staff name cards on a big wooden org board, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-order-of-business.png`

```
business rivals in suits jostling to be first through a revolving door, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-working-9-to-5.png`

```
a busy fast-food kitchen at full tilt, cooks, cashiers and delivery lads all working, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-dinnertime.png`

```
families streaming out of their houses at dusk toward glowing drive-in restaurants, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-payday.png`

```
a long queue of staff at a pay window, envelopes in hand, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-marketing-campaigns.png`

```
billboards, a banner plane and a radio tower over a suburb, people looking up hungrily, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`phase-cleanup.png`

```
a janitor sweeping a closed diner at night, chairs stacked on tables, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

### Screens

Aspect ratio 16:9. Save as `screen-NAME.png` (JPG and WebP also work).

Wide backdrops: the first screen, the table the game sits on, the bank breaking and the end of the game.

Batch prompt:

```
{a sweeping view of a booming 1950s suburb seen from a hill drive-ins billboards and highways under a bright sky, an executive's polished walnut desk seen from above with a blotter a coffee cup and a telephone room in the middle, a bank clerk staring at an empty vault as banknotes flutter out of the door, a triumphant tycoon on a skyscraper terrace above the city at sunset champagne in hand}, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

Single prompts:

`screen-title.png`

```
a sweeping view of a booming 1950s suburb seen from a hill, drive-ins, billboards and highways under a bright sky, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`screen-table.png`

```
an executive's polished walnut desk seen from above with a blotter, a coffee cup and a telephone, room in the middle, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`screen-bank-break.png`

```
a bank clerk staring at an empty vault as banknotes flutter out of the door, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

`screen-victory.png`

```
a triumphant tycoon on a skyscraper terrace above the city at sunset, champagne in hand, wide scene, small-town America in the 1950s, 1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style --ar 16:9 --no text, lettering, words, numbers, logo, watermark
```

## Part 5: icons (ComfyUI)

The small things, made locally in ComfyUI with SDXL. Run them all with scripts/art/comfy_batch.py on the PC with ComfyUI, or copy one prompt at a time. Settings: SDXL base 1.0, 1024 x 1024, 30 steps, CFG 6.5, dpmpp_2m karras, four seeds each; pick the best. Negative prompt for all of them: text, letters, numbers, words, watermark, signature, photo, photorealistic, 3d render, gradient background, drop shadow, frame, border, multiple objects, cluttered, busy background.

### Food and drink

Aspect ratio 1:1. Save as `food-NAME.png` (JPG and WebP also work).

Goods in stock, on houses as demand and on campaigns. Each must read at the size of a letter.

Single prompts:

`food-burger.png`

```
a single cheeseburger, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`food-pizza.png`

```
a single whole pizza, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`food-soda.png`

```
a single curvy glass cola bottle, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`food-lemonade.png`

```
a single glass of lemonade with a lemon slice, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`food-beer.png`

```
a single frothy beer mug, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`food-kimchi.png`

```
a single small bowl of red kimchi, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`food-sushi.png`

```
a single pair of salmon nigiri, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`food-noodles.png`

```
a single bowl of noodles with chopsticks, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`food-coffee.png`

```
a single steaming diner coffee mug, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

### Job families

Aspect ratio 1:1. Save as `family-NAME.png` (JPG and WebP also work).

The emblem on each employee card's frame, by the family it belongs to.

Single prompts:

`family-management.png`

```
a single necktie, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-kitchen.png`

```
a single chef hat, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-drinks.png`

```
a single crate of bottles, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-marketing.png`

```
a single megaphone, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-recruiting.png`

```
a single handshake, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-training.png`

```
a single graduation cap, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-pricing.png`

```
a single price tag, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-growth.png`

```
a single little house with a plus sign, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-service.png`

```
a single serving tray, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-ceo.png`

```
a single top hat, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-coffee.png`

```
a single espresso cup, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-lobbying.png`

```
a single fedora hat, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`family-star.png`

```
a single movie camera, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

### Game symbols

Aspect ratio 1:1. Save as `icon-NAME.png` (JPG and WebP also work).

Small symbols beside numbers and in tips.

Single prompts:

`icon-cash.png`

```
a single stack of green banknotes, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-salary.png`

```
a single pay envelope, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-hire.png`

```
a single open door, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-train.png`

```
a single stack of books with an arrow up, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-range-road.png`

```
a single road signpost, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-range-air.png`

```
a single small airship, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-house.png`

```
a single small suburban house, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-garden.png`

```
a single potted flower, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-demand.png`

```
a single speech bubble, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-turn-order.png`

```
a single ladder, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-busy.png`

```
a single hourglass, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-freezer.png`

```
a single chest freezer, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-bank.png`

```
a single bank building with columns, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-milestone.png`

```
a single trophy, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-ceo-slots.png`

```
a single three empty chairs, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-unit-price.png`

```
a single price tag, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-distance.png`

```
a single footprints, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-entrance.png`

```
a single door with an arrow, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-eternal.png`

```
a single infinity ribbon, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`icon-drive-in.png`

```
a single convertible car, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

### Phase symbols

Aspect ratio 1:1. Save as `phase-icon-NAME.png` (JPG and WebP also work).

The steps of the phase bar.

Single prompts:

`phase-icon-restructuring.png`

```
a single organisation chart, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`phase-icon-order-of-business.png`

```
a single numbered podium, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`phase-icon-working-9-to-5.png`

```
a single punch clock, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`phase-icon-dinnertime.png`

```
a single knife and fork, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`phase-icon-payday.png`

```
a single pay envelope with coins, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`phase-icon-marketing-campaigns.png`

```
a single billboard, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`phase-icon-cleanup.png`

```
a single broom, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

### Markers and emblems

Aspect ratio 1:1. Save as `marker-NAME.png` (JPG and WebP also work).

Ketchup Hard Choices and New Milestones markers, the busy chip and the banknote (the game writes the numbers), and an emblem for each chain.

Single prompts:

`marker-milestone-depletion.png`

```
a single red cross stamp, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`marker-remove-after-turn-2.png`

```
a single tear-off calendar page, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`marker-busy-chip.png`

```
a single round poker chip, plain face, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`marker-banknote.png`

```
a single banknote with a plain oval in the middle, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`marker-chain-red.png`

```
a single round red diner emblem with a star, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`marker-chain-yellow.png`

```
a single round yellow emblem with a burger, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`marker-chain-blue.png`

```
a single round blue emblem with a rocket, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`marker-chain-green.png`

```
a single round green emblem with a slice of pizza, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`marker-chain-purple.png`

```
a single round purple emblem with a crescent moon, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```

`marker-chain-orange.png`

```
a single round orange emblem with a palm tree, flat mid-century advertising icon, bold simple silhouette, thick clean outline, screen-printed flat colour, limited palette of tomato red, mustard yellow, teal and cream, centred, isolated on a plain white background
```
