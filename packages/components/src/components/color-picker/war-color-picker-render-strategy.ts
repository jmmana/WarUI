import { type Host, rec, type Full, priv } from './war-color-picker-render-internals.js';

/* ---- strategy ---- */
type Strategy = 'css' | 'canvas';

export const resolved = new WeakMap<object, Strategy>();

function canvasSupported(doc: Document): boolean {
  try {
    return !!doc.createElement('canvas').getContext?.('2d');
  } catch {
    return false;
  }
}

export function resolve(h: Host): { value: Strategy; reason: string } {
  const req = rec(h).renderStrategy;
  if (req === 'css') return { value: 'css', reason: 'requested' };
  if (req === 'canvas') return { value: 'canvas', reason: 'requested' };
  return canvasSupported(h.ownerDocument)
    ? { value: 'canvas', reason: 'canvas-available' }
    : { value: 'css', reason: 'canvas-unavailable' };
}


export /* ---- css gradients ---- */
const hsl = (h: number, s: number, l: number, a?: number) =>
  `hsl(${h} ${s}% ${l}%${a === undefined ? '' : ` / ${a}`})`;

const HUES = [0, 60, 120, 180, 240, 300, 360]
  .map((n) => hsl(n, 100, 50))
  .join(',');

const CHECKER = `conic-gradient(${hsl(0, 0, 80)} 25%,${hsl(0, 0, 95)} 0 50%,${hsl(0, 0, 80)} 0 75%,${hsl(0, 0, 95)} 0) 0 0/8px 8px`;

export const CSS =
  `:host([data-render="css"]) .area{background:linear-gradient(to top,${hsl(0, 0, 0)},${hsl(0, 0, 0, 0)}),linear-gradient(to right,${hsl(0, 0, 100)},hsl(var(--war-colorpicker-hue,0) 100% 50%))}` +
  `:host([data-render="css"]) .slider.hue{background:linear-gradient(to right,${HUES})}` +
  `:host([data-render="css"][data-vertical]) .slider.hue{background:linear-gradient(to bottom,${HUES})}` +
  `:host([data-render="css"]) .slider.alpha{background:linear-gradient(to right,${hsl(0, 0, 0, 0)},var(--war-colorpicker-alpha-base,${hsl(0, 100, 50)})),${CHECKER}}` +
  `:host([data-render="css"][data-vertical]) .slider.alpha{background:linear-gradient(to bottom,${hsl(0, 0, 0, 0)},var(--war-colorpicker-alpha-base,${hsl(0, 100, 50)})),${CHECKER}}` +
  `:host([data-containment="strict"]) .area{contain:layout paint style}:host([data-containment="content"]) .area{contain:layout style}` +
  `:host([data-thumb-positioning="transform"]) .thumb{left:0!important;top:0!important;translate:var(--war-cp-thumb-x,0) var(--war-cp-thumb-y,0)}` +
  `:host([data-war-dragging]) .thumb{will-change:transform}`;

const lastHue = new WeakMap<object, string>();

function hsvToHsl(c: Full): string {
  const s = c.s / 100,
    v = c.v / 100,
    l = v * (1 - s / 2),
    sl = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return hsl(Math.round(c.h), Math.round(sl * 100), Math.round(l * 100));
}

export function writeVars(h: Host): void {
  const c = priv(h).color;
  const hue = String(Math.round(c.h));
  if (lastHue.get(h) !== hue) {
    lastHue.set(h, hue);
    h.style.setProperty('--war-colorpicker-hue', hue);
  }
  if (h.shadowRoot?.querySelector('.slider.alpha'))
    h.style.setProperty('--war-colorpicker-alpha-base', hsvToHsl(c));
}

export function setCanvases(h: Host, on: boolean): void {
  const root = h.shadowRoot;
  if (!root) return;
  for (const el of root.querySelectorAll<HTMLElement>('[role="slider"]')) {
    const canvas = el.querySelector('canvas');
    if (!on && canvas) canvas.remove();
    if (on && !canvas) {
      const kind = el.closest('[data-panel]')?.getAttribute('data-panel');
      if (!kind) continue;
      const c = h.ownerDocument.createElement('canvas');
      c.dataset.paint = kind;
      c.setAttribute('aria-hidden', 'true');
      el.prepend(c);
    }
  }
}
