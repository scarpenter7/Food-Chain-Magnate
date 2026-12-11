#!/usr/bin/env python3
"""
How the city map is drawn, as a working reference for the UI, and a preview of any set of pictures.

    python3 scripts/art/city_map.py                      # preview with stand-in textures -> docs/city-map-preview.png
    python3 scripts/art/city_map.py art/midjourney       # preview with that set's ground pictures where it has them
    python3 scripts/art/city_map.py art/midjourney --tile-only   # just make its ground pictures repeat without a seam

Why it works this way (Sam, 2026-12-09): every map tile has to join its neighbours, and above all the roads must connect.
A painted picture per road square cannot promise that, so no square is painted on its own:

- The roads are drawn by the game from the grid. A square is road or not; a road square reaches out to every road
  neighbour and stops short of the rest, with rounded kerbs. The same rule runs on both sides of every edge, so a road
  leaving one square, or one 5x5 map tile, meets the next exactly. Kerb, centre line and crossings are drawn too.
- What fills them is painted: asphalt, pavement, lawn, park, farmland. Each picture repeats without a seam
  (Midjourney --tile, then tileable() below to be sure) and is laid across the whole map from one fixed origin,
  never restarted per square or per tile, so its brushwork runs straight on across every edge.
- Houses, restaurants, drink sources and campaign tiles stand on top as cut-outs (their own prompts).
- A light halftone over everything, anchored the same way, ties it to the print look.

Numbers are in squares, so the UI can draw at any size. Needs Pillow, numpy and scipy.
"""
import argparse, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')

# ------------------------------------------------------------------ the geometry, in squares (1.0 = one grid square)

VERGE = 0.16        # a road stops this far short of a side with no road beyond it (lawn shows there)
PAVEMENT = 0.10     # then pavement this wide runs along it
ROUND = 0.12        # radius of the rounding at kerbs and corners
KERB = 0.018        # the dark line where road meets pavement
DASH = (0.16, 0.12) # centre line: dash, gap, counted along the map from its origin so dashes run on across edges
LINE = 0.022        # centre line width
ZEBRA = (0.06, 0.05, 0.18)  # crossing stripes at a junction: stripe, gap, depth into the road
TEXTURE_SQUARES = {'asphalt': 2.0, 'pavement': 1.5, 'lawn': 3.0, 'park': 1.5, 'lot': 3.0, 'rural': 4.0}  # one repeat covers this many squares

COLOURS = {'kerb': (58, 64, 66), 'line': (236, 206, 120), 'zebra': (240, 232, 212), 'halftone': (40, 46, 50)}

# ------------------------------------------------------------------ textures


def tileable(im):
    """Make any texture repeat without a seam (from the Mage Knight map): towards each pair of edges it turns into itself
    shifted by half, which has no edge there. One direction at a time, so the shifted copy's own seam falls where it has no weight."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    for axis in (1, 0):
        n = a.shape[axis]
        far = np.abs(np.arange(n) / (n - 1) - 0.5) * 2
        t = ((far - 0.45) / 0.5).clip(0, 1); t = t * t * (3 - 2 * t)
        t = t[None, :, None] if axis == 1 else t[:, None, None]
        a = a * (1 - t) + np.roll(a, n // 2, axis=axis) * t
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def stand_in(low, mid, high, seed, rough=1.0, size=256):
    """A made-up painted ground in three colours that repeats without a seam, until the real picture exists."""
    rng = np.random.default_rng(seed)
    f = np.hypot(*np.meshgrid(np.fft.fftfreq(size), np.fft.fftfreq(size))); f[0, 0] = 1
    def cloud(beta):
        n = np.fft.ifft2(np.fft.fft2(rng.normal(size=(size, size))) / f ** beta).real
        return (n - n.min()) / (n.max() - n.min())
    v = 0.62 * cloud(1.9) + 0.38 * cloud(1.1 * rough); v = (v - v.min()) / (v.max() - v.min())
    v = (np.round(v * 6) / 6 * 0.75 + v * 0.25)[..., None]          # flat screen-printed steps
    low, mid, high = (np.array(c, np.float32) for c in (low, mid, high))
    col = np.where(v < 0.5, low + (mid - low) * v * 2, mid + (high - mid) * (v - 0.5) * 2)
    return Image.fromarray(col.clip(0, 255).astype(np.uint8))


STAND_INS = {
    'asphalt': ((70, 80, 84), (84, 94, 98), (100, 110, 112), 1, 1.6),
    'pavement': ((214, 204, 180), (226, 216, 194), (238, 230, 210), 2, 1.4),
    'lawn': ((92, 140, 108), (112, 158, 120), (142, 180, 132), 3, 1.0),
    'park': ((58, 112, 86), (84, 138, 100), (126, 168, 112), 4, 0.8),
    'lot': ((176, 150, 110), (196, 172, 130), (214, 194, 152), 5, 1.2),
    'rural': ((196, 170, 92), (178, 176, 104), (130, 156, 96), 6, 0.6),
}


def textures(folder):
    """ground-<name> from the set where it has one, made seamless; a stand-in otherwise."""
    out = {}
    for name, (lo, mid, hi, seed, rough) in STAND_INS.items():
        pic = None
        for stem in (f'ground-{name}', f'ground-{name}-1'):
            for ext in ('png', 'jpg', 'jpeg', 'webp'):
                p = os.path.join(folder, f'{stem}.{ext}') if folder else ''
                if p and os.path.exists(p): pic = tileable(Image.open(p))
        out[name] = (pic, True) if pic else (stand_in(lo, mid, hi, seed, rough), False)
    return out


def lay(tex, w, h, px_per_repeat):
    """The texture across the whole map from its origin (0, 0), scaled so one repeat covers px_per_repeat pixels."""
    t = tex.convert('RGB').resize((round(px_per_repeat),) * 2, Image.LANCZOS)
    reps = (w // t.width + 1, h // t.height + 1)
    return np.tile(np.asarray(t), (reps[1], reps[0], 1))[:h, :w].astype(np.float32)

# ------------------------------------------------------------------ the map


def soft_round(mask, r):
    """Round a shape's convex and concave corners alike by radius r (pixels): blur, then cut at half.
    The map's edge is mirrored, not treated as empty, so a road running off the map keeps its full width there."""
    return ndimage.gaussian_filter(mask.astype(np.float32), r * 0.6, mode='reflect') > 0.5


def render(grid, S=96, folder=None, borders=False):
    """grid: rows of characters, '#' road, 'P' park, 'R' rural, 'L' empty lot, anything else lawn. S: pixels per square."""
    rows, cols = len(grid), len(grid[0])
    W, H = cols * S, rows * S
    road = np.array([[c == '#' for c in r] for r in grid])
    # A road heading straight at the map's outer edge runs on off it, as a road does at the edge of the board;
    # off the map beside a road that is not heading that way, there is nothing.
    inside = lambda y, x: 0 <= y < rows and 0 <= x < cols
    def is_road(y, x, from_y, from_x):
        if inside(y, x): return road[y, x]
        back_y, back_x = 2 * from_y - y, 2 * from_x - x
        return road[from_y, from_x] and inside(back_y, back_x) and road[back_y, back_x]
    tex = textures(folder)
    px = lambda v: max(1, round(v * S))

    # The road: each road square reaches out to its road neighbours and stops short of the rest.
    m = np.zeros((H, W), bool)
    v = px(VERGE + PAVEMENT)
    for y in range(rows):
        for x in range(cols):
            if not road[y, x]: continue
            n = lambda dy, dx: is_road(y + dy, x + dx, y, x)
            x0 = x * S + (0 if n(0, -1) else v); x1 = (x + 1) * S - (0 if n(0, 1) else v)
            y0 = y * S + (0 if n(-1, 0) else v); y1 = (y + 1) * S - (0 if n(1, 0) else v)
            m[y0:y1, x0:x1] = True
            # Where two roads meet at a corner, fill the inside of the bend so the kerb curves instead of notching.
            for dy, dx in ((-1, -1), (-1, 1), (1, -1), (1, 1)):
                if n(dy, 0) and n(0, dx) and n(dy, dx):
                    m[y * S + (0 if dy < 0 else S // 2):y * S + (S // 2 if dy < 0 else S), x * S + (0 if dx < 0 else S // 2):x * S + (S // 2 if dx < 0 else S)] = True
    road_m = soft_round(m, px(ROUND))
    pave_m = soft_round(ndimage.grey_dilation(road_m, size=(2 * px(PAVEMENT) + 1,) * 2, mode='reflect'), px(ROUND)) & ~road_m
    kerb_m = road_m & ~ndimage.grey_erosion(road_m, size=(2 * px(KERB) + 1,) * 2, mode='reflect')

    # Ground under everything, then pavement, road and kerb, each from its own texture laid from the map's origin.
    ground = np.empty((H, W, 3), np.float32)
    kind = {'P': 'park', 'R': 'rural', 'L': 'lot'}
    layers = {k: lay(tex[k][0], W, H, TEXTURE_SQUARES[k] * S) for k in ('lawn', 'park', 'rural', 'lot')}
    which = np.zeros((H, W), np.int8); names = ['lawn', 'park', 'rural', 'lot']
    for y in range(rows):
        for x in range(cols):
            which[y * S:(y + 1) * S, x * S:(x + 1) * S] = names.index(kind.get(grid[y][x], 'lawn'))
    for i, k in enumerate(names):
        # Soft edges between kinds of ground, so a park melts into lawn rather than stopping at a line.
        w = ndimage.gaussian_filter((which == i).astype(np.float32), S * 0.08)[..., None]
        ground = layers[k] * w if i == 0 else ground + layers[k] * w
    img = ground
    for mask, k in ((pave_m, 'pavement'), (road_m, 'asphalt')):
        img = np.where(mask[..., None], lay(tex[k][0], W, H, TEXTURE_SQUARES[k] * S), img)
    img[kerb_m] = COLOURS['kerb']

    im = Image.fromarray(img.clip(0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    zebra = Image.new('L', (W, H), 0); dz = ImageDraw.Draw(zebra)
    dash, gap = px(DASH[0]), px(DASH[1]); period = dash + gap
    for y in range(rows):
        for x in range(cols):
            if not road[y, x]: continue
            nb = [(dy, dx) for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)) if is_road(y + dy, x + dx, y, x)]
            cx, cy = x * S + S // 2, y * S + S // 2
            if len(nb) >= 3:
                # A junction: no centre line in it, a zebra crossing just inside each road that enters.
                s, g, depth = px(ZEBRA[0]), px(ZEBRA[1]), px(ZEBRA[2])
                half = S // 2 - px(0.06)
                for dy, dx in nb:
                    for o in range(-half, half - s + 1, s + g):
                        if dx:   # road enters from the left or right: stripes run across it
                            ex = x * S if dx < 0 else (x + 1) * S - depth
                            dz.rectangle([ex + px(0.03), cy + o, ex + depth - px(0.03), cy + o + s], fill=255)
                        else:
                            ey = y * S if dy < 0 else (y + 1) * S - depth
                            dz.rectangle([cx + o, ey + px(0.03), cx + o + s, ey + depth - px(0.03)], fill=255)
                continue
            # Centre line from the middle out to each road neighbour, dashed by map position so it runs on across edges.
            for dy, dx in nb:
                a, b = (cx, cx + dx * S // 2) if dx else (cy, cy + dy * S // 2)
                lo, hi = min(a, b), max(a, b)
                for p in range(lo, hi):
                    if p % period < dash:
                        if dx: d.rectangle([p, cy - px(LINE) // 2, p, cy + px(LINE) // 2], fill=COLOURS['line'])
                        else: d.rectangle([cx - px(LINE) // 2, p, cx + px(LINE) // 2, p], fill=COLOURS['line'])

    # Crossings only on the asphalt, clear of the kerb.
    a = np.asarray(im).astype(np.float32)
    inside = ndimage.grey_erosion(road_m, size=(2 * px(0.04) + 1,) * 2, mode='reflect')
    a = np.where(((np.asarray(zebra) > 0) & inside)[..., None], np.array(COLOURS['zebra'], np.float32), a)
    # Halftone over everything, anchored to the map like the textures.
    yy, xx = np.mgrid[0:H, 0:W]
    cell = max(4, S // 16)
    dot = (np.hypot((xx % cell) - cell / 2, (yy % cell) - cell / 2) < cell * 0.22)[..., None]
    a = np.where(dot, a * 0.94 + np.array(COLOURS['halftone']) * 0.06, a)
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    if borders:
        d = ImageDraw.Draw(im)
        for x in range(0, cols + 1, 5): d.line([(x * S, 0), (x * S, H)], fill=(220, 60, 40), width=2)
        for y in range(0, rows + 1, 5): d.line([(0, y * S), (W, y * S)], fill=(220, 60, 40), width=2)
    return im, {k: real for k, (_, real) in tex.items()}

# ------------------------------------------------------------------ a test patch: four 5x5 map tiles, roads crossing their edges

PATCH = [
    '..#......#',
    '..#..PP..#',
    '#####PP###',
    '..#.....#.',
    '..#.....#.',
    '..#.LL..#.',
    '..######..',
    '..#...#...',
    'RR#...####',
    'RR#...#...',
]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('folder', nargs='?', help='a picture folder, e.g. art/midjourney')
    ap.add_argument('--out', default=os.path.join(ROOT, 'docs', 'city-map-preview.png'))
    ap.add_argument('--tile-only', action='store_true', help="rewrite the folder's ground-* pictures so they repeat without a seam")
    ap.add_argument('--borders', action='store_true', help='mark the 5x5 map tile edges in red')
    a = ap.parse_args()
    if a.tile_only:
        if not a.folder: sys.exit('Give the folder.')
        for f in sorted(os.listdir(a.folder)):
            if f.startswith('ground-'):
                tileable(Image.open(os.path.join(a.folder, f))).save(os.path.join(a.folder, f)); print('seamless:', f)
        return
    im, real = render(PATCH, folder=a.folder, borders=a.borders)
    im.save(a.out)
    print(f'{a.out}: {im.width}x{im.height}. Painted: {", ".join(k for k, r in real.items() if r) or "none yet"}; '
          f'stand-ins: {", ".join(k for k, r in real.items() if not r) or "none"}.')


if __name__ == '__main__':
    main()
