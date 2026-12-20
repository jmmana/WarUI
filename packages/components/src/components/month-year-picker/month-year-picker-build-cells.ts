import { SHORT_MONTH_NAMES, addMonthsToYm, createFiscalValue, createHalfYearValue, createMonthValue, createMonthYearValue, createQuarterValue, fiscalPeriodCount, resolveFiscalCalendarYears, type WarMonthYearPickerValue, type WarMonthYearPickerFiscalConfig } from './month-year-picker-model.js';
import { formatLocaleMonth, mypFormatLocaleNumber } from './month-year-picker-views.js';
import type { WarMonthYearPickerCellState } from './month-year-picker-constraints.js';
import type { GridCellItem } from './month-year-picker-types.js';
import { createCenturyViewCells, createDecadeViewCells, createYearViewCells, type CellsContext } from './month-year-picker-cells-views.js';
import type { MonthYearPickerHost } from './month-year-picker-host.js';
import { getTodayDate } from './month-year-picker-view-api.js';
import { _isDisabledPeriod } from './month-year-picker-constraint-reconcile.js';

/** Executes _buildCells for WarMonthYearPicker. */
export function createCells(host: MonthYearPickerHost): GridCellItem[] {
  const selectedVal = host._pendingValue ? null : host._activeValue();
  const cfg = host._fiscalConfig();
  const todayDate = getTodayDate(host);
  const todayYear = todayDate.getFullYear();
  const todayMonth = todayDate.getMonth() + 1;
  const selYear = selectedVal?.year ?? selectedVal?.fiscalYear;

  const context: CellsContext = { selectedVal, cfg, todayDate, todayYear, todayMonth, selYear };
  if (host._internalView === 'century') return createCenturyViewCells(host, context);
  if (host._internalView === 'decade') return createDecadeViewCells(host, context);
  if (host._internalView === 'year') return createYearViewCells(host, context);

  // Mode-specific primary grid ('month' view)
  switch (host._internalMode) {
    case 'month': {
      return applyBuildCellsOfBuildCellsLate(host, selectedVal, todayMonth);
    }
    case 'month-year': {
      return applyBuildCells(host, selectedVal, todayYear, todayMonth);
    }
    case 'quarter': {
      const hints = ['Jan – Mar', 'Apr – Jun', 'Jul – Sep', 'Oct – Dec'];
      return applyBuildCellsForBuildCells(host, hints, selectedVal);
    }
    case 'half-year': {
      const hints = ['Jan – Jun', 'Jul – Dec'];
      return applyBuildCellsOfBuildCellsEarly(host, hints, selectedVal);
    }
    case 'fiscal': {
      const count = fiscalPeriodCount(cfg.fiscalGranularity);
      const span =
        cfg.fiscalGranularity === 'quarter'
          ? 3
          : cfg.fiscalGranularity === 'half'
            ? 6
            : 1;
      const items: GridCellItem[] = computeValues(host, cfg, count, span, selectedVal);
      return items;
    }
    default:
      return [];
  }
}

/** Applies build cells of build cells late for _buildCells. */
function applyBuildCellsOfBuildCellsLate(host: MonthYearPickerHost, selectedVal: WarMonthYearPickerValue | null, todayMonth: number): GridCellItem[] {
  return SHORT_MONTH_NAMES.map((_name, idx) => {
    const month = idx + 1;
    const val = createMonthValue(month)!;
    return {
      label: formatLocaleMonth(host.viewYear, month, host.locale, 'short'),
      ariaLabel: formatLocaleMonth(host.viewYear, month, host.locale, 'long'),
      value: val,
      selected: selectedVal?.mode === 'month' && selectedVal.month === month,
      isToday: host.showToday && todayMonth === month,
      disabled: _isDisabledPeriod(host, val),
    };
  });
}

/** Applies build cells of build cells early for _buildCells. */
function applyBuildCellsOfBuildCellsEarly(host: MonthYearPickerHost, hints: string[], selectedVal: WarMonthYearPickerValue | null): GridCellItem[] {
  return [1, 2].map((h) => {
    const val = createHalfYearValue(
      host.viewYear,
      h,
      host.rangeEndInclusive
    )!;
    return {
      label: `H${h}`,
      hint: host.showPeriodHints ? hints[h - 1] : undefined,
      value: val,
      selected: selectedVal?.mode === 'half-year' &&
        selectedVal.year === host.viewYear &&
        selectedVal.half === h,
      disabled: _isDisabledPeriod(host, val),
    };
  });
}

/** Applies build cells for build cells for _buildCells. */
function applyBuildCellsForBuildCells(host: MonthYearPickerHost, hints: string[], selectedVal: WarMonthYearPickerValue | null): GridCellItem[] {
  return [1, 2, 3, 4].map((q) => {
    const val = createQuarterValue(
      host.viewYear,
      q,
      host.rangeEndInclusive
    )!;
    return {
      label: `Q${q}`,
      hint: host.showPeriodHints ? hints[q - 1] : undefined,
      value: val,
      selected: selectedVal?.mode === 'quarter' &&
        selectedVal.year === host.viewYear &&
        selectedVal.quarter === q,
      disabled: _isDisabledPeriod(host, val),
    };
  });
}

/** Applies build cells for _buildCells. */
function applyBuildCells(host: MonthYearPickerHost, selectedVal: WarMonthYearPickerValue | null, todayYear: number, todayMonth: number): GridCellItem[] {
  return SHORT_MONTH_NAMES.map((_name, idx) => {
    const { isSelected, pState, month, longMonth, yrLabel, val } = computeMonthForBuildCells(idx, host, selectedVal);
    const cellState: WarMonthYearPickerCellState = isSelected && (pState.disabled || pState.readOnly)
      ? 'invalid-selected'
      : pState.state;
    return {
      label: formatLocaleMonth(host.viewYear, month, host.locale, 'short'),
      ariaLabel: `${longMonth} ${yrLabel}`,
      value: val,
      selected: isSelected,
      isToday: host.showToday &&
        todayYear === host.viewYear &&
        todayMonth === month,
      disabled: pState.disabled,
      readOnly: pState.readOnly,
      cellState,
      reasonText: pState.winningReason,
      periodState: pState,
    };
  });
}

/** Computes month for build cells for _buildCells. */
function computeMonthForBuildCells(idx: number, host: MonthYearPickerHost, selectedVal: WarMonthYearPickerValue | null) {
  const month = idx + 1;
  const val = createMonthYearValue(
    host.viewYear,
    month,
    host.rangeEndInclusive
  )!;
  const longMonth = formatLocaleMonth(
    host.viewYear,
    month,
    host.locale,
    'long'
  );
  const yrLabel = mypFormatLocaleNumber(
    host.viewYear,
    host.locale,
    host.numberingSystem
  );
  const pState = host.getPeriodState({
    year: host.viewYear,
    month,
  });
  const isSelected = selectedVal?.mode === 'month-year' &&
    selectedVal.year === host.viewYear &&
    selectedVal.month === month;
  return { isSelected, pState, month, longMonth, yrLabel, val };
}

/** Computes values for _buildCells. */
function computeValues(host: MonthYearPickerHost, cfg: WarMonthYearPickerFiscalConfig, count: number, span: number, selectedVal: WarMonthYearPickerValue | null) {
  const { calendarStartYear } = resolveFiscalCalendarYears(
    host.viewYear,
    cfg.fiscalYearStartMonth,
    cfg.fiscalYearNaming
  );
  const items: GridCellItem[] = [];
  for (let p = 1; p <= count; p++) {
    const val = createFiscalValue(
      host.viewYear,
      p,
      cfg,
      host.rangeEndInclusive
    )!;
    const startYm = addMonthsToYm(
      calendarStartYear,
      cfg.fiscalYearStartMonth,
      (p - 1) * span
    );
    const endYm = addMonthsToYm(startYm.year, startYm.month, span - 1);
    const label = cfg.fiscalGranularity === 'quarter'
      ? `Q${p}`
      : cfg.fiscalGranularity === 'half'
        ? `H${p}`
        : `P${p}`;
    const hint = host.showPeriodHints
      ? span === 1
        ? SHORT_MONTH_NAMES[startYm.month - 1]
        : `${SHORT_MONTH_NAMES[startYm.month - 1]} – ${SHORT_MONTH_NAMES[endYm.month - 1]}`
      : undefined;
    items.push({
      label,
      hint,
      value: val,
      selected: selectedVal?.mode === 'fiscal' &&
        selectedVal.fiscalYear === host.viewYear &&
        selectedVal.fiscalPeriod === p &&
        selectedVal.fiscalGranularity === cfg.fiscalGranularity,
      disabled: _isDisabledPeriod(host, val),
    });
  }
  return items;
}
