import type { MonthYearPickerHost } from './month-year-picker-host.js';
import { mypIsRtlLocale } from './month-year-picker-views.js';
import { createMonthYearValue } from './month-year-picker-model.js';
import { MYP_SKIP_DISABLED_MAX_STEPS } from './month-year-picker-nav.js';
import { _isDisabledPeriod } from './month-year-picker-constraint-reconcile.js';
import { _canNavigateToYear } from './month-year-picker-view-stepping.js';
import { getRangeBoundsPoints } from './month-year-picker-range-state.js';

/** Executes _resolvedDir for WarMonthYearPicker. */
export function _resolvedDir(host: MonthYearPickerHost): 'ltr' | 'rtl' {
  if (host.dir === 'rtl' || host.dir === 'ltr') return host.dir;
  if (host.dir === 'auto' && typeof host.closest === 'function') {
    const ancestor = host.closest('[dir]');
    const ancDir = ancestor?.getAttribute('dir');
    if (ancDir === 'rtl' || ancDir === 'ltr') return ancDir;
  }
  return mypIsRtlLocale(host.locale, host.dir) ? 'rtl' : 'ltr';
}
/** Executes _isYearFullyDisabled for WarMonthYearPicker. */
export function _isYearFullyDisabled(
  host: MonthYearPickerHost,
  year: number,
): boolean {
  if (!_canNavigateToYear(host, year)) return true;
  for (let m = 1; m <= 12; m++) {
    const val = createMonthYearValue(year, m, host.rangeEndInclusive);
    if (val && !_isDisabledPeriod(host, val)) {
      return false;
    }
  }
  return true;
}
/** Executes _findNextEnabledYear for WarMonthYearPicker. */
export function getFindNextEnabledYear(
  host: MonthYearPickerHost,
  fromYear: number,
  sign: 1 | -1,
  stepYears: number,
): number | null {
  const { minPoint, maxPoint } = getRangeBoundsPoints(host);
  let candidate = fromYear + sign * stepYears;
  if (candidate < 1) candidate = 1;
  if (candidate > 9999) candidate = 9999;

  // Clamp to bounds if we overshot (e.g. fast jump)
  if (minPoint && candidate < minPoint.year) candidate = minPoint.year;
  if (maxPoint && candidate > maxPoint.year) candidate = maxPoint.year;

  if (!host.skipDisabledPages) {
    if (!_canNavigateToYear(host, candidate)) return null;
    return candidate;
  }

  for (let i = 0; i < MYP_SKIP_DISABLED_MAX_STEPS; i++) {
    if (candidate < 1 || candidate > 9999) return null;
    if (minPoint && candidate < minPoint.year) return null;
    if (maxPoint && candidate > maxPoint.year) return null;
    if (!_isYearFullyDisabled(host, candidate)) {
      return candidate;
    }
    candidate += sign;
  }
  return null;
}
/** Executes _scheduleNavAnnouncement for WarMonthYearPicker. */
export function _scheduleNavAnnouncement(
  host: MonthYearPickerHost,
  text: string,
): void {
  if (!host.announce || !host.announceNavigation || !text) return;
  if (host._navAnnounceTimer) {
    clearTimeout(host._navAnnounceTimer);
  }
  host._navAnnounceTimer = setTimeout(() => {
    host._navAnnounceTimer = null;
    if (host._destroyed) return;
    if (text !== host._lastAnnouncement) {
      host._lastAnnouncement = text;
      host._liveAnnouncement = text;
    }
  }, 0);
}
