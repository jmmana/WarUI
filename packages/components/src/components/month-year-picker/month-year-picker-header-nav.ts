import { mypResolveFastNavStep, mypResolveNavStep } from './month-year-picker-nav.js';
import type { MonthYearPickerHost } from './month-year-picker-host.js';
import { resolveNextEnabledYear } from './month-year-picker-nav-announce.js';

/** Works out the navigation steps, target years and disabled state of the header buttons for the current view. */
export function resolveHeaderNav(host: MonthYearPickerHost, panelCount: number) {
  const stepYears = mypResolveNavStep(
    host._internalView,
    host.navigationStep,
    host.yearsPerPage,
  );
  const fastYears = mypResolveFastNavStep(
    host._internalView,
    host.fastNavStep,
  );

  return computePrevTargetYear(host, stepYears, panelCount, fastYears);
}

/** Computes prev target year for resolveHeaderNav. */
function computePrevTargetYear(host: MonthYearPickerHost, stepYears: number, panelCount: number, fastYears: number) {
  const prevTargetYear = host._internalView === 'month'
    ? resolveNextEnabledYear(host, host.viewYear, -1, stepYears)
    : null;
  const nextTargetYear = host._internalView === 'month'
    ? resolveNextEnabledYear(host, host.viewYear, 1, stepYears)
    : null;

  const prevDisabled = host._internalView === 'month'
    ? prevTargetYear === null || prevTargetYear === host.viewYear
    : host._internalView === 'year'
      ? !host._canNavigateToYearRange(
        host._pageStartYear - stepYears,
        host._pageStartYear - 1
      )
      : host._internalView === 'decade'
        ? !host._canNavigateToYearRange(
          host._decadeStartYear - stepYears,
          host._decadeStartYear - 1
        )
        : false;

  const outermostEndYear = host.viewYear + panelCount - 1;
  const nextDisabled = host._internalView === 'month'
    ? nextTargetYear === null ||
    nextTargetYear === host.viewYear ||
    !host._canNavigateToYear(outermostEndYear + 1)
    : host._internalView === 'year'
      ? !host._canNavigateToYearRange(
        host._pageStartYear + stepYears,
        host._pageStartYear + stepYears * 2 - 1
      )
      : host._internalView === 'decade'
        ? !host._canNavigateToYearRange(
          host._decadeStartYear + stepYears,
          host._decadeStartYear + stepYears * 2 - 1
        )
        : false;

  return { stepYears, fastYears, prevTargetYear, nextTargetYear, prevDisabled, nextDisabled };
}
