import {
  buildGanttGraph,
  type GanttGraph,
} from '@warlockcode/warui-core/gantt/graph';
import type { GanttModel } from '@warlockcode/warui-core/gantt/tree';
import { devWarn } from '../../base/dev-warn.js';
import { getData } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const graphs = new WeakMap<
  GanttModel,
  { dependencies: unknown; weekDays: number; graph: GanttGraph }
>();

const warned = new WeakMap<WarGanttChart, Set<string>>();

/** Says once which tasks links ask for and the chart does not have. */
function handleMissingTasks(
  host: WarGanttChart,
  model: GanttModel,
  rejected: GanttGraph['rejected'],
): void {
  // Links that arrive before the tasks are not wrong yet.
  if (!model.nodes.length) return;
  const seen = warned.get(host) ?? new Set<string>();
  warned.set(host, seen);
  for (const id of rejected.flatMap(({ from, to }) => [from, to])) {
    const key = String(id);
    if (model.byId.has(key) || seen.has(key)) continue;
    seen.add(key);
    devWarn('war-gantt-chart', `a link names "${key}", which is not a task.`);
  }
}

/** A week of lag is as long as the working days in it, one at least. */
export const getWeekDays = (host: WarGanttChart): number =>
  Math.max(1, 7 - new Set(host.nonWorkingDays).size);

/** The dependency graph of the chart, built once per task list and links. */
export function getGraph(host: WarGanttChart): GanttGraph {
  const { model } = getData(host);
  let known = graphs.get(model);
  const weekDays = getWeekDays(host);
  if (
    known?.dependencies !== host.dependencies ||
    known.weekDays !== weekDays
  ) {
    const graph = buildGanttGraph(
      model,
      host.dependencies,
      undefined,
      weekDays,
    );
    handleMissingTasks(host, model, graph.rejected);
    for (const { type } of graph.unknownTypes)
      devWarn('war-gantt-chart', `unknown link type "${type}": drawn as FS.`);
    known = { dependencies: host.dependencies, weekDays, graph };
    graphs.set(model, known);
  }
  return known.graph;
}
