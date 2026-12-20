import { type Host, priv, drags, gate, rec, lastType, clamp, num, type Drag } from './war-color-picker-pointer-internals.js';
import { allowed, mapPoint, resend, emit } from './war-color-picker-pointer-input.js';
import { geo, cacheGeometry } from './war-color-picker-pointer-drag.js';

/** Hands the active gesture to the newest pointer. */
function adoptPointer(h: Host, e: PointerEvent): void {
  const p = priv(h);
    p.gesture!.pointerId = e.pointerId;
    const d = drags.get(h);
    if (d) {
      d.id = e.pointerId;
      d.lx = d.vx = e.clientX;
      d.ly = d.vy = e.clientY;
    }
}


export function down(h: Host, e: PointerEvent): void {
  if (gate.busy) return;
  const t = e.target as Element;
  const slider = t.closest?.<HTMLElement>('[role="slider"]');
  if (!slider) return;
  const r = rec(h);
  const p = priv(h);
  lastType.set(h, e.pointerType || 'mouse');
  if (!allowed(h, e)) {
    e.stopImmediatePropagation();
    p.event('pointerIgnored', { pointerType: e.pointerType, button: e.button });
    return;
  }
  if (p.gesture && e.pointerId !== p.gesture.pointerId) {
    if (r.pointerArbitration === 'latest') adoptPointer(h, e);
    e.stopImmediatePropagation();
    return;
  }
  const onThumb = !!t.closest('.thumb');
  const area = !!slider.closest('.area');
  const mode = area ? r.areaClickBehavior : r.trackClickBehavior;
  if (!onThumb && mode === 'none') {
    e.stopImmediatePropagation();
    return;
  }
  if (!onThumb && mode === 'step' && !area) {
    e.stopImmediatePropagation();
    stepToward(h, slider, e, slider.getBoundingClientRect());
    return;
  }
  if (r.geometryCache === 'auto' && !geo.has(h)) cacheGeometry(h, slider);
  let [x, y] = [e.clientX, e.clientY];
  raw.set(h, [e.clientX, e.clientY]);
  if (onThumb && r.preserveGrabOffset !== false) {
    const tr = (t.closest('.thumb') as HTMLElement).getBoundingClientRect();
    if (tr.width > 0 || tr.height > 0) {
      x = tr.left + tr.width / 2;
      y = tr.top + tr.height / 2;
    }
  }
  if (r.transformAware !== false) [x, y] = mapPoint(slider, x, y);
  if (x !== e.clientX || y !== e.clientY) {
    e.stopImmediatePropagation();
    resend(t, e, x, y);
  }
}

export const raw = new WeakMap<object, [number, number]>();

function stepToward(
  h: Host,
  slider: HTMLElement,
  e: PointerEvent,
  rect: DOMRect,
): void {
  const p = priv(h);
  const [x] = mapPoint(slider, e.clientX, e.clientY);
  const vertical = p.sliderOrientation === 'vertical';
  const f = clamp(
    vertical
      ? (e.clientY - rect.top) / (rect.height || 1)
      : (x - rect.left) / (rect.width || 1),
    0,
    1,
  );
  const alpha = slider.closest('[data-panel]')?.getAttribute('data-panel');
  const step = num(rec(h).step, 5) || 5;
  const color = { ...p.color };
  const key = alpha === 'alpha' ? 'a' : alpha === 'value' ? 'v' : 'h';
  const max = key === 'h' ? 360 : key === 'a' ? 1 : 100;
  const unit = key === 'a' ? step / 100 : step;
  const target = f * max,
    cur = color[key];
  color[key] =
    Math.abs(target - cur) <= unit
      ? target
      : cur + Math.sign(target - cur) * unit;
  p.setColor(color);
}

export function afterDown(h: Host, e: PointerEvent): void {
  const g = priv(h).gesture;
  if (!g || e.pointerId !== g.pointerId) {
    geo.get(h)?.drop();
    geo.delete(h);
    return;
  }
  if (rec(h).capturePointer === false)
    g.target.releasePointerCapture?.(g.pointerId);
  const [rx, ry] = raw.get(h) ?? [e.clientX, e.clientY];
  const d: Drag = {
    id: g.pointerId,
    type: e.pointerType || 'mouse',
    panel: g.panel,
    lx: rx,
    ly: ry,
    vx: e.clientX,
    vy: e.clientY,
    start: priv(h).currentValue,
  };
  drags.set(h, d);
  raw.delete(h);
  h.setAttribute('data-war-dragging', '');
  emit(h, 'dragStart', d);
}
