/** TREE-A10-F01 through TREE-A10-F12, TREE-A10-F15, TREE-A10-F21: export generation and lifecycle. */
/**
 * Export of war-tree-grid (A10): CSV, JSON, Excel, text and adapter formats,
 * scopes, hierarchy columns, formula protection, lifecycle hooks, progress
 * and cancellation.
 */
import {
  treeHandleExport,
  type TreeWorkerRequest,
  type TreeWorkerResponse,
} from '../tree-io-worker.js';
import { devWarn } from '../../../base/dev-warn.js';
import type { WarTreeGrid } from '../war-tree-grid.js';
import { treeRead } from '../tree-model.js';
import {
  treeBuildXlsx,
  treeCsvFormatError,
  treeCsvSerialize,
  treeLooksLikeFormula,
  treeSheetName,
  treeText,
  XLSX_MAX_ROWS,
  type TreeXlsxSheet,
  type TreeCsvFormat,
  type TreeXlsxCell,
  type TreeXlsxRow,
  type TreeXlsxStyle,
} from '../tree-io-core.js';

import {
  TreeIo,
  TreeExportError,
  type Col,
  type TreeExportFormat,
  type TreeHierarchyMode,
  type TreeExportErrorCode,
  type TreeExportOptions,
  type TreeExportRow,
  type TreeExportDocumentModel,
  type TreeExportResult,
  type TreeExportJob,
} from '../tree-io.js';
const MIME: Record<string, string> = {
  csv: 'text/csv;charset=utf-8',
  json: 'application/json',
  txt: 'text/plain;charset=utf-8',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pdf: 'application/pdf',
};
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

const agg = (name: string, nums: number[]): number | undefined => {
  if (name === 'count') return nums.length;
  if (!nums.length) return undefined;
  if (name === 'sum') return nums.reduce((a, b) => a + b, 0);
  if (name === 'avg') return nums.reduce((a, b) => a + b, 0) / nums.length;
  if (name === 'min') return Math.min(...nums);
  if (name === 'max') return Math.max(...nums);
  return undefined;
};
const SUBTOTAL: Record<string, number> = {
  avg: 1,
  count: 2,
  max: 4,
  min: 5,
  sum: 9,
};

export class TreeExport extends TreeIo {
  // ----------------------------------------------------------------- the model

  private modes(o: TreeExportOptions): TreeHierarchyMode[] {
    const m = o.hierarchyMode ?? 'indent';
    return Array.isArray(m)
      ? [...(m as TreeHierarchyMode[])]
      : [m as TreeHierarchyMode];
  }

  private cellText(v: unknown): string {
    if (v === null || v === undefined) return '';
    if (v instanceof Date)
      return Number.isNaN(v.getTime()) ? '' : v.toISOString();
    if (typeof v === 'object') {
      try {
        return JSON.stringify(v);
      } catch {
        return '[unserializable]';
      }
    }
    return treeText(v);
  }

  private async build(
    format: string,
    o: TreeExportOptions,
    cancelled: () => boolean,
    progress: (done: number, total: number) => void,
    warnings: string[],
  ) {
    const warn = (m: string) => {
      warnings.push(m);
      devWarn('war-tree-grid', m, true);
    };
    const err = (code: TreeExportErrorCode, message: string, d = {}) => {
      throw new TreeExportError(code, message, d);
    };
    const csvErr = treeCsvFormatError(o.csv ?? {});
    if (format === 'csv' && csvErr) err('invalid-option', csvErr);
    const rows = this.grid.io.getExportRows(o.scope, o);
    if ((o.scope ?? 'all') === 'selected' && !rows.length)
      err('empty-selection', 'nothing is selected');
    if (format === 'xlsx' && rows.length + 1 > XLSX_MAX_ROWS)
      err('row-limit', `Excel supports at most ${XLSX_MAX_ROWS} rows`);
    const cols = this.columns(o, warn);
    const modes = this.modes(o);
    const flatFormat = format !== 'json';
    const sep = o.pathSeparator ?? '/';
    const named = (this.grid as unknown as { treeColumn?: string }).treeColumn;
    let treeIdx = cols.findIndex((c) =>
      named ? c.id === named || c.field === named : !!c.def.isTreeColumn,
    );
    if (treeIdx < 0) treeIdx = 0;
    const raw = (o.valueMode ?? 'raw') === 'raw';
    const sanitize =
      o.sanitizeFormulas !== false && (format === 'csv' || format === 'txt');
    const prefix = o.sanitizePrefix ?? "'";
    const exempt = new Set(o.sanitizeExemptColumns ?? []);
    const startEpoch = this.state.epoch;
    const chunk = Math.max(1, o.chunkSize ?? 5000);
    const selected = new Set(
      format === 'json' && o.includeRowMeta
        ? this.grid.getSelectedKeys({ includeHidden: true })
        : [],
    );
    const values: unknown[][] = [];
    const labels = new Map<string, string>();
    for (let i = 0; i < rows.length; i++) {
      if (cancelled()) err('cancelled', 'export cancelled');
      if (this.state.epoch !== startEpoch)
        err('destroyed', 'the grid was removed');
      const r = rows[i]!;
      const rowData = r.node.row;
      const line: unknown[] = [];
      for (const c of cols) {
        let v = c.def.valueGetter
          ? c.def.valueGetter(rowData)
          : treeRead(rowData, c.field);
        try {
          if (c.def.exportFormatter)
            v = c.def.exportFormatter(v, rowData, c.def);
          else if (!raw)
            v = c.def.format ? c.def.format(v, rowData) : (v ?? '');
        } catch (e) {
          this.fire('export-error', {
            code: 'formatter-error',
            message: String((e as Error).message ?? e),
            rowId: r.id,
            columnId: c.id,
          });
          v = '';
        }
        if (o.processCellCallback) {
          const out = o.processCellCallback({
            value: v,
            row: rowData,
            column: c.def,
            format,
            rowId: r.id,
          });
          if (out && typeof (out as Promise<unknown>).then === 'function')
            err('async-callback', 'processCellCallback must be synchronous');
          if (out !== undefined) v = out;
        }
        line.push(v);
      }
      labels.set(r.id, this.cellText(line[treeIdx]));
      values.push(line);
      if ((i + 1) % chunk === 0) {
        progress(i + 1, rows.length);
        await tick();
      }
    }
    progress(rows.length, rows.length);
    const labelOf = (id: string) => labels.get(id) ?? id;
    const esc = (s: string) =>
      s
        .split('\\')
        .join('\\\\')
        .split(sep)
        .join('\\' + sep);
    const rowOff = o.includeHeader === false ? 1 : 2;
    const pathOf = (r: TreeExportRow) =>
      [...r.node.path, r.id].map((id) => esc(labels.get(id) ?? id)).join(sep);

    // header and hierarchy columns
    const lead: string[] = [];
    const leadVals: ((r: TreeExportRow) => unknown)[] = [];
    if (flatFormat) {
      for (const m of modes) {
        if (m === 'level') {
          lead.push(o.levelColumnHeader ?? 'Level');
          leadVals.push((r) => r.level);
        } else if (m === 'parentId') {
          lead.push(o.idField ?? 'ID', o.parentIdField ?? 'Parent ID');
          leadVals.push(
            (r) => r.id,
            (r) => r.parentId ?? '',
          );
        } else if (m === 'path') {
          lead.push('Path');
          leadVals.push(pathOf);
        }
      }
    }
    const indent = flatFormat && modes.includes('indent');
    const indentStr = o.indentString ?? '  ';
    const headers = [...lead, ...cols.map((c) => c.header)];

    // aggregates
    const aggMode = o.exportAggregates ?? 'none';
    const aggCols = cols
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => c.def.aggregate && aggMode !== 'none');
    const index = new Map(rows.map((r, i) => [r.id, i] as const));
    const lastDesc = (i: number): number => {
      const node = rows[i]!.node;
      let last = i;
      this.grid.walkSubtree(node.id, (n) => {
        const k = index.get(n.id);
        if (k !== undefined && k > last) last = k;
      });
      return last;
    };
    let formulas = aggMode === 'formulas';
    if (formulas && format !== 'xlsx') {
      formulas = false;
      warn('formulas are only supported in Excel exports; values used instead');
    }
    const aggName = (c: Col): string | undefined =>
      typeof c.def.aggregate === 'string' ? c.def.aggregate : undefined;
    const aggValue = (c: Col, ids: string[]): unknown => {
      const a = c.def.aggregate;
      const leafRows = ids.map((id) => this.grid.getNodeById(id)!.row);
      const nums = leafRows
        .map((r) =>
          c.def.valueGetter ? c.def.valueGetter(r) : treeRead(r, c.field),
        )
        .filter(
          (v): v is number => typeof v === 'number' && Number.isFinite(v),
        );
      if (typeof a === 'function') return a(leafRows);
      if (typeof a === 'string') return agg(a, nums);
      if (Array.isArray(a)) return agg(String(a[0]), nums);
      return undefined;
    };
    const leafIds = (i: number): string[] => {
      const ids: string[] = [];
      this.grid.walkSubtree(rows[i]!.id, (n) => {
        if (index.has(n.id) && !n.children.some((k) => index.has(k.id)))
          ids.push(n.id);
      });
      return ids;
    };
    const parentAgg = new Map<string, { value: unknown; formula?: string }>();
    if (aggCols.length) {
      rows.forEach((r, i) => {
        const hasKids = lastDesc(i) > i;
        if (!hasKids) return;
        for (const { c, i: ci } of aggCols) {
          const fromGrid = this.grid.getAggregateValue(r.id, c.field);
          const value = fromGrid ?? aggValue(c, leafIds(i));
          const name = aggName(c);
          const entry: { value: unknown; formula?: string } = { value };
          if (formulas && name && SUBTOTAL[name]) {
            const col = String.fromCharCode(65 + lead.length + ci);
            entry.formula = `SUBTOTAL(${SUBTOTAL[name]},${col}${i + rowOff + 1}:${col}${lastDesc(i) + rowOff})`;
          } else if (formulas && !name)
            warn(`aggregate of "${c.field}" has no formula form; value used`);
          parentAgg.set(`${i}:${ci}`, entry);
        }
      });
    }
    const summaryRows =
      o.aggregateRowPosition === 'below' &&
      !(format === 'json' && (o.jsonShape ?? 'nested') !== 'flat')
        ? rows.filter((_, i) => lastDesc(i) > i).length
        : 0;
    if (
      o.aggregateRowPosition === 'below' &&
      !summaryRows &&
      format === 'json' &&
      (o.jsonShape ?? 'nested') !== 'flat'
    )
      warn(
        'aggregateRowPosition "below" needs a flat format; aggregates stay in the group rows',
      );
    const total =
      o.exportGrandTotal && aggCols.length
        ? {
            caption:
              typeof o.exportGrandTotal === 'string'
                ? o.exportGrandTotal
                : 'Total',
            cells: cols.map((c) => {
              const ac = aggCols.find((x) => x.c === c);
              if (!ac) return undefined;
              const ids = rows
                .map((_, i) => i)
                .filter((i) => lastDesc(i) === i)
                .map((i) => rows[i]!.id);
              const name = aggName(c);
              const col = String.fromCharCode(65 + lead.length + ac.i);
              return formulas && name && SUBTOTAL[name]
                ? {
                    value: aggValue(c, ids),
                    formula: `SUBTOTAL(${SUBTOTAL[name]},${col}${rowOff}:${col}${rows.length + summaryRows + rowOff - 1})`,
                  }
                : { value: aggValue(c, ids) };
            }),
          }
        : undefined;
    let outRows = rows;
    let outValues = values;
    let outAgg = parentAgg;
    let outLast = lastDesc;
    if (summaryRows) {
      // 'below': each group's aggregates move to a summary row placed after
      // its last descendant; formulas are rebuilt for the new row positions
      const after = new Map<number, number[]>();
      rows.forEach((_, i) => {
        const last = lastDesc(i);
        if (last > i) after.set(last, [i, ...(after.get(last) ?? [])]);
      });
      const newIndex: number[] = [];
      const origOf = new Map<number, number>();
      const rowsOut: TreeExportRow[] = [];
      const valuesOut: unknown[][] = [];
      const summaryOf = new Map<number, number>();
      rows.forEach((r, i) => {
        newIndex[i] = rowsOut.length;
        origOf.set(rowsOut.length, i);
        rowsOut.push(r);
        valuesOut.push(values[i]!);
        for (const parent of after.get(i) ?? []) {
          const p = rows[parent]!;
          const id = `${p.id}::summary`;
          labels.set(
            id,
            `${o.aggregateRowLabel ?? 'Total'} ${labels.get(p.id) ?? p.id}`,
          );
          summaryOf.set(rowsOut.length, parent);
          rowsOut.push({ ...p, id, parentId: p.parentId });
          valuesOut.push(
            cols.map((_, ci) => (ci === treeIdx ? labels.get(id)! : '')),
          );
        }
      });
      const aggOut = new Map<string, { value: unknown; formula?: string }>();
      for (const [s2, parent] of summaryOf) {
        const first = newIndex[parent]!;
        const last = newIndex[lastDesc(parent)]!;
        for (const { c, i: ci } of aggCols) {
          const entry = parentAgg.get(`${parent}:${ci}`);
          if (!entry) continue;
          const name = aggName(c);
          const col = String.fromCharCode(65 + lead.length + ci);
          aggOut.set(
            `${s2}:${ci}`,
            formulas && name && SUBTOTAL[name]
              ? {
                  value: entry.value,
                  formula: `SUBTOTAL(${SUBTOTAL[name]},${col}${first + rowOff + 1}:${col}${last + rowOff})`,
                }
              : { value: entry.value },
          );
        }
      }
      const summaryRowIdx = new Set(summaryOf.keys());
      outRows = rowsOut;
      outValues = valuesOut;
      outAgg = aggOut;
      outLast = (i: number) => {
        if (summaryRowIdx.has(i)) return i;
        const orig = origOf.get(i);
        return orig === undefined ? i : newIndex[lastDesc(orig)]!;
      };
    }
    return {
      rows: outRows,
      cols,
      values: outValues,
      headers,
      lead,
      leadVals,
      indent,
      indentStr,
      treeIdx,
      parentAgg: outAgg,
      total,
      formulas,
      sanitize,
      prefix,
      exempt,
      selected,
      labelOf,
      pathOf,
      raw,
      lastDesc: outLast,
    };
  }

  // -------------------------------------------------------------- public API

  export(format: TreeExportFormat, options?: TreeExportOptions): TreeExportJob {
    let cancelFlag = false;
    const ctl = { cancel: () => (cancelFlag = true) };
    const o = this.opts(options);
    const run = async (): Promise<TreeExportResult> => {
      const warnings: string[] = [];
      const fail = (e: unknown): never => {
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
      };
      while (this.running) await this.running;
      let release!: () => void;
      this.running = new Promise<void>((r) => (release = r));
      try {
        const known = format in MIME || this.state.adapters.has(format);
        if (!known)
          fail(
            new TreeExportError('unknown-format', `unknown format "${format}"`),
          );
        if (!this.fire('before-export', { format, options: o }, true))
          fail(new TreeExportError('cancelled', 'cancelled by before-export'));
        const stop = () => cancelFlag || !!o.signal?.aborted;
        const built = await this.build(
          format,
          o,
          stop,
          (processed, total) =>
            this.fire('export-progress', { processed, total }),
          warnings,
        ).catch(fail);
        if (stop()) fail(new TreeExportError('cancelled', 'export cancelled'));
        const out = await this.render(format, o, built, warnings).catch(fail);
        if (stop()) fail(new TreeExportError('cancelled', 'export cancelled'));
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
    };
    const job = run() as TreeExportJob;
    job.cancel = ctl.cancel;
    return job;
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

  private isFormulaTarget(v: unknown): v is string {
    return typeof v === 'string' && treeLooksLikeFormula(v);
  }

  private async render(
    format: string,
    o: TreeExportOptions,
    b: Awaited<ReturnType<TreeExport['build']>>,
    warnings: string[],
  ): Promise<{
    data: string | Uint8Array | Blob;
    text?: string;
    worker: boolean;
  }> {
    const total = o.exportGrandTotal ? b.total : undefined;
    // text matrix for csv, txt, pdf
    const matrix = (): unknown[][] => {
      const out: unknown[][] = [];
      if (o.includeHeader !== false) out.push(b.headers);
      b.rows.forEach((r, i) => {
        const lead = b.leadVals.map((f) => f(r));
        const cells = b.values[i]!.map((v, ci) => {
          const pa = b.parentAgg.get(`${i}:${ci}`);
          let out2: unknown = pa ? pa.value : v;
          out2 = this.cellText(out2);
          if (ci === b.treeIdx && b.indent)
            out2 = b.indentStr.repeat(r.level) + treeText(out2);
          const col = b.cols[ci]!;
          if (b.sanitize && !b.exempt.has(col.id) && !b.exempt.has(col.field)) {
            const original = b.values[i]![ci];
            if (
              typeof original === 'string' &&
              this.isFormulaTarget(original)
            ) {
              out2 = b.prefix + treeText(out2);
              this.fire('value-sanitized', {
                rowId: r.id,
                field: col.field,
                value: original,
              });
            }
          }
          return out2;
        });
        let line = [...lead, ...cells];
        if (o.processRowCallback) {
          const res = o.processRowCallback({
            row: r.node.row,
            rowId: r.id,
            cells: line,
          });
          if (res) line = res;
        }
        out.push(line);
      });
      if (total) {
        const line: unknown[] = [
          ...new Array<unknown>(b.lead.length).fill(''),
          ...b.cols.map((_, ci) => this.cellText(total.cells[ci]?.value)),
        ];
        line[b.lead.length + b.treeIdx] = total.caption;
        out.push(line);
      }
      return out;
    };
    if (format === 'csv' || format === 'txt') {
      const fmt: TreeCsvFormat =
        format === 'txt' ? { ...o.csv, delimiter: '\t' } : { ...o.csv };
      const m = matrix();
      const useWorker =
        o.exportInWorker === true ||
        (o.exportInWorker === 'auto' &&
          b.rows.length >= (o.workerThreshold ?? 50000));
      let text: string;
      let worker = false;
      if (useWorker) {
        const r = await this.csvInWorker(m, fmt);
        text = r.text;
        worker = r.worker;
        if (!worker)
          warnings.push('worker unavailable; exported on the main thread');
      } else text = treeCsvSerialize(m, fmt);
      const eol = fmt.lineEnding === 'crlf' ? '\r\n' : '\n';
      const body = fmt.includeBom ? text.slice(1) : text;
      text =
        (fmt.includeBom ? '﻿' : '') +
        (o.prependContent ? o.prependContent + eol : '') +
        body +
        (o.appendContent ? eol + o.appendContent : '');
      return { data: text, text, worker };
    }
    if (format === 'json') return this.renderJson(o, b, warnings);
    if (format === 'xlsx') return this.renderXlsx(o, b, warnings);
    const adapter = this.state.adapters.get(format);
    if (!adapter)
      throw new TreeExportError(
        'adapter-missing',
        `no export adapter registered for "${format}"`,
      );
    if (adapter.modelVersion !== undefined && adapter.modelVersion !== 1)
      throw new TreeExportError(
        'adapter-version',
        `adapter expects model version ${adapter.modelVersion}`,
      );
    const m = matrix();
    const header = o.includeHeader !== false;
    const model: TreeExportDocumentModel = {
      version: 1,
      title: o.title ?? '',
      columns: [
        ...b.lead.map((h, i) => ({
          id: `lead${i}`,
          field: '',
          header: h,
          type: 'string',
          align: 'start',
        })),
        ...b.cols.map((c) => ({
          id: c.id,
          field: c.field,
          header: c.header,
          type: c.def.type ?? 'string',
          align: c.def.align ?? 'start',
        })),
      ],
      rows: b.rows.map((r, i) => ({
        id: r.id,
        parentId: r.parentId,
        level: r.level,
        cells: (m[i + (header ? 1 : 0)] ?? []).map((x) => this.cellText(x)),
      })),
      options: {
        orientation: o.pdfOrientation ?? 'portrait',
        pageSize: o.pdfPageSize ?? 'A4',
        indentPerLevel: o.pdfIndentPerLevel ?? 12,
      },
    };
    try {
      const out = await adapter.render(model, model.options);
      return { data: out, worker: false };
    } catch (e) {
      throw new TreeExportError(
        'adapter-error',
        String((e as Error)?.message ?? e),
      );
    }
  }

  private wantsWorker(o: TreeExportOptions, rows: number): boolean {
    return (
      o.exportInWorker === true ||
      (o.exportInWorker === 'auto' && rows >= (o.workerThreshold ?? 50000))
    );
  }

  private workerSeq = 0;

  /**
   * Runs a request in a module worker. Falls back to the main thread when no
   * Worker exists, creation is blocked or the worker crashes; an aborted
   * signal terminates the worker and rejects as 'cancelled'.
   */
  private runInWorker(
    req: TreeWorkerRequest extends infer R
      ? R extends { id: number }
        ? Omit<R, 'id'>
        : never
      : never,
    o: TreeExportOptions,
    warnings: string[],
  ): Promise<{
    res: Extract<TreeWorkerResponse, { ok: true }>;
    worker: boolean;
  }> {
    const id = ++this.workerSeq;
    const full = { ...req, id };
    const local = (note?: string) => {
      if (note) warnings.push(note);
      const res = treeHandleExport(full);
      if (!res.ok) throw new TreeExportError('worker-error', res.error);
      return { res, worker: false };
    };
    const W = (globalThis as { Worker?: typeof Worker }).Worker;
    if (!o.exportWorkerFactory && !W)
      return Promise.resolve(
        local('worker unavailable; exported on the main thread'),
      );
    return new Promise((resolve, reject) => {
      let w: Worker | undefined;
      const fail = (e: unknown) => {
        w?.terminate();
        reject(e instanceof Error ? e : new Error(String(e)));
      };
      try {
        w =
          o.exportWorkerFactory?.() ??
          new W!(new URL('./tree-io-worker.js', import.meta.url), {
            type: 'module',
          });
      } catch {
        resolve(local('worker blocked (CSP?); exported on the main thread'));
        return;
      }
      const onAbort = () =>
        fail(new TreeExportError('cancelled', 'export cancelled'));
      o.signal?.addEventListener('abort', onAbort, { once: true });
      const done = () => {
        o.signal?.removeEventListener('abort', onAbort);
        w?.terminate();
      };
      w.onmessage = (e: MessageEvent<TreeWorkerResponse>) => {
        done();
        if (e.data.ok) resolve({ res: e.data, worker: true });
        else reject(new TreeExportError('worker-error', e.data.error));
      };
      w.onerror = () => {
        done();
        try {
          resolve(local('worker crashed; exported on the main thread'));
        } catch (err) {
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      };
      if (o.signal?.aborted) onAbort();
      else w.postMessage(full);
    });
  }

  private csvInWorker(
    matrix: unknown[][],
    fmt: TreeCsvFormat,
  ): Promise<{ text: string; worker: boolean }> {
    const local = () => ({
      text: treeCsvSerialize(matrix, fmt),
      worker: false,
    });
    const W = (globalThis as { Worker?: typeof Worker }).Worker;
    if (!W || typeof URL.createObjectURL !== 'function')
      return Promise.resolve(local());
    return new Promise((resolve) => {
      let w: Worker | undefined;
      try {
        const src = `const ser=${treeCsvSerialize.toString()};self.onmessage=(e)=>{self.postMessage(ser(e.data.m,e.data.f))};`;
        const url = URL.createObjectURL(
          new Blob([src], { type: 'text/javascript' }),
        );
        w = new W(url);
        const done = (r: { text: string; worker: boolean }) => {
          w?.terminate();
          URL.revokeObjectURL(url);
          resolve(r);
        };
        w.onmessage = (e: MessageEvent<string>) =>
          done({ text: e.data, worker: true });
        w.onerror = () => done(local());
        w.postMessage({ m: matrix, f: fmt });
      } catch {
        w?.terminate();
        resolve(local());
      }
    });
  }

  private async renderJson(
    o: TreeExportOptions,
    b: Awaited<ReturnType<TreeExport['build']>>,
    warnings: string[],
  ) {
    const key = o.childrenKey ?? 'children';
    const fields = b.cols.map((c) => c.field);
    if (fields.includes(key))
      warnings.push(
        `column "${key}" collides with the children key; the children win`,
      );
    const clean = (v: unknown): unknown => {
      if (typeof v === 'bigint') {
        warnings.push('BigInt value converted to a string');
        return v.toString();
      }
      return v;
    };
    const items = b.rows.map((r, i) => {
      const obj: Record<string, unknown> = {};
      const idName = o.idField ?? 'id';
      if (!fields.includes(idName)) obj[idName] = r.id;
      b.cols.forEach((c, ci) => {
        if (c.field !== key) obj[c.field] = clean(b.values[i]![ci]);
      });
      if (o.jsonShape === 'flat')
        obj[o.parentIdField ?? 'parentId'] = r.parentId;
      if (o.includeRowMeta)
        obj['_meta'] = {
          level: r.level,
          expanded: this.grid.isExpanded(r.id),
          selected: b.selected.has(r.id),
        };
      return obj;
    });
    let data: unknown;
    if (o.jsonShape === 'flat') data = items;
    else {
      const byId = new Map(b.rows.map((r, i) => [r.id, items[i]!] as const));
      const roots: Record<string, unknown>[] = [];
      b.rows.forEach((r, i) => {
        const item = items[i]!;
        const parent = r.parentId ? byId.get(r.parentId) : undefined;
        if (!parent) roots.push(item);
        else ((parent[key] ??= []) as Record<string, unknown>[]).push(item);
      });
      if (o.keepEmptyChildren) for (const it of items) it[key] ??= [];
      data = roots;
    }
    let text: string;
    let worker = false;
    try {
      if (this.wantsWorker(o, b.rows.length)) {
        const r = await this.runInWorker(
          { kind: 'json', data, indent: o.jsonIndent ?? 2 },
          o,
          warnings,
        );
        text = (r.res as { text: string }).text;
        worker = r.worker;
      } else text = JSON.stringify(data, null, o.jsonIndent ?? 2);
    } catch (e) {
      if (e instanceof TreeExportError && e.code !== 'worker-error') throw e;
      throw new TreeExportError(
        'circular-reference',
        String((e as Error).message ?? e),
      );
    }
    return { data: text, text, worker };
  }

  private async renderXlsx(
    o: TreeExportOptions,
    b: Awaited<ReturnType<TreeExport['build']>>,
    warnings: string[],
  ) {
    const sheet = treeSheetName(o.sheetName ?? 'Sheet1');
    if (sheet.changed) warnings.push(`sheet name sanitized to "${sheet.name}"`);
    let outline = !!o.excelOutline;
    if (
      outline &&
      (o.scope ?? 'all') === 'selected' &&
      !o.includeAncestorsOfSelected
    ) {
      outline = false;
      warnings.push(
        'outline needs ancestors of the selection; flat output used',
      );
    }
    const maxLevel = Math.min(7, o.excelMaxOutlineLevel ?? 7);
    const rows: TreeXlsxRow[] = [];
    const header = o.includeHeader !== false;
    if (header)
      rows.push({
        cells: b.headers.map((h) => ({
          v: h,
          t: 's',
          style: o.excelHeaderStyle ?? { bold: true },
        })),
      });
    const widths = b.headers.map((h) => h.length);
    const expanded = new Map<string, boolean>();
    for (const r of b.rows) expanded.set(r.id, this.grid.isExpanded(r.id));
    b.rows.forEach((r, i) => {
      const cells: TreeXlsxCell[] = b.leadVals.map((f, k) => {
        const v = f(r);
        widths[k] = Math.max(widths[k] ?? 0, String(v).length);
        return { v, t: typeof v === 'number' ? 'n' : 's' };
      });
      b.values[i]!.forEach((v, ci) => {
        const col = b.cols[ci]!;
        const style: TreeXlsxStyle = {};
        if (col.def.excelNumberFormat) style.numFmt = col.def.excelNumberFormat;
        let t: TreeXlsxCell['t'];
        const type = col.def.excelType;
        if (v instanceof Date) {
          t = 'd';
          style.numFmt ??= o.excelDateFormat ?? 'yyyy-mm-dd';
        } else if (typeof v === 'number') t = Number.isFinite(v) ? 'n' : 's';
        else if (typeof v === 'boolean') t = 'b';
        else t = 's';
        if (type === 'string') t = 's';
        if (
          type === 'number' &&
          typeof v === 'string' &&
          v.trim() !== '' &&
          !Number.isNaN(Number(v))
        ) {
          t = 'n';
          v = Number(v);
        }
        if (typeof v === 'number' && !Number.isFinite(v)) v = null;
        const pa = b.parentAgg.get(`${i}:${ci}`);
        let cell: TreeXlsxCell;
        if (pa?.formula)
          cell = { v: pa.formula, t: 'f', cached: pa.value, style };
        else if (pa)
          cell = {
            v: pa.value,
            t: typeof pa.value === 'number' ? 'n' : 's',
            style,
          };
        else
          cell = {
            v:
              t === 's' && v !== null && typeof v !== 'string'
                ? this.cellText(v)
                : v,
            t,
            style,
          };
        if (ci === b.treeIdx && o.excelIndentTreeColumn) style.indent = r.level;
        else if (ci === b.treeIdx && b.indent && !o.excelIndentTreeColumn)
          cell.v =
            typeof cell.v === 'string'
              ? b.indentStr.repeat(r.level) + cell.v
              : cell.v;
        if (!Object.keys(style).length) delete cell.style;
        const len = treeText(cell.v).length;
        widths[b.lead.length + ci] = Math.max(
          widths[b.lead.length + ci] ?? 0,
          len,
        );
        cells.push(cell);
      });
      const rs = o.excelRowStyle?.(r.node.row, r.level);
      const row: TreeXlsxRow = { cells, ...(rs ? { style: rs } : {}) };
      if (outline) {
        row.outline = Math.min(r.level, maxLevel);
        if (o.excelOutlineMirrorCollapse) {
          let hidden = false;
          for (let p = r.node.parent; p; p = p.parent)
            if (b.rows.some((x) => x.id === p.id) && !expanded.get(p.id))
              hidden = true;
          row.hidden = hidden;
          if (b.lastDesc(i) > i && !expanded.get(r.id)) row.collapsed = true;
        }
      }
      rows.push(row);
    });
    if (b.total) {
      const tot = b.total;
      const cells: TreeXlsxCell[] = [
        ...new Array<TreeXlsxCell>(b.lead.length).fill({ v: '', t: 's' }),
        ...b.cols.map((_, ci): TreeXlsxCell => {
          const c = tot.cells[ci];
          if (!c) return { v: '', t: 's' };
          const style = { bold: true };
          return c.formula
            ? { v: c.formula, t: 'f', cached: c.value, style }
            : { v: c.value, t: typeof c.value === 'number' ? 'n' : 's', style };
        }),
      ];
      cells[b.lead.length + b.treeIdx] = {
        v: tot.caption,
        t: 's',
        style: { bold: true },
      };
      rows.push({ cells });
    }
    const model: TreeXlsxSheet = {
      name: sheet.name,
      rows,
      outline,
      summaryBelow: (o.excelSummaryPosition ?? 'below') === 'below',
      freezeHeader: o.excelFreezeHeader && header,
      ...(o.excelAutoWidth
        ? {
            widths: widths.map((w) =>
              Math.min(60, Math.max(8, Math.round(w * 1.1 + 2))),
            ),
          }
        : {}),
    };
    if (this.wantsWorker(o, b.rows.length)) {
      const r = await this.runInWorker(
        { kind: 'xlsx', sheet: model },
        o,
        warnings,
      );
      const out = r.res as { bytes: Uint8Array; warnings: string[] };
      warnings.push(...out.warnings);
      return { data: out.bytes, worker: r.worker };
    }
    const out = treeBuildXlsx(model);
    warnings.push(...out.warnings);
    return { data: out.bytes, worker: false };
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
