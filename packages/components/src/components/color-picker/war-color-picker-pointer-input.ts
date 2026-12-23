import { gate, type Host, type Drag, priv, type Rec, rec } from './war-color-picker-pointer-internals.js';

function init(e: PointerEvent, x: number, y: number): PointerEventInit {
  return {
    pointerId: e.pointerId,
    pointerType: e.pointerType,
    isPrimary: e.isPrimary,
    button: e.button,
    buttons: e.buttons,
    clientX: x,
    clientY: y,
    shiftKey: e.shiftKey,
    altKey: e.altKey,
    ctrlKey: e.ctrlKey,
    metaKey: e.metaKey,
    bubbles: true,
    composed: true,
    cancelable: true,
  };
}

export function resend(target: EventTarget, e: PointerEvent, x: number, y: number) {
  gate.busy = true;
  try {
    target.dispatchEvent(new PointerEvent(e.type, init(e, x, y)));
  } finally {
    gate.busy = false;
  }
}

export function held(name: unknown, e: { [k: string]: unknown }): boolean {
  return (
    typeof name === 'string' && name !== 'none' && e[`${name}Key`] === true
  );
}

export const detail = (h: Host, d: Drag) => ({
  pointerType: d.type,
  channel: d.panel,
  startValue: d.start,
  currentValue: priv(h).currentValue,
});

export function emit(h: Host, name: string, d: Drag, extra: Rec = {}) {
  const payload = { ...detail(h, d), ...extra };
  priv(h).event(name, payload);
  (
    rec(h)[`on${name[0]!.toUpperCase()}${name.slice(1)}`] as
      ((x: unknown) => void) | undefined
  )?.(payload);
}


/** Cumulative linear transform (scale, rotation, flips) of an element and its ancestors. */
export function matrixOf(el: Element): DOMMatrix | undefined {
  if (typeof DOMMatrix === 'undefined') return undefined;
  let m = new DOMMatrix();
  let n: Element | null = el;
  while (n) {
    const t = n.ownerDocument.defaultView?.getComputedStyle(n).transform;
    if (t && t !== 'none') m = new DOMMatrix(t).multiply(m);
    const root = n.getRootNode();
    n = n.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
  }
  return m.isIdentity ? undefined : m;
}

/** Maps a viewport point to the point whose untransformed fraction equals the local one. */
export function mapPoint(el: HTMLElement, x: number, y: number): [number, number] {
  const m = matrixOf(el);
  if (!m) return [x, y];
  const r = el.getBoundingClientRect();
  const w = el.offsetWidth,
    ht = el.offsetHeight;
  if (!m || !w || !ht || !r.width || !r.height) return [x, y];
  const inv = m.inverse();
  const cx = r.left + r.width / 2,
    cy = r.top + r.height / 2;
  const p = new DOMPoint(x - cx, y - cy).matrixTransform(
    new DOMMatrix([inv.a, inv.b, inv.c, inv.d, 0, 0]),
  );
  return [
    r.left + (p.x / w + 0.5) * r.width,
    r.top + (p.y / ht + 0.5) * r.height,
  ];
}


export function allowed(h: Host, e: PointerEvent): boolean {
  const r = rec(h);
  const type = e.pointerType || 'mouse';
  const types = r.pointerTypes;
  if (Array.isArray(types) && !types.includes(type)) return false;
  if (e.button > 0 || (e.buttons & 32) === 32) return false;
  if (r.pointerArbitration === 'primary-only' && e.isPrimary === false)
    return false;
  return true;
}
