import type { WarScrollAreaScrollOptions, WarScrollAreaElementOptions } from './scroll-area-types.js';
import { EASINGS } from './scroll-area-constants.js';
import type { ScrollAreaHost } from './scroll-area-host.js';
import type { WarScrollArea } from './war-scroll-area.js';

/** Computes scrollTop for WarScrollArea. */
export function scrollTop(host: ScrollAreaHost): number {
  return host.viewport?.scrollTop ?? 0;
}

/** Updates scrollTop on WarScrollArea. */
export function setScrollTop(host: ScrollAreaHost, value: number): void {
  host.scrollTo({ top: value, behavior: 'instant' });
}

/** Computes scrollLeft for WarScrollArea. */
export function scrollLeft(host: ScrollAreaHost): number {
  return Math.abs(host.viewport?.scrollLeft ?? 0);
}

/** Updates scrollLeft on WarScrollArea. */
export function setScrollLeft(host: ScrollAreaHost, value: number): void {
  host.scrollTo({ left: value, behavior: 'instant' });
}

/** Executes scrollTo for WarScrollArea. */
export function scrollTo(host: ScrollAreaHost, options?: WarScrollAreaScrollOptions | number, y?: number,): void {
  const viewport = host.viewport;
  if (!viewport || host.locked) return;
  const target =
    typeof options === 'number' ? { left: options, top: y } : (options ?? {});
  const state = host.getScrollState();
  const clamp = (value: number, max: number) =>
    Math.max(0, max ? Math.min(value, max) : value);
  const top =
    target.top === undefined ? state.top : clamp(target.top, state.maxTop);
  const left =
    target.left === undefined
      ? state.left
      : clamp(target.left, state.maxLeft);
  const sign = host.direction === 'rtl' ? -1 : 1;
  const wanted = target.behavior ?? (host.smooth ? 'smooth' : 'instant');
  const behavior = host.reducedMotion ? 'instant' : wanted;
  const view = host.ownerDocument.defaultView!;
  view.cancelAnimationFrame(host.animation);
  const apply = (t: number, l: number) => {
    viewport.scrollTop = t;
    viewport.scrollLeft = l * sign;
  };
  if (behavior === 'smooth' && host.duration > 0) {
    let start: number | undefined;
    const step = (time: number) => {
      start ??= time;
      const part = Math.min(1, (time - start) / host.duration);
      const k = EASINGS[host.easing](part);
      apply(
        state.top + (top - state.top) * k,
        state.left + (left - state.left) * k,
      );
      if (part < 1) host.animation = view.requestAnimationFrame(step);
    };
    host.animation = view.requestAnimationFrame(step);
  } else if (behavior === 'smooth' && viewport.scrollTo) {
    viewport.scrollTo({ top, left: left * sign, behavior: 'smooth' });
  } else {
    apply(top, left);
    host.schedule();
  }
}

/** Executes scrollBy for WarScrollArea. */
export function scrollBy(host: ScrollAreaHost, options?: WarScrollAreaScrollOptions | number, y?: number,): void {
  const delta =
    typeof options === 'number' ? { left: options, top: y } : (options ?? {});
  const state = host.getScrollState();
  host.scrollTo({
    top: state.top + (delta.top ?? 0),
    left: state.left + (delta.left ?? 0),
    behavior: delta.behavior,
  });
}

/** Executes scrollToElement for WarScrollArea. */
export function scrollToElement(host: ScrollAreaHost, target: Element | string, options: WarScrollAreaElementOptions = {},): boolean {
  const viewport = host.viewport;
  const node =
    typeof target === 'string' ? host.querySelector(target) : target;
  if (!viewport || !node) return false;
  const box = viewport.getBoundingClientRect();
  const rect = node.getBoundingClientRect();
  const state = host.getScrollState();
  const place = (
    align: string,
    before: number,
    size: number,
    room: number,
  ) =>
    align === 'center'
      ? before - (room - size) / 2
      : align === 'end'
        ? before - (room - size)
        : align === 'nearest'
          ? before < 0
            ? before
            : Math.max(0, before + size - room)
          : before;
  const rtl = host.direction === 'rtl';
  const inline = rtl ? box.right - rect.right : rect.left - box.left;
  const offset = options.offset ?? 0;
  host.scrollTo({
    top:
      state.top +
      place(
        options.block ?? 'start',
        rect.top - box.top,
        rect.height,
        box.height,
      ) -
      offset -
      host.insetTop,
    left:
      state.left +
      place(options.inline ?? 'nearest', inline, rect.width, box.width),
    behavior: options.behavior,
  });
  return true;
}

/** Executes scrollToTop for WarScrollArea. */
export function scrollToTop(host: ScrollAreaHost): void {
  host.scrollTo({ top: 0 });
}

/** Executes scrollToBottom for WarScrollArea. */
export function scrollToBottom(host: ScrollAreaHost): void {
  host.scrollTo({ top: host.getMetrics().scrollHeight });
}

/** Executes scrollToStart for WarScrollArea. */
export function scrollToStart(host: ScrollAreaHost): void {
  host.scrollTo(host.orientation === 'horizontal' ? { left: 0 } : { top: 0 });
}

/** Executes scrollToEnd for WarScrollArea. */
export function scrollToEnd(host: ScrollAreaHost): void {
  const metrics = host.getMetrics();
  host.setPinned(true);
  host.scrollTo(
    host.orientation === 'horizontal'
      ? { left: metrics.scrollWidth }
      : { top: metrics.scrollHeight },
  );
}

/** Executes saveScrollState for WarScrollArea. */
export function saveScrollState(host: ScrollAreaHost): { top: number; left: number } {
  const { top, left } = host.getScrollState();
  return { top, left };
}

/** Executes restoreScrollState for WarScrollArea. */
export function restoreScrollState(host: ScrollAreaHost, state: { top?: number; left?: number }): void {
  host.scrollTo({ ...state, behavior: 'instant' });
}

/** Computes storage for WarScrollArea. */
export function storage(host: ScrollAreaHost): Storage | undefined {
  try {
    const view = host.ownerDocument.defaultView;
    return host.persistStorage === 'local'
      ? view?.localStorage
      : view?.sessionStorage;
  } catch {
    return undefined;
  }
}

/** Executes restoreScroll for WarScrollArea. */
export function restoreScroll(host: ScrollAreaHost): boolean {
  const raw = host.storage?.getItem(`war-scroll-area:${host.persistKey}`);
  if (!raw) return false;
  try {
    host.restoreScrollState(JSON.parse(raw) as { top: number });
    return true;
  } catch {
    return false;
  }
}

/** Executes setVirtualSize for WarScrollArea. */
export function setVirtualSize(host: ScrollAreaHost, size: number): void {
  host.virtualSize = size;
}

/** Executes lockScroll for WarScrollArea. */
export function lockScroll(host: ScrollAreaHost): void {
  host.locked = true;
}

/** Executes unlockScroll for WarScrollArea. */
export function unlockScroll(host: ScrollAreaHost): void {
  host.locked = false;
}

/** Executes completeRefresh for WarScrollArea. */
export function completeRefresh(host: ScrollAreaHost): void {
  host.refreshing = false;
  host.pull = '';
  host.shift(0);
}

/** Executes zoomTo for WarScrollArea. */
export function zoomTo(host: ScrollAreaHost, zoom: number, origin?: { x: number; y: number }): void {
  const next = Math.min(4, Math.max(0.25, zoom));
  const viewport = host.viewport;
  const previous = host.zoom;
  if (!viewport || next === previous) return;
  const point =
    origin ??
    (host.zoomOrigin === 'start'
      ? { x: 0, y: 0 }
      : { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 });
  const top = (viewport.scrollTop + point.y) * (next / previous) - point.y;
  const left =
    (Math.abs(viewport.scrollLeft) + point.x) * (next / previous) - point.x;
  host.zoom = next;
  void host.updateComplete.then(() =>
    host.scrollTo({ top, left, behavior: 'instant' }),
  );
}

/** Executes startAutoScroll for WarScrollArea. */
export function startAutoScroll(host: ScrollAreaHost, x = 0, y = host.autoScrollSpeed): void {
  host.autoDelta = { x, y };
  const view = host.ownerDocument.defaultView;
  if (host.auto || !view) return;
  const step = () => {
    host.scrollBy({
      left: host.autoDelta.x,
      top: host.autoDelta.y,
      behavior: 'instant',
    });
    host.auto = view.requestAnimationFrame(step);
  };
  host.auto = view.requestAnimationFrame(step);
}

/** Executes stopAutoScroll for WarScrollArea. */
export function stopAutoScroll(host: ScrollAreaHost): void {
  host.ownerDocument.defaultView?.cancelAnimationFrame(host.auto);
  host.auto = 0;
}

/** Executes announce for WarScrollArea. */
export function announce(host: ScrollAreaHost, message: string): void {
  host.announcement = message;
}
