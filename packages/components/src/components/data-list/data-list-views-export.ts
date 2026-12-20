import type { WarDataListAriaRole } from './a11y.js';
import { itemPosition } from './a11y.js';
import type { DataListHost } from './data-list-host.js';
import type { WarDataListCatalog,WarDataListFormatters } from './i18n.js';
import { createFormatters,getMessageKeys,localeDirection } from './i18n.js';
import type { WarDataListExportColumn } from './state.js';
import { exportChunked,toClipboardText,toCsv,toExcelHtml,toJson } from './state.js';
import type { WarDataListKey } from './types.js';
import type { WarDataList } from './war-data-list.js';

/** Executes exportData for WarDataList. */
export function exportData(host: DataListHost, options: { format?: 'csv' | 'json' | 'excel'; scope?: 'all' | 'visible' | 'selected'; fields?: string[]; bom?: boolean; header?: boolean; } = {},): string {
  const items = host.exportSource(options.scope ?? 'visible');
  const columns = host.exportColumns(items, options.fields);
  host.event('beforeExport', {
    format: options.format ?? 'csv',
    count: items.length,
  });
  if (options.format === 'json')
    return toJson(items, options.fields ? columns : undefined);
  if (options.format === 'excel') return toExcelHtml(items, columns);
  return toCsv(items, columns, { bom: options.bom, header: options.header });
}

/** Executes downloadExport for WarDataList. */
export function downloadExport(host: DataListHost, options: Parameters<WarDataList['exportData']>[0] & { filename?: string; } = {},): void {
  const text = host.exportData(options);
  const type =
    options.format === 'json'
      ? 'application/json'
      : options.format === 'excel'
        ? 'application/vnd.ms-excel'
        : 'text/csv';
  const link = host.ownerDocument.createElement('a');
  const url = URL.createObjectURL(new Blob([text], { type }));
  link.href = url;
  link.download =
    options.filename ??
    `export.${options.format === 'json' ? 'json' : options.format === 'excel' ? 'xls' : 'csv'}`;
  link.click();
  URL.revokeObjectURL(url);
  host.event('exportComplete', {
    format: options.format ?? 'csv',
    bytes: text.length,
  });
}

/** Executes exportAll for WarDataList. */
export async function exportAll(host: DataListHost, options: { format?: 'csv' | 'json'; total: number; chunkSize?: number; load: (offset: number, limit: number) => Promise<unknown[]>; signal?: AbortSignal; onProgress?: (done: number, total: number) => void; fields?: string[]; }): Promise<{ text: string; cancelled: boolean }> {
  const { items, cancelled } = await exportChunked(
    options.total,
    options.chunkSize ?? 1000,
    options.load,
    {
      signal: options.signal,
      onProgress: (done, total) => {
        options.onProgress?.(done, total);
        host.event('exportProgress', { done, total });
      },
    },
  );
  const columns = host.exportColumns(items, options.fields);
  return {
    text:
      options.format === 'json'
        ? toJson(items, options.fields ? columns : undefined)
        : toCsv(items, columns),
    cancelled,
  };
}

/** Executes copySelected for WarDataList. */
export async function copySelected(host: DataListHost): Promise<string> {
  const items = host.exportSource('selected');
  const text = toClipboardText(items, host.exportColumns(items));
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    /* clipboard may be unavailable; the text is still returned */
  }
  host.event('copy', { count: items.length });
  return text;
}

/** Executes registerMessages for WarDataList. */
export function registerMessages(host: DataListHost, locale: string, catalog: WarDataListCatalog): void {
  (host.constructor as unknown as typeof WarDataList).registerMessages(locale, catalog);
  host.requestUpdate();
}

/** Executes getMessageKeys for WarDataList. */
export function handleGetMessageKeys(host: DataListHost): string[] {
  return getMessageKeys();
}

/** Executes getLocale for WarDataList. */
export function getLocale(host: DataListHost): string {
  if (host.locale) return host.locale;
  const scoped =
    host.closest('[lang]')?.getAttribute('lang') ??
    host.ownerDocument.documentElement.lang;
  return scoped || 'en';
}

/** Executes getDirection for WarDataList. */
export function getDirection(host: DataListHost): 'ltr' | 'rtl' {
  const own =
    host.getAttribute('dir') ?? host.closest('[dir]')?.getAttribute('dir');
  if (own === 'rtl' || own === 'ltr') return own;
  return host.deriveDirFromLocale ? localeDirection(host.getLocale()) : 'ltr';
}

/** Computes fmt for WarDataList. */
export function fmt(host: DataListHost): WarDataListFormatters {
  return createFormatters(host.getLocale(), {
    numberingSystem: host.numberingSystem,
    timeZone: host.timeZone,
    calendar: host.calendar,
    hourCycle: host.hourCycle,
  });
}

/** Executes isReducedMotion for WarDataList. */
export function isReducedMotion(host: DataListHost): boolean {
  if (host.motion === 'reduce') return true;
  if (host.motion === 'full') return false;
  return (
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Executes getAriaRole for WarDataList. */
export function getAriaRole(host: DataListHost): WarDataListAriaRole {
  return host.ariaRole;
}

/** Executes getItemPosition for WarDataList. */
export function getItemPosition(host: DataListHost, key: WarDataListKey,): { posinset: number; setsize: number } | undefined {
  const row = host.byKey.get(key);
  if (!row) return undefined;
  return itemPosition(
    (host.rangeMode ? host.viewportStart : host.start) + row.index,
    host.total ?? (host.dataProvider ? undefined : host.rows.length),
    host.unknownTotal,
  );
}

/** Executes saveView for WarDataList. */
export function saveView(host: DataListHost, name: string): { id: string; name: string } {
  const view = host.stateViews.save(name, host.getState());
  host.event('viewSave', { id: view.id });
  return { id: view.id, name: view.name };
}

/** Executes applyView for WarDataList. */
export function applyView(host: DataListHost, id: string): boolean {
  const view = host.stateViews.get(id);
  return view ? host.setState(view.state) : false;
}

/** Executes removeView for WarDataList. */
export function removeView(host: DataListHost, id: string): boolean {
  return host.stateViews.remove(id);
}

/** Executes listViews for WarDataList. */
export function listViews(host: DataListHost): { id: string; name: string }[] {
  return host.stateViews
    .list()
    .map((view) => ({ id: view.id, name: view.name }));
}

/** Executes exportColumns for WarDataList. */
export function exportColumns(host: DataListHost, items: unknown[], fields?: string[],): WarDataListExportColumn[] {
  const names =
    fields ??
    host.exportFields ??
    Object.keys(items.find((item) => item && typeof item === 'object') ?? {});
  return names.map((field) => ({ field }));
}

/** Executes exportSource for WarDataList. */
export function exportSource(host: DataListHost, scope: 'all' | 'visible' | 'selected'): unknown[] {
  if (scope === 'all') return [...host.rawItems];
  if (scope === 'selected') {
    const chosen = new Set(host.selectedKeys);
    return host.rawItems.filter((item, i) =>
      chosen.has(host.getKey(item, i)),
    );
  }
  return host.rows.map((row) => row.item);
}
