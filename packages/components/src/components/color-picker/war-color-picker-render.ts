import { track } from './teardown.js';
import { features } from './features.js';
import { WarColorPicker } from './war-color-picker.js';
import { type Host, priv, rec } from './war-color-picker-render-internals.js';
import { CSS, resolve, resolved, setCanvases, writeVars } from './war-color-picker-render-strategy.js';
import { thumbs, paintArea, redraws, shared, instances, stats, lastKey } from './war-color-picker-render-cache.js';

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

