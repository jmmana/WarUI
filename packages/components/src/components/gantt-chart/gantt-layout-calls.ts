/** What each forwarded layout method does, by its name. */
import type { WarGanttPane } from './gantt-a11y-types.js';
import { applyCollapse, applyExpand } from './gantt-collapse.js';
import {
  getLayoutMetrics,
  applyLayoutRefresh,
  applyLayoutResume,
  applyLayoutSuspend,
} from './gantt-layout-events.js';
import { getLayoutState, setLayoutState } from './gantt-layout-state.js';
import {
  getScrollState,
  applyDateScroll,
  applyRowScroll,
  applyTaskScroll,
  setScrollState,
} from './gantt-scroll-api.js';
import type { WarGanttChart } from './war-gantt-chart.js';

type Call = (host: WarGanttChart, ...args: never[]) => unknown;

const CALLS: Record<string, Call> = {
  collapsePane: (host, pane: WarGanttPane) => void applyCollapse(host, pane),
  expandPane: (host) => void applyExpand(host),
  refreshLayout: applyLayoutRefresh,
  suspendLayout: applyLayoutSuspend,
  resumeLayout: applyLayoutResume,
  getLayoutMetrics,
  getLayoutState,
  // Only the state: the second argument is for the kept layout.
  setLayoutState: (host, state) => setLayoutState(host, state),
  getScrollState,
  setScrollState,
  scrollToRow: applyRowScroll,
  scrollToDate: applyDateScroll,
  scrollToToday: (host, options) => applyDateScroll(host, undefined, options),
  scrollToTask: applyTaskScroll,
};

/** Runs a layout method of the chart. */
export function handleLayoutCall(
  host: unknown,
  name: string,
  args: unknown[],
): unknown {
  return CALLS[name]!(host as WarGanttChart, ...(args as never[]));
}
