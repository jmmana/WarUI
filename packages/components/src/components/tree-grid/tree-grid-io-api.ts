import {
  type TreeExportJob,
  TreeExportError,
  type TreeExportFormat,
  type TreeExportOptions,
  type TreeExportScope,
  type TreeExportAdapter,
} from './tree-io.js';
import { provideFeature } from '../../base/features.js';
import type { TreeImportOptions } from './features/importing.js';
import type { TreePrintOptions } from './tree-print.js';
import {
  type TreeStatePart,
  type TreeGridState,
  type TreeSetStateOptions,
  treeEncodeState,
  treeDecodeState,
} from './tree-state.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { TreeGridToolsApi } from './tree-grid-tools-api.js';

/** Public API for export, import, print, persisted state and performance tasks. */
export abstract class TreeGridIoApi extends TreeGridToolsApi {
  protected exportJob<T>(
    run: (
      exporter: import('./features/exporting.js').TreeExport,
    ) => import('./tree-io.js').TreeExportJob<T>,
  ) {
    const generation = this.io.generation;
    let inner: import('./tree-io.js').TreeExportJob<T> | undefined;
    let cancelled = false;
    const loaded =
      this.feature<typeof import('./features/exporting.js')>('exporting');
    // Already loaded: start at once, as the grid always did.
    if (loaded) return run(loaded.get(this.gridSelf, this.io));
    const job = import('./features/exporting.js').then((module) => {
      if (this.io.generation !== generation)
        throw new TreeExportError('destroyed', 'the grid was removed');
      provideFeature(
        (this.constructor as typeof WarTreeGrid).features.exporting,
        module,
      );
      inner = run(module.get(this.gridSelf, this.io));
      if (cancelled) inner.cancel?.();
      return inner;
    }) as import('./tree-io.js').TreeExportJob<T>;
    job.cancel = () => {
      cancelled = true;
      inner?.cancel?.();
    };
    return job;
  }

  export(format: TreeExportFormat, options?: TreeExportOptions): TreeExportJob {
    return this.exportJob((io) => io.export(format, options));
  }

  exportCsv(options?: TreeExportOptions) {
    return this.exportJob((io) => io.exportCsv(options));
  }

  exportJson(options?: TreeExportOptions) {
    return this.exportJob((io) => io.exportJson(options));
  }

  exportExcel(options?: TreeExportOptions) {
    return this.exportJob((io) => io.exportExcel(options));
  }

  exportPdf(options?: TreeExportOptions) {
    return this.exportJob((io) => io.exportPdf(options));
  }

  getExportRows(scope?: TreeExportScope, options?: TreeExportOptions) {
    return this.io.getExportRows(scope, options);
  }

  registerExportAdapter(format: string, adapter: TreeExportAdapter): void {
    this.io.registerExportAdapter(format, adapter);
  }

  protected async loadImporter() {
    const module = await import('./features/importing.js');
    provideFeature(
      (this.constructor as typeof WarTreeGrid).features.importing,
      module,
    );
    return module.get(this.gridSelf);
  }

  async importJson(source: unknown, options?: TreeImportOptions) {
    return (await this.loadImporter()).importJson(source, options);
  }

  async importCsv(source: string, options?: TreeImportOptions) {
    return (await this.loadImporter()).importCsv(source, options);
  }

  async importPreview(
    source: string,
    options?: TreeImportOptions & { format?: 'csv' | 'json' },
  ) {
    return (await this.loadImporter()).importPreview(source, options);
  }

  getImportReport(page?: { page?: number; pageSize?: number }) {
    return (
      this.importer?.getImportReport(page) ?? {
        inserted: 0,
        updated: 0,
        skipped: 0,
        errors: 0,
        total: 0,
        pages: 1,
        page: page?.page ?? 0,
        issues: [],
      }
    );
  }

  exportImportReportCsv(): string {
    return (
      this.importer?.exportImportReportCsv() ?? 'line,field,value,code,message'
    );
  }

  print(options?: TreePrintOptions) {
    return this.printer.print(options);
  }

  buildPrintHtml(options?: TreePrintOptions) {
    return this.printer.buildHtml(options);
  }

  getState(parts?: readonly TreeStatePart[]) {
    return this.viewState.getState(parts);
  }

  setState(state: TreeGridState | string, options?: TreeSetStateOptions) {
    return this.viewState.setState(state, options);
  }

  encodeState(state: TreeGridState): string {
    return treeEncodeState(state);
  }

  decodeState(text: string): TreeGridState {
    return treeDecodeState(text);
  }

  flushPersistedState(): Promise<boolean> {
    return this.viewState.flushPersist();
  }

  clearPersistedState(): Promise<void> {
    return this.viewState.clearPersistedState();
  }

  get exportAnnouncement(): string {
    return this.io.announcement;
  }

  refreshServerData(): Promise<void> {
    return this.server.refreshServerData();
  }

  purgeInfiniteCache(): void {
    this.server.purgeInfiniteCache();
  }

  getPerfMetrics() {
    return this.server.getPerfMetrics();
  }

  runBenchmark(preset: string, frames?: number, scale?: number) {
    return this.server.runBenchmark(preset, frames, scale);
  }

  runTask<T>(
    kind: string,
    payload: unknown,
    local: (payload: unknown) => T | Promise<T>,
  ) {
    return this.server.runTask(kind, payload, local);
  }
}
