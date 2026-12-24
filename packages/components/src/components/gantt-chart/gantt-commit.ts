import { dayKey } from '@warlockcode/warui-core/gantt/days';
import { patchTasks, type GanttNode } from '@warlockcode/warui-core/gantt/tree';
import type { GanttSpan } from '@warlockcode/warui-core/gantt/types';
import type { GanttDraft } from './gantt-properties.js';
import { getData } from './gantt-state.js';
import { getDates } from './gantt-cells.js';
import { GanttFormat } from './gantt-format.js';
import { getHistory } from './gantt-history.js';
import { formatLink } from './gantt-link-id.js';
import { isScheduling } from './gantt-lifecycle.js';
import type {
  WarGanttChangeReason,
  WarGanttDates,
  WarGanttDependency,
  WarGanttTask,
} from './gantt-types.js';
import type * as Schedule from './features/schedule.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import { handleAnnounce } from './gantt-announce.js';
import { setPartMessages } from './gantt-part-messages.js';

setPartMessages();

/** `start` and last day of a span as `YYYY-MM-DD`; empty without dates. */
export function formatSpan(id: string, span: GanttSpan): WarGanttDates {
  if (!span.start && !span.end) return { id, start: '', end: '' };
  const last = span.end > span.start ? span.end - 1 : span.start;
  return { id, start: dayKey(span.start), end: dayKey(last) };
}

/** What changes in the task object; `duration` follows the dates when it was given. */
export function createPatch(
  host: WarGanttChart,
  node: GanttNode,
  span: GanttSpan,
): Partial<WarGanttTask> {
  const { start, end } = formatSpan(node.id, span);
  const patch: Partial<WarGanttTask> = { start };
  if (node.type === 'milestone') return patch;
  patch.end = end;
  if (node.task.duration !== undefined) {
    const { calendar } = getData(host);
    patch.duration = calendar.ordinal(span.end) - calendar.ordinal(span.start);
  }
  return patch;
}

/** The successors automatic scheduling moves; needs the scheduling code. */
async function computePushed(
  host: WarGanttChart,
  node: GanttNode,
  span: GanttSpan,
): Promise<Map<string, GanttSpan>> {
  const isSame = span.start === node.start && span.end === node.end;
  if (!isScheduling(host) || isSame || !host.dependencies.length)
    return new Map();
  const schedule = await host.loadPart<typeof Schedule>('schedule');
  return schedule?.computeMoves(host, node.id, span) ?? new Map();
}

/** The dates and progress a task had. */
export function formatPrevious(node: GanttNode) {
  const { start, end } = formatSpan(node.id, node);
  return { start, end, progress: node.progress };
}

/** Tells the application about a change and applies it unless it is cancelled. */
export async function applyChange(
  host: WarGanttChart,
  node: GanttNode,
  draft: GanttDraft,
  reason: WarGanttChangeReason,
): Promise<boolean> {
  const isSame =
    draft.start === node.start &&
    draft.end === node.end &&
    draft.progress === node.progress;
  if (isSame) return false;
  const pushed = await computePushed(host, node, draft);
  const { model } = getData(host);
  const patches = new Map<string, Partial<WarGanttTask>>();
  const patch: Partial<WarGanttTask> =
    reason === 'progress'
      ? { progress: draft.progress }
      : createPatch(host, node, draft);
  patches.set(node.id, patch);
  for (const [id, span] of pushed)
    patches.set(id, createPatch(host, model.byId.get(id)!, span));
  const detail = {
    ...formatSpan(node.id, draft),
    task: node.task,
    progress: draft.progress,
    reason,
    previous: formatPrevious(node),
    scheduled: [...pushed].map(([id, span]) => formatSpan(id, span)),
    tasks: patchTasks(host.tasks, patches),
  };
  const next = { tasks: detail.tasks };
  if (!getHistory(host).applyEvent('task-change', detail, next)) return false;
  emitChangeNotice(host, node.id, pushed.size);
  return true;
}

/** Says the new dates of a task, and how many others moved. */
function emitChangeNotice(
  host: WarGanttChart,
  id: string,
  pushed: number,
): void {
  const node = getData(host).model.byId.get(id);
  if (!node) return;
  const fmt = new GanttFormat(host.languageTag);
  const [start, end] = getDates(node);
  const text = fmt.text('Changed', {
    name: node.task.name,
    start: fmt.date(start),
    end: fmt.date(end),
    progress: fmt.percent(node.progress),
  });
  handleAnnounce(
    host,
    pushed ? `${text}. ${fmt.text('Pushed', { count: pushed })}` : text,
  );
}

/** Adds a link after checking it and asking the application. */
export function applyLink(
  host: WarGanttChart,
  dependency: WarGanttDependency,
  isValid: boolean,
): boolean {
  const fmt = new GanttFormat(host.languageTag);
  if (!isValid) {
    handleAnnounce(host, fmt.text('LinkRejected'));
    return false;
  }
  const dependencies = [...host.dependencies, dependency];
  const detail = { dependency, dependencies };
  const history = getHistory(host);
  if (!history.applyEvent('dependency-add', detail, { dependencies }))
    return false;
  host.onLinkCreate?.(formatLink(dependency));
  emitLinkNotice(host, dependency, 'LinkAdded');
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
  isValid: boolean,
): boolean {
  if (!isValid) return applyLink(host, dependency, false);
  const dependencies = host.dependencies.map((item) =>
    item === old ? dependency : item,
  );
  const events: [string, object][] = [
    ['dependency-add', { dependency, dependencies }],
    ['dependency-remove', { dependency: old, dependencies }],
  ];
  if (!getHistory(host).applyEvents(events, { dependencies })) return false;
  emitLinkNotice(host, dependency, 'LinkAdded');
  return true;
}

/** Removes a link unless the application cancels it. */
export function applyUnlink(
  host: WarGanttChart,
  dependency: WarGanttDependency,
): boolean {
  const dependencies = host.dependencies.filter((item) => item !== dependency);
  const detail = { dependency, dependencies };
  const history = getHistory(host);
  const link = formatLink(dependency);
  if (host.onBeforeLinkRemove?.(link) === false) return false;
  if (!history.applyEvent('dependency-remove', detail, { dependencies }))
    return false;
  host.onLinkRemove?.(link);
  emitLinkNotice(host, dependency, 'LinkRemoved');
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
