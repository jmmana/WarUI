/** Adding, changing and removing links: asked, checked, applied as one step. */
import { handleAnnounce } from './gantt-announce.js';
import { GanttFormat } from './gantt-format.js';
import { getHistory } from './gantt-history.js';
import { isScheduling } from './gantt-lifecycle.js';
import { formatLink } from './gantt-link-id.js';
import {
  getLinkRefusal,
  isLinkAllowed,
  isLinkOpen,
} from './gantt-link-rules.js';
import { setPartMessages } from './gantt-part-messages.js';
import { getData } from './gantt-state.js';
import type { WarGanttDependency, WarGanttTask } from './gantt-types.js';
import type * as Schedule from './features/schedule.js';
import type { WarGanttChart } from './war-gantt-chart.js';

setPartMessages();

export interface LinkOptions {
  /** Skips the permissions; a repeated link or a loop is still refused. */
  force?: boolean;
  /** Drawn or typed by the user, which is what `onLinkCreate` tells. */
  isUser?: boolean;
}

/** The link as `onBeforeLinkAdd` leaves it; `undefined` when refused. */
function getAsked(
  host: WarGanttChart,
  dependency: WarGanttDependency,
): WarGanttDependency | undefined {
  const answer = host.onBeforeLinkAdd?.(formatLink(dependency));
  if (answer === false) return undefined;
  if (typeof answer !== 'object') return dependency;
  const { source, target, ...link } = answer;
  return { ...link, from: source, to: target };
}

/** The new links, with the dates automatic scheduling gives the successors. */
function computeNext(
  host: WarGanttChart,
  dependencies: WarGanttDependency[],
): { dependencies: WarGanttDependency[]; tasks?: readonly WarGanttTask[] } {
  if (!isScheduling(host) || host.scheduling?.engine) return { dependencies };
  let tasks: readonly WarGanttTask[] | undefined;
  // Scheduling loads its code when switched on, so it is here by now.
  if (host.hasPart('schedule'))
    host.useFeature<typeof Schedule>('schedule', (schedule) => {
      tasks = schedule.computeLinked(host, dependencies);
    });
  return tasks ? { dependencies, tasks } : { dependencies };
}

/** An engine of the application answers later, as its own step. */
function handleEngine(host: WarGanttChart): void {
  if (isScheduling(host) && host.scheduling?.engine) void host.recalculate();
}

/** Says why a link is refused; a loop by the names of its tasks. */
export function handleRefusal(host: WarGanttChart, cycle?: string[]): false {
  const fmt = new GanttFormat(host.languageTag);
  const { byId } = getData(host).model;
  const path = cycle?.map((id) => byId.get(id)?.task.name ?? id).join(' → ');
  handleAnnounce(
    host,
    path ? fmt.text('Cycle', { path }) : fmt.text('LinkRejected'),
  );
  return false;
}

/** Marks the links of a loop for a moment. */
function setCyclePath(host: WarGanttChart, cycle: string[]): void {
  host.cyclePath = cycle;
  host.requestUpdate();
  setTimeout(() => {
    if (host.cyclePath !== cycle) return;
    host.cyclePath = undefined;
    host.requestUpdate();
  }, 2000);
}

/** True when the link may join the others; a loop is told either way. */
function isPossible(
  host: WarGanttChart,
  dependency: WarGanttDependency,
  others: readonly WarGanttDependency[],
): boolean {
  const refusal = getLinkRefusal(host, dependency, others);
  if (!refusal) return true;
  const { cycle } = refusal;
  if (!cycle) return handleRefusal(host);
  host.onCycleDetected?.(cycle);
  setCyclePath(host, cycle);
  return host.allowCycles || handleRefusal(host, cycle);
}

/** Adds a link after checking it and asking the application. */
export function applyLink(
  host: WarGanttChart,
  added: WarGanttDependency,
  { force = false, isUser = false }: LinkOptions = {},
): boolean {
  const dependency = getAsked(host, added);
  if (!dependency) return false;
  if (!force && !isLinkAllowed(host, dependency)) return handleRefusal(host);
  if (!isPossible(host, dependency, host.dependencies)) return false;
  const dependencies = [...host.dependencies, dependency];
  const next = computeNext(host, dependencies);
  const detail = { dependency, dependencies };
  if (!getHistory(host).applyEvent('dependency-add', detail, next))
    return false;
  if (isUser) host.onLinkCreate?.(formatLink(dependency));
  host.onLinkAdd?.(formatLink(dependency));
  emitLinkNotice(host, dependency, 'LinkAdded');
  handleEngine(host);
  return true;
}

/**
 * Puts one link in the place of another. The add is asked first: a refusal of
 * either leaves the old link, and undo brings it back in one step.
 */
export function applyRelink(
  host: WarGanttChart,
  old: WarGanttDependency,
  dependency: WarGanttDependency,
  { force = false }: LinkOptions = {},
): boolean {
  if (!force && !isLinkOpen(host, old)) return handleRefusal(host);
  const others = host.dependencies.filter((item) => item !== old);
  if (!isPossible(host, dependency, others)) return false;
  const dependencies = host.dependencies.map((item) =>
    item === old ? dependency : item,
  );
  const events: [string, object][] = [
    ['dependency-add', { dependency, dependencies }],
    ['dependency-remove', { dependency: old, dependencies }],
  ];
  const next = computeNext(host, dependencies);
  if (!getHistory(host).applyEvents(events, next)) return false;
  emitLinkNotice(host, dependency, 'LinkAdded');
  handleEngine(host);
  return true;
}

/** Removes a link unless a permission or the application keeps it. */
export function applyUnlink(
  host: WarGanttChart,
  dependency: WarGanttDependency,
  { force = false }: LinkOptions = {},
): boolean {
  if (!force && !isLinkOpen(host, dependency, true)) return false;
  const dependencies = host.dependencies.filter((item) => item !== dependency);
  const detail = { dependency, dependencies };
  const link = formatLink(dependency);
  if (host.onBeforeLinkRemove?.(link) === false) return false;
  const next = computeNext(host, dependencies);
  if (!getHistory(host).applyEvent('dependency-remove', detail, next))
    return false;
  host.onLinkRemove?.(link);
  emitLinkNotice(host, dependency, 'LinkRemoved');
  handleEngine(host);
  return true;
}

/** Says which two tasks a link change joins. */
function emitLinkNotice(
  host: WarGanttChart,
  dependency: WarGanttDependency,
  key: string,
): void {
  const { byId } = getData(host).model;
  const fmt = new GanttFormat(host.languageTag);
  handleAnnounce(
    host,
    fmt.text(key, {
      from: byId.get(String(dependency.from))?.task.name ?? '',
      to: byId.get(String(dependency.to))?.task.name ?? '',
    }),
  );
}
