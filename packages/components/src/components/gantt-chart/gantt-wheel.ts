/** Where wheel and touch input scrolls. */
import type { ReactiveController } from 'lit';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Pixels a touch moves before its direction is read. */
const SLOP = 8;

/** Shift and the wheel do not scroll sideways when that is turned off. */
function handleWheel(host: WarGanttChart, event: WheelEvent): void {
  // With Ctrl it is the browser's zoom, which is left alone.
  if (!event.shiftKey || event.ctrlKey) return;
  if (host.layout?.wheelBehavior?.shiftWheelHorizontal === false)
    event.preventDefault();
}

/** Milliseconds without a scroll after which the momentum is over. */
const IDLE = 150;

const locks = new WeakMap<WarGanttChart, () => void>();

/** Lets the sideways offsets go: something other than the finger scrolls. */
export function applyLockRelease(host: WarGanttChart): void {
  locks.get(host)?.();
}

/**
 * Holds the sideways offsets during a swipe that is mostly vertical, and
 * while its momentum lasts.
 */
function createAxisLock(host: WarGanttChart) {
  let start: { x: number; y: number } | undefined;
  let pinned: [Element, number][] = [];
  let isVertical = false;
  let idle: ReturnType<typeof setTimeout> | undefined;
  const release = () => {
    clearTimeout(idle);
    idle = undefined;
    isVertical = false;
    start = undefined;
  };
  const wait = () => {
    clearTimeout(idle);
    idle = setTimeout(release, IDLE);
  };
  locks.set(host, release);
  return {
    release,
    start: (event: TouchEvent) => {
      const touch = event.touches[0];
      release();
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
    end: () => {
      if (isVertical) wait();
    },
    scroll: () => {
      if (!isVertical) return;
      // Momentum keeps scrolling after the finger is up.
      if (idle) wait();
      for (const [pane, left] of pinned)
        if (pane.scrollLeft !== left) pane.scrollLeft = left;
    },
  };
}

/** The methods of the chart that scroll also let the offsets go. */
function applyReleasing(host: WarGanttChart, release: () => void): void {
  const own = host as unknown as Record<
    string,
    (...args: unknown[]) => unknown
  >;
  for (const name of ['scrollToDate', 'scrollToToday', 'scrollToTask']) {
    const run = own[name]!.bind(host);
    own[name] = (...args) => {
      release();
      return run(...args);
    };
  }
}

/** `scrollChaining`, Shift with the wheel and the touch axis lock. */
export function createWheelController(host: WarGanttChart): ReactiveController {
  const lock = createAxisLock(host);
  applyReleasing(host, lock.release);
  const wheel = (event: Event) => {
    lock.release();
    handleWheel(host, event as WheelEvent);
  };
  const press = (event: Event) => {
    if ((event as PointerEvent).pointerType !== 'touch') lock.release();
  };
  const events = [
    ['touchstart', lock.start, { passive: true }],
    ['touchmove', lock.move, { passive: true }],
    ['touchend', lock.end, { passive: true }],
    ['touchcancel', lock.end, { passive: true }],
    ['scroll', lock.scroll, { capture: true }],
    ['keydown', lock.release, { capture: true }],
    ['pointerdown', press, { capture: true }],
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
