import {
  buildGanttGraph,
  type GanttGraph,
} from '@warlockcode/warui-core/gantt/graph';
import type { GanttModel } from '@warlockcode/warui-core/gantt/tree';
import { getData } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const graphs = new WeakMap<
  GanttModel,
  { dependencies: unknown; graph: GanttGraph }
>();

/** The dependency graph of the chart, built once per task list and links. */
export function getGraph(host: WarGanttChart): GanttGraph {
  const { model } = getData(host);
  let known = graphs.get(model);
  if (known?.dependencies !== host.dependencies) {
    const graph = buildGanttGraph(model, host.dependencies);
    known = { dependencies: host.dependencies, graph };
    graphs.set(model, known);
  }
  return known.graph;
}
