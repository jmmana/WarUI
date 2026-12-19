/** TREE-A10-F01 through TREE-A10-F12, TREE-A10-F15, TREE-A10-F21: export generation and lifecycle. */
/**
 * Export of war-tree-grid (A10): CSV, JSON, Excel, text and adapter formats,
 * scopes, hierarchy columns, formula protection, lifecycle hooks, progress
 * and cancellation.
 */
import type { WarTreeGrid } from '../war-tree-grid.js';
import {
  TreeExportError,
  type TreeExportFormat,
  type TreeExportJob,
  type TreeExportOptions,
  type TreeExportResult,
  type TreeIo,
} from '../tree-io.js';
import { MIME } from './exporting/export-constants.js';
import { TreeExportRender } from './exporting/export-render.js';
import type { ExportBuild, ExportRendered } from './exporting/export-types.js';

export class TreeExport extends TreeExportRender {
  export(format: TreeExportFormat, options?: TreeExportOptions): TreeExportJob {
    let cancelFlag = false;
    const ctl = { cancel: () => (cancelFlag = true) };
    const o = this.opts(options);
    const job = this.runExport(format, o, () => cancelFlag) as TreeExportJob;
    job.cancel = ctl.cancel;
    return job;
  }

  /** Reports an export failure as an event and rethrows it as a TreeExportError. */
  private failExport(e: unknown): never {
    const te =
      e instanceof TreeExportError
        ? e
        : new TreeExportError(
            'adapter-error',
            String((e as Error)?.message ?? e),
          );
    this.fire('export-error', {
      code: te.code,
      message: te.message,
      ...te.detail,
    });
    throw te;
  }

  /** Builds and renders the export, stopping when it is cancelled. */
  private async buildAndRender(
    format: string,
    o: TreeExportOptions,
    stop: () => boolean,
    warnings: string[],
  ): Promise<{ built: ExportBuild; out: ExportRendered }> {
    const fail = (e: unknown): never => this.failExport(e);
    const known = format in MIME || this.state.adapters.has(format);
    if (!known)
      fail(new TreeExportError('unknown-format', `unknown format "${format}"`));
    if (!this.fire('before-export', { format, options: o }, true))
      fail(new TreeExportError('cancelled', 'cancelled by before-export'));
    const built = await this.build(
      format,
      o,
      stop,
      (processed, total) => this.fire('export-progress', { processed, total }),
      warnings,
    ).catch(fail);
    if (stop()) fail(new TreeExportError('cancelled', 'export cancelled'));
    const out = await this.render(format, o, built, warnings).catch(fail);
    if (stop()) fail(new TreeExportError('cancelled', 'export cancelled'));
    return { built, out };
  }

  /** Packs the rendered output into the blob and the result record. */
  private packResult(
    format: string,
    o: TreeExportOptions,
    parts: { built: ExportBuild; out: ExportRendered },
    warnings: string[],
  ): { result: TreeExportResult; blob: Blob; name: string } {
    const { built, out } = parts;
    const ext = format === 'txt' ? 'txt' : format;
    let name = o.fileName ?? 'export';
    if (!name.toLowerCase().endsWith('.' + ext)) name += '.' + ext;
    const blob = new Blob([out.data as BlobPart], {
      type: MIME[format] ?? 'application/octet-stream',
    });
    const result: TreeExportResult = {
      format,
      fileName: name,
      rowCount: built.rows.length,
      byteSize: blob.size,
      warnings,
      workerUsed: out.worker,
      blob,
      ...(out.text !== undefined ? { text: out.text } : {}),
    };
    return { result, blob, name };
  }

  /** Runs one export while holding the one-at-a-time lock. */
  private async runExport(
    format: string,
    o: TreeExportOptions,
    isCancelled: () => boolean,
  ): Promise<TreeExportResult> {
    const warnings: string[] = [];
    while (this.running) await this.running;
    let release!: () => void;
    this.running = new Promise<void>((r) => (release = r));
    try {
      const stop = () => isCancelled() || !!o.signal?.aborted;
      const parts = await this.buildAndRender(format, o, stop, warnings);
      const { result, blob, name } = this.packResult(
        format,
        o,
        parts,
        warnings,
      );
      this.grid.io.lastResult = result;
      this.grid.io.lastWarnings = warnings;
      if (o.download !== false) this.download(blob, name);
      this.grid.io.announcement = `Exported ${result.rowCount} rows to ${format.toUpperCase()}`;
      this.grid.requestUpdate();
      this.fire('export-complete', {
        format,
        fileName: name,
        rowCount: result.rowCount,
        byteSize: result.byteSize,
      });
      return result;
    } finally {
      this.running = undefined;
      release();
    }
  }

  exportCsv(options?: TreeExportOptions): TreeExportJob<string | Blob> {
    const job = this.export('csv', options).then((r) =>
      this.opts(options).download === false ? (r.text ?? '') : r.blob,
    ) as TreeExportJob<string | Blob>;
    return Object.assign(job, { cancel: () => undefined });
  }
  exportJson(options?: TreeExportOptions): TreeExportJob<string | Blob> {
    const job = this.export('json', options).then((r) =>
      this.opts(options).download === false ? (r.text ?? '') : r.blob,
    ) as TreeExportJob<string | Blob>;
    return Object.assign(job, { cancel: () => undefined });
  }
  exportExcel(options?: TreeExportOptions): TreeExportJob<Blob> {
    return this.export('xlsx', options).then(
      (r) => r.blob,
    ) as TreeExportJob<Blob>;
  }
  exportPdf(options?: TreeExportOptions): TreeExportJob<Blob> {
    return this.export('pdf', options).then(
      (r) => r.blob,
    ) as TreeExportJob<Blob>;
  }

  private download(blob: Blob, name: string): void {
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function')
      return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

const instances = new WeakMap<WarTreeGrid, TreeExport>();

export function get(host: WarTreeGrid, core: TreeIo): TreeExport {
  let exporter = instances.get(host);
  if (!exporter) {
    exporter = new TreeExport(host, core);
    instances.set(host, exporter);
  }
  return exporter;
}
