/** Which cells of the table view can change, and saving what was typed. */
import { dayKey, parseDay } from '@warlockcode/warui-core/gantt/days';
import { spanAt, workingDays } from '@warlockcode/warui-core/gantt/span';
import { patchTasks, type GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { applyChange, formatSpan } from './gantt-commit.js';
import { GanttFormat } from './gantt-format.js';
import { getHistory } from './gantt-history.js';
import { getData } from './gantt-state.js';
import { applyRename } from './gantt-structure.js';
import type { WarGanttColumn } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export type CellKind = 'text' | 'date' | 'number' | 'links';

const DATES = ['start', 'end'];

/** The kind of editor of a cell; `undefined` when it only shows. */
export function getCellKind(
  host: WarGanttChart,
  node: GanttNode,
  column: WarGanttColumn,
): CellKind | undefined {
  const { field } = column;
  if (host.readonly || node.task.readonly) return undefined;
  if (['wbs', 'slack', 'type'].includes(field)) return undefined;
  if (field === 'predecessors' || field === 'successors') return 'links';
  const isSummary = node.type === 'summary';
  if (DATES.includes(field)) {
    const isLocked = isSummary || host.editing?.move === false;
    return isLocked ? undefined : 'date';
  }
  if (field === 'duration' || field === 'progress')
    return isSummary || node.type === 'milestone' ? undefined : 'number';
  const value = (node.task as unknown as Record<string, unknown>)[field];
  const isDate =
    column.type === 'date' ||
    field === host.baselineStartField ||
    field === host.baselineEndField;
  if (isDate) return 'date';
  const isNumber = column.type === 'number' || column.type === 'percent';
  return isNumber || typeof value === 'number' ? 'number' : 'text';
}

/** A task value as the text of an input. */
function formatPlain(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (Array.isArray(value)) return value.join(', ');
  return typeof value === 'string' ? value : JSON.stringify(value);
}

/** What the editor starts with. */
export function formatValue(
  host: WarGanttChart,
  node: GanttNode,
  field: string,
): string {
  if (field === 'start') return node.dated ? dayKey(node.start) : '';
  if (field === 'end') {
    const last = node.type === 'milestone' ? node.start : node.end - 1;
    return node.dated ? dayKey(last) : '';
  }
  if (field === 'progress') return String(node.progress);
  if (field === 'duration' && node.dated)
    return String(workingDays(getData(host).calendar, node));
  return formatPlain((node.task as unknown as Record<string, unknown>)[field]);
}

/** The new days of a task, or the key of the message that refuses them. */
function computeSpan(
  host: WarGanttChart,
  node: GanttNode,
  field: string,
  typed: string,
): { start: number; end: number } | string {
  const { calendar } = getData(host);
  if (field === 'duration') {
    const days = Number(typed);
    if (!Number.isInteger(days) || days < 1) return 'InvalidNumber';
    return spanAt(calendar, calendar.ordinal(node.start), days);
  }
  let day = parseDay(typed);
  if (day === undefined) return 'InvalidDate';
  // A day off moves to the next working day, or for an end the one before.
  const step = field === 'start' ? 1 : -1;
  while (!calendar.isWorking(day)) day += step;
  if (node.type === 'milestone') return { start: day, end: day };
  if (field === 'start') {
    if (!node.dated) return { start: day, end: day + 1 };
    return day < node.end ? { start: day, end: node.end } : 'EndBeforeStart';
  }
  if (!node.dated) return { start: day, end: day + 1 };
  return day >= node.start
    ? { start: node.start, end: day + 1 }
    : 'EndBeforeStart';
}

/** A property the Gantt does not draw, told like any other change. */
function applyField(
  host: WarGanttChart,
  node: GanttNode,
  field: string,
  value: unknown,
): void {
  const tasks = patchTasks(
    host.tasks,
    new Map([[node.id, { [field]: value }]]),
  );
  const detail = {
    ...formatSpan(node.id, node),
    task: node.task,
    progress: node.progress,
    reason: 'field',
    field,
    scheduled: [],
    tasks,
  };
  if (!getHistory(host).applyEvent('task-change', detail, { tasks })) return;
  const fmt = new GanttFormat(host.languageTag);
  host.announce(fmt.text('Edited', { field, name: node.task.name }));
}

/** Saves a typed value; returns the key of the error, or an empty string. */
export function applyValue(
  host: WarGanttChart,
  node: GanttNode,
  column: WarGanttColumn,
  typed: string,
): string {
  const { field } = column;
  const text = typed.trim();
  if (text === formatValue(host, node, field)) return '';
  const kind = getCellKind(host, node, column);
  const { id, start, end, progress } = node;
  if (field === 'name') {
    if (!text) return 'NameRequired';
    applyRename(host, id, text);
  } else if (field === 'progress') {
    const value = Number(text);
    if (!text || !(value >= 0 && value <= 100)) return 'InvalidNumber';
    const draft = { id, start, end, progress: value };
    void applyChange(host, node, draft, 'progress');
  } else if (DATES.includes(field) || field === 'duration') {
    const span = computeSpan(host, node, field, text);
    if (typeof span === 'string') return span;
    const reason = field === 'start' ? 'resize-start' : 'resize-end';
    void applyChange(host, node, { id, progress, ...span }, reason);
  } else if (field === 'assignees') {
    const names = text.split(',').map((name) => name.trim());
    applyField(host, node, field, names.filter(Boolean));
  } else if (kind === 'number') {
    if (!Number.isFinite(Number(text))) return 'InvalidNumber';
    applyField(host, node, field, text ? Number(text) : undefined);
  } else if (kind === 'date' && text && parseDay(text) === undefined)
    return 'InvalidDate';
  else applyField(host, node, field, text);
  return '';
}
