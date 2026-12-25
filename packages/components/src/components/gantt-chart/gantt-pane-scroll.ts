/** Scroll positions, their reports, the scrollbar side and level gutters. */
import type { ReactiveController } from 'lit';
import { fixedRowWindow } from '../../base/row-window.js';
import { applyScrollTop, getRowOptions, getScroller } from './gantt-scroll.js';
import { getRows } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const getPart = (host: WarGanttChart, selector: string) =>
  host.renderRoot.querySelector<HTMLElement>(selector) ?? undefined;

const isGridBar = (host: WarGanttChart) =>
  host.layout?.verticalScrollbarPosition === 'grid';

/** The element that scrolls the table sideways. */
const getGrid = (host: WarGanttChart) =>
  getPart(host, isGridBar(host) ? '.grid-scroll' : '.grid-pane');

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
      set: (left: number) => applyLeft(host, getGrid(host), left),
    },
    timelineScrollLeft: {
      get: () => getLeft(getLane(host)),
      set: (left: number) => applyLeft(host, getLane(host), left),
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
    const room = Math.max(host.rowHeight, height - 48);
    const { start, end } = enabled
      ? fixedRowWindow(count, host.rowHeight, overscan, top, room)
      : { start: 0, end: count };
    const key = `${start}-${end}`;
    if (key === seen) return;
    seen = key;
    host.onVirtualRangeChange({ startIndex: start, endIndex: end - 1 });
  };
}

/** Keeps the bottoms level when only one pane has a horizontal scrollbar. */
function applyGutter(host: WarGanttChart): void {
  const isSplit = !!getPart(host, '.frame.split');
  const panes = isSplit ? [getGrid(host), getLane(host)] : [];
  const bars = panes.map((pane) =>
    pane && pane.scrollWidth > pane.clientWidth
      ? pane.offsetHeight - pane.clientHeight
      : 0,
  );
  const [grid, lane] = bars as [number, number];
  getPart(host, '.grid-pane')?.style.setProperty(
    'margin-block-end',
    panes[1] && !grid ? `${lane}px` : '',
  );
  getLane(host)?.style.setProperty(
    'margin-block-end',
    panes[0] && !lane ? `${grid}px` : '',
  );
}

/** Puts the only vertical scrollbar at the table when asked. */
function applyBarSide(host: WarGanttChart): void {
  const isGrid = isGridBar(host);
  host.toggleAttribute('data-vbar', isGrid);
  const lane = getLane(host);
  const size = isGrid && lane ? lane.offsetWidth - lane.clientWidth : 0;
  host.style.setProperty('--war-gantt-vbar', `${size}px`);
}

/** An empty table has nothing to focus, so it takes the focus to scroll. */
function applyFocusable(host: WarGanttChart): void {
  getPart(host, '.grid-pane')?.toggleAttribute('tabindex', false);
  if (!getRows(host).rows.length)
    getPart(host, '.grid-pane')?.setAttribute('tabindex', '0');
}

/** Accessors, callbacks and layout of the scroll of both panes. */
export function createScrollController(
  host: WarGanttChart,
): ReactiveController {
  const report = createReporter(host);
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
      applyBarSide(host);
      applyGutter(host);
      applyFocusable(host);
      reportRange();
    },
  };
}
