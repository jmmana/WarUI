import type { WarScrollAreaVisibility } from './scroll-area-types.js';
import { thumbGeometry, type WarScrollAreaAxis } from './scroll-area-core.js';
import type { WarScrollAreaEdge, WarScrollAreaMetrics, WarScrollAreaScrollState } from './scroll-area-types.js';
import type { ScrollAreaHost } from './scroll-area-host.js';
import type { WarScrollArea } from './war-scroll-area.js';

/** Executes trackLength for WarScrollArea. */
export function trackLength(host: ScrollAreaHost, axis: WarScrollAreaAxis): number {
  const track = host.renderRoot.querySelector<HTMLElement>(
    `[part~="track-${axis}"]`,
  );
  const viewport = host.viewport;
  return (
    (axis === 'y' ? track?.clientHeight : track?.clientWidth) ||
    (axis === 'y' ? viewport?.clientHeight : viewport?.clientWidth) ||
    0
  );
}

/** Executes schedule for WarScrollArea. */
export function schedule(host: ScrollAreaHost, resized = false): void {
  const view = host.ownerDocument.defaultView;
  if (!view || host.frame) return;
  host.frame = view.requestAnimationFrame(() => {
    host.frame = 0;
    if (resized) host.applyStyles();
    host.recalculate();
  });
}

/** Executes recalculate for WarScrollArea. */
export function recalculate(host: ScrollAreaHost): void {
  const viewport = host.viewport;
  if (!viewport) return;
  const state = host.getScrollState();
  const metrics = host.getMetrics();
  const overflow = `${state.overflowX} ${state.overflowY}`;
  if (overflow !== host.lastOverflow) {
    const first = !host.lastOverflow;
    host.lastOverflow = overflow;
    if (!first || state.overflowX || state.overflowY)
      host.emit('overflow-change', {
        x: state.overflowX,
        y: state.overflowY,
      });
  }
  const measured = JSON.stringify(metrics);
  if (measured !== host.lastMetrics) {
    host.lastMetrics = measured;
    host.emit<WarScrollAreaMetrics>('metrics-change', metrics);
  }
  host.toggleAttribute('data-war-overflow-x', state.overflowX);
  host.toggleAttribute('data-war-overflow-y', state.overflowY);
  host.toggleAttribute(
    'data-war-at-start',
    host.orientation === 'horizontal' ? state.atStart : state.atTop,
  );
  host.toggleAttribute(
    'data-war-at-end',
    host.orientation === 'horizontal' ? state.atEnd : state.atBottom,
  );
  // Only a region that actually scrolls takes a tab stop.
  const focusable =
    host.focusableWhenScrollable && (state.overflowX || state.overflowY);
  if (focusable) viewport.setAttribute('tabindex', '0');
  else viewport.removeAttribute('tabindex');
  host.drawThumbs(state, metrics);
  host.drawEdges(state);
  if (host.anchorNode) host.anchorTop = host.offsetOf(host.anchorNode);
}

/** Updates visibility, size, transform, and ARIA value for a single scrollbar axis. */
function drawThumbAxis(host: ScrollAreaHost, axis: WarScrollAreaAxis, state: WarScrollAreaScrollState, metrics: WarScrollAreaMetrics, visibility: WarScrollAreaVisibility, overlayIdle: boolean): void {
  const bar = host.renderRoot.querySelector<HTMLElement>(
    `[part~="scrollbar-${axis}"]`,
  );
  if (!bar) return;
  const y = axis === 'y';
  const mode = y ? host.overflowY : host.overflowX;
  const overflowing = y ? state.overflowY : state.overflowX;
  bar.hidden =
    host.isNative ||
    visibility === 'never' ||
    !(overflowing || mode === 'scroll' || visibility === 'always') ||
    (!y && host.orientation === 'vertical' && mode === undefined) ||
    (y && host.orientation === 'horizontal' && mode === undefined);
  bar.toggleAttribute('data-hidden', overlayIdle);
  if (bar.hidden) return;
  const track = host.trackLength(axis);
  const { size, position } = thumbGeometry({
    viewport: y ? metrics.clientHeight : metrics.clientWidth,
    content: y ? metrics.scrollHeight : metrics.scrollWidth,
    offset: y ? state.top : state.left,
    track,
    minSize: host.minThumbSize,
    maxSize: host.maxThumbSize,
  });
  const thumb = bar.querySelector<HTMLElement>('[part~="thumb"]')!;
  thumb.hidden = !size;
  thumb.style.setProperty(y ? 'block-size' : 'inline-size', `${size}px`);
  const signed = !y && host.direction === 'rtl' ? -position : position;
  thumb.style.setProperty(
    'transform',
    y
      ? `translate3d(0, ${position}px, 0)`
      : `translate3d(${signed}px, 0, 0)`,
  );
  if (host.accessibleScrollbars)
    bar.setAttribute(
      'aria-valuenow',
      String(Math.round((y ? state.progressY : state.progressX) * 100)),
    );
}

/** Positions and colors scrollbar markers along the vertical track. */
function drawTrackMarkers(host: ScrollAreaHost, metrics: WarScrollAreaMetrics): void {
  for (const marker of host.renderRoot.querySelectorAll<HTMLElement>(
    '[part~="marker"]',
  )) {
    const at = Number(marker.dataset['at']);
    const share = at <= 1 ? at : at / (metrics.scrollHeight || 1);
    marker.style.setProperty(
      'inset-block-start',
      `${Math.min(1, share) * 100}%`,
    );
    if (marker.dataset['color'])
      marker.style.setProperty('background', marker.dataset['color']);
  }
}

/** Executes drawThumbs for WarScrollArea. */
export function drawThumbs(host: ScrollAreaHost, state: WarScrollAreaScrollState, metrics: WarScrollAreaMetrics,): void {
  const visibility = host.resolvedVisibility;
  const overlayIdle =
    visibility === 'hover'
      ? !host.hovering && !host.dragging
      : visibility === 'scroll'
        ? !host.scrolling && !host.dragging
        : false;
  for (const axis of ['x', 'y'] as const) drawThumbAxis(host, axis, state, metrics, visibility, overlayIdle);
  const corner =
    host.renderRoot.querySelector<HTMLElement>('[part~="corner"]');
  if (corner)
    corner.hidden = [
      ...host.renderRoot.querySelectorAll<HTMLElement>('[part~="scrollbar"]'),
    ].some((bar) => bar.hidden);
  drawTrackMarkers(host, metrics);
}

/** Executes drawEdges for WarScrollArea. */
export function drawEdges(host: ScrollAreaHost, state: WarScrollAreaScrollState): void {
  const mode = host.resolvedShadows;
  const on: Record<WarScrollAreaEdge, boolean> = {
    top: state.overflowY && !state.atTop,
    bottom: state.overflowY && !state.atBottom,
    start: state.overflowX && !state.atStart,
    end: state.overflowX && !state.atEnd,
  };
  for (const [edge, visible] of Object.entries(on))
    host.renderRoot
      .querySelector(`[part~="edge-${edge}"]`)
      ?.toggleAttribute(
        'data-on',
        visible && (mode === 'shadow' || mode === 'auto'),
      );
  const viewport = host.viewport!;
  if (mode !== 'fade') {
    viewport.style.removeProperty('mask-image');
    return;
  }
  const size = 'var(--war-scroll-shadow-size, 1.5rem)';
  const horizontal = host.orientation === 'horizontal';
  const rtl = host.direction === 'rtl';
  const first = horizontal ? on.start : on.top;
  const last = horizontal ? on.end : on.bottom;
  const to = horizontal ? (rtl ? 'to left' : 'to right') : 'to bottom';
  viewport.style.setProperty(
    'mask-image',
    `linear-gradient(${to}, transparent, black ${first ? size : '0px'}, black calc(100% - ${last ? size : '0px'}), transparent)`,
  );
}

/** Executes getMetrics for WarScrollArea. */
export function getMetrics(host: ScrollAreaHost): WarScrollAreaMetrics {
  const viewport = host.viewport;
  return {
    scrollWidth: viewport?.scrollWidth ?? 0,
    scrollHeight: viewport?.scrollHeight ?? 0,
    clientWidth: viewport?.clientWidth ?? 0,
    clientHeight: viewport?.clientHeight ?? 0,
  };
}

/** Executes getScrollState for WarScrollArea. */
export function getScrollState(host: ScrollAreaHost): WarScrollAreaScrollState {
  const metrics = host.getMetrics();
  const viewport = host.viewport;
  const top = viewport?.scrollTop ?? 0;
  const left = Math.abs(viewport?.scrollLeft ?? 0);
  const maxTop = Math.max(0, metrics.scrollHeight - metrics.clientHeight);
  const maxLeft = Math.max(0, metrics.scrollWidth - metrics.clientWidth);
  return {
    top,
    left,
    maxTop,
    maxLeft,
    progressX: maxLeft ? Math.min(1, left / maxLeft) : 0,
    progressY: maxTop ? Math.min(1, top / maxTop) : 0,
    atTop: top <= 1,
    atBottom: top >= maxTop - 1,
    atStart: left <= 1,
    atEnd: left >= maxLeft - 1,
    overflowX: maxLeft > 1 && host.orientation !== 'vertical',
    overflowY: maxTop > 1 && host.orientation !== 'horizontal',
  };
}

/** Computes hasOverflow for WarScrollArea. */
export function hasOverflow(host: ScrollAreaHost): boolean {
  const state = host.getScrollState();
  return state.overflowX || state.overflowY;
}

/** Computes scrollProgressX for WarScrollArea. */
export function scrollProgressX(host: ScrollAreaHost): number {
  return host.getScrollState().progressX;
}

/** Executes thumbSize for WarScrollArea. */
export function thumbSize(host: ScrollAreaHost, axis: WarScrollAreaAxis = 'y'): number {
  return (
    host.controller?.getState()[axis === 'y' ? 'thumbY' : 'thumbX'].size ?? 0
  );
}
