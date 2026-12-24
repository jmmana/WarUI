/**
 * Columns in automatic persistence (`persistence.columns`). Only what differs
 * from the app's first columns is kept: the width or visibility of a column, and
 * the order when it changed. It is put back when the app hands those columns
 * again, as a framework does on each render; columns that really differ are the
 * app's decision and win.
 */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import {
  applyColumnRules,
  applyStateColumns,
  getStateColumns,
  syncHiddenByState,
  type WarDataViewStateColumn,
} from './statelayout.js';

type Host = any;

/** What the store holds beside the layout: changed columns, and the order if it changed. */
export interface WarDataViewKeptColumns {
  columns?: WarDataViewStateColumn[];
  columnOrder?: string[];
}

interface Memory {
  /** The app's columns as it first gave them; columns added later join them. */
  base?: WarDataViewStateColumn[];
  kept?: WarDataViewKeptColumns;
  /** The columns as this module last left them, as text. */
  left?: string;
  seen?: unknown;
}

const memory = new WeakMap<object, Memory>();

function getMemory(host: Host): Memory {
  let own = memory.get(host);
  if (!own) memory.set(host, (own = {}));
  return own;
}

const isKeeping = (host: Host): boolean => !!host.stateOptions?.persistence?.columns;

/** What `now` changes in `base`; columns in only one of them do not count. */
function computeChanges(
  base: WarDataViewStateColumn[],
  now: WarDataViewStateColumn[],
): WarDataViewKeptColumns | undefined {
  const before = new Map(base.map((column) => [column.field, column]));
  const columns: WarDataViewStateColumn[] = [];
  for (const { field, width, hidden } of now) {
    const old = before.get(field);
    if (!old) continue;
    const entry: WarDataViewStateColumn = { field };
    if (width !== old.width) entry.width = width ?? 'auto';
    if (!!hidden !== !!old.hidden) entry.hidden = !!hidden;
    if (Object.keys(entry).length > 1) columns.push(entry);
  }
  const fields = now.map((column) => column.field);
  const shared = new Set(fields);
  const was = base.map((column) => column.field).filter((field) => shared.has(field));
  const isMoved = fields.filter((field) => before.has(field)).join('\n') !== was.join('\n');
  if (!columns.length && !isMoved) return undefined;
  return { ...(columns.length ? { columns } : {}), ...(isMoved ? { columnOrder: fields } : {}) };
}

/** `now` with the kept values; a column that is gone is skipped, a new one keeps its place. */
function computeWanted(
  now: WarDataViewStateColumn[],
  kept: WarDataViewKeptColumns,
): WarDataViewStateColumn[] {
  const patch = new Map((kept.columns ?? []).map((entry) => [entry?.field, entry]));
  const wanted = now.map((column) => ({ ...column, ...patch.get(column.field) }));
  const order = Array.isArray(kept.columnOrder) ? kept.columnOrder : [];
  const byField = new Map(wanted.map((column) => [column.field, column]));
  const moved = order.flatMap((field) => byField.get(field) ?? []);
  const isListed = new Set(order);
  let at = 0;
  return wanted.map((column) => (isListed.has(column.field) ? (moved[at++] ?? column) : column));
}

/** Before a draw: keeps what the app changed, or puts the kept values back. */
export function syncStateColumns(host: Host): void {
  syncHiddenByState(host);
  if (!isKeeping(host) || !host.rowColumns?.length) return;
  const own = getMemory(host);
  if (own.seen === host.rowColumns) return;
  const now = getStateColumns(host)!;
  if (JSON.stringify(now) !== own.left) applyColumns(host, own, now);
  own.seen = host.rowColumns;
}

/** Computes what to keep or put back for columns not seen before. */
function applyColumns(host: Host, own: Memory, now: WarDataViewStateColumn[]): void {
  const base = (own.base ??= now);
  const changes = computeChanges(base, now);
  if (changes) own.kept = changes;
  else if (own.kept) {
    const wanted = computeWanted(now, own.kept);
    applyColumnRules(host, wanted, host.stateOptions.validation?.allowedColumns);
    applyStateColumns(host, wanted);
  }
  const known = new Set(base.map((column) => column.field));
  own.base = [...base, ...now.filter((column) => !known.has(column.field))];
  own.left = JSON.stringify(getStateColumns(host));
}

/** After `setState` applied columns: that is the view now, also when it is the app's own. */
export function handleStateColumns(host: Host): void {
  const own = memory.get(host);
  if (!isKeeping(host) || !own?.base) return;
  own.kept = computeChanges(own.base, getStateColumns(host)!);
  own.left = JSON.stringify(getStateColumns(host));
  own.seen = host.rowColumns;
}

/** The stored columns; a change already made this visit is not overwritten by them. */
export function applyKeptColumns(host: Host, stored: WarDataViewKeptColumns): void {
  if (!isKeeping(host)) return;
  if (!Array.isArray(stored.columns) && !Array.isArray(stored.columnOrder)) return;
  const own = getMemory(host);
  if (own.kept) return;
  own.kept = stored;
  own.left = undefined;
  own.seen = undefined;
  host.requestUpdate?.();
}

/** The columns to write; nothing while the app's are untouched. */
export function getKeptColumns(host: Host): WarDataViewKeptColumns | undefined {
  return isKeeping(host) ? getMemory(host).kept : undefined;
}

/** Forgets the kept columns, so the app's own stay. */
export function handleKeptColumnsClear(host: Host): void {
  delete getMemory(host).kept;
}
