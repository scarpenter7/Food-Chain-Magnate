#!/usr/bin/env python3
"""
Turns each picture folder under art/ into a set of visuals the game can load.

    python3 scripts/art/build_art.py                 # every set, into public/art/<set>/
    python3 scripts/art/build_art.py --out web/art   # somewhere else, if the UI serves its files from another folder

For each folder under art/ that holds pictures (art/midjourney/ to begin with; art/comfy-raw/ is only the ComfyUI tries
and is skipped), every picture named after a line of docs/art-prompts.md (employee-burger-chef.png, road-corner.png, ...)
is resized for where it is shown, cut out of its white backdrop if it stands on the map or is an icon, and written as WebP.
A manifest.json beside them lists every picture with its size, so the UI knows what the set has and draws a placeholder
for the rest. The build also prints what the set still lacks.

Needs Pillow, numpy and scipy (cut-outs; rembg too, if installed, for cleaner edges): pip install pillow numpy scipy
"""
import argparse, json, os, re, sys
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
sys.path.insert(0, HERE)

# Largest size kept for each kind of picture (width, height); pictures keep their own shape inside it.
SIZE = {
    # Employees are shown on cards about 130 px wide (twice that on sharp screens): kept near that size and sharpened,
    # because a browser squeezing a big picture 6-7 times over blurs it (Sam, 2026-12-10).
    'employee': (360, 450), 'milestone': (960, 720),
    'ground': (1024, 1024),
    'house': (640, 640), 'drinks': (768, 768), 'restaurant': (900, 900), 'marketing': (512, 512),
    'back': (500, 700), 'bank': (960, 720), 'phase': (1600, 900), 'screen': (2560, 1440),
    'food': (256, 256), 'family': (256, 256), 'icon': (256, 256), 'phase-icon': (256, 256), 'marker': (384, 384),
}
# These stand on the map or sit beside numbers, so their white backdrop is removed.
CUT = {'house', 'drinks', 'restaurant', 'marketing', 'food', 'family', 'icon', 'phase-icon', 'marker'}
PICTURE = re.compile(r'\.(png|jpe?g|webp)$', re.I)


def group_of(name, names):
    if name in names: return names[name]['group']
    for g in sorted(SIZE, key=len, reverse=True):
        if name.startswith(g + '-'): return g
    return None


def build(folder, out, names, only=''):
    files = sorted(f for f in os.listdir(folder) if PICTURE.search(f) and f.startswith(only))
    if not files: return None
    os.makedirs(out, exist_ok=True)
    made, unknown = {}, []
    for f in files:
        name = PICTURE.sub('', f).lower().replace(' ', '-')
        g = group_of(name, names)
        if g is None:
            unknown.append(f); continue
        im = Image.open(os.path.join(folder, f))
        im = im.convert('RGBA')
        if g in CUT:
            from cutout import cutout
            im = cutout(im)
            box = im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox()
            if box: im = im.crop(box)
        if g == 'ground':
            from city_map import tileable   # a material must repeat without a seam, whatever came back from the generator
            im = tileable(im).convert('RGBA')
        im.thumbnail(SIZE[g], Image.LANCZOS)
        if g == 'employee':
            im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=70, threshold=2))
        im.save(os.path.join(out, name + '.webp'), 'WEBP', quality=88, method=6)
        made[name] = {'w': im.width, 'h': im.height, 'group': g}
        if g == 'employee':
            # The card's own picture: exactly the window a card shows (5:4, the top of the portrait, as the card's CSS
            # crops it), at about twice its size on screen, so the browser hardly resizes it (Sam, 2026-12-10: the tray
            # cards looked softer than the same portrait in the tooltip).
            src = Image.open(os.path.join(folder, f)).convert('RGB')
            w, h = src.size
            ch = round(w * 4 / 5)
            top = round((h - ch) * 0.14)
            card = src.crop((0, top, w, top + ch)).resize((288, 230), Image.LANCZOS)
            card = card.filter(ImageFilter.UnsharpMask(radius=0.8, percent=60, threshold=2))
            card.save(os.path.join(out, name + '-card.webp'), 'WEBP', quality=90, method=6)
            made[name + '-card'] = {'w': 288, 'h': 230, 'group': 'employee-card'}
    label = open(os.path.join(folder, 'name.txt')).read().strip() if os.path.exists(os.path.join(folder, 'name.txt')) else os.path.basename(folder)
    mf = os.path.join(out, 'manifest.json')
    if only and os.path.exists(mf):   # a partial rebuild keeps the rest of the set's manifest
        old = json.load(open(mf))['pictures']; old.update(made); made = old
    json.dump({'set': os.path.basename(folder), 'label': label, 'pictures': made}, open(mf, 'w'), indent=1)
    return made, unknown


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', default=os.path.join(ROOT, 'public', 'art'))
    ap.add_argument('--only', default='', help='rebuild only pictures whose name starts with this, e.g. employee-')
    a = ap.parse_args()
    names = json.load(open(os.path.join(ROOT, 'docs', 'art-names.json')))
    art = os.path.join(ROOT, 'art')
    sets = []
    for d in sorted(os.listdir(art)):
        folder = os.path.join(art, d)
        if not os.path.isdir(folder) or d == 'comfy-raw': continue
        r = build(folder, os.path.join(a.out, d), names, a.only)
        if r is None: continue
        made, unknown = r
        sets.append(d)
        lacking = sorted(set(names) - {n.split('--')[0] for n in made})
        bases = {n.split('--')[0] for n in made if not n.endswith('-card')}
        print(f'{d}: {len(bases & set(names))}/{len(names)} pictures ({len(made)} files with the alternatives).')
        if unknown: print(f'  not a name from the prompt list, skipped: {", ".join(unknown)}')
        if lacking: print(f'  still drawn as placeholders: {len(lacking)} ({", ".join(lacking[:12])}{", ..." if len(lacking) > 12 else ""})')
    os.makedirs(a.out, exist_ok=True)
    json.dump({'sets': sets}, open(os.path.join(a.out, 'sets.json'), 'w'))
    if not sets: print('No picture folders under art/ yet. Make art/midjourney/ and save pictures there under their file names.')


if __name__ == '__main__':
    main()
