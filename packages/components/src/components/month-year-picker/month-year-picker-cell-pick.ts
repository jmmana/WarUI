import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerView,
  createMonthYearValue,
} from './month-year-picker-model.js';
import type { GridCellItem } from './month-year-picker-types.js';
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

/** Executes _handleDrillUp for WarMonthYearPicker. */
export function _handleDrillUp(host: MonthYearPickerHost): void {
  if (!host.allowDrillUp) return;
  void host.drillUp();
}

/** Executes _handleCellClick for WarMonthYearPicker. */
export function _handleCellClick(
  host: MonthYearPickerHost,
  cell: GridCellItem,
  index: number,
): void {
  host._focusedIndex = index;
  if (host.loading || host._availabilityError) return;
  if (cell.disabled) return;
  if (cell.readOnly) {
    const detail = {
      year: cell.value.year ?? host.viewYear,
      month: cell.value.month,
      key: cell.value.key,
      reason: cell.reasonText ?? host.localeText?.readOnly ?? 'Read-only period',
    };
    host._emit('war-readonly-activate', detail);
    host.onReadOnlyActivate?.(detail);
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
