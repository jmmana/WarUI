import { resolvedDirection, rec } from './war-color-picker-i18n.js';
import { clamp } from './color.js';
import { type Host, priv } from './war-color-picker-i18n-ui-internals.js';

export const CSS =
  ':host([data-dir="rtl"]){direction:rtl}:host([data-dir="ltr"]){direction:ltr}' +
  ':host([data-mirror~="hue"]) [data-panel="hue"] .slider,' +
  ':host([data-mirror~="alpha"]) [data-panel="alpha"] .slider,' +
  ':host([data-mirror~="area"]) [data-panel="area"] .area{transform:scaleX(-1)}' +
  '[data-i18n]{display:grid;gap:4px;margin-block-start:8px;font-size:12px}' +
  '[data-i18n] input{min-inline-size:0;inline-size:100%;box-sizing:border-box}';

export const dirs = new WeakMap<object, string>();

const wired = new WeakSet<object>();


/** Panels whose horizontal axis is mirrored in the current direction. */
export function mirrored(host: Host): Set<string> {
  const out = new Set<string>();
  if (resolvedDirection(host) !== 'rtl') return out;
  const r = rec(host);
  const vertical = r.sliderOrientation === 'vertical';
  if (r.mirrorSliders !== false && !vertical) {
    out.add('hue');
    out.add('alpha');
  }
  if (r.mirrorColorArea === true) out.add('area');
  return out;
}


/** Mirrors a pointer drag on a mirrored slider panel. */
function handleMirroredPointer(host: Host, e: PointerEvent): void {
      const slider = (e.target as Element).closest?.<HTMLElement>(
      '[role="slider"]',
    );
    const panel = slider?.closest<HTMLElement>('[data-panel]')?.dataset.panel;
    const p = priv(host);
    if (!slider || !panel || !mirrored(host).has(panel)) return;
    if (p.disabled || p.readonly || e.button > 0) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const start = { ...p.color };
    slider.setPointerCapture?.(e.pointerId);
    const apply = (ev: PointerEvent) => {
      const rect = slider.getBoundingClientRect();
      const x = clamp(1 - (ev.clientX - rect.left) / (rect.width || 1), 1);
      const y = clamp((ev.clientY - rect.top) / (rect.height || 1), 1);
      const c = { ...p.color };
      if (panel === 'hue') c.h = x * 360;
      else if (panel === 'alpha') c.a = x;
      else {
        c.s = x * 100;
        c.v = (1 - y) * 100;
      }
      p.input(c);
    };
    const up = (ev: PointerEvent) => {
      apply(ev);
      slider.removeEventListener('pointermove', apply);
      slider.removeEventListener('pointerup', up);
      slider.releasePointerCapture?.(ev.pointerId);
      p.commit(start);
    };
    apply(e);
    slider.addEventListener('pointermove', apply);
    slider.addEventListener('pointerup', up);
}


/** Swaps the left and right arrow keys on a mirrored slider panel. */
function handleMirroredKey(host: Host, e: KeyboardEvent): void {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const panel = (e.target as Element).closest?.<HTMLElement>('[data-panel]')
      ?.dataset.panel;
    if (!panel || !mirrored(host).has(panel)) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    priv(host).key(
      new KeyboardEvent('keydown', {
        key: e.key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft',
        shiftKey: e.shiftKey,
        altKey: e.altKey,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        bubbles: true,
        cancelable: true,
      }),
      panel,
    );
}


export function wire(host: Host): void {
  if (wired.has(host) || !host.shadowRoot) return;
  wired.add(host);
  const sr = host.shadowRoot;
  sr.addEventListener(
    'pointerdown',
    (raw) => handleMirroredPointer(host, raw as PointerEvent),
    true,
  );
  sr.addEventListener(
    'keydown',
    (raw) => handleMirroredKey(host, raw as KeyboardEvent),
    true,
  );
}
