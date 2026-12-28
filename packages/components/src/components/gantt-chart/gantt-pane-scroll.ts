/** Scroll positions, their reports, the scrollbar side and level gutters. */
import { fixedRowWindow } from '../../base/row-window.js';
import type { ReactiveController } from 'lit';
import { applyScrollTop, getRowOptions, getScroller } from './gantt-scroll.js';
import { computeLayout, getRows } from './gantt-state.js';
import { computeDays } from './gantt-timeline-window.js';
import { applyLockRelease } from './gantt-wheel.js';
import { measureLane } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const getPart = (host: WarGanttChart, selector: string) =>
  host.renderRoot.querySelector<HTMLElement>(selector) ?? undefined;

const isGridBar = (host: WarGanttChart) =>
  host.layout?.verticalScrollbarPosition === 'grid';

/** The element that scrolls the table sideways. */
const getGrid = (host: WarGanttChart) =>
  getPart(
    host,
    isGridBar(host) || host.hasAttribute('data-frozen')
      ? '.grid-scroll'
      : '.grid-pane',
  );

const getLane = (host: WarGanttChart) => getPart(host, '.timeline-pane');

/** Sideways offset from the inline start, whatever the direction. */
const getLeft = (element: HTMLElement | undefined) =>
  Math.abs(element?.scrollLeft ?? 0);

function applyLeft(
  host: WarGanttChart,
  element: HTMLElement | undefined,
  left: number,
): void {
  if (element) element.scrollLeft = host.viewport.isRtl ? -left : left;
}

/** `bodyScrollTop`, `gridScrollLeft` and `timelineScrollLeft` of the element. */
function applyAccessors(host: WarGanttChart): void {
  const all = {
    bodyScrollTop: {
      get: () => getScroller(host)?.scrollTop ?? 0,
      set: (top: number) => applyScrollTop(host, top),
    },
    gridScrollLeft: {
      get: () => getLeft(getGrid(host)),
      set: (left: number) => {
        applyLockRelease(host);
        applyLeft(host, getGrid(host), left);
      },
    },
    timelineScrollLeft: {
      get: () => getLeft(getLane(host)),
      set: (left: number) => {
        applyLockRelease(host);
        applyLeft(host, getLane(host), left);
      },
    },
  };
  for (const [name, accessor] of Object.entries(all)) {
    // A value set before this code arrived is applied, not lost.
    const early = Object.getOwnPropertyDescriptor(host, name)?.value as
      number | undefined;
    Object.defineProperty(host, name, { ...accessor, configurable: true });
    if (early !== undefined)
      void host.updateComplete.then(() => accessor.set(early));
  }
}

/** Calls the scroll callbacks for what moved since the last frame. */
function createReporter(host: WarGanttChart): () => void {
  let seen = [0, 0, 0];
  return () => {
    const now = [
      getScroller(host)?.scrollTop ?? 0,
      getLeft(getGrid(host)),
      getLeft(getLane(host)),
    ];
    const [top, grid, lane] = now as [number, number, number];
    if (top !== seen[0]) host.onVerticalScroll?.({ scrollTop: top });
    if (grid !== seen[1]) host.onGridHorizontalScroll?.({ scrollLeft: grid });
    if (lane !== seen[2])
      host.onTimelineHorizontalScroll?.({ scrollLeft: lane });
    seen = now;
  };
}

/** Calls `onVirtualRangeChange` when the rows kept in the page change. */
function createRangeReporter(host: WarGanttChart): () => void {
  let seen = '';
  return () => {
    if (!host.onVirtualRangeChange) return;
    const count = getRows(host).rows.length;
    const { enabled, overscan } = getRowOptions(host);
    const { top, height } = host.viewport;
    const room = Math.max(host.rowHeight, height - (host.headHeight ?? 48));
    const { start, end } = enabled
      ? (host.geometry?.range(overscan, top, room) ??
        fixedRowWindow(count, host.rowHeight, overscan, top, room))
      : { start: 0, end: count };
    const key = `${start}-${end}`;
    if (key === seen) return;
    seen = key;
    host.onVirtualRangeChange({ startIndex: start, endIndex: end - 1 });
  };
}

/** Tells the measured scrollbar size when it changes. */
function createBarReporter(host: WarGanttChart) {
  let seen = '';
  return () => {
    const lane = getLane(host);
    if (!lane || !host.onScrollbarMeasure) return;
    const width = lane.offsetWidth - lane.clientWidth;
    const height = lane.offsetHeight - lane.clientHeight;
    const key = `${width}x${height}`;
    if (key === seen) return;
    seen = key;
    host.onScrollbarMeasure({ width, height });
  };
}

/** Calls `onTimelineRangeRender` when the dates drawn change. */
function createDatesReporter(host: WarGanttChart) {
  let seen = '';
  return () => {
    if (!host.onTimelineRangeRender) return;
    if (!host.renderRoot.querySelector('.lower .tick')) return;
    const days = computeDays(host, computeLayout(host, measureLane(host)));
    const key = `${days.start}-${days.end}`;
    if (key === seen) return;
    seen = key;
    host.onTimelineRangeRender({
      start: new Date(days.start * 86_400_000),
      end: new Date(days.end * 86_400_000),
    });
  };
}

/** The heights of the horizontal scrollbars of the table and the timeline. */
function getGutters(host: WarGanttChart, isSplit: boolean): [number, number] {
  const panes = isSplit ? [getGrid(host), getLane(host)] : [];
  const [grid = 0, lane = 0] = panes.map((pane) =>
    pane && pane.scrollWidth > pane.clientWidth
      ? pane.offsetHeight - pane.clientHeight
      : 0,
  );
  return [grid, lane];
}

/**
 * Puts the vertical scrollbar at the table when asked and keeps the bottoms
 * level. Everything is read before anything is written: one layout a frame.
 */
function applyScrollbars(host: WarGanttChart): void {
  const isGrid = isGridBar(host);
  const mode = host.layout?.scrollbarGutter ?? 'auto';
  // These follow the options only, so they change nothing while scrolling.
  host.toggleAttribute('data-gutter', mode === 'stable');
  host.toggleAttribute('data-vbar', isGrid);
  const grid = getPart(host, '.grid-pane');
  const lane = getLane(host);
  const isSplit = mode === 'auto' && !!getPart(host, '.frame.split');
  const size = isGrid && lane ? lane.offsetWidth - lane.clientWidth : 0;
  const [gridBar, laneBar] = getGutters(host, isSplit);
  host.style.setProperty('--war-gantt-vbar', `${size}px`);
  grid?.style.setProperty(
    'margin-block-end',
    laneBar && !gridBar ? `${laneBar}px` : '',
  );
  lane?.style.setProperty(
    'margin-block-end',
    gridBar && !laneBar ? `${gridBar}px` : '',
  );
}

/** An empty table has nothing to focus, so it takes the focus to scroll. */
function applyFocusable(host: WarGanttChart): void {
  const grid = getPart(host, '.grid-pane');
  if (getRows(host).rows.length) grid?.removeAttribute('tabindex');
  else grid?.setAttribute('tabindex', '0');
}

/** Accessors, callbacks and layout of the scroll of both panes. */
export function createScrollController(
  host: WarGanttChart,
): ReactiveController {
  const report = createReporter(host);
  const reportBar = createBarReporter(host);
  const reportDates = createDatesReporter(host);
  const reportRange = createRangeReporter(host);
  let frame = 0;
  const handleScroll = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      report();
      reportRange();
    });
  };
  applyAccessors(host);
  return {
    hostConnected: () =>
      host.renderRoot.addEventListener('scroll', handleScroll, true),
    hostDisconnected: () => {
      host.renderRoot.removeEventListener('scroll', handleScroll, true);
      cancelAnimationFrame(frame);
      frame = 0;
    },
    hostUpdated: () => {
      applyScrollbars(host);
      reportBar();
      reportDates();
      applyFocusable(host);
      reportRange();
    },
  };
}
