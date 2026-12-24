/** The dependencies that close loops: listed, told and marked. */
import { findCycles } from '@warlockcode/warui-core/gantt/cycles';
import { handleAnnounce } from './gantt-announce.js';
import { GanttFormat } from './gantt-format.js';
import { getGraph } from './gantt-graph.js';
import { getCyclePath } from './gantt-link-cycle.js';
import { getLinkId } from './gantt-link-id.js';
import { setPartMessages } from './gantt-part-messages.js';
import { getData } from './gantt-state.js';
import type { WarGanttDependency, WarGanttValidation } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

setPartMessages();

/** The most loops a validation lists. */
const LIMIT = 100;

interface State {
  graph: unknown;
  result: WarGanttValidation;
  marked: ReadonlySet<WarGanttDependency>;
  told: string;
}

const states = new WeakMap<WarGanttChart, State>();

/** A loop through the outline, as the graph left it out of the chart. */
function getOutlineCycle(
  host: WarGanttChart,
  link: WarGanttDependency,
): WarGanttDependency[] | undefined {
  const { model } = getData(host);
  const { links } = getGraph(host);
  const [from, to] = [String(link.from), String(link.to)];
  if (!model.byId.has(from) || !model.byId.has(to)) return undefined;
  const path = getCyclePath(
    model,
    links.map((item) => item.dependency),
    from,
    to,
  );
  if (!path) return undefined;
  const used = links.map((item) => item.dependency);
  return [
    link,
    ...path.slice(1).flatMap((id, at) => {
      const step = used.find(
        (item) =>
          String(item.from) === path[at + 1] &&
          String(item.to) === path[at + 2],
      );
      return step ? [step] : [];
    }),
  ];
}

/** Every loop of the dependencies, and those that only the outline closes. */
function getIssues(host: WarGanttChart) {
  const { byId } = getData(host).model;
  const known = host.dependencies.filter(
    (link) => byId.has(String(link.from)) && byId.has(String(link.to)),
  );
  const { cycles, isTruncated } = findCycles(known, LIMIT);
  const listed = new Set(cycles.flat());
  let isCut = isTruncated;
  for (const link of getGraph(host).rejected) {
    if (listed.has(link)) continue;
    const loop = getOutlineCycle(host, link);
    if (!loop) continue;
    if (cycles.length >= LIMIT) {
      isCut = true;
      break;
    }
    cycles.push(loop);
    for (const item of loop) listed.add(item);
  }
  const result: WarGanttValidation = {
    cycles: cycles.map((loop) => ({
      taskIds: loop.map((link) => String(link.from)),
      linkIds: loop.map((link) => getLinkId(host, link)),
    })),
    isTruncated: isCut,
  };
  return { result, marked: listed };
}

/** Looks again when the links changed, and tells a new answer. */
function syncState(host: WarGanttChart): State {
  const graph = getGraph(host);
  const old = states.get(host);
  if (old?.graph === graph) return old;
  const { result, marked } = getIssues(host);
  const told = JSON.stringify(result);
  const state = { graph, result, marked, told };
  states.set(host, state);
  // Data without loops is only worth telling after data that had some.
  const isNews = old ? old.told !== told : result.cycles.length > 0;
  if (isNews) host.onDependencyIssues?.(result);
  return state;
}

/** Called before each picture, while somebody asked about loops. */
export function syncIssues(host: WarGanttChart): void {
  if (host.isValidationDue) {
    host.isValidationDue = false;
    const { cycles } = applyValidation(host);
    // With loops the look has told already; the early answer had none.
    if (!cycles.length) host.onDependencyIssues?.(states.get(host)!.result);
  } else if (host.onDependencyIssues || states.has(host)) syncState(host);
}

/** `validateDependencies()`: the loops, marked from now on. */
export function applyValidation(host: WarGanttChart): WarGanttValidation {
  const { result } = syncState(host);
  const count = result.cycles.length;
  const fmt = new GanttFormat(host.languageTag);
  handleAnnounce(host, fmt.text('CyclesFound', { count }));
  host.requestUpdate();
  return result;
}

/** The dependencies that are part of a listed loop. */
export function getMarkedLinks(
  host: WarGanttChart,
): ReadonlySet<WarGanttDependency> {
  return states.get(host)?.marked ?? new Set();
}
