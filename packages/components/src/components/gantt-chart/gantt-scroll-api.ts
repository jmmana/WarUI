/** Scrolling to a row, a date or a task, and keeping where the scroll was. */
import { parseDay } from '@warlockcode/warui-core/gantt/days';
import { focusCell } from './gantt-focus.js';
import type {
  WarGanttScrollOptions,
  WarGanttScrollResult,
  WarGanttScrollState,
} from './gantt-layout-types.js';
import { getRowTop } from './gantt-row-geometry.js';
import { applyScrollRow } from './gantt-scroll-row.js';
import { applyScrollTop, getScroller } from './gantt-scroll.js';
import { computeLayout, getData, getRows, getToday } from './gantt-state.js';
import { measureLane, measureViewport } from './gantt-viewport.js';
import { applyLockRelease } from './gantt-wheel.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const getClamped = (value: number, max: number) =>
  Math.max(0, Math.min(value, Math.max(0, max)));

const getTimelinePane = (host: WarGanttChart) =>
  host.renderRoot.querySelector<HTMLElement>('.timeline-pane');

/** How the scroll moves; who asks for less motion gets a jump. */
function getBehavior(host: WarGanttChart, options: WarGanttScrollOptions) {
  const asked = options.behavior;
  if (!asked) return host.scrollBehaviour;
  const motion = host.a11y?.reducedMotion;
  const isReduced =
    motion === 'always' ||
    (motion !== 'never' &&
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  return isReduced ? 'auto' : asked;
}

/** Resolves when both panes have stopped, or after two seconds. */
function handleRest(host: WarGanttChart): Promise<void> {
  const read = () =>
    `${getScroller(host)?.scrollTop} ${getTimelinePane(host)?.scrollLeft}`;
  return new Promise((done) => {
    let last = read();
    let still = 0;
    const end = performance.now() + 2000;
    const step = () => {
      const now = read();
      still = now === last ? still + 1 : 0;
      last = now;
      if (still > 5 || performance.now() > end) done();
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/** Waits for the scroll and says where it ended. */
async function getResult(
  host: WarGanttChart,
  clamped: boolean,
  behavior: 'auto' | 'smooth' = 'auto',
): Promise<WarGanttScrollResult> {
  if (behavior === 'smooth') await handleRest(host);
  if (measureViewport(host)) host.requestUpdate();
  await host.updateComplete;
  const { top = 0, left = 0 } = getScrollState(host);
  return { clamped, top, left };
}

/** Moves the rows so that the row at `at` lands where `align` says. */
function applyRowPlace(
  host: WarGanttChart,
  at: number,
  options: WarGanttScrollOptions,
): boolean {
  const scroller = getScroller(host);
  if (!scroller) return true;
  const head = host.renderRoot.querySelector<HTMLElement>('.head');
  const room = scroller.clientHeight - (head?.offsetHeight || 48);
  const [top, bottom] = [getRowTop(host, at), getRowTop(host, at + 1)];
  const now = scroller.scrollTop;
  const targets = {
    start: top,
    center: (top + bottom - room) / 2,
    end: bottom - room,
    nearest: now > top ? top : Math.max(now, bottom - room),
  };
  const target = targets[options.align ?? 'start'];
  const last = getRowTop(host, getRows(host).rows.length) - room;
  const next = getClamped(target, last);
  const behavior = getBehavior(host, options);
  if (behavior === 'smooth') scroller.scrollTo({ top: next, behavior });
  else applyScrollTop(host, next);
  return next !== target;
}

/** Moves the timeline so that `day` lands where `align` says. */
function applyDayPlace(
  host: WarGanttChart,
  day: number,
  options: WarGanttScrollOptions,
): boolean {
  const pane = getTimelinePane(host);
  if (!pane) return true;
  const space = measureLane(host);
  const { range, dayWidth, width } = computeLayout(host, space);
  const x = (day - range.start) * dayWidth;
  const now = Math.abs(pane.scrollLeft);
  const targets = {
    start: x,
    center: x - space / 2,
    end: x - space,
    nearest: now > x ? x : Math.max(now, x - space),
  };
  // Without `align`, a third of the way in, as the chart first shows today.
  const target = options.align ? targets[options.align] : x - space / 3;
  const next = getClamped(target, width - space);
  const left = host.viewport.isRtl ? -next : next;
  const behavior = getBehavior(host, options);
  pane.scrollTo({ left, behavior });
  return x < 0 || x > width;
}

/** Scrolls to the row at `index` among those shown. */
export function applyRowScroll(
  host: WarGanttChart,
  index: number,
  options: WarGanttScrollOptions = {},
): Promise<WarGanttScrollResult> {
  applyLockRelease(host);
  const { rows } = getRows(host);
  const at = getClamped(Math.round(index) || 0, rows.length - 1);
  const isOff = applyRowPlace(host, at, options) || at !== index;
  if (options.focus && rows[at]) focusCell(host, rows[at].id, 0);
  return getResult(host, isOff, getBehavior(host, options));
}

/** Scrolls the timeline to a date; without one, to today. */
export function applyDateScroll(
  host: WarGanttChart,
  date: string | Date | undefined,
  options: WarGanttScrollOptions = {},
): Promise<WarGanttScrollResult> {
  applyLockRelease(host);
  const day = date === undefined ? getToday(host) : parseDay(date);
  if (day === undefined) return getResult(host, true);
  const isOff = applyDayPlace(host, day, options);
  return getResult(host, isOff, getBehavior(host, options));
}

/** Opens the parents of a task, then scrolls to it. */
export async function applyTaskScroll(
  host: WarGanttChart,
  id: string,
  options: WarGanttScrollOptions = {},
): Promise<WarGanttScrollResult> {
  applyLockRelease(host);
  const node = getData(host).model.byId.get(id);
  if (!node) return getResult(host, true);
  for (let p = node.parent; p; p = p.parent) host.expand(p.id);
  host.activeId = id;
  await host.updateComplete;
  if (!options.align) applyScrollRow(host, id, true);
  else {
    const at = getRows(host).rows.findIndex((row) => row.id === id);
    applyRowPlace(host, at, options);
    if (node.dated) applyDayPlace(host, node.start, options);
  }
  if (options.focus) focusCell(host, id, 0);
  return getResult(host, false, getBehavior(host, options));
}

/** Where both panes are scrolled to. */
export function getScrollState(
  host: WarGanttChart,
): Partial<WarGanttScrollState> {
  const { bodyScrollTop, timelineScrollLeft, gridScrollLeft } = host;
  return {
    top: bodyScrollTop,
    left: timelineScrollLeft,
    gridLeft: gridScrollLeft,
  };
}

/** Scrolls back to what `getScrollState` gave. */
export async function setScrollState(
  host: WarGanttChart,
  state: Partial<WarGanttScrollState> = {},
): Promise<WarGanttScrollResult> {
  await host.updateComplete;
  const { top, left, gridLeft } = state;
  if (Number.isFinite(top)) host.bodyScrollTop = top!;
  if (Number.isFinite(left)) host.timelineScrollLeft = left!;
  if (Number.isFinite(gridLeft)) host.gridScrollLeft = gridLeft!;
  const now = getScrollState(host);
  const isOff = (['top', 'left', 'gridLeft'] as const).some(
    (key) => state[key] !== undefined && Math.abs(state[key] - now[key]!) > 1,
  );
  return getResult(host, isOff);
}
