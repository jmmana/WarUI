/** Adding, removing, renaming and re-levelling tasks. */
import { dayKey } from '@warlockcode/warui-core/gantt/days';
import {
  indentTask,
  insertTask,
  outdentTask,
  removeTask,
} from '@warlockcode/warui-core/gantt/edit';
import {
  buildGanttModel,
  patchTasks,
  type GanttNode,
} from '@warlockcode/warui-core/gantt/tree';
import { formatPrevious, formatSpan } from './gantt-commit.js';
import { focusCell } from './gantt-focus.js';
import { GanttFormat } from './gantt-format.js';
import { getHistory } from './gantt-history.js';
import { setSelectedTask } from './gantt-select.js';
import { getData, getRows, getToday } from './gantt-state.js';
import { getViewName, setViewName } from './gantt-view-name.js';
import { computePanes } from './gantt-viewport.js';
import { applyScrollRow } from './gantt-scroll-row.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import { handleAnnounce } from './gantt-announce.js';
import { setPartMessages } from './gantt-part-messages.js';

setPartMessages();

/** A task the user may change, when the chart can be edited at all. */
function getEditable(host: WarGanttChart, id: string): GanttNode | undefined {
  const node = getData(host).model.byId.get(id);
  return host.readonly || node?.task.readonly ? undefined : node;
}

/** An id no task has yet. */
function createId(host: WarGanttChart): string {
  const { byId } = getData(host).model;
  let at = byId.size + 1;
  while (byId.has(`task-${at}`)) at++;
  return `task-${at}`;
}

/** Shows the name column, where a name is typed. */
export function openRename(host: WarGanttChart, id: string): void {
  if (!getEditable(host, id)) return;
  if (!computePanes(host).showTable) {
    host.narrowPane = 'table';
    if (getViewName(host) === 'timeline') setViewName(host, 'split');
  }
  host.activeId = id;
  host.activeCol = 0;
  host.renaming = id;
  applyScrollRow(host, id, false);
}

/** Adds a one day task after another one and starts typing its name. */
export function createTask(host: WarGanttChart, afterId?: string): void {
  if (host.readonly) return;
  const { model, calendar } = getData(host);
  const after = model.byId.get(afterId ?? '');
  const fmt = new GanttFormat(host.languageTag);
  const task = {
    id: createId(host),
    name: fmt.text('NewTask'),
    start: dayKey(after?.dated ? after.start : getToday(host)),
    duration: 1,
  };
  const tasks = insertTask(host.tasks, calendar, task, after?.id);
  const parentId = after?.parent?.id ?? null;
  const detail = { task, parentId, tasks };
  if (!getHistory(host).applyEvent('task-add', detail, { tasks })) return;
  handleAnnounce(host, fmt.text('Added', { name: task.name }));
  setSelectedTask(host, task.id);
  openRename(host, task.id);
}

/** Removes a task, what it holds and their links. */
export function applyDelete(host: WarGanttChart, id: string): void {
  const node = getEditable(host, id);
  if (!node) return;
  const found = removeTask(host.tasks, getData(host).calendar, id);
  if (!found) return;
  const { tasks, ids } = found;
  const gone = new Set(ids);
  const dependencies = host.dependencies.filter(
    (item) => !gone.has(String(item.from)) && !gone.has(String(item.to)),
  );
  const at = getRows(host).index.get(node) ?? 0;
  const detail = { ids, tasks, dependencies };
  if (
    !getHistory(host).applyEvent('task-delete', detail, { tasks, dependencies })
  )
    return;
  const fmt = new GanttFormat(host.languageTag);
  handleAnnounce(host, fmt.text('Removed', { name: node.task.name }));
  if (gone.has(host.selectedId)) host.selectedId = '';
  const { rows } = getRows(host);
  const next = rows[Math.min(at, rows.length - 1)];
  host.activeId = next?.id ?? '';
  if (next) focusCell(host, next.id, host.activeCol);
}

/** Saves a typed name. */
export function applyRename(
  host: WarGanttChart,
  id: string,
  typed: string,
): void {
  const node = getEditable(host, id);
  const name = typed.trim();
  if (!node || !name || name === node.task.name) return;
  const tasks = patchTasks(host.tasks, new Map([[id, { name }]]));
  const detail = {
    ...formatSpan(id, node),
    task: node.task,
    progress: node.progress,
    reason: 'rename',
    previous: formatPrevious(node),
    scheduled: [],
    tasks,
  };
  if (!getHistory(host).applyEvent('task-change', detail, { tasks })) return;
  handleAnnounce(
    host,
    new GanttFormat(host.languageTag).text('Renamed', { name }),
  );
}

/** Indents (1) or outdents (-1) a task. */
export function applyLevel(
  host: WarGanttChart,
  id: string,
  step: 1 | -1,
): void {
  const node = getEditable(host, id);
  if (!node) return;
  const { calendar } = getData(host);
  const change = step === 1 ? indentTask : outdentTask;
  const tasks = change(host.tasks, calendar, id);
  if (!tasks) return;
  const moved = buildGanttModel(tasks, calendar).byId.get(id)!;
  const parentId = moved.parent?.id ?? null;
  const detail = { id, parentId, tasks };
  if (!getHistory(host).applyEvent('task-move', detail, { tasks })) return;
  if (parentId !== null) host.expand(parentId);
  const fmt = new GanttFormat(host.languageTag);
  handleAnnounce(
    host,
    fmt.text('Moved', { name: node.task.name, level: moved.level }),
  );
  focusCell(host, id, host.activeCol);
}
