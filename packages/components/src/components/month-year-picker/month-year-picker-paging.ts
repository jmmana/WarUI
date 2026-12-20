import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  mypParseViewDate,
  mypFormatYearMonth,
  MYP_SWIPE_THRESHOLD_PX,
} from './month-year-picker-nav.js';
import {
  createYearValue,
  createMonthYearValue,
} from './month-year-picker-model.js';
import type { WarMonthYearPickerRangePoint } from './month-year-picker-range-points.js';
import { getTodayDate } from './month-year-picker-view-api.js';
import { _resolvedDir, _scheduleNavAnnouncement } from './month-year-picker-nav-announce.js';
import { _isDisabledPeriod } from './month-year-picker-constraint-reconcile.js';
import { _focusCell } from './month-year-picker-cell-focus.js';
import { _computePageStart } from './month-year-picker-mode-storage.js';
import { getCommitSelection } from './month-year-picker-view-stepping.js';
import { getRangeBoundsPoints } from './month-year-picker-range-state.js';

/** Executes goTo for WarMonthYearPicker. */
export function getGoTo(
  host: MonthYearPickerHost,
  target: Date | string | { year: number; month?: number },
): { year: number; month: number; clamped: boolean } {
  const parsed = mypParseViewDate(target);
  if (!parsed) {
    throw Object.assign(
      new Error(
        `Invalid date target for goTo(): "${typeof target === 'string' ? target : JSON.stringify(target)}"`,
      ),
      { code: 'INVALID_DATE' },
    );
  }
  const { minPoint, maxPoint } = getRangeBoundsPoints(host);
  const { allowed, fromYear, navDetail, clamped, year, month } = computeClamped(minPoint, parsed.year, parsed.month, maxPoint, host);
  if (!allowed) {
    return { year: fromYear, month: 1, clamped: false };
  }

  if (host.viewDate === undefined || host.viewDate === null) {
    host.viewYear = year;
    host._pageStartYear = _computePageStart(host, year, host.yearsPerPage);
    host._decadeStartYear = Math.floor(year / 100) * 100;
    host._centuryStartYear = Math.floor(year / 1000) * 1000;
    host._infiniteStartYear = year - Math.max(1, host.infiniteBuffer);
    host._infiniteEndYear = year + Math.max(1, host.infiniteBuffer);
  }

  _scheduleNavAnnouncement(host, `Showing ${year}`);
  void host.updateComplete.then(() => {
    if (!host._destroyed) {
      host._emit('war-navigated', navDetail);
    }
  });
  return { year, month, clamped };
}
/** Computes clamped for goTo. */
function computeClamped(minPoint: WarMonthYearPickerRangePoint | null, year: number, month: number, maxPoint: WarMonthYearPickerRangePoint | null, host: MonthYearPickerHost) {
  let clamped = false;
  if (minPoint &&
    (year < minPoint.year || (year === minPoint.year && month < minPoint.month))) {
    year = minPoint.year;
    month = minPoint.month;
    clamped = true;
  }
  if (maxPoint &&
    (year > maxPoint.year || (year === maxPoint.year && month > maxPoint.month))) {
    year = maxPoint.year;
    month = maxPoint.month;
    clamped = true;
  }

  const fromYear = host.viewYear;
  const navDetail = {
    from: { year: fromYear, month: 1 },
    to: { year, month },
    direction: 'jump' as const,
    kind: 'api' as const,
    view: host._internalView,
    viewYear: year,
    viewDate: mypFormatYearMonth(year, month),
  };
  const allowed = host._emit('war-navigate', navDetail, true);
  return { allowed, fromYear, navDetail, clamped, year, month };
}

/** Executes goToToday for WarMonthYearPicker. */
export function getGoToToday(host: MonthYearPickerHost): boolean {
  const today = getTodayDate(host);
  const yr = today.getFullYear();
  const mo = today.getMonth() + 1;
  const candidate =
    host.deepestView === 'year' || host._internalMode === 'year'
      ? createYearValue(yr, host.rangeEndInclusive)
      : createMonthYearValue(yr, mo, host.rangeEndInclusive);
  if (!candidate || _isDisabledPeriod(host, candidate)) {
    return false;
  }

  const fromYear = host.viewYear;
  const navDetail = {
    from: { year: fromYear, month: 1 },
    to: { year: yr, month: mo },
    direction: 'jump' as const,
    kind: 'today' as const,
    view: host._internalView,
    viewYear: yr,
    viewDate: mypFormatYearMonth(yr, mo),
  };
  const allowed = host._emit('war-navigate', navDetail, true);
  if (!allowed) return false;

  if (host.viewDate === undefined || host.viewDate === null) {
    host.viewYear = yr;
    host._pageStartYear = _computePageStart(host, yr, host.yearsPerPage);
    host._decadeStartYear = Math.floor(yr / 100) * 100;
    host._centuryStartYear = Math.floor(yr / 1000) * 1000;
  }

  if (host.todayButtonMode === 'select') {
    const current = host._activeValue();
    if (!current || current.key !== candidate.key) {
      getCommitSelection(host, candidate, true);
    }
  }

  _scheduleNavAnnouncement(host, `Showing ${yr}`);
  void host.updateComplete.then(() => {
    if (!host._destroyed) {
      host._emit('war-navigated', navDetail);
    }
  });
  return true;
}
/** Executes scrollToValue for WarMonthYearPicker. */
export function getScrollToValue(host: MonthYearPickerHost): void {
  const val = host._activeValue();
  const parsedInit = host.initialViewDate
    ? mypParseViewDate(
        host.initialViewDate as
          Date | string | { year: number; month?: number },
      )
    : null;
  const yr =
    val?.year ??
    val?.fiscalYear ??
    parsedInit?.year ??
    getTodayDate(host).getFullYear();
  const mo =
    val?.month ?? parsedInit?.month ?? getTodayDate(host).getMonth() + 1;
  host.viewYear = yr;
  host._pageStartYear = _computePageStart(host, yr, host.yearsPerPage);
  host._infiniteStartYear = yr - Math.max(1, host.infiniteBuffer);
  host._infiniteEndYear = yr + Math.max(1, host.infiniteBuffer);
  host._focusedIndex = Math.max(0, Math.min(11, mo - 1));
  void host.updateComplete.then(() => {
    const targetBlock = host.shadowRoot?.querySelector<HTMLElement>(
      `[data-year-block="${String(yr)}"]`,
    );
    if (targetBlock && typeof targetBlock.scrollIntoView === 'function') {
      targetBlock.scrollIntoView({ block: 'center' });
    }
    _focusCell(host, host._focusedIndex);
  });
}
/** Executes _handleGridWheel for WarMonthYearPicker. */
export function _handleGridWheel(
  host: MonthYearPickerHost,
  event: WheelEvent,
): void {
  if (!host.wheelNavigation) return;
  const now = Date.now();
  if (now - host._wheelCooldown < 80) return;
  const delta =
    Math.abs(event.deltaY) >= Math.abs(event.deltaX)
      ? event.deltaY
      : event.deltaX;
  if (delta === 0) return;
  event.preventDefault();
  host._wheelCooldown = now;
  host.navigate(delta > 0 ? 'next' : 'prev', 'gesture');
}
/** Executes _handleGridTouchStart for WarMonthYearPicker. */
export function _handleGridTouchStart(
  host: MonthYearPickerHost,
  event: TouchEvent,
): void {
  if (!host.swipeNavigation) return;
  const touch = event.touches[0];
  if (!touch) return;
  host._touchStartX = touch.clientX;
  host._touchStartY = touch.clientY;
}
/** Executes _handleGridTouchEnd for WarMonthYearPicker. */
export function _handleGridTouchEnd(
  host: MonthYearPickerHost,
  event: TouchEvent,
): void {
  if (
    !host.swipeNavigation ||
    host._touchStartX === null ||
    host._touchStartY === null
  ) {
    return;
  }
  const touch = event.changedTouches[0];
  if (!touch) return;
  const dx = touch.clientX - host._touchStartX;
  const dy = touch.clientY - host._touchStartY;
  host._touchStartX = null;
  host._touchStartY = null;
  const dist = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
  if (Math.abs(dist) < MYP_SWIPE_THRESHOLD_PX) return;
  const isRtl = _resolvedDir(host) === 'rtl';
  const nextDir =
    Math.abs(dx) >= Math.abs(dy)
      ? dx < 0
        ? isRtl
          ? 'prev'
          : 'next'
        : isRtl
          ? 'next'
          : 'prev'
      : dy < 0
        ? 'next'
        : 'prev';
  host.navigate(nextDir, 'gesture');
}
/** Executes navigateTo for WarMonthYearPicker. */
export function getNavigateTo(
  host: MonthYearPickerHost,
  target: { year: number; month?: number },
): Promise<{ year: number; month?: number; clamped: boolean }> {
  if (!target || !Number.isInteger(target.year)) {
    return Promise.reject(
      Object.assign(new Error('Invalid target period'), {
        code: 'INVALID_PERIOD',
      }),
    );
  }
  const { minPoint, maxPoint } = getRangeBoundsPoints(host);
  let yr = target.year;
  let mo = target.month;
  let clamped = false;
  if (minPoint && yr < minPoint.year) {
    yr = minPoint.year;
    if (mo !== undefined) mo = minPoint.month;
    clamped = true;
  }
  if (maxPoint && yr > maxPoint.year) {
    yr = maxPoint.year;
    if (mo !== undefined) mo = maxPoint.month;
    clamped = true;
  }
  host.viewYear = yr;
  host._pageStartYear = _computePageStart(host, yr, host.yearsPerPage);
  host._decadeStartYear =
    host.decadeStart !== null ? host.decadeStart : Math.floor(yr / 100) * 100;
  host._centuryStartYear = Math.floor(yr / 1000) * 1000;
  host._emit('war-active-period-change', {
    activePeriod: { year: yr, ...(mo !== undefined ? { month: mo } : {}) },
  });
  return Promise.resolve({
    year: yr,
    ...(mo !== undefined ? { month: mo } : {}),
    clamped,
  });
}
/** Executes focusCell for WarMonthYearPicker. */
export function focusCell(host: MonthYearPickerHost, index: number): void {
  const cells = host._buildCells();
  if (index < 0 || index >= cells.length) return;
  _focusCell(host, index);
  const cell = cells[index];
  if (cell) {
    host._emit('war-focus-change', {
      view: host._internalView,
      period: {
        year: cell.value.year ?? host.viewYear,
        ...(cell.value.month !== undefined ? { month: cell.value.month } : {}),
      },
    });
  }
}
