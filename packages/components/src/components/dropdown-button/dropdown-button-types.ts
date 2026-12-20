import type { WarDropdownItem } from '../dropdown/war-dropdown.js';


/** Menu entry with optional values that are formatted for the locale. */
export interface WarDropdownButtonItem extends WarDropdownItem {
  count?: number;
  amount?: number;
  /** ISO 4217 code used with `amount`. */
  currency?: string;
  /** Unit identifier used with `amount`, for example `kilometer`. */
  unit?: string;
  date?: Date | number | string;
  children?: readonly WarDropdownButtonItem[];
}
export type WarDropdownButtonPlural = Partial<
  Record<Intl.LDMLPluralRule, string>
>;
export type WarDropdownButtonAdapter = (
  raw: unknown,
  index: number,
) => WarDropdownButtonItem;
