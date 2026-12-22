/** Pure state, persistence and export helpers for WarDataList (area A11). */
import { toText } from './text.js';
import { readPath } from './editing.js';
import { isInjectionRisk } from '@warlockcode/warui-core/grid/formula-injection-guard';

export interface WarDataListStateSnapshot {
  version: number;
  sort?: unknown;
  filter?: unknown;
  search?: string;
  selection?: (string | number)[];
  layout?: string;
  density?: string;
  page?: number;
  pageSize?: number;
  collapsedGroups?: string[];
  expandedNodes?: (string | number)[];
  scroll?: unknown;
  [slice: string]: unknown;
}

export type WarDataListStateSlice =
  | 'sort'
  | 'filter'
  | 'search'
  | 'selection'
  | 'layout'
  | 'density'
  | 'page'
  | 'pageSize'
  | 'collapsedGroups'
  | 'expandedNodes'
  | 'scroll';

export function pickSlices(
  state: WarDataListStateSnapshot,
  slices: readonly WarDataListStateSlice[] | undefined,
): WarDataListStateSnapshot {
  if (!slices?.length) return state;
  const out: WarDataListStateSnapshot = { version: state.version };
  for (const slice of slices)
    if (slice in state) (out as Record<string, unknown>)[slice] = state[slice];
  return out;
}

export type WarDataListMigration = (
  state: Record<string, unknown>,
) => Record<string, unknown>;

/** Runs migrations from the stored version up to the current one; fails closed on gaps. */
export function migrateState(
  stored: Record<string, unknown>,
  current: number,
  migrations: Record<number, WarDataListMigration> = {},
): { state: WarDataListStateSnapshot; migrated: boolean } | undefined {
  let version = typeof stored['version'] === 'number' ? stored['version'] : 0;
  if (version > current) return undefined;
  let state = { ...stored };
  let migrated = false;
  while (version < current) {
    const step = migrations[version];
    if (!step) return undefined;
    state = { ...step(state) };
    version++;
    state['version'] = version;
    migrated = true;
  }
  return { state: { ...state, version }, migrated };
}

export function encodeState(state: WarDataListStateSnapshot): string {
  return JSON.stringify(state);
}

export function decodeState(
  text: string | null | undefined,
): Record<string, unknown> | undefined {
  if (!text) return undefined;
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}

/** Trailing-edge debounce driven by an injected clock so it can be tested. */
export class WarDataListDebouncer {
  private timer?: ReturnType<typeof setTimeout>;
  constructor(private wait: number) {}
  run(task: () => void): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(task, this.wait);
  }
  flush(task?: () => void): void {
    clearTimeout(this.timer);
    task?.();
  }
  cancel(): void {
    clearTimeout(this.timer);
  }
}

// ------------------------------------------------------------------- export

export interface WarDataListExportColumn {
  field: string;
  header?: string;
  format?: (value: unknown, item: unknown) => string;
}

/** Escapes a CSV cell; formula-looking text is prefixed so spreadsheets do not execute it. */
export function csvCell(value: unknown, safe = true): string {
  let text = toText(value);
  if (safe && isInjectionRisk(text) && !/^-?\d+(\.\d+)?$/.test(text))
    text = `'${text}`;
  return /[",\n\r;]/.test(text) || text.startsWith(' ')
    ? `"${text.replace(/"/g, '""')}"`
    : text;
}

export function exportRows(
  items: readonly unknown[],
  columns: readonly WarDataListExportColumn[],
): string[][] {
  return items.map((item) =>
    columns.map((column) => {
      const value = readPath(item, column.field);
      return column.format ? column.format(value, item) : toText(value);
    }),
  );
}

export function toCsv(
  items: readonly unknown[],
  columns: readonly WarDataListExportColumn[],
  options: {
    bom?: boolean;
    delimiter?: string;
    header?: boolean;
    safe?: boolean;
  } = {},
): string {
  const delimiter = options.delimiter ?? ',';
  const lines: string[] = [];
  if (options.header !== false)
    lines.push(
      columns
        .map((c) => csvCell(c.header ?? c.field, options.safe))
        .join(delimiter),
    );
  for (const row of exportRows(items, columns))
    lines.push(row.map((cell) => csvCell(cell, options.safe)).join(delimiter));
  return `${options.bom ? '﻿' : ''}${lines.join('\r\n')}`;
}

export function toJson(
  items: readonly unknown[],
  columns?: readonly WarDataListExportColumn[],
): string {
  if (!columns?.length) return JSON.stringify(items, null, 2);
  return JSON.stringify(
    items.map((item) =>
      Object.fromEntries(
        columns.map((c) => [c.header ?? c.field, readPath(item, c.field)]),
      ),
    ),
    null,
    2,
  );
}

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Excel opens an HTML table with an .xls extension; numbers stay numeric. */
export function toExcelHtml(
  items: readonly unknown[],
  columns: readonly WarDataListExportColumn[],
): string {
  const head = `<tr>${columns.map((c) => `<th>${escapeHtml(c.header ?? c.field)}</th>`).join('')}</tr>`;
  const body = exportRows(items, columns)
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td${/^-?\d+(\.\d+)?$/.test(cell) ? ' x:num' : ''}>${escapeHtml(cell)}</td>`).join('')}</tr>`,
    )
    .join('');
  return `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table>${head}${body}</table></body></html>`;
}

export function toClipboardText(
  items: readonly unknown[],
  columns: readonly WarDataListExportColumn[],
): string {
  return exportRows(items, columns)
    .map((row) => row.map((cell) => cell.replace(/[\t\r\n]+/g, ' ')).join('\t'))
    .join('\n');
}

/** Exports in chunks so a huge dataset can report progress and honour cancellation. */
export async function exportChunked(
  total: number,
  chunkSize: number,
  load: (offset: number, limit: number) => Promise<unknown[]>,
  options: {
    signal?: AbortSignal;
    onProgress?: (done: number, total: number) => void;
  } = {},
): Promise<{ items: unknown[]; cancelled: boolean }> {
  const items: unknown[] = [];
  for (let offset = 0; offset < total; offset += chunkSize) {
    if (options.signal?.aborted) return { items, cancelled: true };
    items.push(...(await load(offset, Math.min(chunkSize, total - offset))));
    options.onProgress?.(Math.min(items.length, total), total);
  }
  return { items, cancelled: !!options.signal?.aborted };
}

// -------------------------------------------------------------- saved views

export interface WarDataListSavedView {
  id: string;
  name: string;
  state: WarDataListStateSnapshot;
  createdAt: number;
}

export class WarDataListViews {
  private views = new Map<string, WarDataListSavedView>();
  save(
    name: string,
    state: WarDataListStateSnapshot,
    now = Date.now(),
  ): WarDataListSavedView {
    const id =
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-') || `view-${this.views.size + 1}`;
    const view = { id, name: name.trim() || id, state, createdAt: now };
    this.views.set(id, view);
    return view;
  }
  get(id: string): WarDataListSavedView | undefined {
    return this.views.get(id);
  }
  remove(id: string): boolean {
    return this.views.delete(id);
  }
  list(): WarDataListSavedView[] {
    return [...this.views.values()].sort((a, b) => a.createdAt - b.createdAt);
  }
  serialize(): string {
    return JSON.stringify(this.list());
  }
  load(text: string): number {
    try {
      const parsed: unknown = JSON.parse(text);
      if (!Array.isArray(parsed)) return 0;
      let count = 0;
      for (const entry of parsed as WarDataListSavedView[])
        if (entry && typeof entry.id === 'string' && entry.state) {
          this.views.set(entry.id, entry);
          count++;
        }
      return count;
    } catch {
      return 0;
    }
  }
}
