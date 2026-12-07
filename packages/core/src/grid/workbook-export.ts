import {
  buildXlsxSheet,
  type XlsxExportOptions,
  type XlsxWarning,
} from './xlsx-export.js';
import {
  createWorkbookContext,
  packageXlsx,
} from './xlsx-parts.js';
import type { GridApi } from './create-grid.js';

/**
 * GRID-A20-F31: several grids (or several subsets of one grid) in one XLSX
 * workbook, one named sheet each, each with its own export options.
 */
export interface WorkbookSheetInput<TRow extends object = object> {
  readonly grid: GridApi<TRow>;
  /** Wanted sheet name; invalid or duplicate names are fixed and reported. */
  readonly sheetName?: string;
  /** This sheet's export options (`format` is always `xlsx`). */
  readonly options?: Omit<XlsxExportOptions, 'format'>;
  /** Export only these rows (a subset of one grid). Default: the visible rows. */
  readonly rows?: readonly TRow[];
}

export interface WorkbookExportOptions {
  readonly format?: 'xlsx';
  readonly fileName?: string;
  readonly dateSystem?: '1900' | '1904';
  readonly onWarning?: (sheet: string, code: XlsxWarning, columnId?: string) => void;
  readonly onError?: (sheet: string, columnId: string, error: unknown) => void;
}

export interface WorkbookSheetReport {
  readonly requested: string;
  readonly name: string;
  readonly renamed: boolean;
  readonly rowCount: number;
}

export interface WorkbookExport {
  readonly fileName: string;
  readonly bytes: Uint8Array<ArrayBuffer>;
  readonly sheets: readonly WorkbookSheetReport[];
  readonly warnings: readonly { readonly sheet: string; readonly code: XlsxWarning; readonly columnId?: string }[];
}

export function exportWorkbook(
  // Grids of different row types share one workbook, so the row type is open here.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  entries: readonly WorkbookSheetInput<any>[],
  workbook: WorkbookExportOptions = {},
): WorkbookExport {
  if ((workbook.format as string | undefined) === 'pdf')
    throw new RangeError('Multi-grid PDF export is not available; use format "xlsx".');
  if (entries.length === 0) throw new RangeError('exportWorkbook needs at least one sheet.');
  if (entries.length > 255) throw new RangeError('A workbook holds at most 255 sheets here.');
  const warnings: { sheet: string; code: XlsxWarning; columnId?: string }[] = [];
  const context = createWorkbookContext(() => undefined);
  const bundles = entries.map((entry, index) => {
    const requested = entry.sheetName ?? entry.options?.xlsx?.sheetName ?? `Sheet${index + 1}`;
    const options = {
      ...entry.options,
      format: 'xlsx' as const,
      xlsx: { ...entry.options?.xlsx, sheetName: requested },
    } as XlsxExportOptions;
    let current = requested;
    const bundle = buildXlsxSheet(
      entry.grid as never,
      options,
      (columnId, error) => workbook.onError?.(current, columnId, error),
      (code, columnId) => {
        warnings.push({ sheet: current, code, ...(columnId !== undefined && { columnId }) });
        workbook.onWarning?.(current, code, columnId);
      },
      entry.rows as readonly object[] | undefined,
      context,
    );
    current = bundle.name;
    return { bundle, requested, rowCount: (entry.rows ?? entry.grid.getVisibleRows()).length };
  });
  const filename = workbook.fileName?.trim() || 'workbook';
  return {
    fileName: /\.xlsx$/iu.test(filename) ? filename : `${filename}.xlsx`,
    bytes: packageXlsx(
      bundles.map(({ bundle }) => bundle),
      context,
      workbook.dateSystem ?? '1900',
    ),
    sheets: bundles.map(({ bundle, requested, rowCount }) => ({
      requested,
      name: bundle.name,
      renamed: bundle.name !== requested,
      rowCount,
    })),
    warnings,
  };
}
