// Light animations: banners across the middle of the screen and floating numbers over the map.
// All of it lives in #fx (pointer-events: none) so it never blocks a click.

let timers: number[] = [];

const layer = () => document.getElementById('fx');
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export let fxEnabled = () => true;
export function setFxEnabled(f: () => boolean) { fxEnabled = f; }

function later(fn: () => void, ms: number) { timers.push(window.setTimeout(fn, ms)); }

export function fxClear() {
  for (const t of timers) clearTimeout(t);
  timers = [];
  pending = [];
  running = false;
  const l = layer();
  if (l) l.innerHTML = '';
}

export function fxBanner(title: string, sub = '', picture = '') {
  const l = layer();
  if (!l || !fxEnabled()) return;
  const el = document.createElement('div');
  el.className = 'fxi banner' + (picture ? ' pic' : '');
  // with a picture (a phase scene, the bank breaking), the scene sits behind the words as a wide strip
  if (picture) el.style.setProperty('--pic', `url("${picture}")`);
  el.innerHTML = `<div>${title}${sub ? `<small>${sub}</small>` : ''}</div>`;
  el.style.left = '50%';
  el.style.top = '38%';
  el.style.opacity = '0';
  el.style.transform = 'translate(-50%, -50%) scaleY(.4)';
  l.appendChild(el);
  const quick = reduced();
  el.animate(
    quick
      ? [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }]
      : [
        { opacity: 0, transform: 'translate(-50%, -50%) scaleY(.4)' },
        { opacity: 1, transform: 'translate(-50%, -50%) scaleY(1)', offset: .15 },
        { opacity: 1, transform: 'translate(-50%, -50%) scaleY(1)', offset: .8 },
        { opacity: 0, transform: 'translate(-50%, -60%) scaleY(1)' },
      ],
    { duration: picture ? 2000 : 1400, easing: 'ease-out', fill: 'forwards' },
  );
  later(() => el.remove(), picture ? 2100 : 1500);
}

/** Float a short text up from the element matching selector (on the map or elsewhere). */
export function fxFloat(selector: string, text: string, cls = '', colour?: string) {
  const l = layer();
  if (!l || !fxEnabled()) return;
  const target = document.querySelector(selector);
  if (!target) return;
  const r = target.getBoundingClientRect();
  if (!r.width && !r.height) return;
  const el = document.createElement('div');
  el.className = `fxi floater ${cls}`;
  el.textContent = text;
  if (colour) el.style.borderBottom = `2px solid ${colour}`;
  el.style.left = `${r.left + r.width / 2}px`;
  el.style.top = `${r.top + r.height / 2}px`;
  l.appendChild(el);
  el.animate(
    [
      { opacity: 0, transform: 'translate(-50%, -30%)' },
      { opacity: 1, transform: 'translate(-50%, -80%)', offset: .2 },
      { opacity: 1, transform: 'translate(-50%, -160%)', offset: .75 },
      { opacity: 0, transform: 'translate(-50%, -200%)' },
    ],
    { duration: reduced() ? 900 : 1500, easing: 'ease-out', fill: 'forwards' },
  );
  later(() => el.remove(), 1600);
}

/** Run steps one after another; each returns how long (ms) to wait before the next. */
/** One queue for the whole page: a move made while another move's animation is still playing waits
 *  its turn, so (say) two milestones claimed on back-to-back moves never show on top of each other. */
let pending: (() => number)[] = [];
let running = false;
function runNext() {
  const step = pending.shift();
  if (!step) { running = false; return; }
  running = true;
  later(runNext, Math.max(0, step()));
}
/** True while queued animations are still playing. */
export const fxBusy = () => running;
export function fxQueue(steps: (() => number)[]) {
  if (!fxEnabled() || !steps.length) return;
  pending.push(...steps);
  if (!running) runNext();
}

/**
 * Milestone celebration: a burst of light, the badge popping in, the milestone's name and reward,
 * and a shower of gold stars. Shown even with motion off (as a simple fade) because milestones matter.
 */
export function fxMilestone(badge: string, name: string, reward: string, who: string, colour: string, still = false) {
  const l = layer();
  if (!l) return;
  const quick = still || reduced();
  const el = document.createElement('div');
  el.className = 'fxi mscel';
  el.style.setProperty('--pc', colour);
  const stars = quick ? '' : Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * Math.PI * 2, d = 160 + (i % 5) * 38;
    return `<i class="star" style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--d:${(i % 7) * 40}ms">★</i>`;
  }).join('');
  el.innerHTML = `<div class="rays"></div>${stars}<div class="mscard"><div class="mstag">★ Milestone claimed ★</div><div class="msbadge">${badge}</div>
<div class="msname">${name}</div><div class="mswho"><span class="dot" style="background:${colour}"></span>${who}</div><div class="msreward">${reward}</div></div>`;
  l.appendChild(el);
  el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: quick ? 2200 : 2700, fill: 'forwards' });
  if (!quick) {
    el.querySelector('.mscard')!.animate(
      [{ transform: 'scale(.3) rotate(-8deg)' }, { transform: 'scale(1.12) rotate(2deg)', offset: 0.18 }, { transform: 'scale(1)', offset: 0.3 }, { transform: 'scale(1)' }],
      { duration: 2700, easing: 'ease-out', fill: 'forwards' },
    );
    el.querySelector('.rays')!.animate([{ transform: 'translate(-50%,-50%) rotate(0deg) scale(.4)' }, { transform: 'translate(-50%,-50%) rotate(70deg) scale(1.1)' }], { duration: 2700, fill: 'forwards' });
    for (const s of el.querySelectorAll<HTMLElement>('.star')) {
      s.animate(
        [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(calc(-50% + var(--x)), calc(-50% + var(--y))) scale(1) rotate(160deg)`, opacity: 0 }],
        { duration: 1500, delay: 120 + parseInt(s.style.getPropertyValue('--d')), easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' },
      );
    }
  }
  later(() => el.remove(), 2900);
}
