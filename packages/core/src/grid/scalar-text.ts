/** How a calculated value is written as text, without the formula functions. */
import { isSheetError } from './sheet-errors.js';
import type { Scalar } from './sheet-functions.js';

/** Text of one value: errors show their code, booleans TRUE/FALSE, blank is empty. */
export function formatScalarText(value: Scalar): string {
  if (isSheetError(value)) return value.code;
  if (value === null) return '';
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return String(value);
}

/** Rounding policy: results show 15 significant digits, so 0.1+0.2 displays as 0.3. */
export function formatPlainDigits(n: number): string {
  return String(Number(n.toPrecision(15)));
}
