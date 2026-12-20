import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerVisibleRange,
  type WarMonthYearPickerNavKind,
  type WarMonthYearPickerNavDirection,
  mypResolveFastNavStep,
  mypResolveNavStep,
  mypFormatYearMonth,
  mypFormatNavMessage,
} from './month-year-picker-nav.js';
import type { WarMonthYearPickerView } from './month-year-picker-model.js';
import { _isReducedMotion } from './month-year-picker-view-api.js';
import { _resolvedDir, getFindNextEnabledYear, _scheduleNavAnnouncement } from './month-year-picker-nav-announce.js';
import { getRangeBoundsPoints } from './month-year-picker-range-state.js';

/** Executes getVisibleRange for WarMonthYearPicker. */
export function getVisibleRange(
  host: MonthYearPickerHost,
): WarMonthYearPickerVisibleRange {
  if (host._internalView === 'century') {
    return {
      startYear: host._centuryStartYear,
      startMonth: 1,
      endYear: host._centuryStartYear + 999,
      endMonth: 12,
    };
  }
  if (host._internalView === 'decade') {
    return {
      startYear: host._decadeStartYear,
      startMonth: 1,
      endYear: host._decadeStartYear + 99,
      endMonth: 12,
    };
  }
  if (host._internalView === 'year') {
    const perPage = Math.max(1, host.yearsPerPage);
    return {
      startYear: host._pageStartYear,
      startMonth: 1,
      endYear: host._pageStartYear + perPage - 1,
      endMonth: 12,
    };
  }
  const panelCount = Math.max(1, Math.min(4, Math.floor(host.panels || 1)));
  return {
    startYear: host.viewYear,
    startMonth: 1,
    endYear: host.viewYear + panelCount - 1,
    endMonth: 12,
  };
}
type NavigateOutcome = ReturnType<typeof navigate>;

/** Resolves the target start year, or the unchanged outcome when navigation is blocked. */
function resolveNavigateTarget(
  host: MonthYearPickerHost,
  kind: WarMonthYearPickerNavKind,
  dir: WarMonthYearPickerNavDirection,
  sign: 1 | -1,
  span: { fromYear: number; totalYears: number; panelCount: number; targetStart: number; unitYears: number },
): number | NavigateOutcome {
  const { fromYear, totalYears, panelCount, unitYears } = span;
  let targetStart = span.targetStart;
  const { minPoint, maxPoint } = getRangeBoundsPoints(host);

  if (host._internalView === 'month') {
    const resolved = getFindNextEnabledYear(host, fromYear, sign, totalYears);
    if (resolved === null || resolved === fromYear) {
      return {
        view: host._internalView,
        direction: dir,
        periodStart: fromYear,
        periodEnd: fromYear + panelCount - 1,
      };
    }
    return resolved;
  }
  if (minPoint && targetStart + unitYears - 1 < minPoint.year) {
    if (kind === 'fast' && fromYear > minPoint.year) {
      targetStart = minPoint.year;
    } else {
      return {
        view: host._internalView,
        direction: dir,
        periodStart: fromYear,
        periodEnd: fromYear + unitYears - 1,
      };
    }
  }
  if (maxPoint && targetStart > maxPoint.year) {
    if (kind === 'fast' && fromYear < maxPoint.year) {
      targetStart = maxPoint.year;
    } else {
      return {
        view: host._internalView,
        direction: dir,
        periodStart: fromYear,
        periodEnd: fromYear + unitYears - 1,
      };
    }
  }
  return targetStart;
}

/** Splits a navigation step into its sign, count and direction. */
function parseNavigateStep(stepOrDirection: number | 'prev' | 'next'): {
  sign: 1 | -1;
  count: number;
  dir: 'prev' | 'next';
} {
  const rawStep =
    stepOrDirection === 'prev'
      ? -1
      : stepOrDirection === 'next'
        ? 1
        : stepOrDirection;
  const sign: 1 | -1 = rawStep >= 0 ? 1 : -1;
  const count = Math.max(1, Math.abs(rawStep));
  const dir: 'prev' | 'next' = sign >= 0 ? 'next' : 'prev';
  return { sign, count, dir };
}

/** Records the slide direction used by the paging animation. */
function setSlideDirection(host: MonthYearPickerHost, dir: WarMonthYearPickerNavDirection, isRtl: boolean): void {
  if (
    (host.pagingTransition === 'slide' || host.animation === 'slide') &&
    !_isReducedMotion(host)
  ) {
    host._lastSlideDir =
      dir === 'next' ? (isRtl ? 'right' : 'left') : isRtl ? 'left' : 'right';
  } else {
    host._lastSlideDir = '';
  }
}

/** Builds the outcome for a navigation that leaves the view where it is. */
function unchangedOutcome(
  host: MonthYearPickerHost,
  dir: 'prev' | 'next',
  fromYear: number,
  canceled: boolean,
): NavigateOutcome {
  return {
    view: host._internalView,
    direction: dir,
    periodStart: fromYear,
    periodEnd: fromYear,
    ...(canceled ? { canceled: true } : {}),
  };
}

/** Executes navigate for WarMonthYearPicker. */
export function navigate(
  host: MonthYearPickerHost,
  stepOrDirection: number | 'prev' | 'next',
  kind: WarMonthYearPickerNavKind = 'step',
  panelIndex?: number,
): {
  view: WarMonthYearPickerView;
  direction: WarMonthYearPickerNavDirection;
  periodStart: number;
  periodEnd: number;
  canceled?: boolean;
} {
  const { sign, count, dir } = parseNavigateStep(stepOrDirection);
  const { fromYear, totalYears, panelCount, targetStart: initialStart, unitYears, isRtl } = computeIsRtl(host, kind, count, sign);
  let targetStart = initialStart;
  const resolved = resolveNavigateTarget(host, kind, dir, sign, { fromYear, totalYears, panelCount, targetStart, unitYears });
  if (typeof resolved !== 'number') return resolved;
  targetStart = resolved;

  const navDetail = {
    from: { year: fromYear, month: 1 },
    to: { year: targetStart, month: 1 },
    direction: dir,
    kind,
    view: host._internalView,
    viewYear: targetStart,
    viewDate: mypFormatYearMonth(targetStart, 1),
    ...(panelIndex !== undefined ? { panelIndex } : {}),
  };

  const allowed = host._emit('war-navigate', navDetail, true);
  if (!allowed) return unchangedOutcome(host, dir, fromYear, true);

  // Controlled viewDate: do not mutate internal viewYear without host updating viewDate
  if (host.viewDate !== undefined && host.viewDate !== null) {
    return unchangedOutcome(host, dir, fromYear, false);
  }

  setSlideDirection(host, dir, isRtl);

  const { periodStart, periodEnd } = computePeriodStartOfNavigateEarly(targetStart, host, panelCount);

  const detail = { view: host._internalView, direction: dir, periodStart, periodEnd };
  return computeAnnText(host, detail, periodStart, periodEnd, navDetail);
}

/** Computes ann text for navigate. */
function computeAnnText(host: MonthYearPickerHost, detail: { view: WarMonthYearPickerView; direction: "prev" | "next"; periodStart: number; periodEnd: number; }, periodStart: number, periodEnd: number, navDetail: { panelIndex?: number | undefined; from: { year: number; month: number; }; to: { year: number; month: number; }; direction: "prev" | "next"; kind: WarMonthYearPickerNavKind; view: WarMonthYearPickerView; viewYear: number; viewDate: string; }) {
  host._emit('war-view-navigate', detail);
  host._emit('war-active-period-change', {
    activePeriod: { year: periodStart },
  });

  const annText = mypFormatNavMessage(
    host.messages?.navAnnouncement,
    periodStart === periodEnd ? 'Showing {year}' : 'Showing {range}',
    {
      year: String(periodStart),
      range: `${periodStart} to ${periodEnd}`,
    }
  );
  _scheduleNavAnnouncement(host, annText);

  void host.updateComplete.then(() => {
    if (!host._destroyed) {
      host._emit('war-navigated', navDetail);
    }
  });

  return detail;
}

/** Computes is rtl for navigate. */
function computeIsRtl(host: MonthYearPickerHost, kind: string, count: number, sign: number) {
  const isRtl = _resolvedDir(host) === 'rtl';

  const fromYear = host._internalView === 'century'
    ? host._centuryStartYear
    : host._internalView === 'decade'
      ? host._decadeStartYear
      : host._internalView === 'year'
        ? host._pageStartYear
        : host.viewYear;

  const panelCount = Math.max(1, Math.min(4, Math.floor(host.panels || 1)));
  const panelMult = host._internalView === 'month' && panelCount > 1 && host.panelStep === 'all'
    ? panelCount
    : 1;

  const unitYears = kind === 'fast'
    ? mypResolveFastNavStep(host._internalView, host.fastNavStep)
    : mypResolveNavStep(
      host._internalView,
      host.navigationStep,
      host.yearsPerPage
    );
  const totalYears = unitYears * count * panelMult;

  const targetStart = fromYear + sign * totalYears;
  return { fromYear, totalYears, panelCount, targetStart, unitYears, isRtl };
}

/** Computes period start of navigate early for navigate. */
function computePeriodStartOfNavigateEarly(targetStart: number, host: MonthYearPickerHost, panelCount: number) {
  const periodStart = targetStart;
  let periodEnd = targetStart;
  if (host._internalView === 'century') {
    host._centuryStartYear = targetStart;
    periodEnd = targetStart + 999;
    host._emit('war-page-change', {
      startYear: periodStart,
      endYear: periodEnd,
      yearsPerPage: 1000,
    });
  } else if (host._internalView === 'decade') {
    host._decadeStartYear = targetStart;
    periodEnd = targetStart + 99;
    host._emit('war-page-change', {
      startYear: periodStart,
      endYear: periodEnd,
      yearsPerPage: 100,
    });
  } else if (host._internalView === 'year') {
    const perPage = Math.max(1, host.yearsPerPage);
    host._pageStartYear = targetStart;
    periodEnd = targetStart + perPage - 1;
    host._emit('war-page-change', {
      startYear: periodStart,
      endYear: periodEnd,
      yearsPerPage: perPage,
    });
  } else {
    const previousViewYear = host.viewYear;
    host.viewYear = targetStart;
    periodEnd = targetStart + panelCount - 1;
    host._emit('war-view-year-change', {
      viewYear: targetStart,
      previousViewYear,
    });
  }
  return { periodStart, periodEnd };
}
