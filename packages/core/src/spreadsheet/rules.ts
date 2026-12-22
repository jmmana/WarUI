/** Conditional formats and data validation. */
import { toSerial } from '../grid/sheet-date-functions.js';
import type { Scalar } from '../grid/sheet-functions.js';
import { parseRect, rectContains } from './address.js';
import type {
  SheetMeta,
  WarCellStyle,
  WarConditionalFormat,
  WarValidationRule,
} from './model.js';

const covers = (range: string, row: number, column: number): boolean => {
  const rect = parseRect(range);
  return !!rect && rectContains(rect, row, column);
};

function passes(rule: WarConditionalFormat, value: Scalar): boolean {
  const blank = value === null || value === '';
  if (rule.when === 'empty') return blank;
  if (rule.when === 'notEmpty') return !blank;
  if (blank) return false;
  const text = String(value).toLowerCase();
  const wanted = String(rule.value ?? '').toLowerCase();
  if (rule.when === 'contains') return text.includes(wanted);
  const same =
    typeof value === 'number' ? value === Number(rule.value) : text === wanted;
  if (rule.when === 'equal') return same;
  if (rule.when === 'notEqual') return !same;
  if (typeof value !== 'number') return false;
  const low = Number(rule.value);
  if (rule.when === 'greater') return value > low;
  if (rule.when === 'less') return value < low;
  return value >= low && value <= Number(rule.to);
}

/** The style the matching conditional formats add to a cell; later rules win. */
export function conditionalStyle(
  meta: SheetMeta,
  row: number,
  column: number,
  value: Scalar,
): WarCellStyle | undefined {
  let style: WarCellStyle | undefined;
  for (const rule of meta.conditionalFormats)
    if (covers(rule.range, row, column) && passes(rule, value))
      style = { ...style, ...rule.style };
  return style;
}

export const validationAt = (
  meta: SheetMeta,
  row: number,
  column: number,
): WarValidationRule | undefined =>
  meta.validations.find((rule) => covers(rule.range, row, column));

/** Whether a value is accepted by a rule. An empty cell always is. */
export function isValidValue(rule: WarValidationRule, value: Scalar): boolean {
  if (value === null || value === '') return true;
  if (rule.type === 'list')
    return (rule.options ?? []).includes(String(value));
  const n =
    rule.type === 'textLength'
      ? String(value).length
      : typeof value === 'number'
        ? value
        : undefined;
  if (n === undefined) return false;
  if (rule.type === 'integer' && !Number.isInteger(n)) return false;
  return n >= (rule.min ?? -Infinity) && n <= (rule.max ?? Infinity);
}

/** Serial day of an ISO date, for the limits of a date rule. */
export const dateLimit = (iso: string): number =>
  toSerial(new Date(`${iso}T00:00:00Z`));
