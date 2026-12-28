/** Where wheel and touch input scrolls. */
import type { ReactiveController } from 'lit';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Pixels a touch moves before its direction is read. */
const SLOP = 8;

/** Shift and the wheel do not scroll sideways when that is turned off. */
function handleWheel(host: WarGanttChart, event: WheelEvent): void {
  if (!event.shiftKey) return;
  if (host.layout?.wheelBehavior?.shiftWheelHorizontal === false)
    event.preventDefault();
}

/** Holds the sideways offsets during a swipe that is mostly vertical. */
function createAxisLock(host: WarGanttChart) {
  let start: { x: number; y: number } | undefined;
  let pinned: [Element, number][] = [];
  let isVertical = false;
  return {
    start: (event: TouchEvent) => {
      const touch = event.touches[0];
      isVertical = false;
      start = undefined;
      pinned = [];
      if (!host.layout?.touchPanAxisLock || !touch) return;
      start = { x: touch.clientX, y: touch.clientY };
      pinned = [
        ...host.renderRoot.querySelectorAll(
          '.grid-pane, .grid-scroll, .timeline-pane',
        ),
      ].map((pane) => [pane, pane.scrollLeft]);
    },
    move: (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!start || !touch) return;
      const x = Math.abs(touch.clientX - start.x);
      const y = Math.abs(touch.clientY - start.y);
      if (Math.max(x, y) < SLOP) return;
      isVertical = y > x;
      start = undefined;
    },
    // Momentum keeps scrolling after the finger is up: held until the next touch.
    scroll: () => {
      if (!isVertical) return;
      for (const [pane, left] of pinned)
        if (pane.scrollLeft !== left) pane.scrollLeft = left;
    },
  };
}

/** `scrollChaining`, Shift with the wheel and the touch axis lock. */
export function createWheelController(host: WarGanttChart): ReactiveController {
  const lock = createAxisLock(host);
  const wheel = (event: Event) => handleWheel(host, event as WheelEvent);
  const events = [
    ['touchstart', lock.start, { passive: true }],
    ['touchmove', lock.move, { passive: true }],
    ['scroll', lock.scroll, { capture: true }],
    // Not passive: it must be able to stop the sideways scroll.
    ['wheel', wheel, { passive: false }],
  ] as [string, EventListener, AddEventListenerOptions][];
  return {
    hostConnected: () => {
      for (const [type, run, options] of events)
        host.renderRoot.addEventListener(type, run, options);
    },
    hostDisconnected: () => {
      for (const [type, run, options] of events)
        host.renderRoot.removeEventListener(type, run, options);
    },
    hostUpdated: () =>
      host.toggleAttribute(
        'data-chain',
        host.layout?.scrollChaining === 'auto',
      ),
  };
}
