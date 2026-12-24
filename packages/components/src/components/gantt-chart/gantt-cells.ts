import { dayKey, parseDay } from '@warlockcode/warui-core/gantt/days';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import type { GanttFormat } from './gantt-format.js';
import { getDuration } from './gantt-state.js';
import type { WarGanttColumn } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export const DEFAULT_COLUMNS: readonly WarGanttColumn[] = [
  { field: 'name', width: 220 },
  { field: 'start', width: 100 },
  { field: 'end', width: 100 },
  { field: 'duration', width: 76 },
  { field: 'progress', width: 76 },
];

const HEADERS: Readonly<Record<string, string>> = {
  name: 'Task',
  wbs: 'Wbs',
  start: 'Start',
  end: 'End',
  duration: 'Duration',
  progress: 'Progress',
  assignees: 'Assignees',
  predecessors: 'DependsOn',
  slack: 'Slack',
};

/** The columns of a chart. */
export function getColumns(host: WarGanttChart): readonly WarGanttColumn[] {
  const columns = host.columns?.length ? host.columns : DEFAULT_COLUMNS;
  const isAdded =
    host.predecessorsColumn &&
    !columns.some((column) => column.field === 'predecessors');
  const all = isAdded
    ? [...columns, { field: 'predecessors', width: 160 }]
    : columns;
  return all.map((column) => {
    const width = host.columnWidths[column.field];
    return width ? { ...column, width } : column;
  });
}

/** Header text of a column. */
export function getHeaderText(
  column: WarGanttColumn,
  fmt: GanttFormat,
): string {
  const own = HEADERS[column.field];
  return column.header ?? (own ? fmt.text(own) : column.field);
}

/** Start and last day of a node as they read; a milestone has one day. */
export function getDates(node: GanttNode): [number, number] {
  return [node.start, node.type === 'milestone' ? node.start : node.end - 1];
}

/** The same two days as `YYYY-MM-DD`. */
export function getDateKeys(node: GanttNode): [string, string] {
  const [start, end] = getDates(node);
  return [dayKey(start), dayKey(end)];
}

/** Text of a custom field, following the column type. */
function formatTyped(
  value: unknown,
  column: WarGanttColumn,
  fmt: GanttFormat,
): string {
  if (value === undefined || value === null) return '';
  if (column.type === 'date') {
    const day = parseDay(value);
    return day === undefined ? '' : fmt.date(day);
  }
  if (column.type === 'percent') return fmt.percent(Number(value));
  if (column.type === 'number') return fmt.number(Number(value));
  return typeof value === 'string' ? value : JSON.stringify(value);
}

/** Text of one table cell. */
export function formatCell(
  host: WarGanttChart,
  node: GanttNode,
  column: WarGanttColumn,
  fmt: GanttFormat,
): string {
  const { field } = column;
  if (column.format) {
    const task = node.task as Record<string, unknown>;
    return column.format(task[field], node.task);
  }
  if (field === 'name') return node.task.name ?? '';
  if (field === 'wbs') return node.wbs;
  if (field === 'start' || field === 'end')
    return node.dated
      ? fmt.date(getDates(node)[field === 'start' ? 0 : 1])
      : '';
  if (field === 'duration')
    return node.dated
      ? fmt.text('Days', { count: getDuration(host, node) })
      : '';
  if (field === 'progress') return fmt.percent(node.progress);
  if (field === 'assignees') return (node.task.assignees ?? []).join(', ');
  if (field === 'predecessors')
    return host.predecessorsColumn && host.predecessorText
      ? host.predecessorText(node.id)
      : formatPredecessors(host, node, fmt);
  if (field === 'slack') {
    const days = host.critical?.slack.get(node.id);
    return days === undefined ? '' : fmt.text('Days', { count: days });
  }
  return formatTyped(node.task[field], column, fmt);
}

/** `Design (finish to start), …` for the links that end at a node. */
export function formatPredecessors(
  host: WarGanttChart,
  node: GanttNode,
  fmt: GanttFormat,
): string {
  return host
    .predecessorsOf(node)
    .map((link) =>
      fmt.text(link.lag < 0 ? 'LinkLead' : link.lag ? 'Link' : 'LinkNoLag', {
        name: link.from.task.name,
        type: fmt.text(link.type),
        lag: fmt.text(link.elapsed ? 'ElapsedDays' : 'WorkingDays', {
          count: Math.abs(link.lag),
        }),
      }),
    )
    .join(', ');
}

/** What a screen reader says for the bar of a task. */
export function formatBarLabel(
  host: WarGanttChart,
  node: GanttNode,
  fmt: GanttFormat,
): string {
  const parts = [node.task.name];
  if (node.type === 'summary') parts.push(fmt.text('Summary'));
  if (node.type === 'milestone') parts.push(fmt.text('Milestone'));
  if (!node.dated) parts.push(fmt.text('Unscheduled'));
  else if (node.type === 'milestone') parts.push(fmt.date(node.start));
  else {
    const [start, end] = getDates(node);
    parts.push(
      fmt.text('BarDates', { start: fmt.date(start), end: fmt.date(end) }),
      fmt.text('Days', { count: getDuration(host, node) }),
      fmt.text('BarProgress', { progress: fmt.percent(node.progress) }),
    );
  }
  const links = formatPredecessors(host, node, fmt);
  if (links) parts.push(`${fmt.text('DependsOn')}: ${links}`);
  return parts.join(', ');
}

/** How many days the finish is from the planned one, in words. */
function formatVariance(node: GanttNode, fmt: GanttFormat): string {
  const { start, end } = node.baseline!;
  const days = getDates(node)[1] - Math.max(start, end - 1);
  if (!node.dated) return '';
  if (!days) return fmt.text('OnBaseline');
  return fmt.text(days > 0 ? 'Later' : 'Earlier', { count: Math.abs(days) });
}

/** The longer description of a task: its baseline and that it is critical. */
export function formatBarNote(
  host: WarGanttChart,
  node: GanttNode,
  fmt: GanttFormat,
): string {
  const parts: string[] = [];
  if (host.showBaseline && node.baseline) {
    const { start, end } = node.baseline;
    parts.push(
      fmt.text('Baseline', {
        start: fmt.date(start),
        end: fmt.date(Math.max(start, end - 1)),
      }),
      formatVariance(node, fmt),
    );
  }
  if (host.critical?.critical.has(node.id))
    parts.push(fmt.text('CriticalTask'));
  parts.push(host.linkNote?.(node) ?? '');
  return parts.filter(Boolean).join(', ');
}
