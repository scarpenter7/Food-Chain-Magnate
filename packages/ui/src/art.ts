// Pictures. Every picture has a name from the art plan (docs/art-names.json on the illustrations
// branch): `<group>-<id>`, e.g. `employee-burger-chef`, `food-pizza`, `milestone-first-to-have-20`.
// When a built art set is present (art/sets.json + art/<set>/manifest.json next to the page), its
// pictures are used; anything missing is drawn here as a plain placeholder, so the set can grow a
// few pictures at a time and nothing in the UI changes when real art arrives.

import { EMPLOYEES } from '../../engine/src/index.js';
import type { EmployeeType, Good, MilestoneId } from '../../engine/src/index.js';

const manifest = new Map<string, string>(); // name -> url
/** Alternative pictures of the same thing: `house-3`, `house-3--2`, `house-3--3`... (base name -> names). */
const variants = new Map<string, string[]>();

/** Try to load the first art set. Silent when there is none (e.g. the single-file artifact). */
export async function loadArt(): Promise<boolean> {
  try {
    const sets = await (await fetch('art/sets.json')).json();
    // art/sets.json is written by scripts/art/build_art.py as { sets: ['midjourney', ...] }
    const list = Array.isArray(sets) ? sets : Array.isArray(sets?.sets) ? sets.sets : Object.keys(sets);
    const first = list[0];
    const id = typeof first === 'string' ? first : first?.id;
    if (!id) return false;
    const m = await (await fetch(`art/${id}/manifest.json`)).json();
    const items: Record<string, unknown> = m.pictures ?? m;
    for (const name of Object.keys(items)) {
      manifest.set(name, `art/${id}/${name}.webp`);
      const base = name.split('--')[0];
      if (!variants.has(base)) variants.set(base, []);
      variants.get(base)!.push(name);
    }
    document.body.classList.toggle('has-art', manifest.size > 0);
    return manifest.size > 0;
  } catch {
    return false;
  }
}

export const hasArt = (name: string) => manifest.has(name);
export const artUrl = (name: string) => manifest.get(name);

const hash = (s: string) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
/** One picture out of a pool of names (and their alternatives), the same one every time for the same key. */
export function pick(pool: string[], key: string): string | undefined {
  const all = pool.flatMap((b) => variants.get(b) ?? []);
  return all.length ? artUrl(all[hash(key) % all.length]) : undefined;
}

/** Plain <img> for a picture, or '' when the set does not have it. */
export const img = (name: string, cls = '', alt = '') => (hasArt(name) ? `<img class="${cls}" src="${artUrl(name)}" alt="${alt}" loading="lazy" draggable="false">` : '');

/** Map phase ids to their picture names. */
export const PHASE_ART: Record<string, string> = {
  restructuring: 'restructuring', order_of_business: 'order-of-business', working: 'working-9-to-5', dinnertime: 'dinnertime',
  payday: 'payday', marketing: 'marketing-campaigns', cleanup: 'cleanup',
};

export const kebab = (s: string) => s.replace(/_/g, '-');

// ---------------------------------------------------------------- names

export type Family =
  | 'ceo' | 'management' | 'kitchen' | 'drinks' | 'marketing' | 'recruiting' | 'training' | 'pricing' | 'growth' | 'service' | 'star';

export function familyOf(t: EmployeeType): Family {
  const d = EMPLOYEES[t];
  if (d.starRank) return 'star';
  switch (d.role) {
    case 'ceo': return 'ceo';
    case 'manager': return 'management';
    case 'kitchen': return 'kitchen';
    case 'buyer': return 'drinks';
    case 'marketeer': return 'marketing';
    case 'recruiter': return 'recruiting';
    case 'trainer': return 'training';
    case 'pricing': return 'pricing';
    case 'waitress': return 'service';
    default: return 'growth';
  }
}

export function employeeArtName(t: EmployeeType): string {
  const special: Partial<Record<EmployeeType, string>> = { movie_star_b: 'b-movie-star', movie_star_c: 'c-movie-star', movie_star_d: 'd-movie-star' };
  return 'employee-' + (special[t] ?? kebab(t));
}

const MILESTONE_ART: Record<MilestoneId, string> = {
  first_billboard: 'first-billboard', first_train: 'first-to-train', first_hire_3: 'first-to-hire-3',
  first_burger_marketed: 'first-burger-marketed', first_pizza_marketed: 'first-pizza-marketed', first_drink_marketed: 'first-drink-marketed',
  first_errand_boy: 'first-errand-boy', first_cash_20: 'first-to-have-20', first_burger_produced: 'first-burger-produced',
  first_pizza_produced: 'first-pizza-produced', first_waitress: 'first-waitress', first_throw_away: 'first-to-throw-away',
  first_lower_prices: 'first-to-lower-prices', first_cart_operator: 'first-cart-operator', first_airplane: 'first-airplane',
  first_radio: 'first-radio', first_cash_100: 'first-to-have-100', first_salary_20: 'first-to-pay-20-salaries', ketchup: 'ketchup',
};
export const milestoneArtName = (m: MilestoneId) => 'milestone-' + MILESTONE_ART[m];

// ---------------------------------------------------------------- colours

export const PLAYER_COLOURS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'] as const;
export const COLOUR_HEX: Record<string, string> = { red: '#d8483a', yellow: '#e5b92e', blue: '#3f7fd0', green: '#3fa45a', purple: '#9a5ed0', orange: '#e07a2e' };

const FAMILY_HEX: Record<Family, [string, string]> = {
  ceo: ['#e7c25a', '#8a6418'], management: ['#7a8090', '#2c2f38'], kitchen: ['#e07a5a', '#7a2c16'], drinks: ['#e3a84a', '#7a4c12'],
  marketing: ['#5ab0b0', '#1c5050'], recruiting: ['#8ab05a', '#3a5418'], training: ['#6a9ae0', '#22457a'], pricing: ['#b080d8', '#4a2a6a'],
  growth: ['#b08a62', '#553a20'], service: ['#e07aa8', '#6a2246'], star: ['#f0d070', '#8a6014'],
};

export const GOOD_HEX: Record<Good, string> = { burger: '#c8743a', pizza: '#e0a83a', beer: '#c9902a', lemonade: '#f0dc5a', soda: '#d84a4a' };

// ---------------------------------------------------------------- placeholder drawings

/** A food or drink icon for use inside the SVG map, at (x, y): an SVG <image> or drawing, never an HTML <img>
 *  (an HTML element inside an <svg> makes the browser close the <svg> there). */
export function goodSvg(g: Good, size: number, x: number, y: number): string {
  if (hasArt('food-' + g)) return `<image href="${artUrl('food-' + g)}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
  return goodIcon(g, size).replace('<svg', `<svg x="${x}" y="${y}"`);
}

/** A small food or drink icon (inline SVG), `size` px. */
export function goodIcon(g: Good, size = 16): string {
  const name = 'food-' + g;
  if (hasArt(name)) return `<img class="ic" src="${artUrl(name)}" width="${size}" height="${size}" alt="${g}">`;
  const s = size;
  let body = '';
  switch (g) {
    case 'burger':
      body = `<path d="M3 9a7 5 0 0 1 14 0z" fill="#e0a050"/><rect x="2.5" y="9.5" width="15" height="2.2" rx="1" fill="#6a3a1c"/><rect x="3" y="11.8" width="14" height="1.4" fill="#5aa040"/><path d="M3 13.4h14a2 2 0 0 1-2 2.6H5a2 2 0 0 1-2-2.6z" fill="#d8904a"/>`;
      break;
    case 'pizza':
      body = `<path d="M10 17L2.5 4.5a10 10 0 0 1 15 0z" fill="#f0c860" stroke="#b8742a" stroke-width="1.2"/><circle cx="8" cy="8" r="1.4" fill="#c8402a"/><circle cx="12" cy="7.5" r="1.3" fill="#c8402a"/><circle cx="10" cy="11.5" r="1.2" fill="#c8402a"/>`;
      break;
    default: {
      const fill = GOOD_HEX[g];
      body = `<path d="M8 2h4v3l2 3v9a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V8l2-3z" fill="${fill}" stroke="#0007" stroke-width="1"/><rect x="6.6" y="10" width="6.8" height="3.4" fill="#fffc"/>`;
      if (g === 'beer') body = `<rect x="4" y="4" width="10" height="13" rx="1.5" fill="${fill}" stroke="#0007"/><path d="M14 7h2a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 16 13h-2" fill="none" stroke="#0007" stroke-width="1.6"/><path d="M4 5a2.5 2 0 0 1 5-1.5a2.5 2 0 0 1 5 1.5z" fill="#fff"/>`;
      if (g === 'lemonade') body = `<path d="M5 4h10l-1.4 13H6.4z" fill="${fill}" stroke="#0007"/><circle cx="14" cy="5" r="3" fill="#f6ee80" stroke="#b8a42a"/>`;
    }
  }
  return `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 20 20" aria-label="${g}">${body}</svg>`;
}

const FAMILY_GLYPH: Record<Family, string> = {
  ceo: '<path d="M30 30l8 8 8-10 8 10 8-8-4 18H34z" fill="#fff8" />',
  management: '<path d="M46 40l4 6-4 18-4-18z" fill="#fff8"/>',
  kitchen: '<path d="M34 26a8 8 0 0 1 8-10a8 8 0 0 1 16 0a8 8 0 0 1 8 10v6H34z" fill="#fff9"/>',
  drinks: '<path d="M44 18h8v6l4 6v22H40V30l4-6z" fill="#fff8"/>',
  marketing: '<path d="M30 30l26-10v28L30 38z" fill="#fff8"/><rect x="24" y="30" width="8" height="8" fill="#fff8"/>',
  recruiting: '<circle cx="40" cy="30" r="6" fill="#fff8"/><circle cx="58" cy="30" r="6" fill="#fff8"/>',
  training: '<path d="M28 30l20-10 20 10-20 10z" fill="#fff8"/><path d="M36 34v8c4 4 20 4 24 0v-8" fill="#fff6"/>',
  pricing: '<path d="M30 22h18l18 18-18 18-18-18z" fill="#fff7"/><circle cx="38" cy="30" r="3" fill="#0004"/>',
  growth: '<path d="M30 52V36l18-14 18 14v16z" fill="#fff8"/>',
  service: '<ellipse cx="48" cy="36" rx="18" ry="4" fill="#fff8"/><path d="M38 32a10 8 0 0 1 20 0z" fill="#fff6"/>',
  star: '<path d="M48 16l6 14 15 1-12 9 4 15-13-9-13 9 4-15-12-9 15-1z" fill="#fff9"/>',
};

/** The picture window of an employee card: the real picture if the art set has it, else a placeholder. */
export function employeePicture(t: EmployeeType): string {
  const name = employeeArtName(t);
  // the card's own pre-cropped picture when the set has it (sharper than shrinking the whole portrait), else the portrait
  if (hasArt(name + '-card')) return `<img class="cardpic" src="${artUrl(name + '-card')}" alt="" draggable="false">${img('family-' + familyOf(t), 'fam')}`;
  if (hasArt(name)) return `<img class="portrait" src="${artUrl(name)}" alt="" draggable="false">${img('family-' + familyOf(t), 'fam')}`;
  const [a, b] = FAMILY_HEX[familyOf(t)];
  const initials = EMPLOYEES[t].name.split(/[\s-]+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).join('').slice(0, 3);
  return `<svg viewBox="0 0 96 77" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g-${t}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="96" height="77" fill="url(#g-${t})"/>${FAMILY_GLYPH[familyOf(t)]}
<text x="92" y="72" text-anchor="end" font-size="13" font-weight="700" fill="#fffc" font-family="Georgia,serif">${initials}</text></svg>`;
}

/** A milestone badge (small round placeholder). */
export function milestoneBadge(m: MilestoneId, size = 18): string {
  const name = milestoneArtName(m);
  // Big (the celebration): the milestone's own scene. Small (chips, badges): the trophy, which reads at 14px.
  if (size >= 60 && hasArt(name)) return `<img class="msart" src="${artUrl(name)}" style="height:${Math.round(size * 1.6)}px" alt="">`;
  if (hasArt('icon-milestone')) return `<img class="ic" src="${artUrl('icon-milestone')}" width="${size}" height="${size}" alt="">`;
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.5" fill="#e3ad4e" stroke="#6a4a12" stroke-width="1.5"/><path d="M10 4.5l1.6 3.5 3.8.3-2.9 2.4.9 3.7L10 12.4l-3.4 2 .9-3.7-2.9-2.4 3.8-.3z" fill="#6a4a12"/></svg>`;
}

const CAMPAIGN_GLYPH: Record<string, string> = {
  billboard: '<rect x="3" y="4" width="14" height="8" rx="1" fill="currentColor"/><rect x="9" y="12" width="2" height="5" fill="currentColor"/>',
  mailbox: '<path d="M4 8a4 4 0 0 1 8 0v8H4z" fill="currentColor"/><rect x="12" y="8" width="5" height="8" fill="currentColor" opacity=".7"/><rect x="7" y="16" width="2" height="3" fill="currentColor"/>',
  airplane: '<path d="M2 11l7-1 4-7h2l-2 7 5 1-5 1 2 7h-2l-4-7-7-1z" fill="currentColor"/>',
  radio: '<rect x="3" y="7" width="14" height="10" rx="2" fill="currentColor"/><path d="M6 7l8-4" stroke="currentColor" stroke-width="1.5"/><circle cx="13" cy="12" r="2.5" fill="#0006"/>',
};
export function campaignIcon(type: string, size = 16, colour = 'currentColor'): string {
  if (hasArt('marketing-' + type)) return `<img class="ic" src="${artUrl('marketing-' + type)}" width="${size}" height="${size}" alt="${type}">`;
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 20 20" style="color:${colour}">${CAMPAIGN_GLYPH[type] ?? ''}</svg>`;
}

const artIcon = (name: string, size = 16) => `<img class="ic" src="${artUrl(name)}" width="${size}" height="${size}" alt="">`;
export const ICONS = {
  get cash() { return hasArt('icon-cash') ? artIcon('icon-cash') : CASH_SVG; },
  get bank() { return hasArt('icon-bank') ? artIcon('icon-bank') : BANK_SVG; },
  restaurant: (hex: string, colour?: string) => (colour && hasArt('marker-chain-' + colour) ? artIcon('marker-chain-' + colour) : RESTAURANT_SVG(hex)),
};
const CASH_SVG = '<svg class="ic" width="14" height="14" viewBox="0 0 20 20"><rect x="1.5" y="5" width="17" height="10" rx="2" fill="#4a9a5a" stroke="#1c4a24"/><circle cx="10" cy="10" r="3" fill="#bfe8c4"/></svg>';
const RESTAURANT_SVG = (hex: string) => `<svg class="ic" width="14" height="14" viewBox="0 0 20 20"><path d="M2 9l8-6 8 6v9H2z" fill="${hex}" stroke="#0008"/><rect x="8" y="12" width="4" height="6" fill="#0006"/></svg>`;
const BANK_SVG = '<svg class="ic" width="14" height="14" viewBox="0 0 20 20"><path d="M2 7l8-5 8 5z" fill="#d9c08a"/><rect x="3" y="8" width="2.5" height="7" fill="#d9c08a"/><rect x="8.75" y="8" width="2.5" height="7" fill="#d9c08a"/><rect x="14.5" y="8" width="2.5" height="7" fill="#d9c08a"/><rect x="2" y="15.5" width="16" height="2.5" fill="#d9c08a"/></svg>';
