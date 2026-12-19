import {
  treeCsvSerialize,
  treeLooksLikeFormula,
  treeText,
  type TreeCsvFormat,
} from '../../tree-io-core.js';
import {
  TreeExportError,
  type TreeExportDocumentModel,
  type TreeExportOptions,
  type TreeExportRow,
} from '../../tree-io.js';
import type { ExportBuild, ExportRendered } from './export-types.js';
import { TreeExportWorker } from './export-worker.js';

/** Builds the document model handed to a registered export adapter. */
function buildAdapterModel(
  o: TreeExportOptions,
  b: ExportBuild,
  matrix: unknown[][],
  toText: (v: unknown) => string,
): TreeExportDocumentModel {
  const header = o.includeHeader !== false;
  return {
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
      cells: (matrix[i + (header ? 1 : 0)] ?? []).map((x) => toText(x)),
    })),
    options: {
      orientation: o.pdfOrientation ?? 'portrait',
      pageSize: o.pdfPageSize ?? 'A4',
      indentPerLevel: o.pdfIndentPerLevel ?? 12,
    },
  };
}

/** Export base: renders the text matrix for csv, txt and adapter formats. */
export class TreeExportText extends TreeExportWorker {
  protected isFormulaTarget(v: unknown): v is string {
    return typeof v === 'string' && treeLooksLikeFormula(v);
  }

  /** Converts one cell of the matrix, indenting and sanitizing formulas. */
  protected matrixCell(
    b: ExportBuild,
    r: TreeExportRow,
    i: number,
    ci: number,
    v: unknown,
  ): unknown {
    const pa = b.parentAgg.get(`${i}:${ci}`);
    let out2: unknown = pa ? pa.value : v;
    out2 = this.cellText(out2);
    if (ci === b.treeIdx && b.indent)
      out2 = b.indentStr.repeat(r.level) + treeText(out2);
    const col = b.cols[ci]!;
    if (b.sanitize && !b.exempt.has(col.id) && !b.exempt.has(col.field)) {
      const original = b.values[i]![ci];
      if (typeof original === 'string' && this.isFormulaTarget(original)) {
        out2 = b.prefix + treeText(out2);
        this.fire('value-sanitized', {
          rowId: r.id,
          field: col.field,
          value: original,
        });
      }
    }
    return out2;
  }

  /** Builds the text matrix of header, rows and grand total. */
  protected matrix(o: TreeExportOptions, b: ExportBuild): unknown[][] {
    const out: unknown[][] = [];
    const total = o.exportGrandTotal ? b.total : undefined;
    if (o.includeHeader !== false) out.push(b.headers);
    b.rows.forEach((r, i) => {
      const lead = b.leadVals.map((f) => f(r));
      const cells = b.values[i]!.map((v, ci) =>
        this.matrixCell(b, r, i, ci, v),
      );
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
  }

  /** Renders csv or txt, in a worker for big exports, with prepend and append. */
  protected async renderDelimited(
    format: string,
    o: TreeExportOptions,
    b: ExportBuild,
    warnings: string[],
  ): Promise<ExportRendered> {
    const fmt: TreeCsvFormat =
      format === 'txt' ? { ...o.csv, delimiter: '\t' } : { ...o.csv };
    const m = this.matrix(o, b);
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

  /** Renders through a registered adapter such as the PDF one. */
  protected async renderAdapter(
    format: string,
    o: TreeExportOptions,
    b: ExportBuild,
  ): Promise<ExportRendered> {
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
    const model = buildAdapterModel(o, b, this.matrix(o, b), (x) =>
      this.cellText(x),
    );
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
}
