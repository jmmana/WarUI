import { type Host, rec, priv, wheelAcc, num, clamp } from './war-color-picker-pointer-internals.js';

const AXES: Record<string, number> = { vertical: 0, horizontal: 1, both: 2 };

export function wheel(h: Host, e: WheelEvent): void {
  const r = rec(h);
  if (r.wheelAdjust !== true) return;
  const p = priv(h);
  if (p.disabled || p.readonly) return;
  const slider = (e.target as Element).closest?.<HTMLElement>(
    '[role="slider"]',
  );
  if (!slider) return;
  if (r.wheelRequiresFocus === true && h.shadowRoot?.activeElement !== slider)
    return;
  const axis =
    AXES[typeof r.wheelAxis === 'string' ? r.wheelAxis : 'vertical'] ?? 0;
  const delta =
    axis === 0
      ? e.deltaY || (e.shiftKey ? e.deltaX : 0)
      : axis === 1
        ? e.deltaX || (e.shiftKey ? e.deltaY : 0)
        : Math.abs(e.deltaY) >= Math.abs(e.deltaX)
          ? e.deltaY
          : e.deltaX;
  const unit = e.deltaMode === 1 ? 3 : e.deltaMode === 2 ? 1 : 100;
  const acc = (wheelAcc.get(h) ?? 0) + delta / unit;
  const notches = Math.trunc(acc);
  wheelAcc.set(h, acc - notches);
  if (!notches) return;
  const panel =
    slider.closest('[data-panel]')?.getAttribute('data-panel') ?? 'area';
  const key = panel === 'hue' ? 'h' : panel === 'alpha' ? 'a' : 'v';
  const max = key === 'h' ? 360 : key === 'a' ? 1 : 100;
  const step = num(r.wheelStep, 1) * (key === 'a' ? 0.01 : 1);
  const color = { ...p.color };
  const next = clamp(
    color[key] - Math.sign(notches) * Math.abs(notches) * step,
    0,
    max,
  );
  if (next === color[key]) return;
  color[key] = next;
  e.preventDefault();
  p.setColor(color);
}
