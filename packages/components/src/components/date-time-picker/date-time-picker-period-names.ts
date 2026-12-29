import { addUnits } from '@warlockcode/warui-core/datetime/period';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import { formatTokens } from '@warlockcode/warui-core/datetime/format';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { getFormatOptions } from './date-time-picker-formatting.js';

/** The months of a quarter in full, with the year once unless it spans two. */
function getQuarterSpan(host: DateTimePickerHost, wall: number): { from: string; to: string } {
  const last = addUnits(wall, 2, 'month');
  const same = wallParts(wall).year === wallParts(last).year;
  const options = getFormatOptions(host);
  return {
    from: formatTokens(wall, same ? 'MMMM' : 'MMMM yyyy', options),
    to: formatTokens(last, 'MMMM yyyy', options),
  };
}

/** The first and last year of a decade. */
function getDecadeSpan(host: DateTimePickerHost, wall: number): { from: string; to: string } {
  const { year } = wallParts(wall);
  return { from: host.getDigits(String(year)), to: host.getDigits(String(year + 9)) };
}

/**
 * The name of a period cell: what it shows, then what a quarter or a decade
 * covers, so the visible text stays at the start of the name.
 */
export function getPeriodName(host: DateTimePickerHost, view: ViewName, wall: number, label: string): string {
  if (view !== 'quarter' && view !== 'decade') return label;
  const span = view === 'quarter' ? getQuarterSpan(host, wall) : getDecadeSpan(host, wall);
  return `${label}, ${host.getUi('periodSpan', `${span.from} to ${span.to}`, span)}`;
}

/** "previous decade" and the like, for a year or decade outside the window. */
export function getOutsideText(host: DateTimePickerHost, view: ViewName, wall: number): string {
  if (view !== 'year' && view !== 'decade') return '';
  const unit = view === 'year' ? 'decade' : 'century';
  const word = host.getUi(unit, unit);
  return wall < host.cursor
    ? host.getUi('periodBefore', `previous ${word}`, { unit: word })
    : host.getUi('periodAfter', `next ${word}`, { unit: word });
}
