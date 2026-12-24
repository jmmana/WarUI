/** Column widths from the text each cell shows. */
import { getSheetDate, getWallTime } from './exportxlsx-dates.js';
import { formatJsonText } from './exportjsontext.js';

/** A number as a format code such as `#,##0.00`, `0%` or `$0` shows it, near enough to size a column. */
function getNumberText(value: number, code: string): string {
  const decimals = /\.(0+)/.exec(code)?.[1]?.length ?? 0;
  const text = (code.includes('%') ? value * 100 : value).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: code.includes(','),
  });
  return `${code.match(/[%$€£¥]/g)?.join('') ?? ''}${text}`;
}

/** The characters a cell shows. */
export function getCellLength(value: unknown, code?: string, timeZone?: string): number {
  if (value === null || value === undefined) return 0;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return 0;
    const day = getSheetDate(getWallTime(value, timeZone));
    if (typeof day === 'string') return day.length;
    return Number.isInteger(day) ? 'mm/dd/yyyy'.length : 'mm/dd/yyyy hh:mm'.length;
  }
  if (typeof value === 'number' && code) return getNumberText(value, code).length;
  if (typeof value === 'object') return formatJsonText(value).content.length;
  return (value as { toString(): string }).toString().length;
}
