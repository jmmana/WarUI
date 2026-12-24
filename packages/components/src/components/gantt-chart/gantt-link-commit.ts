/** Adding, changing and removing links: asked, checked, applied as one step. */
import { devWarn } from '../../base/dev-warn.js';
import { handleAnnounce } from './gantt-announce.js';
import { GanttFormat } from './gantt-format.js';
import { getHistory } from './gantt-history.js';
import { isScheduling } from './gantt-lifecycle.js';
import { formatLink } from './gantt-link-format.js';
import {
  getLinkRefusal,
  isLinkAllowed,
  isLinkOpen,
} from './gantt-link-rules.js';
import {
  emitValidation,
  formatReason,
  getBuiltInReason,
  getRuleRefusal,
} from './gantt-link-validate.js';
import { setPartMessages } from './gantt-part-messages.js';
import { getData } from './gantt-state.js';
import type { WarGanttScheduleChange } from './gantt-option-types.js';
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
  // `true`, nothing and `null` leave the link as it was.
  if (typeof answer !== 'object' || !answer) return dependency;
  const { source, target, ...link } = answer;
  if (source && target) return { ...link, from: source, to: target };
  devWarn(
    'war-gantt-chart',
    'onBeforeLinkAdd answered a link without `source` or `target`.',
  );
  return undefined;
}

/** True while a batch runs: it schedules once, when it ends. */
const isDeferred = (host: WarGanttChart): boolean =>
  getHistory(host).isBatching;

/** The new links, with the dates automatic scheduling gives the successors. */
function computeNext(host: WarGanttChart, dependencies: WarGanttDependency[]) {
  const next: {
    dependencies: WarGanttDependency[];
    tasks?: readonly WarGanttTask[];
  } = { dependencies };
  const isBuiltIn = isScheduling(host) && !host.scheduling?.engine;
  let linked: ReturnType<typeof Schedule.computeLinked>;
  // Scheduling loads its code when switched on, so it is here by now.
  if (isBuiltIn && !isDeferred(host) && host.hasPart('schedule'))
    host.useFeature<typeof Schedule>('schedule', (schedule) => {
      linked = schedule.computeLinked(host, dependencies);
    });
  return linked
    ? { next: { ...next, tasks: linked.tasks }, moved: linked.changes }
    : { next };
}

/**
 * What follows an applied change: the moved tasks are told, and an engine of
 * the application is asked, which answers later as its own step.
 */
function handleScheduled(
  host: WarGanttChart,
  moved?: WarGanttScheduleChange[],
): void {
  if (moved) host.onTasksRescheduled?.(moved);
  if (isDeferred(host)) return;
  if (isScheduling(host) && host.scheduling?.engine) void host.recalculate();
}

/** Runs several link changes as one step, scheduled once at its end. */
export function applyBatch(host: WarGanttChart, run: () => void): void {
  const history = getHistory(host);
  if (history.isBatching) return run();
  const old = host.dependencies;
  let moved: WarGanttScheduleChange[] | undefined;
  const finish = () => {
    if (host.dependencies === old) return undefined;
    const scheduled = computeNext(host, [...host.dependencies]);
    moved = scheduled.moved;
    return scheduled.next.tasks;
  };
  try {
    history.applyBatch(run, finish);
  } finally {
    // Also after `run` threw: what it did change is scheduled and told.
    if (host.dependencies !== old) handleScheduled(host, moved);
  }
}

/** Says why a link is refused. */
export function handleRefusal(host: WarGanttChart, reason?: string): false {
  const fmt = new GanttFormat(host.languageTag);
  handleAnnounce(host, reason ?? fmt.text('LinkRejected'));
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
  if (cycle) {
    host.onCycleDetected?.(cycle);
    setCyclePath(host, cycle);
    if (host.allowCycles) return true;
  }
  const reason = getBuiltInReason(host, dependency, others, refusal);
  emitValidation(host, dependency, reason);
  return handleRefusal(host, formatReason(host, reason, dependency));
}

/** True when `validateLink` has nothing against the link; `force` skips it. */
function isWanted(
  host: WarGanttChart,
  dependency: WarGanttDependency,
  force: boolean,
): boolean {
  const reason = force ? undefined : getRuleRefusal(host, dependency);
  return reason === undefined || handleRefusal(host, reason);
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
  if (!isWanted(host, dependency, force)) return false;
  const dependencies = [...host.dependencies, dependency];
  const { next, moved } = computeNext(host, dependencies);
  const detail = { dependency, dependencies };
  if (!getHistory(host).applyEvent('dependency-add', detail, next))
    return false;
  if (isUser) host.onLinkCreate?.(formatLink(dependency));
  host.onLinkAdd?.(formatLink(dependency));
  emitLinkNotice(host, dependency, 'LinkAdded');
  handleScheduled(host, moved);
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
  if (!isWanted(host, dependency, force)) return false;
  const change = { old: formatLink(old), new: formatLink(dependency) };
  if (host.onBeforeLinkUpdate?.(change) === false) return false;
  const dependencies = host.dependencies.map((item) =>
    item === old ? dependency : item,
  );
  const events: [string, object][] = [
    ['dependency-add', { dependency, dependencies }],
    ['dependency-remove', { dependency: old, dependencies }],
  ];
  const { next, moved } = computeNext(host, dependencies);
  if (!getHistory(host).applyEvents(events, next)) return false;
  host.onLinkUpdate?.(change);
  emitLinkNotice(host, dependency, 'LinkAdded');
  handleScheduled(host, moved);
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
  const { next, moved } = computeNext(host, dependencies);
  if (!getHistory(host).applyEvent('dependency-remove', detail, next))
    return false;
  host.onLinkRemove?.(link);
  emitLinkNotice(host, dependency, 'LinkRemoved');
  handleScheduled(host, moved);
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
