import { balance, moveDivider, snapPosition } from './splitter-model.js';
import type { WarSplitterCause, Info } from './splitter-types.js';
import type { SplitterHost } from './splitter-host.js';
import type { WarSplitter } from './war-splitter.js';

/** Executes specsFrom for WarSplitter. */
export function specsFrom(host: SplitterHost, pixels: number[], list: Info[]): string[] {
  const total = host.total || 1;
  const sizes = host.items.map(
    (item) => host.sizes[item.key] ?? item.data.size ?? '',
  );
  list.forEach((item, i) => {
    if (host.collapsed.has(item.key)) return;
    const spec = sizes[item.key]!;
    sizes[item.key] = /px|rem|em/.test(spec)
      ? `${Math.round(pixels[i]!)}px`
      : `${Math.round((pixels[i]! / total) * 10000) / 100}%`;
  });
  return sizes;
}

/** Executes moved for WarSplitter. */
export function moved(host: SplitterHost, start: number[], divider: number, delta: number, list: Info[],): number[] {
  const limits = host.limitsFor(list);
  if (host.snapPoints.length) {
    const before = start.slice(0, divider + 1).reduce((a, b) => a + b, 0);
    delta =
      snapPosition(
        before + delta,
        host.snapPoints,
        host.total,
        host.snapRange,
      ) - before;
  }
  if (host.distribution === 'proportional') {
    const next = [...start];
    const limit = limits[divider]!;
    next[divider] = Math.min(
      limit.max,
      Math.max(limit.min, start[divider]! + delta),
    );
    return balance(
      next,
      limits.map((l, i) => (i === divider ? { ...l, fixed: true } : l)),
      host.total,
    );
  }
  return moveDivider(
    start,
    limits,
    divider,
    delta,
    host.distribution === 'push',
  );
}

/** Executes apply for WarSplitter. */
export function apply(host: SplitterHost, pixels: number[], cause: WarSplitterCause): boolean {
  const list = host.shown;
  const sizes = host.specsFrom(pixels, list);
  if (!host.setLayout({ sizes }, cause)) return false;
  host.send('resize', { pixels: pixels.map(Math.round), sizes, cause });
  return true;
}

/** Executes collapseByDrag for WarSplitter. */
export function collapseByDrag(host: SplitterHost, start: number[], divider: number, delta: number,): number {
  if (!host.collapseThreshold) return -1;
  const list = host.shown;
  for (const [index, size] of [
    [divider, start[divider]! + delta],
    [divider + 1, start[divider + 1]! - delta],
  ] as const) {
    const item = list[index]!;
    if (item.data.collapsible && size < host.collapseThreshold)
      return item.key;
  }
  return -1;
}

/** Executes nudge for WarSplitter. */
export function nudge(host: SplitterHost, divider: number, delta: number, cause: WarSplitterCause = 'api',): boolean {
  if (host.locked(divider)) return false;
  if (!host.send('resize-start', { divider, cause }, true)) return false;
  // Another change may not have been drawn yet.
  host.compute();
  host.checkpoint();
  const start = [...host.pixels];
  const done = host.apply(
    host.moved(start, divider, delta, host.shown),
    cause,
  );
  host.send('resize-end', { divider, cause, cancelled: !done });
  host.count('resize');
  return done;
}

/** Executes locked for WarSplitter. */
export function locked(host: SplitterHost, divider: number): boolean {
  return (
    host.disabled ||
    host.lockedDividers.includes(divider) ||
    divider < 0 ||
    divider >= host.shown.length - 1
  );
}

/** Executes point for WarSplitter. */
export function point(host: SplitterHost, event: PointerEvent): number {
  if (host.currentOrientation === 'vertical') return event.clientY;
  return host.direction === 'rtl' ? -event.clientX : event.clientX;
}

/** Executes onPointerDown for WarSplitter. */
export function onPointerDown(host: SplitterHost, event: PointerEvent, divider: number): void {
  if (event.button !== 0 || host.locked(divider)) return;
  if ((event.target as Element).closest('button')) return;
  if (!host.send('resize-start', { divider, cause: 'pointer' }, true)) return;
  event.preventDefault();
  const target = event.currentTarget as HTMLElement;
  try {
    target.setPointerCapture?.(event.pointerId);
  } catch {
    // A scripted event has no active pointer to capture.
  }
  target.focus({ preventScroll: true });
  host.drag = {
    id: event.pointerId,
    divider,
    from: host.point(event),
    start: [...host.pixels],
    layout: host.getLayout(),
    moved: false,
  };
  host.setAttribute('data-war-dragging', event.pointerType || 'mouse');
  host.requestUpdate();
}

/** Executes onPointerMove for WarSplitter. */
export function onPointerMove(host: SplitterHost, event: PointerEvent): void {
  const drag = host.drag;
  if (!drag || drag.id !== event.pointerId) return;
  const delta = host.point(event) - drag.from;
  drag.moved ||= delta !== 0;
  const gone = host.collapseByDrag(drag.start, drag.divider, delta);
  if (gone >= 0) {
    // Expanding again returns to the size from before host drag.
    const before = drag.layout;
    host.endDrag(false);
    host.write(before);
    host.compute();
    host.collapse(gone, 'pointer');
    return;
  }
  const next = host.moved(drag.start, drag.divider, delta, host.shown);
  if (host.resizeMode === 'deferred') {
    host.ghost =
      next.slice(0, drag.divider + 1).reduce((a, b) => a + b, 0) +
      drag.divider * host.dividerSize;
    host.requestUpdate();
  } else host.apply(next, 'pointer');
}

/** Executes onPointerUp for WarSplitter. */
export function onPointerUp(host: SplitterHost, event: PointerEvent): void {
  const drag = host.drag;
  if (!drag || drag.id !== event.pointerId) return;
  if (host.resizeMode === 'deferred' && drag.moved)
    host.apply(
      host.moved(
        drag.start,
        drag.divider,
        host.point(event) - drag.from,
        host.shown,
      ),
      'pointer',
    );
  host.endDrag(false);
}

/** Executes endDrag for WarSplitter. */
export function endDrag(host: SplitterHost, cancelled: boolean): void {
  const drag = host.drag;
  if (!drag) return;
  host.drag = null;
  host.ghost = null;
  host.removeAttribute('data-war-dragging');
  if (cancelled) host.write(drag.layout);
  else if (drag.moved) {
    host.undoStack.push(drag.layout);
    host.redoStack = [];
    host.count('resize');
    host.speak(host.asText().join('. '), 'verbose');
  }
  host.send('resize-end', {
    divider: drag.divider,
    cause: 'pointer',
    cancelled,
  });
  host.requestUpdate();
}

/** Executes onKeydown for WarSplitter. */
export function onKeydown(host: SplitterHost, event: KeyboardEvent, divider: number): void {
  const vertical = host.currentOrientation === 'vertical';
  const rtl = !vertical && host.direction === 'rtl';
  const less = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  const more = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const step = host.step * (event.shiftKey ? 5 : 1);
  const list = host.shown;
  if (event.key === 'Escape') host.endDrag(true);
  else if (host.disabled || host.lockedDividers.includes(divider)) return;
  else if (event.key === less) host.nudge(divider, -step, 'keyboard');
  else if (event.key === more) host.nudge(divider, step, 'keyboard');
  else if (event.key === 'Home') host.nudge(divider, -host.total, 'keyboard');
  else if (event.key === 'End') host.nudge(divider, host.total, 'keyboard');
  else if (event.key === 'Enter') {
    const item = [list[divider], list[divider + 1]].find(
      (candidate) => candidate?.data.collapsible,
    );
    if (!item) return;
    host.toggle(item.key, 'keyboard');
  } else return;
  event.preventDefault();
  const value = host.valueOf(divider);
  if (event.key !== 'Escape')
    host.speak(host.text('splitterValue', { percent: host.format(value) }));
}

/** Executes onDblClick for WarSplitter. */
export function onDblClick(host: SplitterHost, divider: number): void {
  if (host.locked(divider)) return;
  if (host.dblclickAction === 'reset') host.reset();
  else if (host.dblclickAction === 'equalize') host.equalize();
  else if (host.dblclickAction === 'collapse') {
    const list = host.shown;
    const item =
      [list[divider], list[divider + 1]].find(
        (candidate) => candidate?.data.collapsible,
      ) ?? list[divider];
    if (item) host.toggle(item.key, 'dblclick');
  }
}

/** Handles onPanesKey callback for WarSplitter. */
export function onPanesKey(host: SplitterHost, event: KeyboardEvent): void {
  if (event.key !== 'F6') return;
  const list = host.shown;
  const path = event.composedPath() as Element[];
  const current = list.findIndex((item) =>
    path.some(
      (node) =>
        node === item.element ||
        node.getAttribute?.('data-key') === String(item.key),
    ),
  );
  const next =
    list[(current + (event.shiftKey ? -1 : 1) + list.length) % list.length];
  if (!next) return;
  event.preventDefault();
  event.stopPropagation();
  host.focusPane(next.key);
}
