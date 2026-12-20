import { type Host, rec, num, priv } from './war-color-picker-render-internals.js';
import { hsl } from './war-color-picker-render-strategy.js';

/* ---- bitmap cache ---- */
interface Entry {
  canvas: HTMLCanvasElement;
  bytes: number;
}

export const shared = new Map<string, Entry>();

export const instances = new WeakMap<object, Map<string, Entry>>();

export const stats = { hits: 0, misses: 0, evictions: 0, bytes: 0 };

export const redraws = new WeakMap<object, number>();

export const lastKey = new WeakMap<object, string>();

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

export function paintArea(h: Host): void {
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


export /* ---- thumb ---- */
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
