import {
  treeBuildXlsx,
  treeSheetName,
  type TreeXlsxRow,
  type TreeXlsxSheet,
} from '../../tree-io-core.js';
import type { TreeExportOptions } from '../../tree-io.js';
import { TreeExportJson } from './export-render-json.js';
import type { ExportBuild, ExportRendered } from './export-types.js';
import {
  xlsxDataRow,
  xlsxHeaderRow,
  xlsxTotalRow,
} from './export-xlsx-rows.js';

/** Export base: renders the Excel format with outline and formulas. */
export class TreeExportXlsx extends TreeExportJson {
  /** Decides whether the sheet is grouped, warning when it cannot be. */
  private resolveOutline(o: TreeExportOptions, warnings: string[]): boolean {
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
    return outline;
  }

  /** Builds the sheet model with its rows, outline and column widths. */
  private buildSheet(
    o: TreeExportOptions,
    b: ExportBuild,
    warnings: string[],
  ): TreeXlsxSheet {
    const sheet = treeSheetName(o.sheetName ?? 'Sheet1');
    if (sheet.changed) warnings.push(`sheet name sanitized to "${sheet.name}"`);
    const outline = this.resolveOutline(o, warnings);
    const rows: TreeXlsxRow[] = [];
    const header = o.includeHeader !== false;
    if (header) rows.push(xlsxHeaderRow(o, b));
    const widths = b.headers.map((h) => h.length);
    const expanded = new Map<string, boolean>();
    for (const r of b.rows) expanded.set(r.id, this.grid.isExpanded(r.id));
    const ctx = {
      widths,
      expanded,
      outline,
      toText: (v: unknown) => this.cellText(v),
    };
    b.rows.forEach((r, i) => rows.push(xlsxDataRow(o, b, r, i, ctx)));
    const total = xlsxTotalRow(b);
    if (total) rows.push(total);
    return {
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
  }

  protected async renderXlsx(
    o: TreeExportOptions,
    b: ExportBuild,
    warnings: string[],
  ): Promise<ExportRendered> {
    const model = this.buildSheet(o, b, warnings);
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
