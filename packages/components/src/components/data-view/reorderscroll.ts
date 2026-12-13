import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { ReorderHost } from './reorder.js';

declare module './reorder.js' {
  interface WarDataViewReorderOptions {
    /** Scroll while dragging near an edge. Default true. */
    autoScroll?: boolean;
    /** Edge band size in px. Default 40. */
    autoScrollEdgeSize?: number;
    /** Maximum px scrolled per frame. Default 20. */
    autoScrollMaxSpeed?: number;
    /** 'view' scrolls the innermost scrollable ancestor; 'page' the document. */
    autoScrollContainer?: 'view' | 'page';
  }
}

interface Loop {
  x: number;
  y: number;
  frame?: number;
}
const loops = new WeakMap<object, Loop>();

const scrollable = (el: Element): boolean => {
  const style = getComputedStyle(el);
  const y = /(auto|scroll|overlay)/.test(style.overflowY);
  const x = /(auto|scroll|overlay)/.test(style.overflowX);
  return (
    (y && el.scrollHeight > el.clientHeight) ||
    (x && el.scrollWidth > el.clientWidth)
  );
};

/** Innermost scrollable container under the point (view) or the page. */
export function scrollContainer(
  host: ReorderHost,
  x: number,
  y: number,
): Element | null {
  if (host.reorderOptions?.autoScrollContainer === 'page')
    return document.scrollingElement;
  const hits = host.shadowRoot?.elementsFromPoint?.(x, y) ?? [];
  const start = hits[0] ?? host;
  let node: Node | null = start;
  while (node) {
    if (node instanceof Element && scrollable(node)) return node;
    const parent: Node | null =
      node.parentNode ?? (node as ShadowRoot).host ?? null;
    node = parent;
    if (node === document) break;
  }
  return host.reorderOptions?.autoScrollContainer === 'view'
    ? null
    : document.scrollingElement;
}

/** Eased speed: 0 at the inner edge of the band, max at the very edge. */
export function speedFor(
  distance: number,
  edge: number,
  max: number,
  reduced: boolean,
): number {
  if (distance >= edge) return 0;
  const ratio = (edge - Math.max(0, distance)) / edge;
  const speed = max * ratio * ratio;
  return reduced ? Math.min(speed, max / 4) : speed;
}

const clamp = (value: number, max: number): number =>
  Math.min(Math.max(value, 0), Math.max(0, max));

/** One frame of scrolling; returns true when something scrolled. */
export function autoScrollStep(host: ReorderHost): boolean {
  const loop = loops.get(host);
  if (!loop) return false;
  const options = host.reorderOptions;
  const edge = options?.autoScrollEdgeSize ?? 40;
  const max = options?.autoScrollMaxSpeed ?? 20;
  const reduced =
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = scrollContainer(host, loop.x, loop.y);
  if (!el) return false;
  const box =
    el === document.scrollingElement
      ? { top: 0, left: 0, right: innerWidth, bottom: innerHeight }
      : el.getBoundingClientRect();
  const axis = (pos: number, lo: number, hi: number): number => {
    const down = speedFor(hi - pos, edge, max, reduced);
    const up = speedFor(pos - lo, edge, max, reduced);
    return down - up;
  };
  const dy = axis(loop.y, box.top, box.bottom);
  const dx = host.layout === 'grid' ? axis(loop.x, box.left, box.right) : 0;
  const top = clamp(el.scrollTop + dy, el.scrollHeight - el.clientHeight);
  const left = clamp(el.scrollLeft + dx, el.scrollWidth - el.clientWidth);
  const moved = top !== el.scrollTop || left !== el.scrollLeft;
  if (moved) {
    el.scrollTop = top;
    el.scrollLeft = left;
    dataViewFeatures.retarget?.(host);
  }
  return moved;
}

function tick(host: ReorderHost): void {
  const loop = loops.get(host);
  if (!loop) return;
  autoScrollStep(host);
  loop.frame = requestAnimationFrame(() => tick(host));
}

/** Called on every drag move: starts or updates the scroll loop. */
export function autoScroll(host: ReorderHost, x: number, y: number): void {
  if (host.reorderOptions?.autoScroll === false) return;
  const existing = loops.get(host);
  if (existing) {
    existing.x = x;
    existing.y = y;
    return;
  }
  const loop: Loop = { x, y };
  loops.set(host, loop);
  loop.frame = requestAnimationFrame(() => tick(host));
}

export function autoScrollStop(host: ReorderHost): void {
  const loop = loops.get(host);
  if (loop?.frame !== undefined) cancelAnimationFrame(loop.frame);
  loops.delete(host);
}

registerDataViewFeatures({
  autoScroll: autoScroll,
  autoScrollStep: autoScrollStep,
  autoScrollStop: autoScrollStop,
});
