import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import type { WarColorPickerColor } from './color.js';
import { listen, track } from './teardown.js';

/**
 * Opt-in pointer interaction layer (area 11): device filtering, click behaviour,
 * fine and coarse drag modifiers, grab offsets, transform and RTL mapping,
 * lifecycle events, arbitration and wheel adjustment. It wraps the core drag
 * by intercepting events in the capture phase and re-dispatching adjusted ones.
 */
type Host = SwatchesHost & HTMLElement;
type Rec = Record<string, unknown>;
type Full = Required<WarColorPickerColor>;
interface Priv {
  color: Full;
  gesture:
    | { panel: string; pointerId: number; target: HTMLElement; start: Full }
    | undefined;
  currentValue: string;
  disabled: boolean;
  readonly: boolean;
  sliderOrientation: string;
  formatOptions?: { valueType?: string };
  setColor(v: WarColorPickerColor): void;
  cancelGesture(): void;
  event(name: string, detail: unknown): void;
}
const rec = (h: object) => h as Rec;
const priv = (h: object) => h as unknown as Priv;
const num = (v: unknown, d: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : d;
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

interface Drag {
  id: number;
  type: string;
  panel: string;
  lx: number;
  ly: number;
  vx: number;
  vy: number;
  start: string;
}
const drags = new WeakMap<object, Drag>();
const lastType = new WeakMap<object, string>();
const wired = new WeakSet<object>();
const wheelAcc = new WeakMap<object, number>();
let busy = false;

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
function resend(target: EventTarget, e: PointerEvent, x: number, y: number) {
  busy = true;
  try {
    target.dispatchEvent(new PointerEvent(e.type, init(e, x, y)));
  } finally {
    busy = false;
  }
}
function held(name: unknown, e: { [k: string]: unknown }): boolean {
  return (
    typeof name === 'string' && name !== 'none' && e[`${name}Key`] === true
  );
}
const detail = (h: Host, d: Drag) => ({
  pointerType: d.type,
  channel: d.panel,
  startValue: d.start,
  currentValue: priv(h).currentValue,
});
function emit(h: Host, name: string, d: Drag, extra: Rec = {}) {
  const payload = { ...detail(h, d), ...extra };
  priv(h).event(name, payload);
  (
    rec(h)[`on${name[0]!.toUpperCase()}${name.slice(1)}`] as
      ((x: unknown) => void) | undefined
  )?.(payload);
}

/** Cumulative linear transform (scale, rotation, flips) of an element and its ancestors. */
function matrixOf(el: Element): DOMMatrix | undefined {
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
function mapPoint(el: HTMLElement, x: number, y: number): [number, number] {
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

function allowed(h: Host, e: PointerEvent): boolean {
  const r = rec(h);
  const type = e.pointerType || 'mouse';
  const types = r.pointerTypes;
  if (Array.isArray(types) && !types.includes(type)) return false;
  if (e.button > 0 || (e.buttons & 32) === 32) return false;
  if (r.pointerArbitration === 'primary-only' && e.isPrimary === false)
    return false;
  return true;
}
function down(h: Host, e: PointerEvent): void {
  if (busy) return;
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
    if (r.pointerArbitration === 'latest') {
      p.gesture.pointerId = e.pointerId;
      const d = drags.get(h);
      if (d) {
        d.id = e.pointerId;
        d.lx = d.vx = e.clientX;
        d.ly = d.vy = e.clientY;
      }
    }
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
const raw = new WeakMap<object, [number, number]>();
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
function afterDown(h: Host, e: PointerEvent): void {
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
function move(h: Host, e: PointerEvent): void {
  if (busy) return;
  const d = drags.get(h);
  const g = priv(h).gesture;
  if (!d || !g || e.pointerId !== d.id) return;
  const r = rec(h);
  if (r.capturePointer === false && !e.composedPath().includes(h)) {
    e.stopImmediatePropagation();
    return;
  }
  const f = held(r.fineAdjustModifier, e as unknown as Rec)
    ? num(r.fineAdjustFactor, 0.1)
    : held(r.coarseAdjustModifier, e as unknown as Rec)
      ? num(r.coarseAdjustFactor, 4)
      : 1;
  const box = g.target.getBoundingClientRect();
  const dx = e.clientX - d.lx,
    dy = e.clientY - d.ly;
  d.lx = e.clientX;
  d.ly = e.clientY;
  let vx = d.vx + dx * f,
    vy = d.vy + dy * f;
  if (f !== 1) {
    vx = clamp(vx, box.left, box.right);
    vy = clamp(vy, box.top, box.bottom);
  }
  d.vx = vx;
  d.vy = vy;
  if (e.type === 'pointermove') emit(h, 'dragMove', d);
  let [x, y] = [vx, vy];
  if (r.transformAware !== false && matrixOf(g.target)) {
    [x, y] = mapPoint(g.target, vx, vy);
  }
  if (r.updateScheduling === 'raf' && e.type === 'pointermove') {
    e.stopImmediatePropagation();
    schedule(h, e, x, y);
    return;
  }
  if (x !== e.clientX || y !== e.clientY) {
    e.stopImmediatePropagation();
    resend(h.ownerDocument, e, x, y);
  }
}
interface Queued {
  e: PointerEvent;
  x: number;
  y: number;
}
const queued = new WeakMap<object, Queued>();
const frames = new WeakMap<object, number>();
const counts = new WeakMap<object, { events: number; frames: number }>();
const tally = (h: Host) => {
  let c = counts.get(h);
  if (!c) counts.set(h, (c = { events: 0, frames: 0 }));
  return c;
};
function schedule(h: Host, e: PointerEvent, x: number, y: number): void {
  tally(h).events++;
  queued.set(h, { e, x, y });
  const win = h.ownerDocument.defaultView;
  if (frames.has(h) || !win) return;
  frames.set(
    h,
    win.requestAnimationFrame(() => flush(h, true)),
  );
}
function flush(h: Host, frame: boolean): void {
  const handle = frames.get(h);
  if (handle !== undefined && !frame)
    h.ownerDocument.defaultView?.cancelAnimationFrame(handle);
  frames.delete(h);
  const q = queued.get(h);
  queued.delete(h);
  if (!q || !drags.has(h)) return;
  tally(h).frames++;
  let { x, y } = q;
  if (rec(h).usePointerCoalescing === true) {
    const list = q.e.getCoalescedEvents?.() ?? [];
    const last = list[list.length - 1];
    if (last && x === q.e.clientX && y === q.e.clientY) {
      x = last.clientX;
      y = last.clientY;
    }
  }
  resend(h.ownerDocument, q.e, x, y);
}
const geo = new WeakMap<
  object,
  { reads: number; drop(): void; clear(): void }
>();
const lastReads = new WeakMap<object, number>();
function cacheGeometry(h: Host, el: HTMLElement): void {
  const own = Object.getOwnPropertyDescriptor(el, 'getBoundingClientRect');
  const real = el.getBoundingClientRect.bind(el);
  let rect: DOMRect | undefined;
  const st = {
    reads: 0,
    clear: () => (rect = undefined),
    drop: () => {
      if (own) Object.defineProperty(el, 'getBoundingClientRect', own);
      else delete (el as Partial<HTMLElement>).getBoundingClientRect;
      doc.removeEventListener('scroll', st.clear, true);
      win?.removeEventListener('resize', st.clear);
      lastReads.set(h, st.reads);
    },
  };
  const doc = h.ownerDocument,
    win = doc.defaultView;
  el.getBoundingClientRect = () => {
    if (!rect) {
      rect = real();
      st.reads++;
    }
    return rect;
  };
  doc.addEventListener('scroll', st.clear, true);
  win?.addEventListener('resize', st.clear);
  geo.set(h, st);
}
function up(h: Host, e: PointerEvent): void {
  if (busy) return;
  const d = drags.get(h);
  if (!d || e.pointerId !== d.id) return;
  flush(h, false);
  move(h, e);
  drags.delete(h);
  geo.get(h)?.drop();
  geo.delete(h);
  h.removeAttribute('data-war-dragging');
  const p = priv(h);
  queueMicrotask(() => {
    emit(h, 'dragEnd', d);
    if (!p.formatOptions?.valueType || p.formatOptions.valueType === 'string')
      emit(h, 'valueCommit', d, { value: p.currentValue });
  });
}
function cancel(h: Host, reason: string): void {
  const d = drags.get(h);
  if (!d) return;
  drags.delete(h);
  queued.delete(h);
  geo.get(h)?.drop();
  geo.delete(h);
  h.removeAttribute('data-war-dragging');
  if (reason === 'escape' && rec(h).revertOnCancel === false) {
    const g = priv(h).gesture;
    if (g) {
      resend(
        h.ownerDocument,
        new PointerEvent('pointerup', { pointerId: g.pointerId }),
        d.vx,
        d.vy,
      );
      emit(h, 'dragEnd', d);
      return;
    }
  }
  if (reason === 'escape') priv(h).cancelGesture();
  emit(h, 'dragCancel', d, { reason });
}
const AXES: Record<string, number> = { vertical: 0, horizontal: 1, both: 2 };
function wheel(h: Host, e: WheelEvent): void {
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
const BASE =
  '.area{touch-action:var(--war-cp-touch-action,none)}.slider{touch-action:var(--war-cp-track-touch-action,none)}' +
  '.thumb{-webkit-touch-callout:none;user-select:none}:host([data-dragging]){user-select:none}' +
  ':host([data-rtl-mirror]) .slider{transform:scaleX(-1)}';
function rtl(h: Host): boolean {
  const r = rec(h);
  const dir =
    h.dir ||
    (h.ownerDocument.defaultView?.getComputedStyle(h).direction ?? 'ltr');
  return dir === 'rtl' && r.mirrorTracksInRtl !== false;
}
function wire(h: Host): void {
  const root = h.shadowRoot;
  if (!root || !h.isConnected) return;
  const r = rec(h);
  let style = root.querySelector('style[data-pointer]');
  if (!style) {
    style = h.ownerDocument.createElement('style');
    style.setAttribute('data-pointer', '');
    style.textContent = BASE;
    root.append(style);
  }
  const set = (n: string, v: unknown) =>
    typeof v === 'string'
      ? h.style.setProperty(n, v)
      : h.style.removeProperty(n);
  set('--war-cp-touch-action', r.touchAction);
  set('--war-cp-track-touch-action', r.trackTouchAction);
  const mirror = rtl(h);
  if (mirror !== h.hasAttribute('data-rtl-mirror'))
    h.toggleAttribute('data-rtl-mirror', mirror);
  if (wired.has(h)) return;
  wired.add(h);
  track(h, () => {
    wired.delete(h);
    drags.delete(h);
    queued.delete(h);
    const handle = frames.get(h);
    if (handle !== undefined)
      h.ownerDocument.defaultView?.cancelAnimationFrame(handle);
    frames.delete(h);
    geo.get(h)?.drop();
    geo.delete(h);
  });
  const doc = h.ownerDocument;
  root.addEventListener('pointerdown', (e) => down(h, e as PointerEvent), true);
  root.addEventListener('pointerdown', (e) => afterDown(h, e as PointerEvent));
  root.addEventListener('wheel', (e) => wheel(h, e as WheelEvent), {
    passive: false,
  });
  root.addEventListener('contextmenu', (e) => {
    if ((e.target as Element).closest?.('.thumb')) e.preventDefault();
  });
  root.addEventListener('lostpointercapture', (e) => {
    const g = priv(h).gesture;
    if (
      g &&
      drags.has(h) &&
      r.capturePointer !== false &&
      (e as PointerEvent).pointerId === g.pointerId
    )
      cancel(h, 'lostpointercapture');
  });
  root.addEventListener(
    'keydown',
    (e) => {
      const k = e as KeyboardEvent;
      if (
        busy ||
        !h.hasAttribute('data-rtl-mirror') ||
        !(k.key === 'ArrowLeft' || k.key === 'ArrowRight') ||
        !(k.target as Element).closest?.('.slider')
      )
        return;
      k.stopImmediatePropagation();
      busy = true;
      try {
        k.target!.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: k.key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft',
            bubbles: true,
            composed: true,
            cancelable: true,
          }),
        );
      } finally {
        busy = false;
      }
    },
    true,
  );
  const guard =
    <T extends Event>(fn: (e: T) => void) =>
    (e: Event) => {
      if (!h.isConnected) return;
      fn(e as T);
    };
  listen(
    h,
    doc,
    'pointermove',
    guard<PointerEvent>((e) => move(h, e)),
    true,
  );
  listen(
    h,
    doc,
    'pointerup',
    guard<PointerEvent>((e) => up(h, e)),
    true,
  );
  listen(
    h,
    doc,
    'pointercancel',
    guard<PointerEvent>(() => cancel(h, 'pointercancel')),
    true,
  );
  listen(
    h,
    doc,
    'keydown',
    guard<KeyboardEvent>((e) => {
      if (e.key !== 'Escape' || !drags.has(h)) return;
      e.stopImmediatePropagation();
      cancel(h, 'escape');
    }),
    true,
  );
}
features.after.push((h) => wire(h));

for (const name of [
  'pointerTypes',
  'pointerArbitration',
  'trackClickBehavior',
  'areaClickBehavior',
  'preserveGrabOffset',
  'fineAdjustModifier',
  'fineAdjustFactor',
  'coarseAdjustModifier',
  'coarseAdjustFactor',
  'capturePointer',
  'touchAction',
  'trackTouchAction',
  'wheelAdjust',
  'wheelStep',
  'wheelRequiresFocus',
  'wheelAxis',
  'revertOnCancel',
  'updateScheduling',
  'usePointerCoalescing',
  'geometryCache',
  'onDragStart',
  'onDragMove',
  'onDragEnd',
  'onDragCancel',
  'onValueCommit',
  'transformAware',
  'mirrorTracksInRtl',
])
  WarColorPicker.createProperty(name, { attribute: false });

Object.defineProperty(WarColorPicker.prototype, 'lastPointerType', {
  get(this: Host) {
    return lastType.get(this);
  },
});
Object.defineProperty(WarColorPicker.prototype, 'isDragging', {
  get(this: Host) {
    return drags.has(this);
  },
});
Object.defineProperties(WarColorPicker.prototype, {
  pointerStats: {
    get(this: Host) {
      return { ...tally(this) };
    },
  },
  geometryReads: {
    get(this: Host) {
      return geo.get(this)?.reads ?? lastReads.get(this) ?? 0;
    },
  },
  invalidateGeometry: {
    value(this: Host) {
      geo.get(this)?.clear();
    },
  },
});
Object.defineProperty(WarColorPicker.prototype, 'pointerReadout', {
  value(this: Host, decimals = 2) {
    const c = priv(this).color;
    const round = (v: number) => Number(v.toFixed(decimals));
    return {
      raw: { h: c.h, s: c.s, v: c.v, a: c.a },
      rounded: { h: round(c.h), s: round(c.s), v: round(c.v), a: round(c.a) },
    };
  },
});

type Modifier = 'shift' | 'alt' | 'ctrl' | 'meta' | 'none';
interface DragDetail {
  pointerType: string;
  channel: string;
  startValue: string;
  currentValue: string;
}
declare module './war-color-picker.js' {
  interface WarColorPicker {
    pointerTypes: string[] | undefined;
    pointerArbitration: 'first' | 'primary-only' | 'latest' | undefined;
    trackClickBehavior: 'jump' | 'step' | 'none' | undefined;
    areaClickBehavior: 'jump' | 'none' | undefined;
    preserveGrabOffset: boolean | undefined;
    fineAdjustModifier: Modifier | undefined;
    fineAdjustFactor: number | undefined;
    coarseAdjustModifier: Modifier | undefined;
    coarseAdjustFactor: number | undefined;
    capturePointer: boolean | undefined;
    touchAction: string | undefined;
    trackTouchAction: string | undefined;
    wheelAdjust: boolean | undefined;
    wheelStep: number | undefined;
    wheelRequiresFocus: boolean | undefined;
    wheelAxis: 'vertical' | 'horizontal' | 'both' | undefined;
    revertOnCancel: boolean | undefined;
    updateScheduling: 'raf' | 'sync' | undefined;
    usePointerCoalescing: boolean | undefined;
    geometryCache: 'auto' | 'off' | undefined;
    readonly pointerStats: { events: number; frames: number };
    readonly geometryReads: number;
    invalidateGeometry(): void;
    onDragStart: ((detail: DragDetail) => void) | undefined;
    onDragMove: ((detail: DragDetail) => void) | undefined;
    onDragEnd: ((detail: DragDetail) => void) | undefined;
    onDragCancel:
      ((detail: DragDetail & { reason: string }) => void) | undefined;
    onValueCommit:
      ((detail: DragDetail & { value: string }) => void) | undefined;
    transformAware: boolean | undefined;
    mirrorTracksInRtl: boolean | undefined;
    readonly lastPointerType: string | undefined;
    readonly isDragging: boolean;
    pointerReadout(decimals?: number): {
      raw: WarColorPickerColor;
      rounded: WarColorPickerColor;
    };
  }
}
