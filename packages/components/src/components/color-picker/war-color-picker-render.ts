import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import type { WarColorPickerColor } from './color.js';
import { track } from './teardown.js';

/**
 * Opt-in rendering layer (area 12): strategy selection, pure CSS gradients,
 * high-DPI canvas with a bounded bitmap cache, thumb compositing options and
 * pausing while hidden. Nothing here runs unless the options are set.
 */
type Host = SwatchesHost & HTMLElement;
type Rec = Record<string, unknown>;
type Full = Required<WarColorPickerColor>;
const rec = (h: object) => h as Rec;
const priv = (h: object) =>
  h as unknown as {
    color: Full;
    sliderOrientation: string;
    gesture: unknown;
    event(name: string, detail: unknown): void;
    requestUpdate(): void;
    shouldUpdate?: () => boolean;
  };
const num = (v: unknown, d: number): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : d;

/* ---- strategy ---- */
type Strategy = 'css' | 'canvas';
const resolved = new WeakMap<object, Strategy>();
function canvasSupported(doc: Document): boolean {
  try {
    return !!doc.createElement('canvas').getContext?.('2d');
  } catch {
    return false;
  }
}
function resolve(h: Host): { value: Strategy; reason: string } {
  const req = rec(h).renderStrategy;
  if (req === 'css') return { value: 'css', reason: 'requested' };
  if (req === 'canvas') return { value: 'canvas', reason: 'requested' };
  return canvasSupported(h.ownerDocument)
    ? { value: 'canvas', reason: 'canvas-available' }
    : { value: 'css', reason: 'canvas-unavailable' };
}

/* ---- css gradients ---- */
const hsl = (h: number, s: number, l: number, a?: number) =>
  `hsl(${h} ${s}% ${l}%${a === undefined ? '' : ` / ${a}`})`;
const HUES = [0, 60, 120, 180, 240, 300, 360]
  .map((n) => hsl(n, 100, 50))
  .join(',');
const CHECKER = `conic-gradient(${hsl(0, 0, 80)} 25%,${hsl(0, 0, 95)} 0 50%,${hsl(0, 0, 80)} 0 75%,${hsl(0, 0, 95)} 0) 0 0/8px 8px`;
const CSS =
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
function writeVars(h: Host): void {
  const c = priv(h).color;
  const hue = String(Math.round(c.h));
  if (lastHue.get(h) !== hue) {
    lastHue.set(h, hue);
    h.style.setProperty('--war-colorpicker-hue', hue);
  }
  if (h.shadowRoot?.querySelector('.slider.alpha'))
    h.style.setProperty('--war-colorpicker-alpha-base', hsvToHsl(c));
}
function setCanvases(h: Host, on: boolean): void {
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

/* ---- bitmap cache ---- */
interface Entry {
  canvas: HTMLCanvasElement;
  bytes: number;
}
const shared = new Map<string, Entry>();
const instances = new WeakMap<object, Map<string, Entry>>();
const stats = { hits: 0, misses: 0, evictions: 0, bytes: 0 };
const redraws = new WeakMap<object, number>();
const lastKey = new WeakMap<object, string>();
function store(h: Host): Map<string, Entry> | undefined {
  const mode = rec(h).renderCache;
  if (mode === 'off') return undefined;
  if (mode === 'instance') {
    let m = instances.get(h);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    if (!m) instances.set(h, (m = new Map()));
    return m;
  }
  return shared;
}
function bytesOf(m: Map<string, Entry>): number {
  let n = 0;
  for (const e of m.values()) n += e.bytes;
  return n;
}
function remember(h: Host, key: string, entry: Entry): void {
  const m = store(h);
  if (!m) return;
  const max = num(rec(h).renderCacheSize, 32);
  const maxBytes = num(rec(h).renderCacheBytes, 16 * 1024 * 1024);
  m.set(key, entry);
  while (m.size > max || (m.size > 1 && bytesOf(m) > maxBytes)) {
    const oldest = m.keys().next().value as string;
    m.delete(oldest);
    stats.evictions++;
  }
  stats.bytes = bytesOf(shared);
}
function emitStats(h: Host): void {
  const detail = { ...stats, entries: shared.size };
  priv(h).event('cacheStats', detail);
  (rec(h).onCacheStats as ((d: unknown) => void) | undefined)?.(detail);
}
function gamut(h: Host): 'srgb' | 'display-p3' {
  const want = rec(h).canvasColorSpace;
  if (want !== 'display-p3' && want !== 'auto') return 'srgb';
  const mq = h.ownerDocument.defaultView?.matchMedia?.('(color-gamut: p3)');
  return mq?.matches ? 'display-p3' : 'srgb';
}
function dims(h: Host, canvas: HTMLCanvasElement) {
  const win = h.ownerDocument.defaultView;
  const dpr = num(rec(h).devicePixelRatioOverride, win?.devicePixelRatio ?? 1);
  const parent = canvas.parentElement;
  const cssW = parent?.clientWidth || 180,
    cssH = parent?.clientHeight || 120;
  let w = Math.round(cssW * dpr),
    ht = Math.round(cssH * dpr);
  const cap = num(rec(h).maxCanvasPixels, Infinity);
  if (w * ht > cap) {
    const k = Math.sqrt(cap / (w * ht));
    w = Math.max(1, Math.floor(w * k));
    ht = Math.max(1, Math.floor(ht * k));
  }
  return { w, h: ht, dpr, cssW, cssH };
}
function draw(
  h: Host,
  w: number,
  ht: number,
  hue: number,
): HTMLCanvasElement | undefined {
  const off = h.ownerDocument.createElement('canvas');
  off.width = w;
  off.height = ht;
  const ctx = off.getContext('2d', {
    colorSpace: gamut(h),
  } as CanvasRenderingContext2DSettings);
  if (!ctx) return undefined;
  ctx.fillStyle = hsl(hue, 100, 50);
  ctx.fillRect(0, 0, w, ht);
  const sat = ctx.createLinearGradient(0, 0, w, 0);
  sat.addColorStop(0, hsl(0, 0, 100));
  sat.addColorStop(1, hsl(0, 0, 100, 0));
  ctx.fillStyle = sat;
  ctx.fillRect(0, 0, w, ht);
  const val = ctx.createLinearGradient(0, 0, 0, ht);
  val.addColorStop(0, hsl(0, 0, 0, 0));
  val.addColorStop(1, hsl(0, 0, 0));
  ctx.fillStyle = val;
  ctx.fillRect(0, 0, w, ht);
  return off;
}
function paintArea(h: Host): void {
  const canvas = h.shadowRoot?.querySelector<HTMLCanvasElement>(
    'canvas[data-paint="area"]',
  );
  if (!canvas) return;
  const r = rec(h);
  const step = num(r.hueQuantization, 1);
  const hue = Math.round(priv(h).color.h / step) * step;
  const d = dims(h, canvas);
  const key = ['hsv', hue, d.w, d.h, d.dpr, gamut(h)].join('|');
  const m = store(h);
  let entry = m?.get(key);
  let fresh = false;
  if (entry) {
    m!.delete(key);
    m!.set(key, entry);
    stats.hits++;
  } else {
    stats.misses++;
    const off = draw(h, d.w, d.h, hue);
    if (!off) return;
    entry = { canvas: off, bytes: d.w * d.h * 4 };
    remember(h, key, entry);
    fresh = true;
  }
  canvas.width = d.w;
  canvas.height = d.h;
  canvas.getContext('2d')?.drawImage(entry.canvas, 0, 0);
  if (fresh || lastKey.get(h) !== key) {
    lastKey.set(h, key);
    if (fresh) {
      redraws.set(h, (redraws.get(h) ?? 0) + 1);
      const detail = {
        key,
        width: d.w,
        height: d.h,
        dpr: d.dpr,
        count: redraws.get(h),
      };
      priv(h).event('canvasRedraw', detail);
      (r.onCanvasRedraw as ((x: unknown) => void) | undefined)?.(detail);
    }
  }
  if (r.onCacheStats || r.renderCache !== undefined) emitStats(h);
}

/* ---- thumb ---- */
function thumbs(h: Host): void {
  const r = rec(h);
  const set = (n: string, v: unknown) =>
    typeof v === 'string' ? h.setAttribute(n, v) : h.removeAttribute(n);
  set('data-thumb-positioning', r.thumbPositioning);
  set('data-containment', r.containment);
  if (r.thumbPositioning !== 'transform') return;
  const c = priv(h).color;
  const area = h.shadowRoot?.querySelector<HTMLElement>('.area');
  if (area) {
    h.style.setProperty(
      '--war-cp-thumb-x',
      `${(c.s / 100) * area.clientWidth}px`,
    );
    h.style.setProperty(
      '--war-cp-thumb-y',
      `${(1 - c.v / 100) * area.clientHeight}px`,
    );
  }
}

/* ---- pausing ---- */
const paused = new WeakMap<object, boolean>();
const observers = new WeakMap<object, IntersectionObserver>();
function pause(h: Host, on: boolean): void {
  if (paused.get(h) === on) return;
  if (on && (priv(h).gesture || rec(h).isDragging)) return;
  paused.set(h, on);
  const d = { paused: on };
  priv(h).event(on ? 'pause' : 'resume', d);
  (rec(h)[on ? 'onPause' : 'onResume'] as ((x: unknown) => void) | undefined)?.(
    d,
  );
  if (!on) priv(h).requestUpdate();
}
function watch(h: Host): void {
  const want = rec(h).pauseWhenHidden === true;
  const existing = observers.get(h);
  if (!want) {
    existing?.disconnect();
    observers.delete(h);
    if (paused.get(h)) pause(h, false);
    return;
  }
  if (existing || typeof IntersectionObserver === 'undefined') return;
  const root = rec(h).visibilityRoot;
  const io = new IntersectionObserver(
    (entries) => {
      const last = entries[entries.length - 1];
      if (last) pause(h, !last.isIntersecting);
    },
    { root: root instanceof Element ? root : null },
  );
  io.observe(h);
  observers.set(h, io);
  track(h, () => {
    io.disconnect();
    observers.delete(h);
    paused.delete(h);
  });
  const p = priv(h);
  p.shouldUpdate = () => !paused.get(h);
}
function after(h: Host): void {
  if (!h.isConnected) return;
  const r = rec(h);
  watch(h);
  if (paused.get(h)) return;
  const root = h.shadowRoot;
  if (!root) return;
  if (!root.querySelector('style[data-render]')) {
    const s = h.ownerDocument.createElement('style');
    s.setAttribute('data-render', '');
    s.textContent = CSS;
    root.append(s);
  }
  thumbs(h);
  const { value, reason } = resolve(h);
  const prev = resolved.get(h);
  const optIn =
    r.renderStrategy !== undefined ||
    r.renderCache !== undefined ||
    r.devicePixelRatioOverride !== undefined ||
    r.maxCanvasPixels !== undefined ||
    r.canvasColorSpace !== undefined;
  if (!optIn) return;
  if (prev !== value) {
    resolved.set(h, value);
    h.setAttribute('data-render', value);
    const detail = {
      requested: r.renderStrategy ?? 'auto',
      resolved: value,
      reason,
    };
    priv(h).event('renderStrategyResolved', detail);
    (r.onRenderStrategyResolved as ((d: unknown) => void) | undefined)?.(
      detail,
    );
  }
  h.toggleAttribute('data-vertical', priv(h).sliderOrientation === 'vertical');
  if (value === 'css') {
    setCanvases(h, false);
    writeVars(h);
  } else {
    setCanvases(h, true);
    paintArea(h);
  }
}
features.after.push((h) => after(h));

for (const name of [
  'renderStrategy',
  'onRenderStrategyResolved',
  'canvasColorSpace',
  'maxCanvasPixels',
  'onCanvasRedraw',
  'devicePixelRatioOverride',
  'renderCache',
  'renderCacheSize',
  'renderCacheBytes',
  'hueQuantization',
  'onCacheStats',
  'thumbPositioning',
  'containment',
  'pauseWhenHidden',
  'visibilityRoot',
  'onPause',
  'onResume',
])
  WarColorPicker.createProperty(name, { attribute: false });
Object.defineProperties(WarColorPicker.prototype, {
  resolvedRenderStrategy: {
    get(this: Host) {
      return resolved.get(this) ?? resolve(this).value;
    },
  },
  cssLayerCount: {
    get(this: Host) {
      return resolved.get(this) === 'css' ? 2 : 0;
    },
  },
  canvasRedrawCount: {
    get(this: Host) {
      return redraws.get(this) ?? 0;
    },
  },
  isPaused: {
    get(this: Host) {
      return paused.get(this) === true;
    },
  },
  clearRenderCache: {
    value(this: Host) {
      shared.clear();
      instances.delete(this);
      stats.bytes = 0;
      lastKey.delete(this);
      priv(this).requestUpdate();
    },
  },
  renderCacheStats: {
    value() {
      return { ...stats, entries: shared.size };
    },
  },
});

declare module './war-color-picker.js' {
  interface WarColorPicker {
    renderStrategy: 'auto' | 'css' | 'canvas' | undefined;
    onRenderStrategyResolved:
      | ((detail: {
          requested: string;
          resolved: string;
          reason: string;
        }) => void)
      | undefined;
    canvasColorSpace: 'srgb' | 'display-p3' | 'auto' | undefined;
    maxCanvasPixels: number | undefined;
    onCanvasRedraw:
      | ((detail: {
          key: string;
          width: number;
          height: number;
          dpr: number;
        }) => void)
      | undefined;
    devicePixelRatioOverride: number | undefined;
    renderCache: 'shared' | 'instance' | 'off' | undefined;
    renderCacheSize: number | undefined;
    renderCacheBytes: number | undefined;
    hueQuantization: number | undefined;
    onCacheStats:
      | ((detail: {
          hits: number;
          misses: number;
          evictions: number;
          bytes: number;
        }) => void)
      | undefined;
    thumbPositioning: 'transform' | 'inset' | undefined;
    containment: 'strict' | 'content' | 'none' | undefined;
    pauseWhenHidden: boolean | undefined;
    visibilityRoot: Element | undefined;
    onPause: ((detail: { paused: boolean }) => void) | undefined;
    onResume: ((detail: { paused: boolean }) => void) | undefined;
    readonly resolvedRenderStrategy: 'css' | 'canvas';
    readonly cssLayerCount: number;
    readonly canvasRedrawCount: number;
    readonly isPaused: boolean;
    clearRenderCache(): void;
    renderCacheStats(): {
      hits: number;
      misses: number;
      evictions: number;
      bytes: number;
      entries: number;
    };
  }
}
