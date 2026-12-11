// Resizable panels: drag the gaps between the map and the company tray, between the main column and the side
// column, and between the record and the action panel. Double-click a gap to put it back. Sizes are kept per
// browser (localStorage) and live as CSS variables on <html>, so the page's full redraws leave them alone.

type Split = 'side' | 'tray' | 'foot';
const KEY = 'fcm-panels';
let sizes: Partial<Record<Split, number>> = {};
let dragging: { split: Split; layout: DOMRect; side: DOMRect } | null = null;

const clamp = (v: number, lo: number, hi: number) => Math.round(Math.max(lo, Math.min(hi, v)));

function apply() {
  const r = document.documentElement;
  const set = (name: string, v: number | undefined) => (v === undefined ? r.style.removeProperty(name) : r.style.setProperty(name, `${v}px`));
  set('--side-w', sizes.side);
  set('--tray-h', sizes.tray);
  set('--foot-h', sizes.foot);
  r.classList.toggle('tray-sized', sizes.tray !== undefined);
  r.classList.toggle('foot-sized', sizes.foot !== undefined);
}

function store() { try { localStorage.setItem(KEY, JSON.stringify(sizes)); } catch { /* private mode: sizes last for this visit */ } }

/** The three handles, placed by CSS: put this inside .layout. The one between record and action panel goes in .side. */
export const splitters = () => `<div class="split v" data-split="side" title="Drag to resize · double-click to reset"></div><div class="split h" data-split="tray" title="Drag to resize · double-click to reset"></div>`;
export const sideSplitter = () => `<div class="split h in" data-split="foot" title="Drag to resize · double-click to reset"></div>`;

export function initPanels() {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? '{}'); if (s && typeof s === 'object') for (const k of ['side', 'tray', 'foot'] as Split[]) if (typeof s[k] === 'number') sizes[k] = s[k]; } catch { /* ignore */ }
  apply();

  document.addEventListener('pointerdown', (ev) => {
    const el = (ev.target as HTMLElement).closest('[data-split]') as HTMLElement | null;
    const layout = document.querySelector('.layout');
    const side = document.querySelector('.side');
    if (!el || !layout || !side) return;
    ev.preventDefault();
    dragging = { split: el.dataset.split as Split, layout: layout.getBoundingClientRect(), side: side.getBoundingClientRect() };
    document.documentElement.classList.add('resizing', `resizing-${dragging.split}`);
  });
  document.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    const { split, layout, side } = dragging;
    if (split === 'side') sizes.side = clamp(layout.right - 8 - ev.clientX - 4, 300, layout.width * 0.6);
    if (split === 'tray') sizes.tray = clamp(layout.bottom - 8 - ev.clientY - 4, 90, layout.height - 260);
    if (split === 'foot') sizes.foot = clamp(side.bottom - ev.clientY - 4, 140, side.height - 100);
    apply();
  });
  document.addEventListener('pointerup', () => {
    if (!dragging) return;
    document.documentElement.classList.remove('resizing', `resizing-${dragging.split}`);
    dragging = null;
    store();
  });
  document.addEventListener('dblclick', (ev) => {
    const el = (ev.target as HTMLElement).closest('[data-split]') as HTMLElement | null;
    if (!el) return;
    delete sizes[el.dataset.split as Split];
    apply();
    store();
  });
}
