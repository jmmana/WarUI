/** Links whose successor starts or finishes too early: found, told and marked. */
import type { GanttLink } from '@warlockcode/warui-core/gantt/graph';
import { linkBound } from '@warlockcode/warui-core/gantt/schedule';
import { workingDays } from '@warlockcode/warui-core/gantt/span';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { GanttFormat } from './gantt-format.js';
import { getGraph } from './gantt-graph.js';
import { getLinkId } from './gantt-link-id.js';
import { setPartMessages } from './gantt-part-messages.js';
import { getData } from './gantt-state.js';
import type { WarGanttDependency, WarGanttViolation } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

setPartMessages();

const TEXTS = {
  FS: 'ViolationStartFinish',
  SS: 'ViolationStartStart',
  FF: 'ViolationFinishFinish',
  SF: 'ViolationFinishStart',
};

interface State {
  graph: unknown;
  list: WarGanttViolation[];
  found: ReadonlyMap<WarGanttDependency, number>;
  told: string;
}

const states = new WeakMap<WarGanttChart, State>();

/** Working days a link is short of holding; zero or less when it holds. */
function computeShortfall(host: WarGanttChart, link: GanttLink): number {
  const { from, to } = link;
  if (!from.dated || !to.dated) return 0;
  const { calendar } = getData(host);
  const duration = workingDays(calendar, to);
  const bound = linkBound(calendar, link, from, duration);
  return bound - calendar.ordinal(to.start);
}

/** Looks again when the tasks or links changed, and tells a new answer. */
function syncState(host: WarGanttChart): State {
  const graph = getGraph(host);
  const old = states.get(host);
  if (old?.graph === graph) return old;
  const found = new Map<WarGanttDependency, number>();
  const list = graph.links.flatMap((link) => {
    const days = computeShortfall(host, link);
    if (days <= 0) return [];
    found.set(link.dependency, days);
    const id = getLinkId(host, link.dependency);
    const [source, target] = [link.from.id, link.to.id];
    return [{ id, source, target, type: link.type, days }];
  });
  const told = JSON.stringify(list);
  const state = { graph, list, found, told };
  states.set(host, state);
  if (old ? old.told !== told : list.length) host.onViolationsChange?.(list);
  return state;
}

/** Called before each picture, while violations are shown or listened to. */
export function syncViolations(host: WarGanttChart): void {
  if (host.showViolations || host.onViolationsChange) syncState(host);
}

/** `getViolations()`. */
export function getViolations(host: WarGanttChart): WarGanttViolation[] {
  return syncState(host).list;
}

/** "Starts 2 days before Design finishes", when the link is drawn as broken. */
export function formatViolation(host: WarGanttChart, link: GanttLink): string {
  if (!host.showViolations) return '';
  const count = states.get(host)?.found.get(link.dependency);
  if (!count) return '';
  return new GanttFormat(host.languageTag).text(TEXTS[link.type], {
    count,
    name: link.from.task.name,
  });
}

/** What the broken links of a task add to the description of its row. */
export function formatViolationNote(
  host: WarGanttChart,
  node: GanttNode,
): string {
  const incoming = getGraph(host).incoming.get(node.id) ?? [];
  return incoming
    .map((link) => formatViolation(host, link))
    .filter(Boolean)
    .join(', ');
}
