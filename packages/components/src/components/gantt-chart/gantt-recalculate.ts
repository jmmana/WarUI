/** `recalculate()`: the built-in rules or the application's engine. */
import { parseDay } from '@warlockcode/warui-core/gantt/days';
import { buildGanttGraph } from '@warlockcode/warui-core/gantt/graph';
import { scheduleSuccessors } from '@warlockcode/warui-core/gantt/schedule';
import { patchTasks } from '@warlockcode/warui-core/gantt/tree';
import { formatSpan } from './gantt-commit.js';
import { GanttFormat } from './gantt-format.js';
import { getGraph, getWeekDays } from './gantt-graph.js';
import { getHistory } from './gantt-history.js';
import type {
  WarGanttScheduleChange,
  WarGanttScheduleDetail,
} from './gantt-option-types.js';
import { getData } from './gantt-state.js';
import type {
  WarGanttDates,
  WarGanttDependency,
  WarGanttTask,
} from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import { handleAnnounce } from './gantt-announce.js';
import { setPartMessages } from './gantt-part-messages.js';

setPartMessages();

const runs = new WeakMap<WarGanttChart, number>();

/** The tasks as new links leave them; `undefined` when nothing moves. */
export function computeLinked(
  host: WarGanttChart,
  dependencies: readonly WarGanttDependency[],
) {
  const { model } = getData(host);
  const graph = buildGanttGraph(
    model,
    dependencies,
    undefined,
    getWeekDays(host),
    host.defaultLagMode,
  );
  const { changes, patches } = getChanges(host, computeBuiltIn(host, graph));
  if (!changes.length) return undefined;
  return { changes, tasks: patchTasks(host.tasks, patches) };
}

/** Every task the finish, start and lag rules push later. */
function computeBuiltIn(
  host: WarGanttChart,
  graph = getGraph(host),
): WarGanttDates[] {
  const { calendar, model } = getData(host);
  const all = model.nodes.filter((node) => node.dated && !node.children.length);
  const spans = new Map(
    all.map((node) => [node.id, { start: node.start, end: node.end }]),
  );
  const moved = scheduleSuccessors(calendar, model, graph, spans);
  return [...moved].map(([id, span]) => formatSpan(id, span));
}

/** Working days from the first to the last day of a task. */
function computeDuration(host: WarGanttChart, start: string, end: string) {
  const [first, last] = [parseDay(start), parseDay(end)];
  if (first === undefined || last === undefined) return undefined;
  const { calendar } = getData(host);
  return calendar.ordinal(last + 1) - calendar.ordinal(first);
}

/** The engine's answer compared with the dates the tasks have. */
function getChanges(host: WarGanttChart, moved: readonly WarGanttDates[]) {
  const { byId } = getData(host).model;
  const changes: WarGanttScheduleChange[] = [];
  const patches = new Map<string, Partial<WarGanttTask>>();
  for (const { id, start, end } of moved) {
    const node = byId.get(String(id));
    if (!node) continue;
    const was = node.dated ? formatSpan(node.id, node) : { start: '', end: '' };
    const old = { start: was.start, end: was.end };
    if (old.start === start && old.end === end) continue;
    changes.push({ id: node.id, old, new: { start, end } });
    const patch: Partial<WarGanttTask> = { start };
    if (node.type !== 'milestone') {
      patch.end = end;
      const length = computeDuration(host, start, end);
      if (node.task.duration !== undefined && length !== undefined)
        patch.duration = length;
    }
    patches.set(node.id, patch);
  }
  return { changes, patches };
}

/** Says what moved and tells the application. */
function emitDone(host: WarGanttChart, detail: WarGanttScheduleDetail): void {
  host.onScheduleComplete?.(detail);
  if (detail.changes.length) host.onTasksRescheduled?.(detail.changes);
  host.emitEvent('schedule-complete', detail);
  const fmt = new GanttFormat(host.languageTag);
  handleAnnounce(host, fmt.text('Scheduled', { count: detail.changes.length }));
}

/** Computes the dates again; a newer call, or new data, replaces this one. */
export async function computeSchedule(
  host: WarGanttChart,
): Promise<WarGanttScheduleDetail> {
  const run = (runs.get(host) ?? 0) + 1;
  runs.set(host, run);
  const { tasks, dependencies, calendar } = host;
  const nonWorkingDays = calendar?.nonWorkingDays ?? host.nonWorkingDays;
  const holidays = calendar?.holidays ?? host.holidays;
  const engine = host.scheduling?.engine;
  const moved = engine
    ? await engine({ tasks, dependencies, nonWorkingDays, holidays })
    : computeBuiltIn(host);
  if (runs.get(host) !== run) return { changes: [], tasks: [...host.tasks] };
  if (host.tasks !== tasks || host.dependencies !== dependencies)
    return computeSchedule(host);
  const { changes, patches } = getChanges(host, moved);
  const next = changes.length ? patchTasks(tasks, patches) : [...tasks];
  if (changes.length) getHistory(host).applyData({ tasks: next });
  const detail = { changes, tasks: next };
  emitDone(host, detail);
  return detail;
}
