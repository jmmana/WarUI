import { type WarDataListAriaRole } from './a11y.js';
import { DataListBaseTreeGroups } from './data-list-base-tree-groups.js';
import { getDataListHost } from './data-list-host.js';
import { applyView,copySelected,downloadExport,exportAll,exportColumns,exportData,exportSource,fmt,getAriaRole,getDirection,getItemPosition,getLocale,handleGetMessageKeys,isReducedMotion,listViews,removeView,saveView } from './data-list-views-export.js';
import { type WarDataListCatalog,type WarDataListFormatters } from './i18n.js';
import { type WarDataListExportColumn } from './state.js';
import type { WarDataListKey } from './types.js';
import type { WarDataList } from './war-data-list.js';

export class DataListBaseViewsExport extends DataListBaseTreeGroups {
  saveView(name: string): { id: string; name: string } { return saveView(getDataListHost(this), name); }

  applyView(id: string): boolean { return applyView(getDataListHost(this), id); }

  removeView(id: string): boolean { return removeView(getDataListHost(this), id); }

  listViews(): { id: string; name: string }[] { return listViews(getDataListHost(this)); }

  private exportColumns(items: unknown[], fields?: string[],): WarDataListExportColumn[] { return exportColumns(getDataListHost(this), items, fields); }

  private exportSource(scope: 'all' | 'visible' | 'selected'): unknown[] { return exportSource(getDataListHost(this), scope); }

  /** Serialises items to CSV, JSON or an Excel-readable HTML table. */
  exportData(options: { format?: 'csv' | 'json' | 'excel'; scope?: 'all' | 'visible' | 'selected'; fields?: string[]; bom?: boolean; header?: boolean; } = {},): string { return exportData(getDataListHost(this), options); }

  downloadExport(options: Parameters<WarDataList['exportData']>[0] & { filename?: string; } = {},): void { downloadExport(getDataListHost(this), options); }

  /** Exports a large or server-side dataset in chunks with progress and cancellation. */
  exportAll(options: { format?: 'csv' | 'json'; total: number; chunkSize?: number; load: (offset: number, limit: number) => Promise<unknown[]>; signal?: AbortSignal; onProgress?: (done: number, total: number) => void; fields?: string[]; }): Promise<{ text: string; cancelled: boolean }> { return exportAll(getDataListHost(this), options); }

  copySelected(): Promise<string> { return copySelected(getDataListHost(this)); }

  getMessageKeys(): string[] { return handleGetMessageKeys(getDataListHost(this)); }

  /** Effective locale: property, then the closest lang attribute, then the document. */
  getLocale(): string { return getLocale(getDataListHost(this)); }

  getDirection(): 'ltr' | 'rtl' { return getDirection(getDataListHost(this)); }

  get fmt(): WarDataListFormatters { return fmt(getDataListHost(this)); }

  isReducedMotion(): boolean { return isReducedMotion(getDataListHost(this)); }

  getAriaRole(): WarDataListAriaRole { return getAriaRole(getDataListHost(this)); }

  getItemPosition(key: WarDataListKey,): { posinset: number; setsize: number } | undefined { return getItemPosition(getDataListHost(this), key); }
}
