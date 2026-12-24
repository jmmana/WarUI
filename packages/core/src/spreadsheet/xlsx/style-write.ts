/** A cell style as an entry of the shared XLSX style registry. */
import type { XlsxCellStyle } from '../../grid/xlsx-styles.js';
import type { WarSheetCell } from '../model.js';
import { formatCodeOf } from './number-formats.js';

export function xlsxStyleOf({ s = {}, locked }: WarSheetCell): XlsxCellStyle {
  const code = formatCodeOf(s);
  const thin = { style: 'thin' } as const;
  const side = (letter: string) =>
    s.border?.includes(letter) ? thin : undefined;
  return {
    ...((s.bold || s.italic || s.color) && {
      font: { bold: s.bold, italic: s.italic, color: s.color },
    }),
    ...(s.background && { fill: { color: s.background } }),
    ...(s.border && {
      border: {
        top: side('t'),
        right: side('r'),
        bottom: side('b'),
        left: side('l'),
      },
    }),
    ...((s.align || s.wrap) && {
      alignment: { horizontal: s.align, wrapText: s.wrap },
    }),
    ...(code && { numberFormat: code }),
    ...(locked !== undefined && { protection: { locked } }),
  };
}
