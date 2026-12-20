/** MonthYearPicker multi popup: derived values shared by the popup sections. */
import {
  multiItemKey,
  type WarMonthYearPickerMultiValueItem,
} from '../month-year-picker-multi.js';
import type { WarMonthYearPicker } from '../war-month-year-picker.js';
import { internal } from './multi-host.js';

export interface PopupState {
  items: WarMonthYearPickerMultiValueItem[];
  selectedKeys: Set<string>;
  lockedKeys: Set<string>;
  atMaxBlock: boolean;
  isYear: boolean;
  perPage: number;
  clearDisabled: boolean;
  selectAllState: string;
  counterText: string;
  yearEntries: [number, number][];
  working: WarMonthYearPickerMultiValueItem[];
}

/** Count the selected items per year, sorted by year. */
export function countYears(
  working: WarMonthYearPickerMultiValueItem[],
): [number, number][] {
  const counts = new Map<number, number>();
  for (const sel of working)
    counts.set(sel.year, (counts.get(sel.year) ?? 0) + 1);
  return Array.from(counts.entries()).sort((a, b) => a[0] - b[0]);
}

/** Compute the aria-checked state of the select-all button. */
export function computeSelectAllState(
  host: WarMonthYearPicker,
  selectedKeys: Set<string>,
): string {
  const self = internal(host);
  const selectable = self
    ._visibleMultiItems()
    .filter((i) => !self._isMultiItemDateDisabled(i));
  const onPage = selectable.filter((i) =>
    selectedKeys.has(multiItemKey(i, host.granularity)),
  ).length;
  if (onPage === 0) return 'false';
  return onPage === selectable.length ? 'true' : 'mixed';
}

/** Compute every derived value the popup sections need. */
export function computePopupState(host: WarMonthYearPicker): PopupState {
  const self = internal(host);
  const working = self._workingMultiList();
  const selectedKeys = new Set(
    working.map((i) => multiItemKey(i, host.granularity)),
  );
  return {
    items: self._visibleMultiItems(),
    selectedKeys,
    lockedKeys: self._lockedKeys(),
    atMaxBlock:
      host.maxSelections !== null &&
      host.maxBehavior === 'block' &&
      working.length >= host.maxSelections,
    isYear: host.granularity === 'year',
    perPage: Math.max(1, host.yearsPerPage),
    clearDisabled:
      working.length === 0 ||
      (host.minSelections !== null &&
        host.minEnforcement === 'prevent-deselect' &&
        host.minSelections > 0),
    selectAllState: computeSelectAllState(host, selectedKeys),
    counterText: host.counterTemplate.replace(
      '{count}',
      String(working.length),
    ),
    yearEntries: countYears(working),
    working,
  };
}
