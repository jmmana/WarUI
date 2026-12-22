import type { MonthYearPickerHost } from './month-year-picker-host.js';
import { _resolveConstraintBounds } from './month-year-picker-constraint-reconcile.js';

/** Executes _isSpanPartial for WarMonthYearPicker. */
export function _isSpanPartial(
  host: MonthYearPickerHost,
  startYear: number,
  endYear: number,
): boolean {
  const { minBounds, maxBounds } = _resolveConstraintBounds(host);
  if (!minBounds && !maxBounds) return false;
  const spanStart = `${String(startYear).padStart(4, '0')}-01-01`;
  const spanEnd = `${String(endYear).padStart(4, '0')}-12-31`;
  const completelyOut =
    (minBounds && spanEnd < minBounds.start) ||
    (maxBounds && spanStart > maxBounds.end);
  if (completelyOut) return false;
  const partialMin = Boolean(minBounds && spanStart < minBounds.start);
  const partialMax = Boolean(maxBounds && spanEnd > maxBounds.end);
  return partialMin || partialMax;
}
/** Executes _gridColumns for WarMonthYearPicker. */
export function _gridColumns(host: MonthYearPickerHost): number {
  const override = host.columnsByView?.[host._internalView] ?? host.columns;
  if (override !== null && override !== undefined) {
    if (Number.isInteger(override) && override >= 1 && override <= 6) {
      return override;
    }
    console.warn(
      `[war-month-year-picker] Invalid columns value (${String(override)}); using default.`,
    );
  }
  if (host._internalView === 'century') return 2;
  if (host._internalView === 'decade') return 2;
  if (host._internalView === 'year') {
    return host.yearsPerPage === 10 ? 2 : host.yearsPerPage % 4 === 0 ? 4 : 3;
  }
  switch (host._internalMode) {
    case 'month':
    case 'month-year':
      return host.monthGridColumns === 3 ||
        host.monthGridColumns === 4 ||
        host.monthGridColumns === 6
        ? host.monthGridColumns
        : 4;
    case 'quarter':
      return host.quarterLayout === '1x4' ? 4 : 2;
    case 'half-year':
      return 2;
    case 'fiscal':
      if (host.fiscalGranularity === 'half') return 2;
      if (host.fiscalGranularity === 'quarter') {
        return host.quarterLayout === '1x4' ? 4 : 2;
      }
      return host.monthGridColumns === 3 ||
        host.monthGridColumns === 4 ||
        host.monthGridColumns === 6
        ? host.monthGridColumns
        : 4;
    default:
      return 4;
  }
}
/** Executes _syncFocusToSelected for WarMonthYearPicker. */
export function _syncFocusToSelected(host: MonthYearPickerHost): void {
  const cells = host._buildCells();
  const idx = cells.findIndex((c) => c.selected);
  host._focusedIndex = idx >= 0 ? idx : 0;
}
/** Executes _focusCell for WarMonthYearPicker. */
export function _focusCell(host: MonthYearPickerHost, index: number): void {
  host._focusedIndex = index;
  void host.updateComplete.then(() => {
    const buttons =
      host.shadowRoot?.querySelectorAll<HTMLButtonElement>('.myp-cell');
    buttons?.[index]?.focus();
  });
}

