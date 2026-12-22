import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { PropertyValues } from 'lit';
import {
  normalizeValueInput,
  getPeriodRangeFromValue,
  createFiscalValue,
  createYearValue,
  createMonthYearValue,
} from './month-year-picker-model.js';
import {
  type WarMonthYearPickerSelectionMode,
  type WarMonthYearPickerRangeValue,
  normalizePointForGranularity,
} from './month-year-picker-range.js';
import { normalizeMultiList, multiItemKey } from './month-year-picker-multi.js';
import { _syncInputTextFromValue } from './month-year-picker-linked-bounds.js';
import { _checkMultiMinMaxWarning, _orderMultiList } from './month-year-picker-multi-list.js';
import { applyPeriodSelection } from './month-year-picker-view-stepping.js';
import { _checkSpanConfigWarning, _validateRangeCandidate, _syncRangeInputsFromValue } from './month-year-picker-range-state.js';

/** Syncs the range end, fiscal, span and single selection state after a property change. */
export function syncRangeSpanProperties(
  host: MonthYearPickerHost,
  changed: PropertyValues,
): void {
  if (changed.has('rangeEndInclusive') && host._internalValue) {
    const rebuilt = normalizeValueInput(
      host._internalValue,
      host._internalMode,
      host._fiscalConfig(),
      host.rangeEndInclusive,
    );
    if (rebuilt.value) {
      host._internalValue = rebuilt.value;
      host._lastEmittedRange = getPeriodRangeFromValue(
        rebuilt.value,
        host.rangeEndInclusive,
      );
    }
  }

  handleHasForSyncRangeSpanProperties(changed, host);
}
/** Handles has for sync range span properties for syncRangeSpanProperties. */
function handleHasForSyncRangeSpanProperties(changed: PropertyValues, host: MonthYearPickerHost) {
  handleHas(changed, host);

  if (changed.has('selectionMode') && host.selectionMode === 'single') {
    const prevSelectionMode = changed.get('selectionMode') as
      WarMonthYearPickerSelectionMode | undefined;
    if (prevSelectionMode === 'multiple') {
      const currentMulti = host._activeMultiList();
      const last = currentMulti[currentMulti.length - 1] ?? null;
      host._internalMulti = [];
      host._multiDraft = null;
      if (last) {
        const singleVal = host.granularity === 'year'
          ? createYearValue(last.year, host.rangeEndInclusive)
          : createMonthYearValue(
            last.year,
            last.month ?? 1,
            host.rangeEndInclusive
          );
        if (singleVal) {
          applyPeriodSelection(host, singleVal, false);
        }
      }
    }
    host._internalRange = null;
    host._draftRange = null;
    host._hoverPoint = null;
    host._rangeInvalid = false;
    _syncRangeInputsFromValue(host);
  }
}

/** Handles has for syncRangeSpanProperties. */
function handleHas(changed: PropertyValues, host: MonthYearPickerHost) {
  if (changed.has('fiscalYearNaming') &&
    host._internalValue &&
    host._internalValue.mode === 'fiscal' &&
    host._internalValue.start) {
    // Changing fiscalYearNaming never changes start/end dates; update fiscalYear label/key
    const startMatch = /^(-?\d{4})-(\d{2})-\d{2}$/.exec(
      host._internalValue.start
    );
    if (startMatch) {
      const startYear = Number(startMatch[1]);
      const startMonth = Number(startMatch[2]);
      const cfg = host._fiscalConfig();
      const calStartYear = startMonth >= cfg.fiscalYearStartMonth ? startYear : startYear - 1;
      const nextFy = cfg.fiscalYearStartMonth === 1
        ? calStartYear
        : cfg.fiscalYearNaming === 'start'
          ? calStartYear
          : calStartYear + 1;
      const rebuilt = createFiscalValue(
        nextFy,
        host._internalValue.fiscalPeriod ?? 1,
        cfg,
        host.rangeEndInclusive
      );
      if (rebuilt) {
        host._internalValue = rebuilt;
        _syncInputTextFromValue(host);
      }
    }
  }

  if (changed.has('fiscalYearLabelFormatter')) {
    _syncInputTextFromValue(host);
  }

  if (changed.has('minSpan') || changed.has('maxSpan')) {
    _checkSpanConfigWarning(host);
  }
}

/** Syncs the multi selection, range granularity, panel and focus state after a property change. */
export function syncMultiRangeProperties(
  host: MonthYearPickerHost,
  changed: PropertyValues,
  isOpened = false,
): void {
  emitWarValidate(changed, host, isOpened);

  if (changed.has('viewYear')) {
    if (host.panelNavigation === 'linked') {
      host._rightPanelYear = host.viewYear + 1;
    } else if (host._rightPanelYear <= host.viewYear) {
      host._rightPanelYear = host.viewYear + 1;
    }
  }

  if (changed.has('panelNavigation') && host.panelNavigation === 'linked') {
    host._rightPanelYear = host.viewYear + 1;
    host._rightPageStartYear =
      host._pageStartYear + Math.max(1, host.yearsPerPage);
  }

  if (changed.has('rangeValue')) {
    if (host.rangeValue === null || host.rangeValue === undefined) {
      host._internalRange = null;
      host._rangeInvalid = false;
    } else {
      const check = _validateRangeCandidate(host, host.rangeValue);
      host._rangeInvalid = !check.ok;
      host._internalRange = {
        start: host.rangeValue.start ? { ...host.rangeValue.start } : null,
        end: host.rangeValue.end ? { ...host.rangeValue.end } : null,
      };
    }
    _syncRangeInputsFromValue(host);
  }

  if (changed.has('disabledFocusMode')) {
    host.skipDisabled = host.disabledFocusMode === 'skip';
  }
}

/** Emits war validate for syncMultiRangeProperties. */
function emitWarValidate(changed: PropertyValues, host: MonthYearPickerHost, isOpened: boolean) {
  if (changed.has('minSelections') || changed.has('maxSelections')) {
    _checkMultiMinMaxWarning(host);
    host._emit('war-validate', { validity: host.validity });
  }

  if (changed.has('multiValue')) {
    host._internalMulti = normalizeMultiList(
      host.multiValue ?? [],
      host.granularity,
      host.valueOrder
    );
    host._multiOrderLog = host._internalMulti.map((i) => multiItemKey(i, host.granularity)
    );
  }

  if (changed.has('valueOrder') && host.selectionMode === 'multiple') {
    host._internalMulti = _orderMultiList(host, host._internalMulti);
  }

  if (isOpened) syncOpenedDraft(host);

  if (changed.has('granularity') && host.selectionMode === 'range') {
    // Clear incomplete range, normalize complete range
    host._draftRange = null;
    host._hoverPoint = null;
    const cur = host._activeRange();
    if (cur && cur.start && cur.end) {
      const normalized: WarMonthYearPickerRangeValue = {
        start: normalizePointForGranularity(cur.start, host.granularity, false),
        end: normalizePointForGranularity(cur.end, host.granularity, true),
      };
      if (host.rangeValue === undefined) {
        host._internalRange = normalized;
      }
    } else if (host.rangeValue === undefined) {
      host._internalRange = null;
    }
    _syncRangeInputsFromValue(host);
  }
}

/** Stages the applied selection when a multiple picker that applies on demand opens. */
export function syncOpenedDraft(host: MonthYearPickerHost): void {
  if (host.selectionMode !== 'multiple' || host.commitMode !== 'apply') return;
  host._multiDraft = host._activeMultiList().map((i) => ({ ...i }));
}
