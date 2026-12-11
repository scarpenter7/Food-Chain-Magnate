#!/usr/bin/env python3
"""
Writes the art prompt list for Food Chain Magnate:

- docs/art-prompts.md     every picture the game can use, with its file name and a prompt
- docs/art-prompts.html   the same list as a page with a Copy button on every prompt (prompts-page.html is its frame)
- docs/comfy-prompts.json the ComfyUI part as data, for scripts/art/comfy_batch.py to run on Sam's PC

Two tools, as Sam chose (2026-12-09): Midjourney for the illustrations (people, scenes, map pieces, cards, screens)
and ComfyUI (SDXL, run locally) for the icons and small designs. Everything is painted; nothing is left as a drawn SVG.
Scope: the base game and every module of The Ketchup Mechanism & Other Ideas.

Art direction: 1950s-60s American magazine advertising illustration. The published game has its own retro ad art:
we do not copy, trace or reference it. Our characters, chains and scenes are our own.

Rules carried over from Mage Knight that Sam asked for there:
- a weaker thing looks less capable than a stronger one: a trainee looks green, a top executive looks like a tycoon
- one style line on every prompt, so the set matches; a style reference (--sref) can be added on the page
- the tools of the job are in view (a spatula, a clipboard, a crate of bottles), as the weapons were
- objects are a believable size; no stray lettering

When the engine lands, check_engine() below compares this list with the engine's own employee and milestone ids.
"""
import json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')

# ------------------------------------------------------------------ the shared look

STYLE = ('1950s American magazine advertising illustration, gouache and ink, flat screen-printed colour, subtle halftone texture, '
         'clean confident linework, cheerful optimistic mood, limited palette of tomato red, mustard yellow, teal and cream, cohesive art style')
# Card backs are a repeating pattern, not a picture: a plainer line keeps them from becoming scenes.
PATTERN = 'mid-century modern printed pattern, flat screen-printed colour, limited palette of tomato red, mustard yellow, teal and cream'
# Ad art invites headlines, price cards and logos. Nothing in the game's pictures should carry writing:
# names, prices and numbers are drawn by the game on top.
NO_TEXT = ['text', 'lettering', 'words', 'numbers', 'logo', 'watermark']

# ComfyUI (SDXL) prompts for the icons. White backdrop so scripts/art/cutout.py can lift each one off.
# First ComfyUI run (2026-12-09): the look was right, but many came back on cream or coloured panels, patterns or frames,
# and 'nigiri' became a wallpaper of fish. So: one object on pure white with wide margins, and no backdrop of any kind.
# Second run: 'sticker' gave die-cut borders and badges, and 'diner' put a label on the mug; both are gone.
# Third run (all 59): abstract symbols misfired (a 'cross stamp' became a first-aid kit, 'price tag' a labelled jar, 'footprints' shoes)
# and objects that live outdoors came with whole landscapes. Those subjects are now plain physical objects, and scenery is negative.
COMFY_STYLE = ('flat mid-century advertising spot illustration icon, one bold simple object, thick clean outline, screen-printed flat colour, '
               'limited palette of tomato red, mustard yellow, teal and cream, centred with wide empty margins, isolated on a pure white background')
COMFY_NEGATIVE = ('text, letters, numbers, words, watermark, signature, photo, photorealistic, 3d render, gradient background, '
                  'drop shadow, frame, border, multiple objects, cluttered, busy background, pattern, repeating pattern, wallpaper, '
                  'coloured background, background panel, square backdrop, vignette, texture background, sticker, die-cut border, badge, label, '
                  'packaging, brand name, photo background, landscape, scenery, sky, street, room interior')
COMFY_SETTINGS = {'checkpoint': 'sd_xl_base_1.0.safetensors', 'width': 1024, 'height': 1024, 'steps': 30, 'cfg': 6.5,
                  'sampler': 'dpmpp_2m', 'scheduler': 'karras', 'seeds': 4}

# ------------------------------------------------------------------ frames

PORTRAIT = ('portrait of {}, seen from the waist up with both hands in view, head near the top of the frame, facing the viewer, '
            'plain cream backdrop')
# Employees are painted by how far up their career path they are, as Mage Knight's enemies were by Fame.
# Sam (2026-12-09): the stronger an employee is in the game, the older and more executive they look; the low rungs the opposite.
# Age and bearing come from the rung; what they wear and hold comes from the subject.
RUNG = {
    1: 'a fresh-faced teenager of about seventeen, a raw beginner, cheap ill-fitting clothes, gangly awkward posture, nervous eager grin, no authority at all',
    2: 'a young adult in their mid twenties, capable and practised, neat pressed work clothes, easy confident smile',
    3: 'a seasoned professional in their forties, greying at the temples, well-tailored clothes, self-assured senior manager bearing',
    4: 'a powerful senior executive in their late fifties, silver hair, lined distinguished face, immaculate expensive tailoring, gold cufflinks, '
       'commanding boardroom presence, radiating wealth and authority',
}
# Kept out of each rung, so a beginner never looks senior and an executive never looks junior.
RUNG_NO = {1: ['grey hair', 'wrinkles', 'beard', 'tailored suit'], 2: ['grey hair'], 4: ['young face', 'teenager']}
RUNG_OF = {}
MOMENT = '{}, a proud first-time moment, small-town America in the 1950s'
SCENE = '{}, wide scene, small-town America in the 1950s'
CUTOUT = '{}, seen from above at a three-quarter angle, a single object alone on a plain white background, soft shadow beneath'
TOPDOWN = 'top-down view of {}, flat map illustration, seen straight from above, fills the whole frame edge to edge'
# A material seen from far above: an even texture with no single subject, horizon, edge or centre, so it can repeat.
GROUND = 'seamless texture of {}, seen straight down from high above, even all over with no focal point, no horizon, no border, flat map illustration'

# Section: (name, group, aspect ratio, frame, {id: subject}, note, extra Midjourney parameters)
# An id is what the engine will call the thing: kebab-case of its name in the rules.

# ------------------------------------------------------------------ part 1: people

def staff(entries):
    """{id: (rung, subject)} -> {id: subject with the rung's look}"""
    RUNG_OF.update({k: r for k, (r, _) in entries.items()})
    return {k: f'{s}, {RUNG[r]}' for k, (r, s) in entries.items()}

EMPLOYEES = [
    ('Management', 'employee', '4:5', PORTRAIT, staff({
        'ceo': (4, 'a beaming company founder in a sharp charcoal suit holding a hamburger aloft like a trophy, one hand on his hip'),
        'management-trainee': (1, 'a young man in an oversized grey suit and skinny tie clutching a clipboard'),
        'junior-vice-president': (2, 'a young executive in a navy suit holding a leather briefcase and a memo'),
        'vice-president': (3, 'a middle-aged executive in a pinstripe suit tapping an organisation chart with a pencil'),
        'senior-vice-president': (4, 'a silver-templed executive in a double-breasted suit at a desk with three telephones'),
        'executive-vice-president': (4, 'a distinguished executive in a three-piece suit with a pocket square before a window onto a city skyline'),
    }), 'The CEO and the managers who widen the company. The higher the title, the older and grander the person.'),
    ('Kitchen', 'employee', '4:5', PORTRAIT, staff({
        'kitchen-trainee': (1, 'a teenage kitchen hand in a paper hat and apron holding a spatula awkwardly'),
        'burger-cook': (2, 'a short-order cook in a white apron flipping a burger patty with a spatula'),
        'burger-chef': (3, 'a proud burger chef in a tall white toque holding a tray stacked high with burgers'),
        'pizza-cook': (2, 'a pizza cook in a white apron tossing a disc of dough into the air'),
        'pizza-chef': (3, 'a proud moustached pizza chef in a tall white toque holding a large pizza on a wooden peel'),
    }), 'Cooks make the food. A trainee makes one; a chef makes eight and looks it.'),
    ('Drinks buyers', 'employee', '4:5', PORTRAIT, staff({
        'errand-boy': (1, 'a freckled delivery lad in a flat cap carrying a wooden crate of soda bottles'),
        'cart-operator': (2, 'a street vendor in a striped jacket pushing a drinks cart loaded with bottles'),
        'truck-driver': (3, 'a delivery driver in a peaked cap leaning on the door of a rounded delivery truck stacked with crates'),
        'zeppelin-pilot': (4, 'a silver-haired airship commodore in a gold-braided captain\'s uniform at the window of an airship gondola with crates of bottles beside him'),
    }), 'They fetch drinks from the sources on the map. Each rung reaches further, so each looks more far-travelled.'),
    ('Marketing', 'employee', '4:5', PORTRAIT, staff({
        'marketing-trainee': (1, 'a young assistant in a cardigan carrying a rolled-up poster and a paste bucket'),
        'campaign-manager': (2, 'an ad man in shirtsleeves with a pencil behind his ear holding up a poster sketch'),
        'brand-manager': (3, 'an advertising executive in a smart suit presenting a storyboard on an easel'),
        'brand-director': (4, 'a glamorous advertising director in a sharp suit holding a cocktail before a wall of framed advertisements'),
    }), 'They place billboards, mailers, airplanes and radio campaigns.'),
    ('Recruiting and training', 'employee', '4:5', PORTRAIT, staff({
        'recruiting-girl': (1, 'a cheerful young recruiter in a cardigan holding a stack of application forms'),
        'recruiting-manager': (2, 'a personnel manager in a blouse and blazer shaking hands with a new hire across a desk'),
        'hr-director': (4, 'an imposing personnel director in a tailored suit beside a wall of filing cabinets'),
        'trainer': (1, 'a young instructor fresh out of training with a wooden pointer at a blackboard chalked with a diagram of a burger'),
        'coach': (2, 'a brisk coach in a sweater vest with a whistle and a stopwatch'),
        'guru': (4, 'a serene business guru in an expensive suit sitting cross-legged on a boardroom table, eyes closed, one hand raised'),
    })),
    ('Pricing and money', 'employee', '4:5', PORTRAIT, staff({
        'pricing-manager': (2, 'a clerk in sleeve garters holding up a red price tag and a pencil'),
        'discount-manager': (3, 'a sharp sales manager in a smart skirt suit snipping a coupon with big scissors, a red sale tag pinned to her lapel'),
        'luxuries-manager': (3, 'an elegant head waiter in a tuxedo presenting a silver cloche'),
        'cfo': (4, 'a sharp financial officer in a pinstripe suit beside an adding machine and neat stacks of banknotes'),
    })),
    ('Growth and service', 'employee', '4:5', PORTRAIT, staff({
        'new-business-developer': (2, 'a builder in a hard hat holding rolled blueprints in front of a newly built suburban house'),
        'local-manager': (2, 'a store manager in a short-sleeved shirt and tie holding up a shop key in front of a new restaurant'),
        'regional-manager': (4, 'a regional director in a fine suit pointing at a wall map pinned with little flags, car keys in his other hand'),
        'waitress': (1, 'a waitress on roller skates balancing a tray of burgers and sodas'),
    })),
    ('Ketchup: new food', 'employee', '4:5', PORTRAIT, staff({
        'fry-chef': (3, 'a veteran fry chef lifting a wire basket of golden french fries out of a fryer'),
        'kimchi-master': (3, 'a master cook in a white jacket holding up a large earthenware jar of kimchi'),
        'sushi-cook': (2, 'a cook in a white headband slicing fish on a wooden board'),
        'sushi-chef': (3, 'a sushi master in crisp whites presenting a wooden platter of nigiri'),
        'noodle-cook': (2, 'a cook lifting noodles from a steaming pot with a wire strainer'),
        'noodle-chef': (3, 'a noodle master stretching long hand-pulled noodles between outstretched arms'),
        'barista-trainee': (1, 'a young counter hand in an apron holding a glass coffee pot'),
        'barista': (2, 'a barista pouring coffee from a pot into a thick diner mug'),
        'lead-barista': (3, 'a smart head barista in a waistcoat behind a gleaming chrome espresso machine'),
    }), 'Ketchup modules: Fry Chefs, Kimchi, Sushi, Noodles, Coffee.'),
    ('Ketchup: new staff', 'employee', '4:5', PORTRAIT, staff({
        'night-shift-manager': (3, 'a manager in a cardigan with a flashlight and a ring of keys at night beneath the glow of a neon diner sign'),
        'mass-marketeer': (3, 'an announcer with a megaphone standing on a soapbox before a crowd'),
        'rural-marketeer': (3, 'a salesman in a straw hat leaning on a pickup truck by a farm fence with a rolled-up poster'),
        'gourmet-food-critic': (3, 'a stern food critic in a bow tie tasting from a fork, a notebook open beside his plate'),
        'lobbyist': (3, 'a smooth lobbyist in a fedora shaking hands with a city councilman on the steps of city hall, a rolled street plan under his arm'),
    }), 'Ketchup modules: Night Shift Managers, Mass Marketeers, Rural Marketeers, Gourmet Food Critics, Lobbyists.'),
    ('Ketchup: movie stars', 'employee', '4:5', PORTRAIT, staff({
        'd-movie-star': (2, 'a hopeful starlet in a modest dress holding out a signed headshot'),
        'c-movie-star': (3, 'a rising film star in a sequined dress signing an autograph book'),
        'b-movie-star': (4, 'a dazzling film legend in an evening gown under a spotlight amid popping flashbulbs'),
    }), 'Trained from Waitresses. The B star is the biggest draw, so the most glamorous.'),
]

# ------------------------------------------------------------------ part 2: milestones

MILESTONES = [
    ('Milestones', 'milestone', '4:3', MOMENT, {
        'first-billboard': 'a sign painter on a ladder finishing a huge roadside billboard of a smiling family and a burger',
        'first-to-train': 'a beaming trainee having a gold star pinned to her apron by an instructor',
        'first-to-hire-3': 'three new hires in paper hats lined up shaking hands with a manager',
        'first-burger-marketed': 'a family gazing hungrily at a giant burger poster in a shop window',
        'first-pizza-marketed': 'children pressing their noses to a shop window with a poster of a steaming pizza',
        'first-drink-marketed': 'a couple at a soda fountain sharing a soda with two straws beneath a poster of fizzing bottles',
        'first-errand-boy': 'a delivery lad on a bicycle with a basket full of bottles waving as he rides past',
        'first-to-have-20': 'a shopkeeper proudly holding up the first banknote he has earned beside his cash register',
        'first-to-have-100': 'a delighted tycoon fanning out a thick wad of banknotes beside an open safe',
        'first-burger-produced': 'the very first burger on a plate under a spotlight while the cook applauds',
        'first-pizza-produced': 'a pizza sliding out of a brick oven on a wooden peel while two cooks cheer',
        'first-waitress': 'a waitress tucking a generous tip into her apron pocket as a smiling customer leaves',
        'first-to-throw-away': 'a gleaming chrome chest freezer opened with frosty air spilling out, packed with burgers and bottles',
        'first-to-lower-prices': 'a pair of scissors cutting a big red price tag in half above a crowd of delighted shoppers',
        'first-cart-operator': 'a striped drinks cart rattling down a sunny street while its vendor rings the bell',
        'first-airplane': 'a propeller plane towing a long blank banner over a crowded beach',
        'first-radio': 'a family gathered around a big wooden console radio, listening intently',
        'first-to-pay-20-salaries': 'a line of staff collecting pay envelopes at a cashier window',
    }, 'Each milestone is the first time something happens. The picture is that moment, celebrated like an advertisement.'),
    ('Ketchup: new milestones', 'milestone', '4:3', MOMENT, {
        'first-marketeer-used': 'an ad agency team clinking coffee cups around a layout table',
        'first-marketing-trainee-used': 'a young assistant pasting a poster onto a wooden fence',
        'first-campaign-manager-used': 'a campaign manager pinning sketches to a corkboard as colleagues look on',
        'first-brand-manager-used': 'a brand manager pulling a cloth off a new burger box design',
        'first-brand-director-used': 'a brand director cutting a ribbon at a product launch party',
        'first-burger-sold': 'a hand passing a wrapped burger across a counter to a happy customer',
        'first-pizza-sold': 'a delivery lad handing a pizza box to a family at their front door',
        'first-new-restaurant': 'a grand opening with bunting and a ribbon cutting in front of a new drive-in restaurant',
        'first-waitress-used': 'a waitress on roller skates delivering a tray to a convertible at a drive-in',
        'first-cart-operator-used': 'children crowding around a vendor\'s drinks cart buying sodas',
        'first-lemonade-sold': 'a tall glass of iced lemonade handed to a hot and grateful mailman',
        'first-beer-sold': 'a frosty mug of beer sliding along a bar to a cheerful customer',
        'first-soda-sold': 'a bottle of cola popped open with fizz spraying out',
        'first-recruiting-girl-used': 'a recruiter handing a pen to an eager applicant across a desk',
        'first-trainer-used': 'a trainer showing a nervous young cook how to flip a patty',
        'first-discount-manager-used': 'bargain hunters rushing through the doors of a restaurant',
        'first-house-built': 'a family carrying moving boxes up the path to a brand new suburban house with a picket fence',
    }, 'The New Milestones module replaces the base milestones with these (the base Airplane one stays). Verify the list against the engine when it lands.'),
    ('Ketchup: module milestones', 'milestone', '4:3', MOMENT, {
        'ketchup': 'a ketchup bottle squeezed with a big red splat across a rival\'s burger',
        'first-coffee-sold': 'a steaming diner mug of coffee pushed across a counter at dawn',
        'first-rural-marketeer-used': 'a farmer on a tractor looking up at a huge billboard beside a country highway',
        'first-lobbyist-used': 'a lobbyist and a city official cutting the ribbon on a freshly paved road',
    }, 'Kept alongside either milestone set when their modules are in play.'),
]

# ------------------------------------------------------------------ part 3: the map

MAP = [
    ('Houses and gardens', 'house', '1:1', CUTOUT, {
        '1': 'a small pastel-blue suburban bungalow with a pitched roof',
        '2': 'a mint-green ranch house with a carport',
        '3': 'a pale yellow two-storey house with a porch',
        '4': 'a coral-pink split-level house with a picture window',
        '5': 'a cream cottage with red shutters and a chimney',
        '6': 'a teal ranch house with a stone chimney',
        'garden-1': 'a back garden with a lawn, a swing set and a little picket fence',
        'garden-2': 'a back garden with a kidney-shaped swimming pool and sun loungers',
        'apartment-1': 'a jaunty three-storey mid-century apartment block with balconies and a flat roof',
        'apartment-2': 'a narrow tall apartment block with a round turret, slightly odd and charming',
    }, 'Cut-outs that stand on the ground (the build lifts them off white). The game mixes houses 1-6 and writes the house number itself. The apartments are the Ketchup New Districts buildings.'),
    ('Drink sources', 'drinks', '1:1', CUTOUT, {
        'soda': 'a small cola bottling plant with a tall chimney and stacked crates',
        'lemonade': 'a lemon grove with a striped lemonade stand',
        'beer': 'a small red-brick brewery with copper kettles and barrels',
    }),
    ('Restaurants', 'restaurant', '1:1', CUTOUT, {
        'red': 'a gleaming mid-century drive-in restaurant with a swooping roof, tomato-red trim and a tall blank sign',
        'yellow': 'a boxy roadside burger stand with mustard-yellow walls, a striped awning and a tall blank sign',
        'blue': 'a round chrome diner with a sky-blue band and a tall blank sign',
        'green': 'a pizza parlour with green and white awnings and a tall blank sign',
        'purple': 'a futuristic space-age diner with a purple boomerang roof and a tall blank sign',
        'orange': 'a hut-shaped tiki snack bar with orange trim and a tall blank sign',
        'coming-soon': 'a restaurant under construction with timber scaffolding, a cement mixer and a blank sign',
        'coffee-shop': 'a tiny coffee kiosk with a big cup on its roof',
    }, 'One per chain (colours are placeholders until the UI picks the player colours; the sixth is for the Ketchup 6-player chain), the Coming Soon state, and the Ketchup coffee shop.'),
    ('Marketing and map markers', 'marketing', '1:1', CUTOUT, {
        'billboard': 'a roadside billboard on wooden legs with a blank cream face',
        'mailbox': 'a suburban mailbox on a post stuffed with colourful flyers',
        'airplane': 'a propeller plane towing a long blank banner',
        'radio': 'a radio broadcast tower with a little station hut and rings of signal',
        'giant-billboard': 'an enormous highway billboard on steel scaffolding with a blank face and floodlights',
        'gourmet-guide': 'a fat red restaurant guidebook with a silk bookmark',
        'freeway': 'a curving freeway off-ramp with a green overhead sign that is blank',
        'roadworks': 'a striped wooden road barrier with an orange warning lamp',
    }, 'Campaign tiles stand on the map; Giant Billboard, Gourmet Guide and Freeway are Ketchup (Rural Marketeers, Food Critics).'),
]

# ------------------------------------------------------------------ part 4: cards, phases and screens

SLOTS = [
    ('Card backs', 'back', '5:7', 'a playing card back: {}', {
        'employee': 'a repeating pattern of tiny chef hats, spatulas and stars',
        'milestone': 'a repeating pattern of tiny trophies and ribbons',
        'bank-reserve': 'a repeating guilloche banknote pattern with a central rosette',
    }, 'Upright card backs.'),
    ('Bank reserve cards', 'bank', '4:3', SCENE, {
        'reserve-100': 'a small steel cash box on a desk, its lid ajar',
        'reserve-200': 'a heavy black safe with brass dials',
        'reserve-300': 'a grand bank vault door swung open onto stacked banknotes',
        'reserve-prices': 'a banker in a green eyeshade studying a ledger by lamplight',
    }, 'Each player secretly picks one. Reserve Prices is the Ketchup module card.'),
    ('Phases', 'phase', '16:9', SCENE, {
        'restructuring': 'a manager shuffling staff name cards on a big wooden org board',
        'order-of-business': 'business rivals in suits jostling to be first through a revolving door',
        'working-9-to-5': 'a busy fast-food kitchen at full tilt, cooks, cashiers and delivery lads all working',
        'dinnertime': 'families streaming out of their houses at dusk toward glowing drive-in restaurants',
        'payday': 'a long queue of staff at a pay window, envelopes in hand',
        'marketing-campaigns': 'billboards, a banner plane and a radio tower over a suburb, people looking up hungrily',
        'cleanup': 'a janitor sweeping a closed diner at night, chairs stacked on tables',
    }, 'Shown at the head of each phase and in the phase bar.'),
    ('Screens', 'screen', '16:9', SCENE, {
        'title': 'a sweeping view of a booming 1950s suburb seen from a hill, drive-ins, billboards and highways under a bright sky',
        'table': 'an executive\'s polished walnut desk seen from above with a blotter, a coffee cup and a telephone, room in the middle',
        'bank-break': 'a bank clerk staring at an empty vault as banknotes flutter out of the door',
        'victory': 'a triumphant tycoon on a skyscraper terrace above the city at sunset, champagne in hand',
    }, 'Wide backdrops: the first screen, the table the game sits on, the bank breaking and the end of the game.'),
]

# ------------------------------------------------------------------ part 5: ComfyUI icons

ICON = 'a single {}'
# Sam (2026-12-09): every tile has to join its neighbours, and above all the roads must connect. So no square is painted
# on its own: the game draws the roads from the grid (scripts/art/city_map.py) and fills them, and the ground between,
# with these materials, each repeated across the whole map from one origin.
# Sam (2026-12-10): ComfyUI did the Mage Knight terrain much better, so the ground is painted there, the same way:
# SDXL base at 1024, soft ground seen from very high above, then made seamless with tileable(). (No 4x enlargement needed:
# one repeat covers only one to four squares here.) These prompts made the picks below on the first run.
GROUND_STYLE = ('seamless texture, seen straight down from very high above, soft painted gouache ground like a board game map tile, '
                'flat screen-printed colour, subtle halftone grain, even all over with no focal point, fills the whole frame edge to edge, '
                'mid-century illustration, muted palette')
GROUND_NEG = ('text, letters, numbers, watermark, horizon, sky, perspective, buildings, houses, cars, people, road markings, frame, '
              'border, vignette, photo, photorealistic, 3d render, blade of grass detail, large single object, centred subject, dark corners')
GROUND_COMFY = [
    ('Ground materials', 'ground', '1:1', '{}', {
        'asphalt': 'dark blue-grey asphalt surface with faint soft lighter patches',
        'pavement': 'pale cream concrete paving slabs in a neat square grid with thin joints',
        'lawn-1': 'soft green suburban lawn with gentle darker and lighter patches',
        'lawn-2': 'soft green suburban lawn dotted with tiny round shrubs and small flower specks',
        'lot': 'bare sandy earth with sparse soft tufts of grass',
        'park': 'city park of lawns with clusters of round tree crowns and curving gravel paths',
        'rural': 'patchwork of farm fields, golden wheat, green crop rows and pasture',
    }, 'Materials, not pictures of places: the game cuts the roads, kerbs and pavements out of them, paints the centre lines and crossings, '
       'and lays the ground between. Its own look and negative prompt (shown in the Part intro), not the icon one. '
       'The build makes each repeat without a seam. Park and Rural are the Ketchup Lobbyists and Rural Marketeers squares.'),
]

ICONS = [
    ('Food and drink', 'food', '1:1', ICON, {
        'burger': 'cheeseburger seen from the side, bun, patty, cheese and lettuce', 'pizza': 'whole round pepperoni pizza seen from above', 'soda': 'curvy glass cola bottle', 'lemonade': 'glass of lemonade with a lemon slice',
        'beer': 'glass beer mug with a foamy head', 'kimchi': 'small bowl heaped with red spicy fermented cabbage leaves', 'sushi': 'pair of sushi pieces, small white rice blocks each topped with a slice of orange salmon', 'noodles': 'bowl of noodles with chopsticks',
        'coffee': 'plain white coffee mug with steam rising',
    }, 'Goods in stock, on houses as demand and on campaigns. Each must read at the size of a letter.'),
    ('Job families', 'family', '1:1', ICON, {
        'management': 'necktie', 'kitchen': 'chef hat', 'drinks': 'crate of bottles', 'marketing': 'megaphone', 'recruiting': 'handshake',
        'training': 'graduation cap', 'pricing': 'blank paper price tag with a string loop, shaped like a luggage tag', 'service': 'empty round silver serving tray balanced on one raised hand',
        'ceo': 'top hat', 'coffee': 'espresso cup', 'lobbying': 'fedora hat', 'star': 'movie camera',
    }, 'The emblem on each employee card\'s frame, by the family it belongs to.'),
    ('Game symbols', 'icon', '1:1', ICON, {
        'cash': 'stack of green banknotes', 'salary': 'pay envelope', 'hire': 'open door', 'train': 'stack of books with an arrow up',
        'range-road': 'wooden signpost with two blank arrow signs', 'range-air': 'small airship', 'garden': 'potted flower',
        'turn-order': 'ladder', 'busy': 'hourglass', 'freezer': 'chest freezer', 'bank': 'bank building with columns',
        'milestone': 'trophy', 'ceo-slots': 'three plain wooden chairs in a row seen from the side', 'unit-price': 'blank paper price tag with a string loop, shaped like a luggage tag, tilted', 'distance': 'dotted path line winding to a red map pin', 'entrance': 'door with an arrow',
        'eternal': 'infinity ribbon', 'drive-in': 'convertible car',
    }, 'Small symbols beside numbers and in tips.'),
    ('Phase symbols', 'phase-icon', '1:1', ICON, {
        'restructuring': 'pyramid of six blank cards, one on top, two below, three at the bottom', 'working-9-to-5': 'punch clock', 'dinnertime': 'knife and fork',
        'payday': 'pay envelope with coins', 'marketing-campaigns': 'roadside billboard on two wooden posts with a blank face', 'cleanup': 'broom',
    }, 'The steps of the phase bar.'),
    ('Markers and emblems', 'marker', '1:1', ICON, {
        'milestone-depletion': 'big red X mark painted with two brush strokes', 'busy-chip': 'round poker chip, plain face',
        'chain-red': 'round red diner emblem with a star', 'chain-yellow': 'round yellow emblem with a burger',
        'chain-blue': 'round blue emblem with a rocket', 'chain-green': 'round green emblem with a slice of pizza', 'chain-purple': 'round purple emblem with a crescent moon',
        'chain-orange': 'round orange emblem with a palm tree',
    }, 'Ketchup Hard Choices and New Milestones markers, the busy chip and the banknote (the game writes the numbers), and an emblem for each chain.'),
]

# Sam (2026-12-10): SDXL in ComfyUI could not make these six simple symbols read after three runs, so they go to Midjourney.
SYMBOL = ('a single flat icon of {}, bold simple shape, thick clean outline, centred with wide empty margins on a plain white background')
SYMBOLS = [
    ('Symbols', '', '1:1', SYMBOL, {
        'icon-demand': 'an empty speech balloon with a bold red outline and a small pointed tail',
        'family-growth': 'a small suburban house with a large red plus sign floating beside it',
        'icon-house': 'a small suburban house seen from the front',
        'phase-icon-order-of-business': 'a three-step winners podium, the middle step tallest, plain blank blocks',
        'marker-remove-after-turn-2': 'a tear-off desk calendar with blank pages, the top page half torn away',
        'marker-banknote': 'a blank green paper banknote, a long rectangle with an ornate border and an empty oval in the middle',
    }, 'Icons that ComfyUI could not get right after three runs. Same file names as the icons they replace; the build cuts them out of the white.',
       '--no scenery, landscape, frame, border, ' + ', '.join(NO_TEXT)),
]

PARTS = [
    ('Part 1: staff', EMPLOYEES, 'mj',
     'Every employee card, base game and Ketchup. Portraits, upright. Four rungs by strength in the game: entry-level hires are gangly teenagers, trained staff are in their twenties, senior roles in their forties, and the top of each career path (CEO, Senior and Executive VPs, Brand Director, HR Director, Guru, CFO, Regional Manager, Zeppelin Pilot, the B-movie star) are silver-haired executives.'),
    ('Part 2: milestones', MILESTONES, 'mj',
     'Every milestone, base game and Ketchup. Each one is the first time something happens, celebrated like an advertisement.'),
    ('Part 3: the map', MAP, 'mj',
     'The cut-outs that stand on the map: houses, gardens, drink sources, restaurants and campaigns. The ground under them, roads '
     'included, is drawn by the game from painted materials (Part 6), so every road and every tile edge joins up; '
     'scripts/art/city_map.py draws a preview patch from whatever is in the folder.'),
    ('Part 4: cards, phases and screens', SLOTS, 'mj',
     'Card backs, bank reserve cards, a scene for each phase and the big backdrops.'),
    ('Part 5: symbols (Midjourney)', SYMBOLS, 'mj',
     'Six small symbols moved over from ComfyUI, which could not make them read.'),
    ('Part 6: ground (ComfyUI)', GROUND_COMFY, 'comfy',
     'The map\'s ground materials, painted locally in ComfyUI with SDXL base 1.0 at 1024 x 1024, 30 steps, CFG 6, dpmpp_2m karras, '
     f'as the Mage Knight terrain was. Negative prompt: {GROUND_NEG}.'),
    ('Part 7: icons (ComfyUI)', ICONS, 'comfy',
     'The small things, made locally in ComfyUI with SDXL. Run them all with scripts/art/comfy_batch.py on the PC with ComfyUI, '
     'or copy one prompt at a time. Settings: SDXL base 1.0, 1024 x 1024, 30 steps, CFG 6.5, dpmpp_2m karras, four seeds each; pick the best. '
     f'Negative prompt for all of them: {COMFY_NEGATIVE}.'),
]

# Prompts on Midjourney's style reference: card backs are patterns and stay off it.
NO_REFERENCE = {'Card backs'}
OWN_STYLE = {'Card backs': PATTERN}
# Cut-outs and top-down ground: a scene's lighting and mood make them muddy.
MOODLESS = {'Ground materials'}

# ------------------------------------------------------------------ what each picture is for

# Where each picture shows in the game, by group, with exceptions by file name. Shown beside every prompt.
ROLE = {
    'employee': 'Card art: the picture on this employee\'s card (hand, company pyramid, hiring supply).',
    'milestone': 'Card art: the picture on this milestone card.',
    'ground': 'Map terrain: a seamless material the game lays across the whole map.',
    'house': 'Map piece: a house standing on the map; the game writes its number on it.',
    'drinks': 'Map piece: a drink source that buyers collect from.',
    'restaurant': 'Map piece: a player\'s restaurant on the map, in its chain\'s colour.',
    'marketing': 'Map piece: a marketing campaign tile placed on the map.',
    'back': 'Card back: the face-down side of this deck.',
    'bank': 'Card art: a bank reserve card, picked in secret at the start.',
    'phase': 'Phase banner: shown when this phase starts and at the head of the phase bar.',
    'screen': 'Screen backdrop.',
    'food': 'Icon: this good in a restaurant\'s stock, as demand on houses and on campaign tiles.',
    'family': 'Icon: the emblem on the frame of every employee card in this job family.',
    'icon': 'Icon: a small symbol beside numbers and in rules tips.',
    'phase-icon': 'Icon: this phase\'s step in the phase bar.',
    'marker': 'Token.',
}
ROLE_ITEM = {
    'ground-asphalt': 'Map terrain: the road surface. The game cuts every road out of it from the grid, so roads always connect.',
    'ground-pavement': 'Map terrain: the pavement the game runs along every road\'s kerb.',
    'ground-lawn-1': 'Map terrain: lawn between the roads, mixed with the other lawn.',
    'ground-lawn-2': 'Map terrain: lawn between the roads, mixed with the other lawn.',
    'ground-lot': 'Map terrain: an empty lot.',
    'ground-park': 'Map terrain: park squares (Ketchup Lobbyists).',
    'ground-rural': 'Map terrain: the rural area beyond the city (Ketchup Rural Marketeers).',
    'house-garden-1': 'Map piece: a garden laid beside a house, which raises what it pays.',
    'house-garden-2': 'Map piece: a garden laid beside a house, which raises what it pays.',
    'house-apartment-1': 'Map piece: an apartment building (Ketchup New Districts).',
    'house-apartment-2': 'Map piece: an apartment building (Ketchup New Districts).',
    'restaurant-orange': 'Map piece: the sixth chain\'s restaurant (Ketchup 6 players).',
    'restaurant-coming-soon': 'Map piece: a restaurant placed this turn that opens next turn (Coming Soon).',
    'restaurant-coffee-shop': 'Map piece: a coffee shop beside a restaurant (Ketchup Coffee).',
    'marketing-giant-billboard': 'Map piece: a giant billboard campaign in the rural area (Ketchup Rural Marketeers).',
    'marketing-gourmet-guide': 'Map piece: a gourmet guide campaign tile (Ketchup Gourmet Food Critics).',
    'marketing-freeway': 'Map piece: a freeway off-ramp linking the rural area to the city (Ketchup Rural Marketeers).',
    'marketing-roadworks': 'Map marker: a road closed by roadworks (Ketchup Lobbyists).',
    'screen-title': 'Screen backdrop: the title screen.',
    'screen-table': 'Screen backdrop: behind the board during play.',
    'screen-bank-break': 'Event screen: the moment the bank runs out of money for the first time.',
    'screen-victory': 'Screen backdrop: the end-of-game results.',
    'bank-reserve-prices': 'Card art: the alternate reserve card (Ketchup Reserve Prices).',
    'marker-milestone-depletion': 'Token: marks a milestone type as gone (Ketchup Hard Choices).',
    'marker-remove-after-turn-2': 'Token: on milestones that leave the game after turn 2 (Ketchup New Milestones).',
    'marker-busy-chip': 'Token: on a busy marketeer and their campaign; the game writes the number.',
    'marker-banknote': 'Money: the face of a banknote; the game writes the amount.',
}
ROLE_ITEM.update({f'marker-chain-{c}': 'Emblem: this chain\'s badge in the player panel, turn order and score.'
                  for c in ('red', 'yellow', 'blue', 'green', 'purple', 'orange')})
GROUPS = sorted(ROLE, key=len, reverse=True)
group_of = lambda file: next(g for g in GROUPS if file.startswith(g + '-'))
fname = lambda group, n: f'{group}-{n}' if group else n
role = lambda file, group: ROLE_ITEM.get(file, ROLE[group or group_of(file)])

# What has been made already, and the pick to keep (in ComfyUI's output folder, fcm/). Picks reviewed 2026-12-09/10.
MADE = {f: f'ComfyUI: {f}_{n:05d}_.png' for f, n in {
    'food-burger': 3, 'food-pizza': 4, 'food-soda': 3, 'food-lemonade': 3, 'food-beer': 4, 'food-kimchi': 3, 'food-sushi': 3,
    'food-noodles': 4, 'food-coffee': 3,
    'family-management': 2, 'family-kitchen': 1, 'family-drinks': 2, 'family-marketing': 2, 'family-recruiting': 2, 'family-training': 1,
    'family-pricing': 4, 'family-service': 4, 'family-ceo': 2, 'family-coffee': 2, 'family-lobbying': 2, 'family-star': 1,
    'icon-cash': 1, 'icon-salary': 2, 'icon-hire': 2, 'icon-train': 2, 'icon-range-road': 3, 'icon-range-air': 1, 'icon-garden': 2,
    'icon-turn-order': 1, 'icon-busy': 2, 'icon-freezer': 1, 'icon-bank': 2, 'icon-milestone': 2, 'icon-ceo-slots': 3, 'icon-unit-price': 3,
    'icon-distance': 3, 'icon-entrance': 2, 'icon-eternal': 2, 'icon-drive-in': 1,
    'phase-icon-restructuring': 4, 'phase-icon-working-9-to-5': 1, 'phase-icon-dinnertime': 2, 'phase-icon-payday': 1,
    'phase-icon-marketing-campaigns': 4, 'phase-icon-cleanup': 1,
    'marker-milestone-depletion': 4, 'marker-busy-chip': 2, 'marker-chain-red': 1, 'marker-chain-yellow': 1, 'marker-chain-blue': 2,
    'marker-chain-green': 2, 'marker-chain-purple': 2, 'marker-chain-orange': 1,
    'ground-asphalt': 3, 'ground-pavement': 1, 'ground-lawn-1': 1, 'ground-lawn-2': 2, 'ground-lot': 3, 'ground-park': 3, 'ground-rural': 3,
}.items()}
MADE['ground-asphalt'] += ', greyed (SDXL painted it too blue)'
# All of these are now in art/midjourney/ under their game names; the ComfyUI file is where each came from.
# Everything else that is in art/midjourney/ came from Sam's Midjourney batches (wave 1: 2026-12-10). Alternatives of one picture
# are kept as <name>--2, --3... and the game mixes them (houses, gardens, apartments).
_ART = os.path.join(ROOT, 'art', 'midjourney')
_files = [f.rsplit('.', 1)[0] for f in os.listdir(_ART)] if os.path.isdir(_ART) else []
for _base in {f.split('--')[0] for f in _files} - set(MADE):
    _n = sum(1 for f in _files if f.split('--')[0] == _base)
    MADE[_base] = 'Midjourney (wave 1)' + (f', {_n} versions, mixed in the game' if _n > 1 else '')

# ------------------------------------------------------------------ the document


def sections_of(part):
    for s in part[1]:
        yield s[0], s[1], s[2], s[3], s[4], (s[5] if len(s) > 5 else ''), (s[6] if len(s) > 6 else '')


def mj_full(name, frame, subject, ar, extra, avoid=()):
    style = OWN_STYLE.get(name, STYLE)
    if name in MOODLESS: style = style.replace('cheerful optimistic mood, ', '')
    more = []
    if extra.startswith('--no '):   # a section's own exclusions join the shared ones in a single --no
        more, extra = [w for w in extra[5:].split(', ') if w not in NO_TEXT], ''
    flags = f' {extra}' if extra else ''
    return f'{frame.format(subject)}, {style} --ar {ar}{flags} --no {", ".join(NO_TEXT + more + list(avoid))}'


def comfy_full(frame, subject, name=''):
    return f'{frame.format(subject)}, {GROUND_STYLE if name == "Ground materials" else COMFY_STYLE}'


total = lambda part: sum(len(s[4]) for s in part[1])
out = ['# Art prompts', '',
       'Every picture the game uses, with the file name to save it under and a prompt to make it.',
       'Save each into a folder under `art/` (`art/midjourney/` to begin with; its name is what the Visuals menu will show),',
       'then run `python3 scripts/art/build_art.py`. A picture not made yet is drawn by the game as a placeholder, so go a few at a time.', '',
       '**Two tools.** Parts 1 to 4 are Midjourney prompts. Part 5 is ComfyUI (SDXL on your PC): `python scripts/art/comfy_batch.py`',
       'runs every prompt in it and saves four tries of each under `art/comfy-raw/`; keep the best as `art/midjourney/<name>.png`.', '',
       '**Keeping one style.** Every Midjourney prompt ends with the same style line. Make one picture you love first and pass it as a',
       'style reference on the others (`--sref` and its link); the page has a box that adds it to every prompt.', '',
       '**Fewer pastes.** Each Midjourney section starts with batch prompts in curly braces: one paste starts a job for every option,',
       'in the order of the single prompts under it (permutation prompts, Standard plan or higher, Fast mode; ten options a paste).', '',
       '**No writing.** Ad art loves headlines. Every prompt ends with `--no text, lettering, words, numbers, logo, watermark`:',
       'the game writes names, prices and numbers itself. If writing still turns up, run it again.', '',
       '**Original art only.** Nothing here should copy or echo the published game\'s illustrations or any real brand.', '',
       f'Style line: `{STYLE}`', '',
       '## What is in this list', '',
       '| Part | Section | What they are | Pictures | Made | Shape | File names | Tool |', '| --- | --- | --- | --- | --- | --- | --- | --- |']
for part in PARTS:
    for name, group, ar, *_ in sections_of(part):
        its = dict(part[1][[s[0] for s in part[1]].index(name)][4])
        kind = ROLE[group or group_of(next(iter(its)))].split(':')[0].rstrip('.')
        made = sum(fname(group, i) in MADE for i in its)
        out.append(f'| {part[0].split(":")[0]} | {name} | {kind} | {len(its)} | {made or "none"} | {ar} | `{group + "-NAME" if group else "various"}` | {"ComfyUI" if part[2] == "comfy" else "Midjourney"} |')
out += ['', ', '.join(f'{total(p)} in {p[0].split(":")[0].lower()}' for p in PARTS).capitalize() + f': {sum(total(p) for p in PARTS)} pictures in all, {len(MADE)} made so far.', '']

page, comfy = [], []
for part in PARTS:
    title, _, tool, intro = part
    out += [f'## {title}', '', intro, '']
    page.append({'title': title, 'status': 'comfy' if tool == 'comfy' else 'ready', 'intro': intro.replace('`', ''), 'sections': []})
    for name, group, ar, frame, items, note, extra in sections_of(part):
        made = sum(fname(group, n) in MADE for n in items)
        out += [f'### {name}', '', f'Aspect ratio {ar}. Save as `{group + "-NAME" if group else "the file name shown"}.png` (JPG and WebP also work).'
                + (f' **{made} of {len(items)} made.**' if made else ''), '']
        if note: out += [note, '']
        names = list(items)
        batches = []
        if tool == 'mj':
            avoid = lambda n: RUNG_NO.get(RUNG_OF.get(n), []) if group == 'employee' else []
            # One paste shares one set of parameters, so pictures with different negatives go in different batches.
            for key in dict.fromkeys(tuple(avoid(n)) for n in names):
                same = [n for n in names if tuple(avoid(n)) == key]
                for i in range(0, len(same), 10):
                    chunk = same[i:i + 10]
                    subj = '{' + ', '.join(items[n].replace(',', '') for n in chunk) + '}'
                    batches.append({'files': [fname(group, n) for n in chunk], 'prompt': mj_full(name, frame, subj, ar, extra, key)})
            out += [f'Batch prompt{"s" if len(batches) > 1 else ""}:', '']
            for b in batches: out += ['```', b['prompt'], '```', '']
            full = lambda n: mj_full(name, frame, items[n], ar, extra, avoid(n))
        else:
            full = lambda n: comfy_full(frame, items[n], name)
            comfy += [{'file': fname(group, n), 'prompt': full(n), **({'negative': GROUND_NEG, 'cfg': 6} if name == 'Ground materials' else {})}
                      for n in names]
        out += ['Single prompts:', '']
        for n in names:
            f = fname(group, n)
            out += [f'`{f}.png`: {role(f, group)}' + (f' **Made** ({MADE[f]}).' if f in MADE else ''), '', '```', full(n), '```', '']
        page[-1]['sections'].append({'name': name, 'group': group, 'ar': ar, 'note': note.replace('`', ''), 'batches': batches,
                                     'suffix': tool == 'mj' and name not in NO_REFERENCE,
                                     'items': [[fname(group, n), full(n), role(fname(group, n), group), MADE.get(fname(group, n), '')] for n in names]})

here = os.path.dirname(os.path.abspath(__file__))
template = open(os.path.join(here, 'prompts-page.html')).read()
os.makedirs(os.path.join(ROOT, 'docs'), exist_ok=True)
open(os.path.join(ROOT, 'docs', 'art-prompts.html'), 'w').write(template.replace('/*DATA*/', json.dumps({'parts': page}).replace('</', '<\\/')))
open(os.path.join(ROOT, 'docs', 'art-prompts.md'), 'w').write('\n'.join(out))
json.dump({'settings': COMFY_SETTINGS, 'negative': COMFY_NEGATIVE, 'items': comfy},
          open(os.path.join(ROOT, 'docs', 'comfy-prompts.json'), 'w'), indent=1)
names = {fname(g, n): {'group': g or group_of(n), 'tool': p[2], 'made': MADE.get(fname(g, n), '')}
         for p in PARTS for _, g, _, _, items, *_ in sections_of(p) for n in items}
json.dump(names, open(os.path.join(ROOT, 'docs', 'art-names.json'), 'w'), indent=1)
print(sum(total(p) for p in PARTS), 'prompts written:', ', '.join(f'{total(p)} {p[0].split(": ")[1]}' for p in PARTS))

# ------------------------------------------------------------------ nothing left out: compare with the engine's own lists


def check_engine():
    """Every employee and milestone the engine has must have a picture name here. Employees are named from the engine's
    types (burger_cook -> employee-burger-cook, movie_star_b -> employee-b-movie-star); milestones through the UI's own
    table (MILESTONE_ART in packages/ui/src/art.ts), which is what the game asks for."""
    eng = os.path.join(ROOT, 'packages', 'engine', 'src', 'data')
    if not os.path.isdir(eng):
        print('No engine yet (packages/engine): the cross-check runs once it is there.')
        return
    have = {fname(g, n) for p in PARTS for _, g, _, _, items, *_ in sections_of(p) for n in items}
    want = set()
    for t in re.findall(r"type: '(\w+)'", open(os.path.join(eng, 'employees.ts')).read()):
        m = re.match(r'movie_star_([bcd])$', t)
        want.add('employee-' + (f'{m.group(1)}-movie-star' if m else t.replace('_', '-')))
    ui = os.path.join(ROOT, 'packages', 'ui', 'src', 'art.ts')
    if os.path.exists(ui):
        table = re.search(r'MILESTONE_ART[^{]*\{(.*?)\};', open(ui).read(), re.S)
        want |= {'milestone-' + v for v in re.findall(r"\w+: '([\w-]+)'", table.group(1))} if table else set()
    missing = sorted(want - have)
    if missing:
        print('NO PROMPT FOR:', ', '.join(missing)); sys.exit(1)
    print(f'Every one of the engine\'s {len(want)} employees and milestones has a picture name.')


check_engine()
