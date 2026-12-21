import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerView,
  createMonthYearValue,
} from './month-year-picker-model.js';
import type { GridCellItem } from './month-year-picker-types.js';
import { _resolveConstraintBounds } from './month-year-picker-constraint-reconcile.js';
import { _computePageStart } from './month-year-picker-mode-storage.js';
import { applyPeriodSelection } from './month-year-picker-view-stepping.js';

/** Executes _setView for WarMonthYearPicker. */
export function _setView(
  host: MonthYearPickerHost,
  nextView: WarMonthYearPickerView,
): void {
  const previousView = host._internalView;
  if (previousView === nextView) return;
  host._internalView = nextView;
  if (nextView === 'year') {
    host._pageStartYear = _computePageStart(host, 
      host.viewYear,
      host.yearsPerPage,
    );
  } else if (nextView === 'decade') {
    host._decadeStartYear = Math.floor(host.viewYear / 100) * 100;
  }
  host._emit('war-view-change', { view: nextView, previousView });
}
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
/** Executes _handleDrillUp for WarMonthYearPicker. */
export function _handleDrillUp(host: MonthYearPickerHost): void {
  if (!host.allowDrillUp) return;
  void host.drillUp();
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
/** Executes _handleCellClick for WarMonthYearPicker. */
export function _handleCellClick(
  host: MonthYearPickerHost,
  cell: GridCellItem,
  index: number,
): void {
  host._focusedIndex = index;
  if (host._availabilityLoading || host._availabilityError) return;
  if (cell.disabled) return;
  if (cell.readOnly) {
    host._emit('war-readonly-activate', {
      year: cell.value.year ?? host.viewYear,
      month: cell.value.month,
      key: cell.value.key,
      reason: cell.reasonText ?? 'Read-only period',
    });
    return;
  }

  handleIsAdjacent(cell, host);

  if (handleDrillCell(host, cell)) return;

  // At deepestView (or year mode): commit value normalized to start of period
  if (
    host.deepestView === 'year' &&
    host._internalMode === 'month-year' &&
    cell.value.year !== undefined
  ) {
    const normalized = createMonthYearValue(
      cell.value.year,
      1,
      host.rangeEndInclusive,
    );
    if (normalized) {
      applyPeriodSelection(host, normalized, true);
      return;
    }
  }

  applyPeriodSelection(host, cell.value, true);
}

/** Handles century, decade and year-view clicks that drill down or commit; true when handled. */
function handleDrillCell(host: MonthYearPickerHost, cell: GridCellItem): boolean {
  if (host._internalView === 'century') {
    const startYr = cell.value.year ?? host.viewYear;
    host._decadeStartYear = startYr;
    if (host.deepestView === 'century') {
      applyPeriodSelection(host, cell.value, true);
      return true;
    }
    void host.drillDown(startYr);
    return true;
  }

  if (host._internalView === 'decade') {
    const startYr = cell.value.year ?? host.viewYear;
    host._pageStartYear = _computePageStart(host, startYr, host.yearsPerPage);
    if (host.deepestView === 'decade') {
      applyPeriodSelection(host, cell.value, true);
      return true;
    }
    void host.drillDown(startYr);
    return true;
  }

  if (
    host._internalView === 'year' &&
    host._internalMode !== 'year' &&
    host.deepestView !== 'year'
  ) {
    const pickedYear = cell.value.year ?? host.viewYear;
    void host.drillDown(pickedYear);
    return true;
  }
  return false;
}

/** Handles is adjacent for _handleCellClick. */
function handleIsAdjacent(cell: GridCellItem, host: MonthYearPickerHost) {
  if (cell.isAdjacent && cell.value.year !== undefined) {
    const dir = cell.value.year <
      (host._internalView === 'decade'
        ? host._decadeStartYear
        : host._pageStartYear)
      ? -1
      : 1;
    host.navigate(dir);
  }
}
