/** Height modes and what follows the size of the chart. */
import { getRowTop } from './gantt-row-geometry.js';
import type { ReactiveController } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { getRows } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Rows above which an auto height without a limit is worth a warning. */
const MANY_ROWS = 1000;

const getCssSize = (value: number | string | undefined): string =>
  typeof value === 'number' ? `${value}px` : (value ?? '');

const getFrame = (host: WarGanttChart) =>
  host.renderRoot.querySelector<HTMLElement>('.frame');

/** Header, rows and sideways scrollbar: the height with every row in view. */
function getContentHeight(host: WarGanttChart): number {
  const frame = getFrame(host);
  const head = frame?.querySelector<HTMLElement>('.head')?.offsetHeight || 48;
  const lane = frame?.querySelector<HTMLElement>('.timeline-pane');
  const bar = lane ? lane.offsetHeight - lane.clientHeight : 0;
  // Without tasks there is room for the message that says so.
  const body = getRowTop(host, getRows(host).rows.length) || 56;
  return head + body + bar;
}

/**
 * Whether the parent has no height of its own: it has none, or it shrinks
 * with the chart, and then `100%` means nothing.
 */
function isParentHeightMissing(host: WarGanttChart): boolean {
  const parent = host.parentElement;
  if (!parent) return false;
  const before = parent.clientHeight;
  if (!before) return true;
  const { blockSize } = host.style;
  host.style.blockSize = '0px';
  const after = parent.clientHeight;
  host.style.blockSize = blockSize;
  return after < before;
}

/** Charts whose parent has been measured: it costs two layouts, so once. */
const measured = new WeakSet<WarGanttChart>();

/** Warns, once, about a height mode that cannot work well. */
function handleHeightProblem(host: WarGanttChart, seen: Set<string>): void {
  const { heightMode, maxHeight } = host.layout ?? {};
  let problem = '';
  if (heightMode === 'fill' && isDevMode() && !measured.has(host)) {
    measured.add(host);
    if (isParentHeightMissing(host))
      problem = "heightMode 'fill' needs a parent with a height.";
  }
  if (heightMode === 'auto' && maxHeight === undefined) {
    const count = getRows(host).rows.length;
    if (count > MANY_ROWS)
      problem = `${count} rows are all in the page; set maxHeight.`;
  }
  if (!problem || seen.has(heightMode!)) return;
  seen.add(heightMode!);
  devWarn('war-gantt-chart', problem);
}

/** Puts `heightMode` on the element; without it the style sheet decides. */
function applyHeight(host: WarGanttChart): void {
  const { heightMode, height, maxHeight, minHeight } = host.layout ?? {};
  const { style } = host;
  // Read before anything is written, so one layout is enough.
  const content = heightMode === 'auto' ? `${getContentHeight(host)}px` : '';
  if (heightMode) host.setAttribute('data-height', heightMode);
  else if (!host.hasAttribute('data-height')) return;
  else host.removeAttribute('data-height');
  const sizes = { fixed: getCssSize(height), fill: '100%', auto: 'auto' };
  style.blockSize = heightMode ? sizes[heightMode] : '';
  style.maxBlockSize = heightMode === 'auto' ? getCssSize(maxHeight) : '';
  style.minBlockSize = heightMode ? getCssSize(minHeight) || '0px' : '';
  style.setProperty('--war-gantt-content', content);
}

/** Reports each new size of the chart, at most once a frame. */
function createResizeReporter(host: WarGanttChart) {
  let observer: ResizeObserver | undefined;
  let frame = 0;
  let seen = '';
  const report = () => {
    frame = 0;
    const { clientWidth: width, clientHeight: height } = host;
    const key = `${width}x${height}`;
    if (key === seen) return;
    seen = key;
    host.onContainerResize?.({ width, height });
    host.requestUpdate();
  };
  return {
    start: () => {
      if (typeof ResizeObserver !== 'function') return;
      observer = new ResizeObserver(() => {
        if (host.layout?.observeResize === false) return;
        frame ||= requestAnimationFrame(report);
      });
      observer.observe(host);
    },
    stop: () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}

/** Height modes and the report of size changes. */
export function createSizeController(host: WarGanttChart): ReactiveController {
  const resize = createResizeReporter(host);
  const warned = new Set<string>();
  return {
    hostConnected: resize.start,
    hostDisconnected: resize.stop,
    hostUpdated: () => {
      applyHeight(host);
      handleHeightProblem(host, warned);
    },
  };
}
