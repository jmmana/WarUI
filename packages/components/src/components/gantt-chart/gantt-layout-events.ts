/** One event for a change of layout, holding it back and measuring it. */
import type { ReactiveController } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { getCollapsed } from './gantt-collapse.js';
import type {
  WarGanttLayoutMetrics,
  WarGanttLayoutReason,
} from './gantt-layout-types.js';
import { getPaneMode } from './gantt-pane-mode.js';
import { computeVisibleRange } from './gantt-scroll.js';
import { computeLayout, getRows } from './gantt-state.js';
import {
  computePanes,
  measureLane,
  measureViewport,
} from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

interface State {
  /** Calls of `applyLayoutSuspend()` not yet matched. */
  depth: number;
  open?: () => void;
  /** A reason to tell after the next drawing, whatever changed. */
  reason?: WarGanttLayoutReason;
}

const states = new WeakMap<WarGanttChart, State>();

function getState(host: WarGanttChart): State {
  let state = states.get(host);
  if (!state) states.set(host, (state = { depth: 0 }));
  return state;
}

/** Lets the drawing that waited run. */
function applyOpen(host: WarGanttChart, state: State): void {
  delete (host as unknown as { scheduleUpdate?: unknown }).scheduleUpdate;
  state.depth = 0;
  state.open?.();
}

/** Holds the drawing until it is resumed. */
export function applyLayoutSuspend(host: WarGanttChart): void {
  const state = getState(host);
  if (state.depth++) return;
  const gate = new Promise<void>((open) => (state.open = open));
  const own = host as unknown as { scheduleUpdate: () => unknown };
  const draw = own.scheduleUpdate;
  // Lit waits for this before it draws.
  own.scheduleUpdate = () => gate.then(() => draw.call(host));
}

/** Draws what waited, once every suspend is matched. */
export function applyLayoutResume(host: WarGanttChart): void {
  const state = getState(host);
  if (!state.depth) {
    devWarn(
      'war-gantt-chart',
      'applyLayoutResume() without applyLayoutSuspend().',
    );
    return;
  }
  if (--state.depth) return;
  state.reason = 'resume';
  applyOpen(host, state);
  host.requestUpdate();
}

/** Measures and draws again. */
export async function applyLayoutRefresh(host: WarGanttChart): Promise<void> {
  getState(host).reason = 'refresh';
  measureViewport(host);
  host.requestUpdate();
  await host.updateComplete;
}

/** The sizes the page has now. */
export function getLayoutMetrics(host: WarGanttChart): WarGanttLayoutMetrics {
  const get = (selector: string) =>
    host.renderRoot.querySelector<HTMLElement>(selector);
  const { startIndex, endIndex } = computeVisibleRange(host);
  return {
    tableWidth: get('.grid-pane')?.offsetWidth ?? 0,
    timelineWidth: get('.timeline-pane')?.offsetWidth ?? 0,
    headerHeight: get('.head')?.offsetHeight ?? 0,
    bodyHeight: get('.body')?.offsetHeight ?? 0,
    rowCount: getRows(host).rows.length,
    firstRow: startIndex,
    lastRow: endIndex,
  };
}

/** What the layout is made of, under the reason each part gives. */
function getParts(host: WarGanttChart): [WarGanttLayoutReason, unknown][] {
  const { width, height } = host.viewport;
  const { tableWidth, columns } = computePanes(host);
  return [
    ['gridPosition', host.layout?.gridPosition ?? 'start'],
    ['paneMode', getPaneMode(host)],
    ['collapse', getCollapsed(host)],
    ['resize', `${width}x${height}`],
    ['splitter', tableWidth],
    ['columns', columns.map((c) => `${c.field}:${c.width ?? 120}`).join()],
    ['data', getRows(host).rows.length],
    ['zoom', computeLayout(host, measureLane(host)).dayWidth],
  ];
}

/** Tells the first part that changed, once a drawing. */
export function createLayoutController(
  host: WarGanttChart,
): ReactiveController {
  let seen: unknown[] | undefined;
  const tell = (reason: WarGanttLayoutReason) => {
    host.onLayoutChange?.({ reason });
    host.emitEvent('layout-change', { reason });
  };
  return {
    // A chart taken away while held would never draw again.
    hostDisconnected: () => {
      const state = getState(host);
      if (state.depth) applyOpen(host, state);
    },
    hostUpdated: () => {
      const state = getState(host);
      const parts = getParts(host);
      const changed = parts.find(([, value], at) => value !== seen?.[at]);
      const asked = state.reason;
      state.reason = undefined;
      const isFirst = !seen;
      seen = parts.map(([, value]) => value);
      if (asked) tell(asked);
      else if (!isFirst && changed) tell(changed[0]);
    },
  };
}
