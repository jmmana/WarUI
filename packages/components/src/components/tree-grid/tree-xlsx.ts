import { type TreeXlsxCell, XLSX_MAX_CELL, type TreeXlsxSheet, type TreeXlsxRow } from './tree-xlsx-types.js';
import { esc, treeExcelSerial, stripCtl, treeColLetter } from './tree-xlsx-format.js';
import { treeText } from './tree-csv.js';
import { type XlsxStyleState, getXlsxStyleId, mergeXlsxStyles, createXlsxStyleState, renderXlsxStyles } from './tree-xlsx-styles.js';
import { treeZip } from './tree-zip.js';

/** Renders one cell, or undefined when it has no content and no style. */
function renderXlsxCell(
  c: TreeXlsxCell,
  ref: string,
  s: number,
  warnings: string[],
): string | undefined {
  const sAttr = s ? ` s="${s}"` : '';
  const v = c.v;
  if (c.t === 'f') {
    const cached =
      typeof c.cached === 'number' && Number.isFinite(c.cached)
        ? `<v>${c.cached}</v>`
        : '';
    return `<c r="${ref}"${sAttr}><f>${esc(treeText(v))}</f>${cached}</c>`;
  }
  if (v === null || v === undefined || v === '')
    return s ? `<c r="${ref}"${sAttr}/>` : undefined;
  if (c.t === 'n' || (c.t === undefined && typeof v === 'number')) {
    if (typeof v === 'number' && Number.isFinite(v))
      return `<c r="${ref}"${sAttr}><v>${v}</v></c>`;
    return s ? `<c r="${ref}"${sAttr}/>` : undefined;
  }
  if (c.t === 'b' || typeof v === 'boolean')
    return `<c r="${ref}"${sAttr} t="b"><v>${v ? 1 : 0}</v></c>`;
  if (c.t === 'd' && v instanceof Date) {
    const serial = treeExcelSerial(v);
    if (serial !== undefined) return `<c r="${ref}"${sAttr}><v>${serial}</v></c>`;
    const iso = Number.isNaN(v.getTime()) ? '' : v.toISOString();
    if (iso)
      return `<c r="${ref}"${sAttr} t="inlineStr"><is><t>${esc(iso)}</t></is></c>`;
    return s ? `<c r="${ref}"${sAttr}/>` : undefined;
  }
  let text = stripCtl(treeText(v));
  if (text.length > XLSX_MAX_CELL) {
    warnings.push(`cell ${ref} truncated to ${XLSX_MAX_CELL} characters`);
    text = text.slice(0, XLSX_MAX_CELL);
  }
  return `<c r="${ref}"${sAttr} t="inlineStr"><is><t xml:space="preserve">${esc(text)}</t></is></c>`;
}


/** Renders one row and returns its outline level. */
function renderXlsxRow(
  sheet: TreeXlsxSheet,
  st: XlsxStyleState,
  r: TreeXlsxRow,
  ri: number,
): { xml: string; outline: number } {
  const cells: string[] = [];
  r.cells.forEach((c, ci) => {
    const ref = treeColLetter(ci) + String(ri + 1);
    const s = getXlsxStyleId(st, mergeXlsxStyles(r.style, c.style));
    const cell = renderXlsxCell(c, ref, s, st.warnings);
    if (cell !== undefined) cells.push(cell);
  });
  const ol = sheet.outline ? Math.min(7, r.outline ?? 0) : 0;
  return {
    outline: ol,
    xml: `<row r="${ri + 1}"${ol ? ` outlineLevel="${ol}"` : ''}${r.hidden ? ' hidden="1"' : ''}${
      r.collapsed ? ' collapsed="1"' : ''
    }>${cells.join('')}</row>`,
  };
}


/** Renders the worksheet part and returns it with the shared header. */
function renderXlsxSheet(
  sheet: TreeXlsxSheet,
  st: XlsxStyleState,
  head: string,
  ns: string,
): string {
  const rowsXml: string[] = [];
  let maxOutline = 0;
  sheet.rows.forEach((r, ri) => {
    const row = renderXlsxRow(sheet, st, r, ri);
    maxOutline = Math.max(maxOutline, row.outline);
    rowsXml.push(row.xml);
  });
  const cols = sheet.widths?.length
    ? `<cols>${sheet.widths
        .map(
          (w, i) =>
            `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`,
        )
        .join('')}</cols>`
    : '';
  const pane = sheet.freezeHeader
    ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
    : '<sheetViews><sheetView workbookViewId="0"/></sheetViews>';
  const props = `<sheetPr><outlinePr summaryBelow="${sheet.summaryBelow === false ? 0 : 1}" summaryRight="1"/></sheetPr>`;
  return `${head}<worksheet xmlns="${ns}">${props}${
    maxOutline
      ? `<sheetFormatPr defaultRowHeight="15" outlineLevelRow="${maxOutline}"/>`
      : ''
  }${pane}${cols}<sheetData>${rowsXml.join('')}</sheetData></worksheet>`;
}


/** Builds the .xlsx package bytes and reports what it had to adjust. */
export function treeBuildXlsx(sheet: TreeXlsxSheet): {
  bytes: Uint8Array;
  warnings: string[];
  styleCount: number;
} {
  const warnings: string[] = [];
  const st = createXlsxStyleState(warnings);
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const sheetXml = renderXlsxSheet(sheet, st, head, ns);
  const styles = renderXlsxStyles(st, head, ns);
  const rel =
    'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const files: Record<string, string> = {
    '[Content_Types].xml': `${head}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${head}<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="${esc(sheet.name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': styles,
    'xl/worksheets/sheet1.xml': sheetXml,
  };
  return { bytes: treeZip(files), warnings, styleCount: st.xfs.length };
}
