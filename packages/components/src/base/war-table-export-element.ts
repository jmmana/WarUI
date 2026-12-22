/** An element with a data table it can download; the writers load on first use. */
import { WarElement } from './war-element.js';

/** Options of `exportCsv()` and `exportXlsx()` on a chart. */
export interface WarTableExportOptions {
  /** `{title}` and `{date}` are replaced. Defaults to `{title}-{date}`. */
  readonly fileName?: string;
  /** CSV only: starts the file with a UTF-8 BOM so Excel reads accents. */
  readonly bom?: boolean;
}

/** Adds `exportCsv()` and `exportXlsx()` to a line chart. */
export abstract class WarTableExportElement extends WarElement {
  /** Downloads the visible series as CSV, safe against spreadsheet formulas. */
  async exportCsv(options?: WarTableExportOptions): Promise<boolean> {
    const code = await import(
      '../components/chart-kit/features/table-export.js'
    );
    return code.createLineDownload(this, 'csv', options);
  }

  /** Downloads the visible series as an Excel workbook. */
  async exportXlsx(options?: WarTableExportOptions): Promise<boolean> {
    const code = await import(
      '../components/chart-kit/features/table-export.js'
    );
    return code.createLineDownload(this, 'xlsx', options);
  }
}
