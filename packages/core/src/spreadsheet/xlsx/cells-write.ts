/** The rows of a worksheet. */
import { isSheetError } from '../../grid/sheet-errors.js';
import type { Scalar } from '../../grid/sheet-functions.js';
import { xmlEscape } from '../../grid/xlsx-parts.js';
import type { XlsxCellStyle } from '../../grid/xlsx-styles.js';
import { formatAddress, keyColumn, keyRow, maxSheetRows } from '../address.js';
import type { SheetState } from '../model.js';
import { mapReferences } from '../references.js';
import { POINTS_PER_PIXEL } from './layout-read.js';
import { xlsxStyleOf } from './style-write.js';

export type Register = (style: XlsxCellStyle) => number;
export type CellValueOf = (sheet: SheetState, key: number) => Scalar;

/** Functions newer than the file format, which files name with a prefix. */
const newer =
  /(?<![\p{L}\p{N}_.])(XLOOKUP|IFS|IFNA|TEXTJOIN|MAXIFS|MINIFS|XOR)\(/gu;

/** Excel has no `B3:B`: it is written down to the last row. */
const closeOpenRanges = (formula: string): string =>
  mapReferences(formula, (ref) => {
    const text = formula.slice(ref.start, ref.end);
    const open = /\d$/.test(ref.from) && /:\$?[A-Za-z]+$/.test(text);
    return open ? `${text}${maxSheetRows}` : text;
  });

function cellXml(
  ref: string,
  style: number,
  formula: string | undefined,
  value: Scalar,
): string {
  const at = `<c r="${ref}"${style ? ` s="${style}"` : ''}`;
  const f = formula
    ? `<f>${xmlEscape(closeOpenRanges(formula).slice(1).replace(newer, '_xlfn.$1('))}</f>`
    : '';
  if (typeof value === 'number') return `${at}>${f}<v>${value}</v></c>`;
  if (typeof value === 'boolean')
    return `${at} t="b">${f}<v>${Number(value)}</v></c>`;
  if (isSheetError(value)) {
    const code = value.code === ('#CIRC!' as string) ? '#VALUE!' : value.code;
    return `${at} t="e">${f}<v>${xmlEscape(code)}</v></c>`;
  }
  if (value === null) return f ? `${at}>${f}</c>` : `${at}/>`;
  const text = xmlEscape(value);
  return f
    ? `${at} t="str">${f}<v>${text}</v></c>`
    : `${at} t="inlineStr"><is><t xml:space="preserve">${text}</t></is></c>`;
}

/** `filtered` are the rows the filter hides, hidden in the file as well. */
export function rowsXml(
  sheet: SheetState,
  value: CellValueOf,
  register: Register,
  filtered: readonly number[],
): string {
  const rows = new Map<number, number[]>();
  for (const key of [...sheet.cells.keys()].sort((a, b) => a - b)) {
    const row = keyRow(key);
    if (!rows.has(row)) rows.set(row, []);
    rows.get(row)!.push(key);
  }
  const { heights, hiddenRows } = sheet.meta;
  const hidden = new Set([...hiddenRows, ...filtered]);
  for (const row of [...Object.keys(heights).map(Number), ...hidden])
    if (!rows.has(row)) rows.set(row, []);
  return [...rows.keys()]
    .sort((a, b) => a - b)
    .map((row) => {
      const height = heights[row];
      const cells = rows.get(row)!.map((key) => {
        const cell = sheet.cells.get(key)!;
        const styled = cell.s || cell.locked !== undefined;
        return cellXml(
          formatAddress(row, keyColumn(key)),
          styled ? register(xlsxStyleOf(cell)) : 0,
          cell.f,
          value(sheet, key),
        );
      });
      const tall = height
        ? ` ht="${height * POINTS_PER_PIXEL}" customHeight="1"`
        : '';
      return `<row r="${row + 1}"${tall}${hidden.has(row) ? ' hidden="1"' : ''}>${cells.join('')}</row>`;
    })
    .join('');
}
