/** Every property of the tasks as a column of the table view. */
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { GanttFormat } from './gantt-format.js';
import { getData } from './gantt-state.js';
import type { WarGanttColumn, WarGanttTask } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import { setPartMessages } from './gantt-part-messages.js';

setPartMessages();

/** Task keys that already have a column, or say nothing to a reader. */
const BUILT_IN = new Set(
  `id parentId children name start end duration progress type assignees
  expanded readonly status`.split(/\s+/),
);

const KINDS = {
  task: 'PlainTask',
  summary: 'Summary',
  milestone: 'Milestone',
} as const;

const custom = new WeakMap<object, readonly string[]>();

/** Fields the application added to its tasks. */
function getOwnFields(host: WarGanttChart): readonly string[] {
  const { model } = getData(host);
  let found = custom.get(model);
  if (!found) {
    const keys = model.nodes.flatMap((node) => Object.keys(node.task));
    found = [...new Set(keys)].filter((key) => !BUILT_IN.has(key));
    custom.set(model, found);
  }
  return found;
}

const getNode = (
  host: WarGanttChart,
  task: WarGanttTask,
): GanttNode | undefined => getData(host).model.byId.get(String(task.id));

/** `Build (finish to start)` for every task that waits for this one. */
function formatSuccessors(
  host: WarGanttChart,
  task: WarGanttTask,
  fmt: GanttFormat,
): string {
  const { byId } = getData(host).model;
  return host.dependencies
    .filter((link) => String(link.from) === String(task.id))
    .flatMap((link) => {
      const to = byId.get(String(link.to));
      if (!to) return [];
      const node = getNode(host, task)!;
      const found = host
        .predecessorsOf(to)
        .find((item) => item.from.id === node.id);
      return found
        ? [
            fmt.text(found.lag ? 'Link' : 'LinkNoLag', {
              name: to.task.name,
              type: fmt.text(found.type),
              lag: found.lag,
            }),
          ]
        : [];
    })
    .join(', ');
}

/** The kind of a task, and whether it is critical. */
function formatKind(
  host: WarGanttChart,
  task: WarGanttTask,
  fmt: GanttFormat,
): string {
  const node = getNode(host, task);
  const kind = fmt.text(KINDS[node?.type ?? 'task']);
  return host.critical?.critical.has(String(task.id))
    ? `${kind}, ${fmt.text('Critical')}`
    : kind;
}

/** The kind of a task and whatever its status or assignees say. */
function createDefaults(
  host: WarGanttChart,
  fmt: GanttFormat,
): WarGanttColumn[] {
  const column = (field: string, width: number, header?: string) => ({
    field,
    width,
    ...(header && { header: fmt.text(header) }),
  });
  const columns: WarGanttColumn[] = [
    column('name', 220),
    column('start', 110),
    column('end', 110),
    column('duration', 80),
    column('progress', 80),
    column('status', 100, 'Status'),
    column('predecessors', 220),
    {
      ...column('successors', 220, 'Successors'),
      format: (_value, task) => formatSuccessors(host, task, fmt),
    },
    column('assignees', 140),
    {
      ...column('type', 100, 'TypeHeader'),
      format: (_value, task) => formatKind(host, task, fmt),
    },
  ];
  if (host.critical) columns.push(column('slack', 80));
  return columns;
}

/** The columns asked for in `tableView`, or one for every property. */
export function createTableColumns(
  host: WarGanttChart,
): readonly WarGanttColumn[] {
  const fmt = new GanttFormat(host.languageTag);
  const given = host.tableView?.columns;
  const all = createDefaults(host, fmt);
  const byField = new Map(all.map((column) => [column.field, column]));
  for (const own of host.columns ?? [])
    byField.set(own.field, { ...byField.get(own.field), ...own });
  for (const field of getOwnFields(host))
    if (!byField.has(field)) byField.set(field, { field, width: 120 });
  const columns = given?.length
    ? given.map((column) => ({ ...byField.get(column.field), ...column }))
    : [...byField.values()];
  return columns.map((column) => {
    const width = host.columnWidths[column.field];
    return width ? { ...column, width } : column;
  });
}
