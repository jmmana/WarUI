import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { PropertyValues } from 'lit';
import {
  isPickerMode,
  type WarMonthYearPickerMode,
  normalizeValueInput,
  getPeriodRangeFromValue,
} from './month-year-picker-model.js';
import { clampViewToBounds, viewRank } from './month-year-picker-views.js';
import { mypParseViewDate } from './month-year-picker-nav.js';
import { _syncInputTextFromValue } from './month-year-picker-linked-bounds.js';
import { _getAllowedModes, _computePageStart } from './month-year-picker-mode-storage.js';
import { _applyModeTransition } from './month-year-picker-view-stepping.js';

/** Syncs the modes, value, view and zoom after a property change. */
export function syncModeValueView(
  host: MonthYearPickerHost,
  changed: PropertyValues,
): void {
  // Subsequent updates after mount
  if (changed.has('allowedModes')) {
    const allowed = _getAllowedModes(host);
    if (!allowed.includes(host._internalMode)) {
      const target = allowed[0] ?? 'month-year';
      _applyModeTransition(host, target, 'config');
    }
  }

  handleHasForSyncModeValueView(changed, host);

  if (changed.has('view') && host.view !== undefined) {
    host._internalView = clampViewToBounds(
      host.view,
      host.deepestView,
      host.topmostView,
    );
  }

  handleHasOfSyncModeValueViewEarly(changed, host);
}
/** Handles has of sync mode value view early for syncModeValueView. */
function handleHasOfSyncModeValueViewEarly(changed: PropertyValues, host: MonthYearPickerHost) {
  if (changed.has('topmostView') ||
    changed.has('deepestView') ||
    changed.has('minView') ||
    changed.has('maxView') ||
    changed.has('selectionView')) {
    if (changed.has('minView') && host.minView !== undefined) {
      host.deepestView = host.minView;
    }
    if (changed.has('selectionView') && host.selectionView !== undefined) {
      if (viewRank(host.selectionView) >
        viewRank(host.maxView ?? host.topmostView)) {
        console.warn(
          '[war-month-year-picker] selectionView cannot be broader than maxView; clamping.'
        );
        host.deepestView = host.maxView ?? host.topmostView;
      } else {
        host.deepestView = host.selectionView;
      }
    }
    if (changed.has('maxView') && host.maxView !== undefined) {
      host.topmostView = host.maxView;
    }
    if (viewRank(host.topmostView) < viewRank(host.deepestView)) {
      console.warn(
        '[war-month-year-picker] topmostView cannot be deeper than deepestView; rejecting.'
      );
      host.topmostView = host.deepestView;
    }
    host._internalView = clampViewToBounds(
      host._internalView,
      host.deepestView,
      host.topmostView
    );
  }
}

/** Handles has for sync mode value view for syncModeValueView. */
function handleHasForSyncModeValueView(changed: PropertyValues, host: MonthYearPickerHost) {
  if (changed.has('mode') &&
    !host._suppressPropModeChange &&
    host.mode !== undefined &&
    isPickerMode(host.mode) &&
    host.mode !== host._internalMode) {
    const previousProp = changed.get('mode') as
      WarMonthYearPickerMode | undefined;
    const accepted = _applyModeTransition(host, host.mode, 'prop');
    if (!accepted) {
      host._suppressPropModeChange = true;
      host.mode = previousProp ?? host._internalMode;
      host._suppressPropModeChange = false;
    }
  }

  if (changed.has('value')) {
    const raw = host.value;
    if (raw === null || raw === undefined) {
      host._internalValue = null;
      host._lastEmittedRange = null;
    } else {
      const res = normalizeValueInput(
        raw,
        host._internalMode,
        host._fiscalConfig(),
        host.rangeEndInclusive
      );
      if (res.warning) console.warn(`[war-month-year-picker] ${res.warning}`);
      if (res.error) {
        host._emit('war-invalid-value', { raw, reason: res.error });
      } else {
        host._internalValue = res.value;
        host._lastEmittedRange = getPeriodRangeFromValue(
          res.value,
          host.rangeEndInclusive
        );
      }
    }
    _syncInputTextFromValue(host);
  }
}

/** Syncs animation, linked panels, view date, active period and page size after a property change. */
export function syncNavigationProperties(
  host: MonthYearPickerHost,
  changed: PropertyValues,
): void {
  if (changed.has('headerZoom')) {
    host.allowDrillUp = host.headerZoom;
  }

  if (changed.has('animation') && host.animation !== undefined) {
    host.transition = host.animation === 'fade' ? 'fade' : 'none';
    host.pagingTransition = host.animation === 'slide' ? 'slide' : 'none';
  }

  if (
    changed.has('animationDuration') &&
    host.animationDuration !== undefined
  ) {
    host.transitionDuration = host.animationDuration;
  }

  handleHasForSyncNavigationProperties(changed, host);

  if (changed.has('value') && !host.open) {
    host._valueChangedWhileClosed = true;
  }

  if (changed.has('yearsPerPage')) {
    const anchor = host._activeValue()?.year ?? host.viewYear;
    host._pageStartYear = _computePageStart(host, anchor, host.yearsPerPage);
  }
}

/** Handles has for sync navigation properties for syncNavigationProperties. */
function handleHasForSyncNavigationProperties(changed: PropertyValues, host: MonthYearPickerHost) {
  if (changed.has('linkedPanels')) {
    host.panelNavigation = host.linkedPanels ? 'linked' : 'independent';
    if (host.linkedPanels) {
      host._rightPanelYear = host.viewYear + 1;
      host._rightPageStartYear =
        host._pageStartYear + Math.max(1, host.yearsPerPage);
    }
  }

  if (changed.has('viewDate') &&
    host.viewDate !== undefined &&
    host.viewDate !== null) {
    const parsedVd = mypParseViewDate(host.viewDate);
    if (parsedVd) {
      host.viewYear = parsedVd.year;
      host._pageStartYear = _computePageStart(host, 
        parsedVd.year,
        host.yearsPerPage
      );
      host._decadeStartYear = Math.floor(parsedVd.year / 100) * 100;
      host._centuryStartYear = Math.floor(parsedVd.year / 1000) * 1000;
    }
  }

  if (changed.has('activePeriod') && host.activePeriod) {
    host.viewYear = host.activePeriod.year;
    host._pageStartYear = _computePageStart(host, 
      host.viewYear,
      host.yearsPerPage
    );
    host._decadeStartYear =
      host.decadeStart !== null
        ? host.decadeStart
        : Math.floor(host.viewYear / 100) * 100;
    host._centuryStartYear = Math.floor(host.viewYear / 1000) * 1000;
  }

  if (changed.has('decadeStart') && host.decadeStart !== null) {
    host._decadeStartYear = host.decadeStart;
  }
}
