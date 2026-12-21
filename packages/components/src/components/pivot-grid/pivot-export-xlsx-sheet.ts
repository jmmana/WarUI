import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridXlsxOptions } from './pivot-export-types.js';
import { formatEscapedXml, getCellReference } from './pivot-export-cells.js';
import type { SheetCell } from './pivot-export-xlsx-grid.js';

/** XML of one sheet cell; also grows the column widths. */
function createCellXml(c: SheetCell, r: number, k: number, widths: number[]): string {
  if (c.v === null && !c.f)
    return c.s ? `<c r="${getCellReference(r, k)}" s="${c.s}"/>` : '';
  const s = c.s ? ` s="${c.s}"` : '';
  widths[k] = Math.max(
    widths[k] ?? 8,
    Math.min(48, String(c.v ?? '').length + 2),
  );
  if (c.f)
    return `<c r="${getCellReference(r, k)}"${s}><f>${formatEscapedXml(c.f)}</f>${c.v === null ? '' : `<v>${c.v}</v>`}</c>`;
  if (typeof c.v === 'number')
    return `<c r="${getCellReference(r, k)}"${s}><v>${c.v}</v></c>`;
  return `<c r="${getCellReference(r, k)}"${s} t="inlineStr"><is><t xml:space="preserve">${formatEscapedXml(String(c.v))}</t></is></c>`;
}

/** The `row` elements of the sheet, and the column widths. */
function createRowsXml(
  grid: SheetCell[][],
  rows: readonly WarPivotGridExportRow[],
  hdrRows: number,
  o: WarPivotGridXlsxOptions,
) {
  const sheetRows: string[] = [];
  const widths: number[] = [];
  const outline = o.outline ?? false;
  grid.forEach((line, r) => {
    const body = r - hdrRows;
    const src = body >= 0 ? rows[body] : undefined;
    const attrs: string[] = [];
    if (outline && src && src.depth > 0 && src.kind === 'value')
      attrs.push(`outlineLevel="${Math.min(7, src.depth)}"`);
    if (src?.hidden && (o.preserveCollapsedState ?? false))
      attrs.push('hidden="1"');
    const cells = line.map((c, k) => createCellXml(c, r, k, widths)).join('');
    sheetRows.push(
      `<row r="${r + 1}"${attrs.length ? ' ' + attrs.join(' ') : ''}>${cells}</row>`,
    );
  });
  return { sheetRows, widths };
}

/** The main sheet as worksheet XML, and its freeze pane cell. */
export function createSheetXml(
  t: WarPivotGridExportTable,
  o: WarPivotGridXlsxOptions,
  grid: SheetCell[][],
  rows: readonly WarPivotGridExportRow[],
  merges: string[],
  cf: string[],
): { sheetXml: string; freeze: string | undefined } {
  const hdrRows = t.headers.length;
  const { sheetRows, widths } = createRowsXml(grid, rows, hdrRows, o);
  const freeze =
    (o.freezeHeaders ?? true) ? getCellReference(hdrRows, t.labelCols) : undefined;
  const sheetXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    `<sheetPr><outlinePr summaryBelow="${(o.outlineSummaryPosition ?? 'below') === 'below' ? 1 : 0}"/></sheetPr>` +
    `<sheetViews><sheetView workbookViewId="0"${t.rtl ? ' rightToLeft="1"' : ''}>${freeze ? `<pane xSplit="${t.labelCols}" ySplit="${hdrRows}" topLeftCell="${freeze}" activePane="bottomRight" state="frozen"/>` : ''}</sheetView></sheetViews>` +
    '<sheetFormatPr defaultRowHeight="15"/>' +
    `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` +
    `<sheetData>${sheetRows.join('')}</sheetData>` +
    (merges.length
      ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>`
      : '') +
    cf.join('') +
    '</worksheet>';
  return { sheetXml, freeze };
}

/** An extra sheet with plain values. */
export function createPlainSheetXml(
  rs: readonly (readonly (string | number | null)[])[],
): string {
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
    rs
      .map(
        (line, r) =>
          `<row r="${r + 1}">${line.map((v, c) => (v === null ? '' : typeof v === 'number' ? `<c r="${getCellReference(r, c)}"><v>${v}</v></c>` : `<c r="${getCellReference(r, c)}" t="inlineStr"><is><t xml:space="preserve">${formatEscapedXml(v)}</t></is></c>`)).join('')}</row>`,
      )
      .join('') +
    '</sheetData></worksheet>'
  );
}
