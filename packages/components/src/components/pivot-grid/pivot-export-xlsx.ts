import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridSheetRule, WarPivotGridXlsxBuild, WarPivotGridXlsxOptions } from './pivot-export-types.js';
import { createZip } from './pivot-export-zip.js';
import { Styles } from './pivot-export-xlsx-styles.js';
import { getPlacedSummaryRows } from './pivot-export-xlsx-summaries.js';
import { updateBodyGrid, createHeaderGrid, type BodyContext } from './pivot-export-xlsx-grid.js';
import { createConditionalFormats } from './pivot-export-xlsx-conditional.js';
import { createSheetXml } from './pivot-export-xlsx-sheet.js';
import { createWorkbookFiles, type ExtraSheet } from './pivot-export-xlsx-package.js';

// ZIP (stored) and XLSX

type SheetRows = readonly (readonly (string | number | null)[])[];

/** Data, configuration and user sheets that follow the pivot sheet. */
function createExtraSheets(
  o: WarPivotGridXlsxOptions,
  extras: { config?: SheetRows; source?: SheetRows },
): ExtraSheet[] {
  return [
    ...(extras.source && o.includeSourceData
      ? [{ name: 'Data', rows: extras.source }]
      : []),
    ...(o.includeConfigSheet && extras.config
      ? [{ name: 'Configuration', rows: extras.config }]
      : []),
    ...(o.additionalSheets ?? []),
  ];
}

/** Builds an XLSX workbook of the table without dependencies. */
export function createXlsx(
  t: WarPivotGridExportTable,
  o: WarPivotGridXlsxOptions,
  extras: {
    rules?: readonly WarPivotGridSheetRule[];
    config?: SheetRows;
    source?: SheetRows;
  } = {},
  rowsIn: readonly WarPivotGridExportRow[] = t.rows,
): WarPivotGridXlsxBuild {
  const st = new Styles();
  const rows =
    (o.outline ?? false) && o.outlineSummaryPosition
      ? getPlacedSummaryRows(rowsIn, o.outlineSummaryPosition)
      : [...rowsIn];
  const hdr = st.id({
    bold: o.headerStyle?.bold ?? true,
    ...(o.headerStyle?.fill ? { fill: o.headerStyle.fill } : {}),
    halign: 'center',
  });
  const { grid, merges } = createHeaderGrid(t, o, hdr);
  const ctx: BodyContext = {
    t,
    o,
    st,
    rows,
    hdrRows: t.headers.length,
    formulaCount: 0,
  };
  updateBodyGrid(ctx, grid);
  const nCols = t.labelCols + (t.headers[0]?.length ?? t.labelCols) - t.labelCols;
  const { cf, native, flattened } = createConditionalFormats(
    t,
    o,
    extras.rules ?? [],
    rows,
    nCols,
  );
  const { sheetXml, freeze } = createSheetXml(t, o, grid, rows, merges, cf);
  const extra = createExtraSheets(o, extras);
  return {
    bytes: createZip(createWorkbookFiles(sheetXml, st.xml(), o.sheetName, extra)),
    sheetXml,
    merges,
    freeze,
    report: { flattened, native, formulas: ctx.formulaCount },
  };
}
