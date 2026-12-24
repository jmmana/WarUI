/** Which cells of the table view can change, and saving what was typed. */
import { dayKey, parseDay } from '@warlockcode/warui-core/gantt/days';
import { spanAt, workingDays } from '@warlockcode/warui-core/gantt/span';
import { patchTasks, type GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { applyChange, formatPrevious, formatSpan } from './gantt-commit.js';
import { GanttFormat } from './gantt-format.js';
import { getHistory } from './gantt-history.js';
import { getData } from './gantt-state.js';
import { applyRename } from './gantt-structure.js';
import type { WarGanttColumn } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import { handleAnnounce } from './gantt-announce.js';

export type CellKind = 'text' | 'date' | 'number' | 'boolean' | 'links';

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
  const value = getSample(host, node, field);
  const isDate =
    column.type === 'date' ||
    field === host.baselineStartField ||
    field === host.baselineEndField;
  if (isDate) return 'date';
  return getValueKind(column, value);
}

const getFieldValue = (node: GanttNode, field: string): unknown =>
  (node.task as unknown as Record<string, unknown>)[field];

/** The value of a task or, without one, what another task has there. */
function getSample(
  host: WarGanttChart,
  node: GanttNode,
  field: string,
): unknown {
  return (
    getFieldValue(node, field) ??
    getData(host)
      .model.nodes.map((other) => getFieldValue(other, field))
      .find((value) => value !== undefined && value !== null)
  );
}

/** A list is edited only when its text reads back as the same list. */
const isPlainList = (value: readonly unknown[]): boolean =>
  value.every((item) => typeof item === 'number') ||
  value.every((item) => typeof item === 'string' && !item.includes(','));

/** The editor a value needs; objects other than dates are not edited. */
function getValueKind(
  column: WarGanttColumn,
  value: unknown,
): CellKind | undefined {
  if (Array.isArray(value)) return isPlainList(value) ? 'text' : undefined;
  if (typeof value === 'boolean') return 'boolean';
  if (value instanceof Date) return 'date';
  if (typeof value === 'object' && value) return undefined;
  const isNumber = column.type === 'number' || column.type === 'percent';
  return isNumber || typeof value === 'number' ? 'number' : 'text';
}

/** A task value as the text of an input. */
function formatPlain(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (Array.isArray(value)) return value.join(', ');
  if (value instanceof Date) {
    const day = parseDay(value);
    return day === undefined ? '' : dayKey(day);
  }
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
  return formatPlain(getFieldValue(node, field));
}

/** A task without dates keeps the duration it has from the day typed. */
function getSpanAround(
  host: WarGanttChart,
  node: GanttNode,
  field: string,
  day: number,
): { start: number; end: number } {
  const { calendar } = getData(host);
  const days = Math.max(1, Math.round(node.task.duration ?? 1));
  const first = calendar.ordinal(day) - (field === 'end' ? days - 1 : 0);
  return spanAt(calendar, first, days);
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
    return spanAt(calendar, calendar.ordinal(node.start), days);
  }
  let day = parseDay(typed);
  if (day === undefined) return 'InvalidDate';
  // A day off moves to the next working day, or for an end the one before.
  const step = field === 'start' ? 1 : -1;
  while (!calendar.isWorking(day)) day += step;
  if (node.type === 'milestone') return { start: day, end: day };
  if (!node.dated) return getSpanAround(host, node, field, day);
  if (field === 'start') {
    return day < node.end ? { start: day, end: node.end } : 'EndBeforeStart';
  }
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
    previous: formatPrevious(node),
    field,
    scheduled: [],
    tasks,
  };
  if (!getHistory(host).applyEvent('task-change', detail, { tasks })) return;
  const fmt = new GanttFormat(host.languageTag);
  handleAnnounce(host, fmt.text('Edited', { field, name: node.task.name }));
}

/** The typed text as the type the field already has. */
function parseField(
  kind: CellKind | undefined,
  sample: unknown,
  text: string,
): { value: unknown } | string {
  if (kind === 'boolean') return { value: text === 'true' };
  if (Array.isArray(sample)) {
    const items = text.split(',').map((item) => item.trim());
    const list = items.filter(Boolean);
    if (!sample.length || !sample.every((item) => typeof item === 'number'))
      return { value: list };
    const numbers = list.map(Number);
    return numbers.every(Number.isFinite)
      ? { value: numbers }
      : 'InvalidNumber';
  }
  if (!text) return { value: kind === 'number' ? undefined : text };
  if (kind === 'number')
    return Number.isFinite(Number(text))
      ? { value: Number(text) }
      : 'InvalidNumber';
  if (kind !== 'date') return { value: text };
  const day = parseDay(text);
  if (day === undefined) return 'InvalidDate';
  if (!(sample instanceof Date)) return { value: text };
  const [year, month, date] = dayKey(day).split('-').map(Number);
  return { value: new Date(year!, month! - 1, date) };
}

/** Days or a date of a task, told and checked as a drag would. */
function applyDates(
  host: WarGanttChart,
  node: GanttNode,
  field: string,
  text: string,
): string {
  if (field === 'duration') {
    const days = Number(text);
    if (!Number.isInteger(days) || days < 1) return 'InvalidNumber';
    // Without dates there is nothing to move: only the duration is kept.
    if (!node.dated) {
      applyField(host, node, field, days);
      return '';
    }
  }
  const span = computeSpan(host, node, field, text);
  if (typeof span === 'string') return span;
  const reason = field === 'start' ? 'resize-start' : 'resize-end';
  const { id, progress } = node;
  void applyChange(host, node, { id, progress, ...span }, reason);
  return '';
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
  const { id, start, end, progress } = node;
  if (field === 'name') {
    if (!text) return 'NameRequired';
    applyRename(host, id, text);
  } else if (field === 'progress') {
    const value = Number(text);
    if (!text || !(value >= 0 && value <= 100)) return 'InvalidNumber';
    const draft = { id, start, end, progress: value };
    if (value !== progress) void applyChange(host, node, draft, 'progress');
  } else if (DATES.includes(field) || field === 'duration')
    return applyDates(host, node, field, text);
  else {
    const kind = getCellKind(host, node, column);
    const sample = field === 'assignees' ? [] : getSample(host, node, field);
    const found = parseField(kind, sample, text);
    if (typeof found === 'string') return found;
    applyField(host, node, field, found.value);
  }
  return '';
}
