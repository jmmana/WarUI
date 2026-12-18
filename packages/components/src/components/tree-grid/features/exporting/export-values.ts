import { treeRead } from '../../tree-model.js';
import {
  treeCsvFormatError,
  treeText,
  XLSX_MAX_ROWS,
} from '../../tree-io-core.js';
import {
  TreeIo,
  type Col,
  type TreeExportOptions,
  type TreeExportRow,
  type TreeHierarchyMode,
} from '../../tree-io.js';
import { tick } from './export-constants.js';
import { throwExportError } from './export-errors.js';

/** Rows, columns and tree column index chosen for one export. */
export interface ExportSetup {
  rows: TreeExportRow[];
  cols: Col[];
  modes: TreeHierarchyMode[];
  treeIdx: number;
  raw: boolean;
}

/** Export base: picks the rows and columns and reads every cell value. */
export class TreeExportValues extends TreeIo {
  protected modes(o: TreeExportOptions): TreeHierarchyMode[] {
    const m = o.hierarchyMode ?? 'indent';
    return Array.isArray(m)
      ? [...(m as TreeHierarchyMode[])]
      : [m as TreeHierarchyMode];
  }

  protected cellText(v: unknown): string {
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

  /** Validates the options and picks the rows, columns and tree column. */
  protected prepareExport(
    format: string,
    o: TreeExportOptions,
    warn: (m: string) => void,
  ): ExportSetup {
    const csvErr = treeCsvFormatError(o.csv ?? {});
    if (format === 'csv' && csvErr) throwExportError('invalid-option', csvErr);
    const rows = this.grid.io.getExportRows(o.scope, o);
    if ((o.scope ?? 'all') === 'selected' && !rows.length)
      throwExportError('empty-selection', 'nothing is selected');
    if (format === 'xlsx' && rows.length + 1 > XLSX_MAX_ROWS)
      throwExportError(
        'row-limit',
        `Excel supports at most ${XLSX_MAX_ROWS} rows`,
      );
    const cols = this.columns(o, warn);
    const modes = this.modes(o);
    const named = (this.grid as unknown as { treeColumn?: string }).treeColumn;
    let treeIdx = cols.findIndex((c) =>
      named ? c.id === named || c.field === named : !!c.def.isTreeColumn,
    );
    if (treeIdx < 0) treeIdx = 0;
    const raw = (o.valueMode ?? 'raw') === 'raw';
    return { rows, cols, modes, treeIdx, raw };
  }

  /** Reads, formats and post-processes the value of one cell. */
  protected readCell(
    c: Col,
    r: TreeExportRow,
    format: string,
    o: TreeExportOptions,
    raw: boolean,
  ): unknown {
    const rowData = r.node.row;
    let v = c.def.valueGetter
      ? c.def.valueGetter(rowData)
      : treeRead(rowData, c.field);
    try {
      if (c.def.exportFormatter) v = c.def.exportFormatter(v, rowData, c.def);
      else if (!raw) v = c.def.format ? c.def.format(v, rowData) : (v ?? '');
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
        throwExportError(
          'async-callback',
          'processCellCallback must be synchronous',
        );
      if (out !== undefined) v = out;
    }
    return v;
  }

  /** Reads every cell in chunks, reporting progress and honoring cancel. */
  protected async collectValues(
    format: string,
    o: TreeExportOptions,
    setup: ExportSetup,
    cancelled: () => boolean,
    progress: (done: number, total: number) => void,
  ): Promise<{ values: unknown[][]; labels: Map<string, string> }> {
    const { rows, cols, treeIdx, raw } = setup;
    const startEpoch = this.state.epoch;
    const chunk = Math.max(1, o.chunkSize ?? 5000);
    const values: unknown[][] = [];
    const labels = new Map<string, string>();
    for (let i = 0; i < rows.length; i++) {
      if (cancelled()) throwExportError('cancelled', 'export cancelled');
      if (this.state.epoch !== startEpoch)
        throwExportError('destroyed', 'the grid was removed');
      const r = rows[i]!;
      const line = cols.map((c) => this.readCell(c, r, format, o, raw));
      labels.set(r.id, this.cellText(line[treeIdx]));
      values.push(line);
      if ((i + 1) % chunk === 0) {
        progress(i + 1, rows.length);
        await tick();
      }
    }
    progress(rows.length, rows.length);
    return { values, labels };
  }
}
