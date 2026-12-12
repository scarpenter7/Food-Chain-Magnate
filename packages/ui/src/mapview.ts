// The city map, drawn as SVG from the engine's map state. Placeholder drawings throughout; each
// piece is drawn by one function so real pictures can replace it piece by piece.

import type { GameState, Pos, Restaurant, Campaign } from '../../engine/src/index.js';
import { MARKETING_TILES } from '../../engine/src/index.js';
import { cornerCell } from '../../engine/src/map.js';
import { TILE_SIZE } from '../../engine/src/data/tiles.js';
import { goodIcon, goodSvg, campaignIcon, COLOUR_HEX, GOOD_HEX, hasArt, artUrl, pick } from './art.js';
import type { Preview } from './choices.js';
import { tilesCells } from './choices.js';

export const S = 30; // px per square
export const M = 34; // margin around the board (airplanes fly there)

export const cx = (c: number) => M + c * S;
export const cy = (r: number) => M + r * S;

export interface MapLook {
  colour: (playerId: string) => string; // colour name
  /** Squares that answer the current question (glow, clickable). */
  go: Set<string>;
  /** Squares that would answer it but for a rule shown in their tip (drawn crossed out, not clickable). */
  blocked?: Map<string, string>;
  /** Strips of the margin that pick an edge choice (an airplane's place): each row or column along a side. */
  edges?: { side: string; i: number; val: string }[];
  selected?: Pos | null;
  /** Extra drawing laid over the map but under the clickable squares (the "who buys where" lines). */
  under?: string;
}

const isRoad = (s: GameState, r: number, c: number) => r >= 0 && c >= 0 && r < s.map.height && c < s.map.width && s.map.cells[r][c].kind === 'road';

export function mapSize(s: GameState) {
  return { w: s.map.width * S + 2 * M, h: s.map.height * S + 2 * M };
}

export function renderMap(s: GameState, look: MapLook): string {
  const { w, h } = mapSize(s);
  const parts: string[] = [];
  parts.push(`<rect x="0" y="0" width="${w}" height="${h}" fill="#25331f"/>`);
  if (hasArt('ground-asphalt') && hasArt('ground-lawn-1')) {
    parts.push(paintedGround(s));
  } else {
  // ground, one tile at a time
  for (let tr = 0; tr < s.map.rows; tr++)
    for (let tc = 0; tc < s.map.cols; tc++) {
      const shade = (tr + tc) % 2 ? '#5f8a4a' : '#668f50';
      parts.push(`<rect x="${cx(tc * TILE_SIZE)}" y="${cy(tr * TILE_SIZE)}" width="${TILE_SIZE * S}" height="${TILE_SIZE * S}" fill="${shade}"/>`);
    }
  // roads
  const roads: string[] = [];
  const lanes: string[] = [];
  for (let r = 0; r < s.map.height; r++)
    for (let c = 0; c < s.map.width; c++) {
      const cell = s.map.cells[r][c];
      if (cell.kind !== 'road') continue;
      roads.push(`<rect x="${cx(c)}" y="${cy(r)}" width="${S}" height="${S}" fill="#4d4f55"/>`);
      const mx = cx(c) + S / 2, my = cy(r) + S / 2;
      if (cell.bridge) {
        lanes.push(`<rect x="${cx(c) + 3}" y="${cy(r) - 1}" width="${S - 6}" height="${S + 2}" fill="#6a6c72" stroke="#2a2b2f" stroke-width="1.5"/>`);
        lanes.push(`<line x1="${mx}" y1="${cy(r)}" x2="${mx}" y2="${cy(r) + S}" stroke="#e8d27a" stroke-width="1.4" stroke-dasharray="4 4"/>`);
        continue;
      }
      for (const [dr, dc] of [[0, 1], [1, 0]])
        if (isRoad(s, r + dr, c + dc)) lanes.push(`<line x1="${mx}" y1="${my}" x2="${mx + dc * S}" y2="${my + dr * S}" stroke="#e8d27a" stroke-width="1.4" stroke-dasharray="4 4"/>`);
    }
  parts.push(...roads, ...lanes);
  }
  // tile borders (distance is counted in tile borders crossed): a dark band under a light dashed line, so they read
  // on grass and on road alike
  const tbUnder = 'stroke="#000" stroke-opacity=".38" stroke-width="3.2"';
  const tbOver = hasArt('ground-asphalt') ? 'stroke="#fff6da" stroke-opacity=".8" stroke-width="1.6" stroke-dasharray="8 5"' : 'stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-dasharray="8 5"';
  const tileLine = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${tbUnder}/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${tbOver}/>`;
  for (let tr = 0; tr <= s.map.rows; tr++) parts.push(tileLine(M, cy(tr * TILE_SIZE), M + s.map.width * S, cy(tr * TILE_SIZE)));
  for (let tc = 0; tc <= s.map.cols; tc++) parts.push(tileLine(cx(tc * TILE_SIZE), M, cx(tc * TILE_SIZE), M + s.map.height * S));
  // drink sources
  for (const d of s.map.drinks) {
    if (hasArt('drinks-' + d.drink)) {
      // the source picture, standing a little larger than its square, with a small token naming the drink
      parts.push(`<g data-drink="${d.pos.r},${d.pos.c}"><image href="${artUrl('drinks-' + d.drink)}" x="${cx(d.pos.c) - S * .3}" y="${cy(d.pos.r) - S * .45}" width="${S * 1.6}" height="${S * 1.6}" preserveAspectRatio="xMidYMax meet"/>
<g transform="translate(${cx(d.pos.c) + S - 13},${cy(d.pos.r) + S - 13})"><circle cx="7" cy="7" r="8" fill="#fff" stroke="${GOOD_HEX[d.drink]}" stroke-width="1.6"/>${goodSvg(d.drink, 12, 1, 1)}</g></g>`);
      continue;
    }
    parts.push(`<g data-drink="${d.pos.r},${d.pos.c}"><rect x="${cx(d.pos.c) + 2}" y="${cy(d.pos.r) + 2}" width="${S - 4}" height="${S - 4}" rx="6" fill="#f3ead2" stroke="${GOOD_HEX[d.drink]}" stroke-width="2"/>
<g transform="translate(${cx(d.pos.c) + 4},${cy(d.pos.r) + 4})">${goodSvg(d.drink, S - 8, 0, 0)}</g></g>`);
  }
  // houses and gardens
  for (const hs of s.map.houses) {
    const r0 = Math.min(...hs.cells.map((q) => q.r)), c0 = Math.min(...hs.cells.map((q) => q.c));
    if (hs.garden) parts.push(hasArt('house-garden-1') ? gardenPicture(hs.garden, hs.id) : hs.garden.map(garden).join(''));
    const x = cx(c0), y = cy(r0);
    const pic = pick(['house-1', 'house-2', 'house-3', 'house-4', 'house-5', 'house-6'], `house${hs.id}`);
    parts.push(`<g data-house="${hs.id}">
${pic ? `<image href="${pic}" x="${x - 3}" y="${y - 6}" width="${2 * S + 6}" height="${2 * S + 6}" preserveAspectRatio="xMidYMax meet"/>`
    : `<rect x="${x + 2}" y="${y + 2}" width="${2 * S - 4}" height="${2 * S - 4}" rx="4" fill="#efe3c8" stroke="#6a4a2a" stroke-width="1.5"/>
<path d="M${x + 6} ${y + 18}L${x + S} ${y + 5}L${x + 2 * S - 6} ${y + 18}z" fill="#b8503a"/>`}
<rect x="${x + 2 * S - 22}" y="${y + 4}" width="18" height="14" rx="3" fill="#1b1410"/>
<text x="${x + 2 * S - 13}" y="${y + 14.5}" font-size="10" font-weight="700" text-anchor="middle" fill="#f6d36a">${hs.number}</text>
${hs.demand.map((g, i) => `<g data-owner="${hs.demandOwners?.[i] ?? ''}" transform="translate(${x + 5 + (i % 3) * 17},${y + 22 + Math.floor(i / 3) * 16})"><circle cx="8" cy="8" r="8.5" fill="#fff" stroke="${COLOUR_HEX[look.colour(hs.demandOwners?.[i] ?? '')] ?? '#888'}" stroke-width="2"/>${goodSvg(g, 14, 1, 1)}</g>`).join('')}
</g>`);
  }
  // campaigns on the board
  for (const c of s.campaigns) parts.push(campaign(s, c, look));
  // restaurants
  for (const r of s.restaurants) parts.push(restaurant(r, look));
  return `<svg id="mapsvg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><g id="mapview">${parts.join('')}${look.under ?? ''}<g id="overlay"></g>${hits(s, look)}</g></svg>`;
}

/** A garden's two squares under one picture (a lawn with a swing set, or a pool), wide or tall as the garden lies. */
function gardenPicture(cells: Pos[], id: number | string): string {
  const r0 = Math.min(...cells.map((q) => q.r)), c0 = Math.min(...cells.map((q) => q.c));
  const r1 = Math.max(...cells.map((q) => q.r)), c1 = Math.max(...cells.map((q) => q.c));
  const x = cx(c0), y = cy(r0), w = (c1 - c0 + 1) * S, h = (r1 - r0 + 1) * S;
  const pic = pick(['house-garden-1', 'house-garden-2'], `garden${id}`)!;
  return `<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="6" fill="#5f9a4a" opacity=".55"/><image href="${pic}" x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" preserveAspectRatio="xMidYMid meet"/>`;
}

function garden(g: Pos): string {
  const x = cx(g.c), y = cy(g.r);
  return `<rect x="${x + 1}" y="${y + 1}" width="${S - 2}" height="${S - 2}" rx="4" fill="#3f8a3a" stroke="#1f4a1c"/><circle cx="${x + 9}" cy="${y + 10}" r="3" fill="#f0a0c0"/><circle cx="${x + 20}" cy="${y + 19}" r="3" fill="#f6e070"/><circle cx="${x + 11}" cy="${y + 22}" r="2.5" fill="#fff"/>`;
}

function restaurant(r: Restaurant, look: MapLook): string {
  const x = cx(r.topLeft.c), y = cy(r.topLeft.r);
  const hex = COLOUR_HEX[look.colour(r.owner)];
  const e = cornerCell(r.topLeft, r.entrance);
  const ex = cx(e.c) + S / 2, ey = cy(e.r) + S / 2;
  const soon = r.status === 'coming_soon';
  const colour = look.colour(r.owner);
  const pic = soon ? 'restaurant-coming-soon' : 'restaurant-' + colour;
  if (hasArt(pic)) {
    // the chain's building centred inside a plate of its colour (never over the road), the entrance marked as before
    return `<g data-rest="${r.id}" data-owner="${r.owner}">
<rect x="${x + 3}" y="${y + 3}" width="${2 * S - 6}" height="${2 * S - 6}" rx="9" fill="${hex}" fill-opacity="${soon ? .35 : .55}" stroke="${hex}" stroke-width="2.5"/>
<image href="${artUrl(pic)}" x="${x + 5}" y="${y + 5}" width="${2 * S - 10}" height="${2 * S - 10}" preserveAspectRatio="xMidYMid meet"/>
<circle cx="${ex}" cy="${ey}" r="7" fill="#fff" stroke="#000a" stroke-width="1.5"/><path d="M${ex - 3} ${ey + 4}v-6a3 3 0 0 1 6 0v6z" fill="${hex}"/>
${soon ? `<rect x="${x + 6}" y="${y + 2 * S - 15}" width="${2 * S - 12}" height="12" rx="3" fill="#000c"/><text x="${x + S}" y="${y + 2 * S - 6}" font-size="8.5" font-weight="700" text-anchor="middle" fill="#fff">SOON</text>` : ''}
</g>`;
  }
  return `<g data-rest="${r.id}" data-owner="${r.owner}" ${soon ? 'opacity=".72"' : ''}>
<rect x="${x + 2}" y="${y + 2}" width="${2 * S - 4}" height="${2 * S - 4}" rx="6" fill="${hex}" stroke="#000a" stroke-width="2"/>
<path d="M${x + 12} ${y + 28}L${x + S} ${y + 13}L${x + 2 * S - 12} ${y + 28}z" fill="#fff8"/><rect x="${x + 18}" y="${y + 28}" width="${2 * S - 36}" height="18" fill="#fff6"/>
<circle cx="${ex}" cy="${ey}" r="7" fill="#fff" stroke="#000a" stroke-width="1.5"/><path d="M${ex - 3} ${ey + 4}v-6a3 3 0 0 1 6 0v6z" fill="${hex}"/>
${soon ? `<rect x="${x + 6}" y="${y + 2 * S - 17}" width="${2 * S - 12}" height="13" rx="3" fill="#000c"/><text x="${x + S}" y="${y + 2 * S - 7}" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">SOON</text>` : ''}
</g>`;
}

function campaign(s: GameState, c: Campaign, look: MapLook): string {
  const hex = COLOUR_HEX[look.colour(c.owner)];
  const left = c.eternal ? '∞' : String(c.remaining);
  if (c.airplane) {
    const t = MARKETING_TILES.find((m) => m.number === c.number)!;
    const a = c.airplane;
    const size = t.size!;
    let x = 0, y = 0, w = 0, h = 0;
    if (a.side === 'N' || a.side === 'S') { x = cx(a.offset); w = size * S; h = M - 8; y = a.side === 'N' ? 4 : M + s.map.height * S + 4; }
    else { y = cy(a.offset); h = size * S; w = M - 8; x = a.side === 'W' ? 4 : M + s.map.width * S + 4; }
    return `<g data-campaign="${c.number}" data-owner="${c.owner}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#f3ead2" stroke="${hex}" stroke-width="2.5"/>
${hasArt('marketing-airplane') ? planeArt(x, y, w, h)
  : `<g transform="translate(${x + w / 2 - 12},${y + h / 2 - 12})"><svg width="24" height="24" viewBox="0 0 20 20" style="color:#334">${campaignIcon('airplane', 20).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`}
${h > w
  // a tall strip: what it advertises at the top, its number and turns left at the bottom, all inside the strip
  ? `${goodSvg(c.good as never, 16, x + w / 2 - 8, y + 5)}<text x="${x + w / 2}" y="${y + h - 16}" font-size="9" font-weight="700" text-anchor="middle" fill="#334">#${c.number}</text><text x="${x + w / 2}" y="${y + h - 6}" font-size="9" font-weight="700" text-anchor="middle" fill="${hex}">${left}</text>`
  : badge(x + w - 12, y + 3, c.number, left, c.good)}</g>`;
  }
  const r0 = Math.min(...c.cells.map((q) => q.r)), c0 = Math.min(...c.cells.map((q) => q.c));
  const r1 = Math.max(...c.cells.map((q) => q.r)), c1 = Math.max(...c.cells.map((q) => q.c));
  const x = cx(c0), y = cy(r0), w = (c1 - c0 + 1) * S, h = (r1 - r0 + 1) * S;
  if (hasArt('marketing-' + c.type)) {
    // the campaign's picture on a plate of the owner's colour; what it advertises on its face, then its number and turns left
    return `<g data-campaign="${c.number}" data-owner="${c.owner}"><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="5" fill="#f3ead2" fill-opacity=".85" stroke="${hex}" stroke-width="2.5"/>
<image href="${artUrl('marketing-' + c.type)}" x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" preserveAspectRatio="xMidYMid meet"/>
<g transform="translate(${x + w / 2 - 8},${y + h / 2 - 10})"><circle cx="8" cy="8" r="9" fill="#fff" stroke="${hex}" stroke-width="1.6"/>${goodSvg(c.good, 14, 1, 1)}</g>
<rect x="${x + 2}" y="${y + h - 13}" width="22" height="11" rx="3" fill="#fffd"/><text x="${x + 4}" y="${y + h - 4.5}" font-size="8.5" font-weight="700" fill="#334">#${c.number}</text>
<rect x="${x + w - 15}" y="${y + 2}" width="13" height="11" rx="3" fill="${hex}"/><text x="${x + w - 8.5}" y="${y + 10.5}" font-size="8.5" font-weight="700" text-anchor="middle" fill="#fff">${left}</text></g>`;
  }
  return `<g data-campaign="${c.number}" data-owner="${c.owner}"><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="4" fill="#f3ead2" stroke="${hex}" stroke-width="2.5"/>
<g transform="translate(${x + 3},${y + 3})">${campaignIcon(c.type, 13, '#334').replace('<svg', '<svg x="0" y="0"')}</g>
<g transform="translate(${x + w - 17},${y + h - 17})">${goodSvg(c.good, 14, 0, 0)}</g>
<text x="${x + 5}" y="${y + h - 5}" font-size="9" font-weight="700" fill="#334">#${c.number}</text>
<text x="${x + w - 5}" y="${y + 11}" font-size="9" font-weight="700" text-anchor="end" fill="${hex}">${left}</text></g>`;
}

/** The airplane picture in its strip: only the plane (the picture is mostly its banner, too thin to read at strip
 *  size), as big as the strip is thick, in the middle; turned a quarter turn in a tall strip (east or west edge), so it
 *  flies along it. */
function planeArt(x: number, y: number, w: number, h: number): string {
  const tall = h > w;
  const t = (tall ? w : h) - 4; // the strip's thickness
  const pw = t * 1.15, ph = t; // the plane's part of the picture is a little wider than tall
  const mx = x + w / 2, my = y + h / 2;
  return `<g transform="rotate(${tall ? 90 : 0} ${mx} ${my})"><svg x="${mx - pw / 2}" y="${my - ph / 2}" width="${pw}" height="${ph}" viewBox="325 225 187 163" preserveAspectRatio="xMidYMid meet"><image href="${artUrl('marketing-airplane')}" width="512" height="392"/></svg></g>`;
}

function badge(x: number, y: number, n: number, left: string, good: string): string {
  return `<text x="${x}" y="${y + 9}" font-size="9" font-weight="700" text-anchor="end" fill="#334">#${n} · ${left}</text>${goodSvg(good as never, 12, x - 50, y)}`;
}

function hits(s: GameState, look: MapLook): string {
  const out: string[] = [];
  for (let r = 0; r < s.map.height; r++)
    for (let c = 0; c < s.map.width; c++) {
      const go = look.go.has(`${r},${c}`);
      const no = !go && look.blocked?.get(`${r},${c}`);
      if (no) {
        const x = cx(c) + 3, y = cy(r) + 3, w = S - 6;
        out.push(`<g class="cellno" data-tip="${no}"><rect class="cellhit" data-cell="${r},${c}" x="${cx(c)}" y="${cy(r)}" width="${S}" height="${S}"/><rect x="${x}" y="${y}" width="${w}" height="${w}" rx="4"/><path d="M${x + 5} ${y + 5}L${x + w - 5} ${y + w - 5}M${x + w - 5} ${y + 5}L${x + 5} ${y + w - 5}"/></g>`);
        continue;
      }
      out.push(`<rect class="cellhit${go ? ' go' : ''}" data-cell="${r},${c}" x="${cx(c) + (go ? 1.5 : 0)}" y="${cy(r) + (go ? 1.5 : 0)}" width="${go ? S - 3 : S}" height="${go ? S - 3 : S}" rx="${go ? 4 : 0}"/>`);
    }
  for (const e of look.edges ?? []) {
    const W = s.map.width * S, H = s.map.height * S;
    const [x, y, w, h] = e.side === 'N' ? [cx(e.i), 1, S, M - 4] : e.side === 'S' ? [cx(e.i), M + H + 3, S, M - 4]
      : e.side === 'W' ? [1, cy(e.i), M - 4, S] : [M + W + 3, cy(e.i), M - 4, S];
    out.push(`<rect class="edgehit" data-opt="${e.val.replace(/"/g, '&quot;')}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`);
  }
  if (look.selected) out.push(`<rect class="selcell" x="${cx(look.selected.c)}" y="${cy(look.selected.r)}" width="${S}" height="${S}"/>`);
  return out.join('');
}

/** The hover/selection overlay: ghost squares, a route, houses a campaign would reach. */
export function renderOverlay(s: GameState, p: Preview | null): string {
  if (!p) return '';
  const out: string[] = [];
  for (const q of p.ghost) out.push(`<rect class="ghost" x="${cx(q.c) + 1}" y="${cy(q.r) + 1}" width="${S - 2}" height="${S - 2}" rx="3"/>`);
  for (const q of p.garden ?? []) out.push(`<rect class="ghost" style="fill:#3f8a3a99" x="${cx(q.c) + 1}" y="${cy(q.r) + 1}" width="${S - 2}" height="${S - 2}" rx="3"/>`);
  if (p.tiles) for (const q of tilesCells(p.tiles)) out.push(`<rect x="${cx(q.c)}" y="${cy(q.r)}" width="${S}" height="${S}" fill="#9fd0ff22"/>`);
  if (p.tiles) {
    const pts = p.tiles.map((t) => `${cx(t.tc * TILE_SIZE) + (TILE_SIZE * S) / 2},${cy(t.tr * TILE_SIZE) + (TILE_SIZE * S) / 2}`).join(' ');
    out.push(`<polyline class="routeline" points="${pts}"/>`);
  }
  if (p.route?.length) {
    const pts = p.route.map((q) => `${cx(q.c) + S / 2},${cy(q.r) + S / 2}`).join(' ');
    out.push(`<polyline class="routeline" points="${pts}"/>`);
  }
  if (p.band) {
    const b = p.band;
    if (b.side === 'N' || b.side === 'S') out.push(`<rect x="${cx(b.offset)}" y="${M}" width="${b.size * S}" height="${s.map.height * S}" fill="#ffe9a04a" stroke="#ffe08a" stroke-width="2.5" stroke-dasharray="6 4"/>`);
    else out.push(`<rect x="${M}" y="${cy(b.offset)}" width="${s.map.width * S}" height="${b.size * S}" fill="#ffe9a04a" stroke="#ffe08a" stroke-width="2.5" stroke-dasharray="6 4"/>`);
  }
  for (const id of p.houses ?? []) {
    const h = s.map.houses.find((x) => x.id === id);
    if (!h) continue;
    const r0 = Math.min(...h.cells.map((q) => q.r)), c0 = Math.min(...h.cells.map((q) => q.c));
    out.push(`<rect x="${cx(c0)}" y="${cy(r0)}" width="${2 * S}" height="${2 * S}" rx="5" fill="none" stroke="#ffd76a" stroke-width="3.5"/>`);
  }
  return out.join('');
}

// ---------------------------------------------------------------- painted ground and roads
// The rules for drawing the city are in scripts/art/city_map.py (the reference renderer). No square has a picture of its own:
// the roads are drawn from the grid, so they always join across squares and tiles, and filled with painted materials
// repeated from one map origin, so the brushwork runs on across every edge. Sizes in squares, as there.
const VERGE = 0.16, PAVEMENT = 0.10, ROUND = 0.12, KERB = 0.022, LINE = 0.028, DASH = [0.16, 0.12];
const REPEAT: Record<string, number> = { asphalt: 2, pavement: 1.5, 'lawn-1': 3, 'lawn-2': 3, lot: 3, park: 1.5, rural: 4 };

function pattern(name: string): string {
  const n = REPEAT[name] * S;
  return `<pattern id="tex-${name}" patternUnits="userSpaceOnUse" x="${M}" y="${M}" width="${n}" height="${n}"><image href="${artUrl('ground-' + name)}" width="${n}" height="${n}" preserveAspectRatio="none"/></pattern>`;
}

function paintedGround(s: GameState): string {
  const H = s.map.height, W = s.map.width;
  const inside = (r: number, c: number) => r >= 0 && c >= 0 && r < H && c < W;
  const road = (r: number, c: number) => inside(r, c) && s.map.cells[r][c].kind === 'road';
  // A road heading straight at the map's edge runs on off it; off the map beside a road going elsewhere there is nothing.
  const linked = (r: number, c: number, dr: number, dc: number) =>
    inside(r + dr, c + dc) ? road(r + dr, c + dc) : road(r, c) && road(r - dr, c - dc);
  const defs = ['asphalt', 'pavement', 'lawn-1'].map(pattern).join('');
  const rects = (inset: number, grow: number) => {
    const out: string[] = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (!road(r, c)) continue;
      const n = (dr: number, dc: number) => linked(r, c, dr, dc);
      const x0 = cx(c) + (n(0, -1) ? 0 : inset) - grow, x1 = cx(c) + S - (n(0, 1) ? 0 : inset) + grow;
      const y0 = cy(r) + (n(-1, 0) ? 0 : inset) - grow, y1 = cy(r) + S - (n(1, 0) ? 0 : inset) + grow;
      out.push(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`);
      // inside of a bend or a junction block: fill the corner so the kerb curves instead of notching
      for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]])
        if (n(dr, 0) && n(0, dc) && linked(r, c, dr, dc))
          out.push(`<rect x="${cx(c) + (dc < 0 ? 0 : S / 2)}" y="${cy(r) + (dr < 0 ? 0 : S / 2)}" width="${S / 2}" height="${S / 2}"/>`);
    }
    return out.join('');
  };
  const rd = ROUND * S;
  // Each shape is drawn twice: filled, and stroked with round joins in the same paint, which rounds its outer corners.
  const shape = (paint: string, inset: number, grow = 0) =>
    `<g fill="${paint}" stroke="${paint}" stroke-width="${2 * rd}" stroke-linejoin="round">${rects(inset + rd, grow - 0)}</g>`;
  const v = (VERGE + PAVEMENT) * S;
  const lines: string[] = [], zebras: string[] = [];
  const per = (DASH[0] + DASH[1]) * S;
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (!road(r, c) || s.map.cells[r][c].bridge) continue;
    const nb = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([dr, dc]) => linked(r, c, dr, dc));
    const mx = cx(c) + S / 2, my = cy(r) + S / 2;
    if (nb.length >= 3) {
      // a junction: no centre line in it, a zebra crossing just inside each road that enters
      const st = 0.06 * S, gp = 0.05 * S, depth = 0.18 * S, half = S / 2 - v + 1;
      for (const [dr, dc] of nb)
        for (let o = -half; o < half - st; o += st + gp) {
          if (dc) zebras.push(`<rect x="${dc < 0 ? cx(c) + 1 : cx(c) + S - depth - 1}" y="${my + o}" width="${depth}" height="${st}"/>`);
          else zebras.push(`<rect x="${mx + o}" y="${dr < 0 ? cy(r) + 1 : cy(r) + S - depth - 1}" width="${st}" height="${depth}"/>`);
        }
      continue;
    }
    // centre line from the middle out to each road neighbour; dashes counted from the map's origin, so they run on across edges
    for (const [dr, dc] of nb) {
      const x2 = mx + (dc * S) / 2, y2 = my + (dr * S) / 2;
      const [a, b] = dc ? [Math.min(mx, x2), Math.max(mx, x2)] : [Math.min(my, y2), Math.max(my, y2)];
      const off = (a - M) % per;
      lines.push(dc ? `<line x1="${a}" y1="${my}" x2="${b}" y2="${my}" stroke-dashoffset="${off}"/>` : `<line x1="${mx}" y1="${a}" x2="${mx}" y2="${b}" stroke-dashoffset="${off}"/>`);
    }
  }
  const bridges: string[] = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++)
    if (s.map.cells[r][c].bridge) bridges.push(`<rect x="${cx(c) + 3}" y="${cy(r) - 1}" width="${S - 6}" height="${S + 2}" fill="#6a6c72" stroke="#2a2b2f" stroke-width="1.5"/>`);
  return `<defs>${defs}<clipPath id="roadclip">${rects(v, 0)}</clipPath></defs>
<rect x="${M}" y="${M}" width="${W * S}" height="${H * S}" fill="url(#tex-lawn-1)"/>
${shape('url(#tex-pavement)', VERGE * S)}
${shape('#3a4042', v, KERB * S)}
${shape('url(#tex-asphalt)', v)}
<g fill="#f0e8d4" clip-path="url(#roadclip)">${zebras.join('')}</g>
<g stroke="#ecce78" stroke-width="${LINE * S}" stroke-dasharray="${DASH[0] * S} ${DASH[1] * S}">${lines.join('')}</g>${bridges.join('')}`;
}
