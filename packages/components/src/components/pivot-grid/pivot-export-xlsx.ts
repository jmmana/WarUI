import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridSheetRule, WarPivotGridXlsxBuild, WarPivotGridXlsxOptions } from './pivot-export-types.js';
import { zip } from './pivot-export-zip.js';
import { Styles } from './pivot-export-xlsx-styles.js';
import { placeSummaries } from './pivot-export-xlsx-summaries.js';
import { buildBodyGrid, buildHeaderGrid, type BodyContext } from './pivot-export-xlsx-grid.js';
import { buildConditionalFormats } from './pivot-export-xlsx-conditional.js';
import { buildSheetXml } from './pivot-export-xlsx-sheet.js';
import { workbookFiles, type ExtraSheet } from './pivot-export-xlsx-package.js';

// ZIP (stored) and XLSX

type SheetRows = readonly (readonly (string | number | null)[])[];

/** Data, configuration and user sheets that follow the pivot sheet. */
function extraSheets(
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
export function buildXlsx(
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
      ? placeSummaries(rowsIn, o.outlineSummaryPosition)
      : [...rowsIn];
  const hdr = st.id({
    bold: o.headerStyle?.bold ?? true,
    ...(o.headerStyle?.fill ? { fill: o.headerStyle.fill } : {}),
    halign: 'center',
  });
  const { grid, merges } = buildHeaderGrid(t, o, hdr);
  const ctx: BodyContext = {
    t,
    o,
    st,
    rows,
    hdrRows: t.headers.length,
    formulaCount: 0,
  };
  buildBodyGrid(ctx, grid);
  const nCols = t.labelCols + (t.headers[0]?.length ?? t.labelCols) - t.labelCols;
  const { cf, native, flattened } = buildConditionalFormats(
    t,
    o,
    extras.rules ?? [],
    rows,
    nCols,
  );
  const { sheetXml, freeze } = buildSheetXml(t, o, grid, rows, merges, cf);
  const extra = extraSheets(o, extras);
  return {
    bytes: zip(workbookFiles(sheetXml, st.xml(), o.sheetName, extra)),
    sheetXml,
    merges,
    freeze,
    report: { flattened, native, formulas: ctx.formulaCount },
  };
}
