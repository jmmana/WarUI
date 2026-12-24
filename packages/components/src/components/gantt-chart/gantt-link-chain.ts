/** Everything a task depends on, or that depends on it, as far as asked. */
import { getLinkId } from './gantt-link-id.js';
import { getData } from './gantt-state.js';
import type { WarGanttChain, WarGanttDependency } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export type ChainDirection = 'upstream' | 'downstream' | 'both';

/**
 * Walks the links breadth first, nearest tasks first. Each task is taken once,
 * so data with loops ends too.
 */
function applyWalk(
  host: WarGanttChart,
  start: string,
  isUpstream: boolean,
  found: { tasks: Set<string>; links: Set<WarGanttDependency> },
): void {
  const { byId } = getData(host).model;
  const next = new Map<string, [string, WarGanttDependency][]>();
  for (const link of host.dependencies) {
    const [from, to] = [String(link.from), String(link.to)];
    if (!byId.has(from) || !byId.has(to) || from === to) continue;
    const [near, far] = isUpstream ? [to, from] : [from, to];
    const list = next.get(near) ?? [];
    next.set(near, list);
    list.push([far, link]);
  }
  const depth = host.chainDepth ?? Infinity;
  const seen = new Set([start]);
  let level = [start];
  for (let step = 0; step < depth && level.length; step++) {
    const further: string[] = [];
    for (const id of level)
      for (const [far, link] of next.get(id) ?? []) {
        found.links.add(link);
        if (seen.has(far)) continue;
        seen.add(far);
        found.tasks.add(far);
        further.push(far);
      }
    level = further;
  }
}

/** `getDependencyChain()`: the ids of the tasks and links, nearest first. */
export function getChain(
  host: WarGanttChart,
  id: string,
  direction?: ChainDirection,
): WarGanttChain {
  const own = host.highlightChain;
  const wanted = direction ?? (own && own !== 'none' ? own : 'both');
  const found = {
    tasks: new Set<string>(),
    links: new Set<WarGanttDependency>(),
  };
  if (getData(host).model.byId.has(id)) {
    if (wanted !== 'downstream') applyWalk(host, id, true, found);
    if (wanted !== 'upstream') applyWalk(host, id, false, found);
  }
  return {
    tasks: [...found.tasks],
    links: [...found.links].map((link) => getLinkId(host, link)),
  };
}
