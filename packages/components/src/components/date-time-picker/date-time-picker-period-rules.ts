import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleWarnOnce } from './date-time-picker-validation.js';

/** The predicate of the period a view shows, if the application gave one. */
function getPredicate(host: DateTimePickerHost, view: ViewName) {
  if (view === 'month') return host.isMonthDisabled;
  if (view === 'quarter') return host.isQuarterDisabled;
  if (view === 'year') return host.isYearDisabled;
  return view === 'decade' ? host.isDecadeDisabled : undefined;
}

/** Why the application disabled this period; a predicate that throws disables nothing. */
export function getDisabledPeriod(host: DateTimePickerHost, view: ViewName, wall: number): { code: string; message: string } | undefined {
  try {
    const answer = getPredicate(host, view)?.(new Date(wall));
    const found = typeof answer === 'object' ? answer : { disabled: !!answer };
    if (!found.disabled) return undefined;
    return { code: 'period-disabled', message: found.reason ?? host.getUi('periodDisabled', 'Unavailable') };
  } catch (error) {
    handleWarnOnce(host, 'periodDisabled', `war-date-time-picker: the ${view} predicate threw: ${String(error)}`);
    return undefined;
  }
}
