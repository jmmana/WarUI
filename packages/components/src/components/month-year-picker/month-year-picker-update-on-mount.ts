import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { PropertyValues } from 'lit';
import {
  type WarMonthYearPickerMode,
  isPickerMode,
  normalizeValueInput,
  getPeriodRangeFromValue,
} from './month-year-picker-model.js';
import { viewRank, clampViewToBounds } from './month-year-picker-views.js';
import { mypParseViewDate } from './month-year-picker-nav.js';
import { normalizeMultiList, multiItemKey } from './month-year-picker-multi.js';
import { getTodayDate } from './month-year-picker-view-api.js';
import { _syncInputTextFromValue } from './month-year-picker-linked-bounds.js';
import { _getAllowedModes, getPersistedMode, _computePageStart, _defaultViewForMode } from './month-year-picker-mode-storage.js';
import { _checkMultiMinMaxWarning } from './month-year-picker-multi-list.js';
import { _checkSpanConfigWarning, _syncRangeInputsFromValue } from './month-year-picker-range-state.js';

/** Initializes modes, values, views and warnings on the first update and reports whether it ran. */
export function initializeOnMount(
  host: MonthYearPickerHost,
  changed: PropertyValues,
): boolean {
  if (!host._mounted) {
    const initialMode: WarMonthYearPickerMode = computeInitialModeForInitializeOnMount(host);

    const initialRaw =
      host.value !== undefined ? host.value : (host.defaultValue ?? null);
    if (initialRaw !== null && initialRaw !== undefined) {
      const res = normalizeValueInput(
        initialRaw,
        initialMode,
        host._fiscalConfig(),
        host.rangeEndInclusive,
      );
      if (res.warning) console.warn(`[war-month-year-picker] ${res.warning}`);
      if (res.error) {
        host._emit('war-invalid-value', { raw: initialRaw, reason: res.error });
      } else if (res.value) {
        host._internalValue = res.value;
        host._lastEmittedRange = getPeriodRangeFromValue(
          res.value,
          host.rangeEndInclusive,
        );
        const yr = res.value.year ?? res.value.fiscalYear;
        if (yr !== undefined && !changed.has('viewYear')) {
          host.viewYear = yr;
        }
      }
    }

    computeInitRangeForInitializeOnMount(host);
    return true;
  }
  return false;
}

/** Computes initial mode for initialize on mount for initializeOnMount. */
function computeInitialModeForInitializeOnMount(host: MonthYearPickerHost) {
  const initialMode: WarMonthYearPickerMode = computeAllowed(host);
  if (viewRank(host.topmostView) < viewRank(host.deepestView)) {
    console.warn(
      '[war-month-year-picker] topmostView cannot be deeper than deepestView; clamping.'
    );
    host.topmostView = host.deepestView;
  }
  const requestedInitialView = host.view ?? host.startView ?? _defaultViewForMode(host, initialMode);
  host._internalView = clampViewToBounds(
    requestedInitialView,
    host.deepestView,
    host.topmostView
  );
  if (host.activePeriod) {
    host.viewYear = host.activePeriod.year;
  } else if (host.viewDate !== undefined && host.viewDate !== null) {
    const parsedVd = mypParseViewDate(host.viewDate);
    if (parsedVd) host.viewYear = parsedVd.year;
  } else if (host.openTo === 'initialViewDate' && host.initialViewDate) {
    const parsedInit = mypParseViewDate(
      host.initialViewDate as
      Date | string | { year: number; month?: number; }
    );
    if (parsedInit) host.viewYear = parsedInit.year;
  } else if (host.openTo === 'today') {
    host.viewYear = getTodayDate(host).getFullYear();
  }
  return initialMode;
}

/** Computes init range for initialize on mount for initializeOnMount. */
function computeInitRangeForInitializeOnMount(host: MonthYearPickerHost) {
  host._pageStartYear = _computePageStart(host, 
    host._activeValue()?.year ?? host.viewYear,
    host.yearsPerPage
  );
  host._decadeStartYear =
    host.decadeStart !== null
      ? host.decadeStart
      : Math.floor(host.viewYear / 100) * 100;
  host._centuryStartYear = Math.floor(host.viewYear / 1000) * 1000;
  host._rightPanelYear = host.viewYear + 1;
  host._rightPageStartYear =
    host._pageStartYear + Math.max(1, host.yearsPerPage);
  const initRange = host.rangeValue !== undefined
    ? host.rangeValue
    : (host.defaultRangeValue ?? null);
  if (initRange) {
    host._internalRange = {
      start: initRange.start ? { ...initRange.start } : null,
      end: initRange.end ? { ...initRange.end } : null,
    };
    _syncRangeInputsFromValue(host);
  }
  const initMultiRaw = host.multiValue !== undefined
    ? host.multiValue
    : (host.defaultMultiValue ?? []);
  host._internalMulti = normalizeMultiList(
    initMultiRaw,
    host.granularity,
    host.valueOrder
  );
  host._multiOrderLog = host._internalMulti.map((i) => multiItemKey(i, host.granularity)
  );
  host._initialMultiSnapshot = host._internalMulti.map((i) => ({ ...i }));
  _checkMultiMinMaxWarning(host);
  _checkSpanConfigWarning(host);
  _syncInputTextFromValue(host);
}

/** Computes allowed for initializeOnMount. */
function computeAllowed(host: MonthYearPickerHost) {
  host._mounted = true;
  const allowed = _getAllowedModes(host);

  if (host.mode !== undefined && host.defaultMode !== undefined) {
    console.warn(
      '[war-month-year-picker] Both mode and defaultMode are set; mode takes precedence.'
    );
  }

  let initialMode: WarMonthYearPickerMode = 'month-year';
  if (host.mode !== undefined && isPickerMode(host.mode)) {
    initialMode = host.mode;
  } else {
    const persisted = getPersistedMode(host);
    if (persisted && allowed.includes(persisted)) {
      initialMode = persisted;
    } else if (host.defaultMode !== undefined &&
      isPickerMode(host.defaultMode)) {
      initialMode = host.defaultMode;
    }
  }

  if (!allowed.includes(initialMode)) {
    initialMode = allowed[0] ?? 'month-year';
  }

  host._internalMode = initialMode;
  if (host.minView !== undefined) host.deepestView = host.minView;
  if (host.selectionView !== undefined) host.deepestView = host.selectionView;
  if (host.maxView !== undefined) host.topmostView = host.maxView;
  if (!host.headerZoom) host.allowDrillUp = false;
  if (host.animation !== undefined) {
    host.transition = host.animation === 'fade' ? 'fade' : 'none';
    host.pagingTransition = host.animation === 'slide' ? 'slide' : 'none';
  }
  if (host.animationDuration !== undefined) {
    host.transitionDuration = host.animationDuration;
  }
  if (!host.linkedPanels && host.panelNavigation === 'linked') {
    host.panelNavigation = 'independent';
  }
  return initialMode;
}
