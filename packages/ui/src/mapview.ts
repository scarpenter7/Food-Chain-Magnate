// The city map, drawn as SVG from the engine's map state. Placeholder drawings throughout; each
// piece is drawn by one function so real pictures can replace it piece by piece.

import type { GameState, Pos, Restaurant, Campaign } from '../../engine/src/index.js';
import { MARKETING_TILES } from '../../engine/src/index.js';
import { cornerCell } from '../../engine/src/map.js';
import { TILE_SIZE } from '../../engine/src/data/tiles.js';
import { goodIcon, campaignIcon, COLOUR_HEX, GOOD_HEX } from './art.js';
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
  selected?: Pos | null;
}

const isRoad = (s: GameState, r: number, c: number) => r >= 0 && c >= 0 && r < s.map.height && c < s.map.width && s.map.cells[r][c].kind === 'road';

export function mapSize(s: GameState) {
  return { w: s.map.width * S + 2 * M, h: s.map.height * S + 2 * M };
}

export function renderMap(s: GameState, look: MapLook): string {
  const { w, h } = mapSize(s);
  const parts: string[] = [];
  parts.push(`<rect x="0" y="0" width="${w}" height="${h}" fill="#25331f"/>`);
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
  // tile borders (distance is counted in tile borders crossed)
  for (let tr = 0; tr <= s.map.rows; tr++) parts.push(`<line x1="${M}" y1="${cy(tr * TILE_SIZE)}" x2="${M + s.map.width * S}" y2="${cy(tr * TILE_SIZE)}" stroke="#0005" stroke-width="1.5"/>`);
  for (let tc = 0; tc <= s.map.cols; tc++) parts.push(`<line x1="${cx(tc * TILE_SIZE)}" y1="${M}" x2="${cx(tc * TILE_SIZE)}" y2="${M + s.map.height * S}" stroke="#0005" stroke-width="1.5"/>`);
  // drink sources
  for (const d of s.map.drinks) {
    parts.push(`<g data-drink="${d.pos.r},${d.pos.c}"><rect x="${cx(d.pos.c) + 2}" y="${cy(d.pos.r) + 2}" width="${S - 4}" height="${S - 4}" rx="6" fill="#f3ead2" stroke="${GOOD_HEX[d.drink]}" stroke-width="2"/>
<g transform="translate(${cx(d.pos.c) + 4},${cy(d.pos.r) + 4})">${goodIcon(d.drink, S - 8).replace('<svg', '<svg x="0" y="0"')}</g></g>`);
  }
  // houses and gardens
  for (const hs of s.map.houses) {
    const r0 = Math.min(...hs.cells.map((q) => q.r)), c0 = Math.min(...hs.cells.map((q) => q.c));
    if (hs.garden) for (const g of hs.garden) parts.push(garden(g));
    const x = cx(c0), y = cy(r0);
    parts.push(`<g data-house="${hs.id}">
<rect x="${x + 2}" y="${y + 2}" width="${2 * S - 4}" height="${2 * S - 4}" rx="4" fill="#efe3c8" stroke="#6a4a2a" stroke-width="1.5"/>
<path d="M${x + 6} ${y + 18}L${x + S} ${y + 5}L${x + 2 * S - 6} ${y + 18}z" fill="#b8503a"/>
<rect x="${x + 2 * S - 22}" y="${y + 4}" width="18" height="14" rx="3" fill="#1b1410"/>
<text x="${x + 2 * S - 13}" y="${y + 14.5}" font-size="10" font-weight="700" text-anchor="middle" fill="#f6d36a">${hs.number}</text>
${hs.demand.map((g, i) => `<g data-owner="${hs.demandOwners?.[i] ?? ''}" transform="translate(${x + 5 + (i % 3) * 17},${y + 22 + Math.floor(i / 3) * 16})"><circle cx="8" cy="8" r="8.5" fill="#fff" stroke="${COLOUR_HEX[look.colour(hs.demandOwners?.[i] ?? '')] ?? '#888'}" stroke-width="2"/>${goodIcon(g, 14).replace('<svg', '<svg x="1" y="1"')}</g>`).join('')}
</g>`);
  }
  // campaigns on the board
  for (const c of s.campaigns) parts.push(campaign(s, c, look));
  // restaurants
  for (const r of s.restaurants) parts.push(restaurant(r, look));
  return `<svg id="mapsvg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><g id="mapview">${parts.join('')}<g id="overlay"></g>${hits(s, look)}</g></svg>`;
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
<g transform="translate(${x + w / 2 - 12},${y + h / 2 - 12})"><svg width="24" height="24" viewBox="0 0 20 20" style="color:#334">${campaignIcon('airplane', 20).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>
${badge(x + w - 12, y + 3, c.number, left, c.good)}</g>`;
  }
  const r0 = Math.min(...c.cells.map((q) => q.r)), c0 = Math.min(...c.cells.map((q) => q.c));
  const r1 = Math.max(...c.cells.map((q) => q.r)), c1 = Math.max(...c.cells.map((q) => q.c));
  const x = cx(c0), y = cy(r0), w = (c1 - c0 + 1) * S, h = (r1 - r0 + 1) * S;
  return `<g data-campaign="${c.number}" data-owner="${c.owner}"><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="4" fill="#f3ead2" stroke="${hex}" stroke-width="2.5"/>
<g transform="translate(${x + 3},${y + 3})">${campaignIcon(c.type, 13, '#334').replace('<svg', '<svg x="0" y="0"')}</g>
<g transform="translate(${x + w - 17},${y + h - 17})">${goodIcon(c.good, 14).replace('<svg', '<svg x="0" y="0"')}</g>
<text x="${x + 5}" y="${y + h - 5}" font-size="9" font-weight="700" fill="#334">#${c.number}</text>
<text x="${x + w - 5}" y="${y + 11}" font-size="9" font-weight="700" text-anchor="end" fill="${hex}">${left}</text></g>`;
}

function badge(x: number, y: number, n: number, left: string, good: string): string {
  return `<text x="${x}" y="${y + 9}" font-size="9" font-weight="700" text-anchor="end" fill="#334">#${n} · ${left}</text>${goodIcon(good as never, 12).replace('<svg', `<svg x="${x - 50}" y="${y}"`)}`;
}

function hits(s: GameState, look: MapLook): string {
  const out: string[] = [];
  for (let r = 0; r < s.map.height; r++)
    for (let c = 0; c < s.map.width; c++) {
      const go = look.go.has(`${r},${c}`);
      out.push(`<rect class="cellhit${go ? ' go' : ''}" data-cell="${r},${c}" x="${cx(c) + (go ? 1.5 : 0)}" y="${cy(r) + (go ? 1.5 : 0)}" width="${go ? S - 3 : S}" height="${go ? S - 3 : S}" rx="${go ? 4 : 0}"/>`);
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
    if (b.side === 'N' || b.side === 'S') out.push(`<rect x="${cx(b.offset)}" y="${M}" width="${b.size * S}" height="${s.map.height * S}" fill="#ffe9a022" stroke="#ffe08a" stroke-dasharray="6 4"/>`);
    else out.push(`<rect x="${M}" y="${cy(b.offset)}" width="${s.map.width * S}" height="${b.size * S}" fill="#ffe9a022" stroke="#ffe08a" stroke-dasharray="6 4"/>`);
  }
  for (const id of p.houses ?? []) {
    const h = s.map.houses.find((x) => x.id === id);
    if (!h) continue;
    const r0 = Math.min(...h.cells.map((q) => q.r)), c0 = Math.min(...h.cells.map((q) => q.c));
    out.push(`<rect x="${cx(c0)}" y="${cy(r0)}" width="${2 * S}" height="${2 * S}" rx="5" fill="none" stroke="#ffd76a" stroke-width="3.5"/>`);
  }
  return out.join('');
}
