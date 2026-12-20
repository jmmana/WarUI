import { createYearValue } from './month-year-picker-model.js';
import { mypFormatLocaleNumber, formatLocaleYearRange } from './month-year-picker-views.js';
import type { GridCellItem } from './month-year-picker-types.js';
import type { MonthYearPickerHost } from './month-year-picker-host.js';
import { getEvalYearCallback } from './month-year-picker-linked-bounds.js';
import { _isYearDerivedDisabled } from './month-year-picker-validity.js';
import { _isDisabledPeriod } from './month-year-picker-constraint-reconcile.js';
import { _canNavigateToYear, _canNavigateToYearRange } from './month-year-picker-view-stepping.js';
import { _isSpanPartial } from './month-year-picker-cell-focus.js';

/** Values shared by every view of the grid builder. */
export interface CellsContext {
  selectedVal: ReturnType<MonthYearPickerHost['_activeValue']>;
  cfg: ReturnType<MonthYearPickerHost['_fiscalConfig']>;
  todayDate: Date;
  todayYear: number;
  todayMonth: number;
  selYear: number | undefined;
}

/** Builds the grid cells of the century view. */
export function createCenturyViewCells(host: MonthYearPickerHost, context: CellsContext): GridCellItem[] {
  const { todayYear, selYear } = context;
  const items: GridCellItem[] = [];
  for (let i = 0; i < 10; i++) {
    const cStart = host._centuryStartYear + i * 100;
    const cEnd = cStart + 99;
    const val = createYearValue(cStart, host.rangeEndInclusive)!;
    items.push({
      label: formatLocaleYearRange(
        cStart,
        cEnd,
        host.locale,
        host.numberingSystem,
      ),
      value: val,
      endYear: cEnd,
      selected:
        selYear !== undefined && selYear >= cStart && selYear <= cEnd,
      isToday:
        host.showToday && todayYear >= cStart && todayYear <= cEnd,
      isPartial: _isSpanPartial(host, cStart, cEnd),
      disabled: !_canNavigateToYearRange(host, cStart, cEnd),
    });
  }
  return items;
}

/** Builds the grid cells of the decade view. */
export function createDecadeViewCells(host: MonthYearPickerHost, context: CellsContext): GridCellItem[] {
  const { todayYear, selYear } = context;
  const items: GridCellItem[] = [];
  if (host.showAdjacentPeriods) {
    const prevStart = host._decadeStartYear - 10;
    const prevEnd = prevStart + 9;
    items.push({
      label: formatLocaleYearRange(
        prevStart,
        prevEnd,
        host.locale,
        host.numberingSystem,
      ),
      value: createYearValue(prevStart, host.rangeEndInclusive)!,
      endYear: prevEnd,
      selected:
        selYear !== undefined && selYear >= prevStart && selYear <= prevEnd,
      isToday:
        host.showToday && todayYear >= prevStart && todayYear <= prevEnd,
      isPartial: _isSpanPartial(host, prevStart, prevEnd),
      isAdjacent: true,
      disabled: !_canNavigateToYearRange(host, prevStart, prevEnd),
    });
  }
  applyBuildDecadeView(host, items, selYear, todayYear);
  if (host.showAdjacentPeriods) {
    const nextStart = host._decadeStartYear + 100;
    const nextEnd = nextStart + 9;
    items.push({
      label: formatLocaleYearRange(
        nextStart,
        nextEnd,
        host.locale,
        host.numberingSystem,
      ),
      value: createYearValue(nextStart, host.rangeEndInclusive)!,
      endYear: nextEnd,
      selected:
        selYear !== undefined && selYear >= nextStart && selYear <= nextEnd,
      isToday:
        host.showToday && todayYear >= nextStart && todayYear <= nextEnd,
      isPartial: _isSpanPartial(host, nextStart, nextEnd),
      isAdjacent: true,
      disabled: !_canNavigateToYearRange(host, nextStart, nextEnd),
    });
  }
  return items;
}

/** Applies build decade view for buildDecadeViewCells. */
function applyBuildDecadeView(host: MonthYearPickerHost, items: GridCellItem[], selYear: number | undefined, todayYear: number) {
  for (let i = 0; i < 10; i++) {
    const decadeStart = host._decadeStartYear + i * 10;
    const decadeEnd = decadeStart + 9;
    const val = createYearValue(decadeStart, host.rangeEndInclusive)!;
    items.push({
      label: formatLocaleYearRange(
        decadeStart,
        decadeEnd,
        host.locale,
        host.numberingSystem
      ),
      value: val,
      endYear: decadeEnd,
      selected: selYear !== undefined
        ? selYear >= decadeStart && selYear <= decadeEnd
        : host.viewYear >= decadeStart && host.viewYear <= decadeEnd,
      isToday: host.showToday &&
        todayYear >= decadeStart &&
        todayYear <= decadeEnd,
      isPartial: _isSpanPartial(host, decadeStart, decadeEnd),
      disabled: !_canNavigateToYearRange(host, decadeStart, decadeEnd),
    });
  }
}

/** Builds the grid cells of the year view. */
export function createYearViewCells(host: MonthYearPickerHost, context: CellsContext): GridCellItem[] {
  const { todayYear, selYear } = context;
  const perPage = Math.max(1, host.yearsPerPage);
  const items: GridCellItem[] = [];
  if (host.showAdjacentPeriods) {
    const prevYr = host._pageStartYear - 1;
    const val = createYearValue(prevYr, host.rangeEndInclusive)!;
    items.push({
      label: mypFormatLocaleNumber(prevYr, host.locale, host.numberingSystem),
      value: val,
      selected: selYear === prevYr,
      isToday: host.showToday && todayYear === prevYr,
      isPartial: _isSpanPartial(host, prevYr, prevYr),
      isAdjacent: true,
      disabled:
        host._internalMode === 'year' || host.deepestView === 'year'
          ? _isDisabledPeriod(host, val)
          : !_canNavigateToYear(host, prevYr),
    });
  }
  applyBuildYearView(perPage, host, selYear, items, todayYear);
  if (host.showAdjacentPeriods) {
    const nextYr = host._pageStartYear + perPage;
    const val = createYearValue(nextYr, host.rangeEndInclusive)!;
    items.push({
      label: mypFormatLocaleNumber(nextYr, host.locale, host.numberingSystem),
      value: val,
      selected: selYear === nextYr,
      isToday: host.showToday && todayYear === nextYr,
      isPartial: _isSpanPartial(host, nextYr, nextYr),
      isAdjacent: true,
      disabled:
        host._internalMode === 'year' || host.deepestView === 'year'
          ? _isDisabledPeriod(host, val)
          : !_canNavigateToYear(host, nextYr),
    });
  }
  return items;
}

/** Applies build year view for buildYearViewCells. */
function applyBuildYearView(perPage: number, host: MonthYearPickerHost, selYear: number | undefined, items: GridCellItem[], todayYear: number) {
  for (let i = 0; i < perPage; i++) {
    const yr = host._pageStartYear + i;
    const val = createYearValue(yr, host.rangeEndInclusive)!;
    const canNavYr = _canNavigateToYear(host, yr);
    if (host.hideOutOfRange && !canNavYr) continue;
    const cbYr = getEvalYearCallback(host, yr);
    const derivedDis = _isYearDerivedDisabled(host, yr);
    const isYearDis = cbYr.disabled ||
      derivedDis ||
      (host._internalMode === 'year' || host.deepestView === 'year'
        ? _isDisabledPeriod(host, val)
        : !canNavYr);
    const isSelected = selYear !== undefined
      ? selYear === yr
      : host._internalMode !== 'year' && host.viewYear === yr;
    items.push({
      label: mypFormatLocaleNumber(yr, host.locale, host.numberingSystem),
      value: val,
      selected: isSelected,
      isToday: host.showToday && todayYear === yr,
      isPartial: _isSpanPartial(host, yr, yr),
      disabled: isYearDis,
      cellState: isYearDis
        ? !canNavYr
          ? 'out-of-range'
          : 'disabled'
        : 'available',
      reasonText: cbYr.disabled
        ? (cbYr.reason ?? `Year ${yr} is unavailable`)
        : derivedDis
          ? `No available months in ${yr}`
          : !canNavYr
            ? 'Out of range'
            : null,
    });
  }
}
