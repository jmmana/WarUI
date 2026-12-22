/** Automatic scheduling and critical path (loaded when either is on). */
import { css } from 'lit';
import {
  computeCriticalPath,
  type GanttCriticalPath,
} from '@warlockcode/warui-core/gantt/critical';
import { scheduleSuccessors } from '@warlockcode/warui-core/gantt/schedule';
import type { GanttSpan } from '@warlockcode/warui-core/gantt/types';
import { getGraph } from '../gantt-graph.js';
import { getData } from '../gantt-state.js';
import type { WarGanttChart } from '../war-gantt-chart.js';

export const styles = css`
  .row .cell {
    font-variant-numeric: tabular-nums;
  }
`;

const paths = new WeakMap<object, GanttCriticalPath>();

/** The critical path of the current tasks and links. */
export function getCritical(host: WarGanttChart): GanttCriticalPath {
  const graph = getGraph(host);
  let path = paths.get(graph);
  if (!path) {
    const { calendar, model } = getData(host);
    paths.set(graph, (path = computeCriticalPath(calendar, model, graph)));
  }
  return path;
}

/** The successors that the new dates of a task push. */
export function computeMoves(
  host: WarGanttChart,
  id: string,
  span: GanttSpan,
): Map<string, GanttSpan> {
  const { calendar, model } = getData(host);
  return scheduleSuccessors(
    calendar,
    model,
    getGraph(host),
    new Map([[id, span]]),
  );
}
