import type * as Gesture from './features/gesture.js';
import { thumbGeometry, offsetFromThumb, type WarScrollAreaAxis } from './scroll-area-core.js';
import type { WarScrollAreaEdge, WarScrollAreaEdgeDetail } from './scroll-area-types.js';
import { KEYS, capture } from './scroll-area-constants.js';
import { asScrollArea, type ScrollAreaHost } from './scroll-area-host.js';
import type { WarScrollArea } from './war-scroll-area.js';

/** Computes wheel delta along x/y axes taking direction and sideways flags into account. */
function resolveWheelStep(host: ScrollAreaHost, event: WheelEvent) {
  const unit = event.deltaMode === 1 ? 16 : 1;
  let x = event.deltaX * unit;
  let y = event.deltaY * unit;
  const sideways =
    (host.wheelToHorizontal && host.orientation === 'horizontal') ||
    (event.shiftKey && host.shiftWheelHorizontal);
  if (sideways && !x) {
    // A vertical wheel moves forward along the reading direction.
    x = y;
    y = 0;
  } else if (host.direction === 'rtl') x = -x;
  const state = host.getScrollState();
  const axis = Math.abs(x) > Math.abs(y) ? 'x' : 'y';
  const delta = axis === 'x' ? x : y;
  const max = axis === 'x' ? state.maxLeft : state.maxTop;
  const at = axis === 'x' ? state.left : state.top;
  return { x, y, sideways, state, axis, max, at, delta };
}

/** Applies wheel edge chaining, overscroll glow, or speed-adjusted scrolling. */
function applyWheelStep(host: ScrollAreaHost, event: WheelEvent, cancel: () => void): void {
  const { x, y, sideways, state, axis, max, at, delta } = resolveWheelStep(host, event);
  const edge: WarScrollAreaEdge | undefined =
    delta < 0 && at <= 0
      ? axis === 'x'
        ? 'start'
        : 'top'
      : delta > 0 && at >= max - 1
        ? axis === 'x'
          ? 'end'
          : 'bottom'
        : undefined;
  if (edge && max > 0) {
    host.showEdge(edge);
    const applies = host.chainAxis === 'both' || host.chainAxis === axis;
    host.chainSince ||= Date.now();
    if (
      applies &&
      (host.chain === 'none' ||
        Date.now() - host.chainSince < host.chainDelay)
    )
      return cancel();
    host.emit<WarScrollAreaEdgeDetail>('scroll-chain', { edge });
    return;
  }
  host.chainSince = 0;
  if (max > 0 && (host.wheelSpeed !== 1 || sideways) && !host.wheelPassive) {
    event.preventDefault();
    host.scrollBy({
      left: x * host.wheelSpeed,
      top: y * host.wheelSpeed,
      behavior: 'instant',
    });
  }
}

/** Handles onWheel callback for WarScrollArea. */
export function onWheel(host: ScrollAreaHost, event: WheelEvent) {
  const cancel = () => {
    if (!host.wheelPassive) event.preventDefault();
  };
  if (host.locked) return cancel();
  if (host.zoomable && (event.ctrlKey || event.metaKey)) {
    cancel();
    const box = host.viewport!.getBoundingClientRect();
    host.zoomTo(
      host.zoom * (event.deltaY < 0 ? 1.1 : 1 / 1.1),
      host.zoomOrigin === 'pointer'
        ? { x: event.clientX - box.left, y: event.clientY - box.top }
        : undefined,
    );
    return;
  }
  applyWheelStep(host, event, cancel);
}

/** Handles onKeyDown callback for WarScrollArea. */
export function onKeyDown(host: ScrollAreaHost, event: KeyboardEvent) {
  if (!host.keyboard || event.target !== host.viewport) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  let command = host.keymap?.[event.key] ?? KEYS[event.key];
  if (!command) return;
  if (event.key === ' ' && event.shiftKey) command = 'page-up';
  if (host.direction === 'rtl' && !host.keymap?.[event.key]) {
    if (command === 'start') command = 'end';
    else if (command === 'end') command = 'start';
  }
  event.preventDefault();
  host.run(command);
  host.emit('key-scroll', { command });
}

/** Handles onClick callback for WarScrollArea. */
export function onClick(host: ScrollAreaHost, event: MouseEvent) {
  if (!host.hashScroll) return;
  const link = event
    .composedPath()
    .find(
      (node): node is HTMLAnchorElement =>
        node instanceof host.ownerDocument.defaultView!.HTMLAnchorElement,
    );
  const hash = link?.getAttribute('href');
  if (hash?.startsWith('#') && host.followHash(hash)) event.preventDefault();
}

/** Handles onThumbDown callback for WarScrollArea. */
export function onThumbDown(host: ScrollAreaHost, event: PointerEvent) {
  if (event.button > 0 || host.locked || host.dragging) return;
  event.preventDefault();
  event.stopPropagation();
  const thumb = event.currentTarget as HTMLElement;
  const axis = thumb.dataset['axis'] as WarScrollAreaAxis;
  capture(thumb, event.pointerId);
  thumb.toggleAttribute('data-dragging', true);
  host.toggleAttribute('data-war-dragging', true);
  host.dragging = axis;
  host.setActivity();
  const point = (e: PointerEvent) => (axis === 'y' ? e.clientY : e.clientX);
  host.controller?.startDrag(axis, point(event));
  if (host.showPositionTooltip)
    host.tip = host.tipText(host.getScrollState());
  host.emit('thumb-drag-start', { axis });
  const move = (e: PointerEvent) => {
    if (e.pointerId !== event.pointerId) return;
    host.controller?.moveDrag(point(e));
    host.emit('thumb-drag', { axis });
  };
  const end = (e: PointerEvent) => {
    if (e.pointerId !== event.pointerId) return;
    thumb.removeEventListener('pointermove', move);
    thumb.removeEventListener('pointerup', end);
    thumb.removeEventListener('pointercancel', end);
    thumb.removeEventListener('lostpointercapture', end);
    thumb.removeAttribute('data-dragging');
    host.removeAttribute('data-war-dragging');
    host.controller?.endDrag();
    host.dragging = null;
    host.tip = '';
    host.setActivity();
    host.emit('thumb-drag-end', { axis });
  };
  thumb.addEventListener('pointermove', move);
  thumb.addEventListener('pointerup', end);
  thumb.addEventListener('pointercancel', end);
  thumb.addEventListener('lostpointercapture', end);
}

/** Executes repeat for WarScrollArea. */
export function repeat(host: ScrollAreaHost, step: () => boolean): void {
  host.stopRepeat();
  if (!step()) return;
  const again = (delay: number) => {
    host.repeatTimer = setTimeout(() => {
      if (step()) again(60);
    }, delay);
  };
  again(host.arrowRepeatDelay);
  host.ownerDocument.addEventListener('pointerup', host.stopRepeat, {
    once: true,
  });
}

/** Handles onTrackDown callback for WarScrollArea. */
export function onTrackDown(host: ScrollAreaHost, event: PointerEvent) {
  const track = event.currentTarget as HTMLElement;
  if (event.target !== track || event.button > 0) return;
  event.preventDefault();
  const axis = track.dataset['axis'] as WarScrollAreaAxis;
  const y = axis === 'y';
  const box = track.getBoundingClientRect();
  const pointer = y
    ? event.clientY - box.top
    : host.direction === 'rtl'
      ? box.right - event.clientX
      : event.clientX - box.left;
  const metrics = host.getMetrics();
  const data = {
    viewport: y ? metrics.clientHeight : metrics.clientWidth,
    content: y ? metrics.scrollHeight : metrics.scrollWidth,
    offset: 0,
    track: host.trackLength(axis),
    minSize: host.minThumbSize,
    maxSize: host.maxThumbSize,
  };
  const to = (offset: number) =>
    host.scrollTo(y ? { top: offset } : { left: offset });
  const thumb = () => {
    const state = host.getScrollState();
    return thumbGeometry({ ...data, offset: y ? state.top : state.left });
  };
  if (host.trackClick === 'jump') {
    const { size } = thumb();
    to(offsetFromThumb(pointer - size / 2, data, size));
    return;
  }
  const page = data.viewport - host.pageOverlap;
  const direction = pointer < thumb().position ? -1 : 1;
  host.repeat(() => {
    const { position, size } = thumb();
    if (direction < 0 ? pointer >= position : pointer <= position + size)
      return false;
    host.scrollBy(y ? { top: direction * page } : { left: direction * page });
    return true;
  });
}

/** Handles onPointerDown callback for WarScrollArea. */
export function onPointerDown(host: ScrollAreaHost, event: PointerEvent) {
  host.ownerDocument.defaultView?.cancelAnimationFrame(host.inertia);
  host.feature<typeof Gesture>('gesture')?.pointerDown(asScrollArea(host), event);
}

/** Handles onPointerUp callback for WarScrollArea. */
export function onPointerUp(host: ScrollAreaHost, event: PointerEvent) {
  host.stopAutoScroll();
  host.feature<typeof Gesture>('gesture')?.pointerUp(asScrollArea(host), event);
}
