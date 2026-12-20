import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerView } from './month-year-picker-model.js';
import {
  isPickerView,
  clampViewToBounds,
  broaderView,
  deeperView,
} from './month-year-picker-views.js';
import { _now, _computePageStart } from './month-year-picker-mode-storage.js';
import { _headerTitle } from './month-year-picker-render-chrome.js';

/** Executes _todayDate for WarMonthYearPicker. */
export function getTodayDate(host: MonthYearPickerHost): Date {
  return host.today ?? _now(host);
}
/** Executes _isReducedMotion for WarMonthYearPicker. */
export function _isReducedMotion(host: MonthYearPickerHost): boolean {
  if (!host.respectReducedMotion) return false;
  if (host.motion === 'reduce') return true;
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
  ) {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  }
  return false;
}
/** Executes _announceView for WarMonthYearPicker. */
export function getAnnounceView(
  host: MonthYearPickerHost,
  view: WarMonthYearPickerView,
): void {
  if (!host.announce) return;
  const label = _headerTitle(host);
  const loc = host.locale || 'en-US';
  const text = host.announcementFormat
    ? host.announcementFormat({ view, label, locale: loc })
    : (host.messages?.viewChange ?? `${view} view, ${label}`)
        .replace('{view}', view)
        .replace('{label}', label);
  if (text && text !== host._lastAnnouncement) {
    host._lastAnnouncement = text;
    host._liveAnnouncement = text;
  }
}
/** Executes getView for WarMonthYearPicker. */
export function getView(host: MonthYearPickerHost): WarMonthYearPickerView {
  return host._internalView;
}
/** Cancels the running view transition and emits war-transition-cancel. */
function cancelTransition(
  host: MonthYearPickerHost,
  previousView: WarMonthYearPickerView,
  clamped: WarMonthYearPickerView,
): void {
  if (host._transitionTimer) {
    clearTimeout(host._transitionTimer);
    host._transitionTimer = null;
  }
  if (host._transitionResolve) {
    host._transitionResolve(false);
    host._transitionResolve = null;
  }
  host._transitioning = false;
  host._emit('war-transition-cancel', {
    from: host._transitionFrom ?? previousView,
    to: host._transitionTo ?? clamped,
  });
}

/** Aligns the page, decade or century start with the view year for the new view. */
function syncPageStart(host: MonthYearPickerHost, view: WarMonthYearPickerView): void {
  if (view === 'year') {
    host._pageStartYear = _computePageStart(host, 
      host.viewYear,
      host.yearsPerPage,
    );
  } else if (view === 'decade') {
    host._decadeStartYear =
      host.decadeStart !== null
        ? host.decadeStart
        : Math.floor(host.viewYear / 100) * 100;
  } else if (view === 'century') {
    host._centuryStartYear = Math.floor(host.viewYear / 1000) * 1000;
  }
}

/** Starts the animated view transition and resolves when it ends or is cancelled. */
function startViewTransition(
  host: MonthYearPickerHost,
  previousView: WarMonthYearPickerView,
  clamped: WarMonthYearPickerView,
): Promise<boolean> {
  host._transitioning = true;
  host._transitionFrom = previousView;
  host._transitionTo = clamped;
  host._emit('war-transition-start', {
    from: previousView,
    to: clamped,
    transition: host.transition,
  });

  return new Promise<boolean>((resolve) => {
    host._transitionResolve = resolve;
    host._transitionTimer = setTimeout(() => {
      host._transitionTimer = null;
      host._transitionResolve = null;
      host._transitioning = false;
      if (host._destroyed) {
        resolve(false);
        return;
      }
      host._emit('war-transition-end', { view: host._internalView });
      resolve(true);
      const queued = host._transitionQueue.shift();
      if (queued) {
        void host.setView(queued.view, 'api').then(queued.resolve);
      }
    }, host.transitionDuration);
  });
}

/** Applies the interrupt policy; returns a promise when the request is settled or queued. */
function handleInterrupt(
  host: MonthYearPickerHost,
  previousView: WarMonthYearPickerView,
  clamped: WarMonthYearPickerView,
): Promise<boolean> | null {
  if (host.interruptPolicy === 'ignore') {
    return Promise.resolve(false);
  }
  if (host.interruptPolicy === 'queue') {
    return new Promise<boolean>((resolve) => {
      host._transitionQueue.push({ view: clamped, resolve });
    });
  }
  // 'cancel'
  cancelTransition(host, previousView, clamped);
  return null;
}

/** Tells whether a view change should animate. */
function getShouldAnimateTransition(host: MonthYearPickerHost): boolean {
  return (
    host.transition !== 'none' &&
    host.transitionDuration > 0 &&
    !_isReducedMotion(host)
  );
}

/** Executes setView for WarMonthYearPicker. */
export function setView(
  host: MonthYearPickerHost,
  nextView: WarMonthYearPickerView,
  reason: 'drill-up' | 'drill-down' | 'api' | 'reopen' | 'prop' = 'api',
): Promise<boolean> {
  if (!isPickerView(nextView)) {
    return Promise.reject(
      Object.assign(new Error(`Invalid view: "${String(nextView)}"`), {
        code: 'INVALID_VIEW',
      }),
    );
  }
  const clamped = clampViewToBounds(
    nextView,
    host.deepestView,
    host.topmostView,
  );
  const previousView = host._internalView;
  if (clamped === previousView) return Promise.resolve(false);

  if (host._transitioning) {
    const interrupted = handleInterrupt(host, previousView, clamped);
    if (interrupted) return interrupted;
  }

  const allowed = host._emit(
    'war-view-change',
    { view: clamped, previousView, reason },
    true,
  );
  if (!allowed) return Promise.resolve(false);

  // Controlled view prop: only updates when host updates view prop
  if (host.view !== undefined && reason !== 'prop') {
    return Promise.resolve(true);
  }

  host._internalView = clamped;
  syncPageStart(host, clamped);

  getAnnounceView(host, clamped);

  if (!getShouldAnimateTransition(host)) return Promise.resolve(true);

  return startViewTransition(host, previousView, clamped);
}
/** Executes drillUp for WarMonthYearPicker. */
export function drillUp(host: MonthYearPickerHost): Promise<boolean> {
  if (!host.allowDrillUp) return Promise.resolve(false);
  const next = broaderView(host._internalView, host.topmostView);
  if (!next) return Promise.resolve(false);
  host._rememberedChildByView.set(host._internalView, host._focusedIndex);
  return host.setView(next, 'drill-up');
}
/** Executes drillDown for WarMonthYearPicker. */
export function drillDown(
  host: MonthYearPickerHost,
  targetYear?: number,
): Promise<boolean> {
  const next = deeperView(host._internalView, host.deepestView);
  if (!next) return Promise.resolve(false);
  if (targetYear !== undefined) {
    const previousViewYear = host.viewYear;
    host.viewYear = targetYear;
    if (targetYear !== previousViewYear) {
      host._emit('war-view-year-change', {
        viewYear: targetYear,
        previousViewYear,
      });
      host._emit('war-active-period-change', {
        activePeriod: { year: targetYear },
      });
    }
  }
  const remembered = host.rememberDrillFocus
    ? host._rememberedChildByView.get(next)
    : undefined;
  if (remembered !== undefined) {
    host._focusedIndex = remembered;
  }
  return host.setView(next, 'drill-down');
}
