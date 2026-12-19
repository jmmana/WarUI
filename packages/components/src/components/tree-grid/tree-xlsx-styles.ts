import type { TreeXlsxStyle } from './tree-xlsx-types.js';
import { treeValidNumFmt, esc } from './tree-xlsx-format.js';

export interface XlsxStyleState {
  warnings: string[];
  fmts: Map<string, number>;
  xfs: string[];
  xfKey: Map<string, number>;
  fonts: string[];
  fontKey: Map<string, number>;
  fills: string[];
  fillKey: Map<string, number>;
}


/** Creates the empty style tables of a workbook. */
export function createXlsxStyleState(warnings: string[]): XlsxStyleState {
  return {
    warnings,
    fmts: new Map<string, number>(),
    xfs: ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>'],
    xfKey: new Map<string, number>([['{}', 0]]),
    fonts: ['<font><sz val="11"/><name val="Calibri"/></font>'],
    fontKey: new Map<string, number>([['{}', 0]]),
    fills: [
      '<fill><patternFill patternType="none"/></fill>',
      '<fill><patternFill patternType="gray125"/></fill>',
    ],
    fillKey: new Map<string, number>(),
  };
}


/** Resolves the number format id of a style, registering a custom format. */
function getXlsxNumFmtId(st: XlsxStyleState, clean: TreeXlsxStyle): number {
  let numFmtId = 0;
  if (clean.numFmt) {
    if (!treeValidNumFmt(clean.numFmt)) {
      st.warnings.push(
        `invalid number format "${clean.numFmt}", using General`,
      );
    } else if (clean.numFmt !== 'General') {
      if (!st.fmts.has(clean.numFmt))
        st.fmts.set(clean.numFmt, 164 + st.fmts.size);
      numFmtId = st.fmts.get(clean.numFmt)!;
    }
  }
  return numFmtId;
}


/** Resolves the font id of a style, adding the font when it is new. */
function getXlsxFontId(st: XlsxStyleState, clean: TreeXlsxStyle): number {
  const fk = JSON.stringify([clean.bold, clean.italic, clean.fontColor]);
  let fontId = st.fontKey.get(fk);
  if (fontId === undefined) {
    fontId = st.fonts.length;
    st.fontKey.set(fk, fontId);
    st.fonts.push(
      `<font>${clean.bold ? '<b/>' : ''}${clean.italic ? '<i/>' : ''}<sz val="11"/>${
        clean.fontColor ? `<color rgb="${esc(clean.fontColor)}"/>` : ''
      }<name val="Calibri"/></font>`,
    );
  }
  return fontId;
}


/** Resolves the fill id of a style, adding the fill when it is new. */
function getXlsxFillId(st: XlsxStyleState, clean: TreeXlsxStyle): number {
  let fillId = 0;
  if (clean.fill) {
    let f = st.fillKey.get(clean.fill);
    if (f === undefined) {
      f = st.fills.length;
      st.fillKey.set(clean.fill, f);
      st.fills.push(
        `<fill><patternFill patternType="solid"><fgColor rgb="${esc(clean.fill)}"/></patternFill></fill>`,
      );
    }
    fillId = f;
  }
  return fillId;
}


/** Formats the alignment element of a style, or an empty string. */
function formatXlsxAlignment(clean: TreeXlsxStyle): string {
  return clean.indent || clean.align || clean.wrap
    ? `<alignment${clean.align ? ` horizontal="${clean.align}"` : clean.indent ? ' horizontal="left"' : ''}${
        clean.indent ? ` indent="${clean.indent}"` : ''
      }${clean.wrap ? ' wrapText="1"' : ''}/>`
    : '';
}


/** Resolves the cell format id of a style, adding it when it is new. */
export function getXlsxStyleId(st: XlsxStyleState, s?: TreeXlsxStyle): number {
  if (!s) return 0;
  const clean: TreeXlsxStyle = {};
  for (const k of Object.keys(s).sort() as (keyof TreeXlsxStyle)[])
    if (s[k] !== undefined) (clean as Record<string, unknown>)[k] = s[k];
  const key = JSON.stringify(clean);
  const hit = st.xfKey.get(key);
  if (hit !== undefined) return hit;
  const numFmtId = getXlsxNumFmtId(st, clean);
  const fontId = getXlsxFontId(st, clean);
  const fillId = getXlsxFillId(st, clean);
  const align = formatXlsxAlignment(clean);
  const id = st.xfs.length;
  st.xfs.push(
    `<xf numFmtId="${numFmtId}" fontId="${fontId}" fillId="${fillId}" borderId="0"${numFmtId ? ' applyNumberFormat="1"' : ''}${
      fontId ? ' applyFont="1"' : ''
    }${fillId ? ' applyFill="1"' : ''}${align ? ' applyAlignment="1">' + align + '</xf>' : '/>'}`,
  );
  st.xfKey.set(key, id);
  return id;
}


/** Merges the row style under the cell style. */
export function mergeXlsxStyles(a?: TreeXlsxStyle, b?: TreeXlsxStyle) {
  return a && b ? { ...a, ...b } : (b ?? a);
}


/** Renders the styles part from the collected style tables. */
export function renderXlsxStyles(st: XlsxStyleState, head: string, ns: string): string {
  const { fmts, fonts, fills, xfs } = st;
  const fmtDecl = fmts.size
    ? `<numFmts count="${fmts.size}">${[...fmts]
        .map(
          ([code, id]) =>
            `<numFmt numFmtId="${id}" formatCode="${esc(code)}"/>`,
        )
        .join('')}</numFmts>`
    : '';
  return `${head}<styleSheet xmlns="${ns}">${fmtDecl}<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}
