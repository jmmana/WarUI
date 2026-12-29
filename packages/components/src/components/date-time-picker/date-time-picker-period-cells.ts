import { addUnits } from '@warlockcode/warui-core/datetime/period';
import {
  formatTokens,
  monthNames,
} from '@warlockcode/warui-core/datetime/format';
import { partsToWall, wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { getFormatOptions } from './date-time-picker-formatting.js';
import { getFormatLocale } from './date-time-picker-locale.js';
import { handleYearPage } from './date-time-picker-month-navigation.js';

export interface PeriodCell {
  wall: number;
  label: string;
  outside?: boolean;
}

const ORDINALS = ['1st', '2nd', '3rd', '4th'];

/** Midnight of the first day of a month. */
const getFirstDay = (year: number, month: number) =>
  partsToWall({ year, month, day: 1 }) ?? 0;

/** The columns of the period grid, which the arrow keys follow. */
export function getCellColumns(host: DateTimePickerHost): number {
  if (host.view === 'month') return host.monthColumns === 3 ? 3 : 4;
  if (host.view !== 'year' || !host.yearWindowAlign) return 4;
  const n = host.yearsPerPage;
  return n % 5 === 0 ? 5 : n === 9 ? 3 : 4;
}

/** The months of the quarter starting at `wall`, as "Jan – Mar". */
export function getQuarterMonths(
  host: DateTimePickerHost,
  wall: number,
): string {
  const options = getFormatOptions(host);
  return `${formatTokens(wall, 'MMM', options)} – ${formatTokens(addUnits(wall, 2, 'month'), 'MMM', options)}`;
}

function getQuarterLabel(
  host: DateTimePickerHost,
  quarter: number,
  wall: number,
): string {
  const custom = host.quarterLabelFormatter?.(quarter, wall);
  if (custom !== undefined) return custom;
  if (host.quarterLabelFormat === 'months') return getQuarterMonths(host, wall);
  if (host.quarterLabelFormat !== 'long') return `Q${quarter}`;
  const ordinal = ORDINALS[quarter - 1]!;
  return host.getUi('quarterName', `${ordinal} quarter`, { quarter, ordinal });
}

function getQuarterCells(host: DateTimePickerHost): PeriodCell[] {
  const p = wallParts(host.cursor);
  const fs = host.fiscalYearStartMonth;
  const startYear = p.month >= fs ? p.year : p.year - 1;
  return [0, 1, 2, 3].map((i) => {
    const m0 = fs - 1 + i * 3;
    const wall = getFirstDay(startYear + Math.floor(m0 / 12), (m0 % 12) + 1);
    return { wall, label: getQuarterLabel(host, i + 1, wall) };
  });
}

/** The years of the window; none before year 1 or after 9999. */
function getYearCells(host: DateTimePickerHost): PeriodCell[] {
  const page = handleYearPage(host, wallParts(host.cursor).year);
  return Array.from({ length: page.count }, (_, i) => ({
    year: page.start + i,
    outside: page.padded && (i === 0 || i === page.count - 1),
  }))
    .filter(
      ({ year, outside }) =>
        year >= 1 &&
        year <= 9999 &&
        !(outside && host.showAdjacentYears === false),
    )
    .map(({ year, outside }) => ({
      wall: getFirstDay(year, 1),
      label: String(year),
      outside,
    }));
}

function getDecadeCells(host: DateTimePickerHost): PeriodCell[] {
  const century = Math.floor(wallParts(host.cursor).year / 100) * 100;
  const label = (year: number) =>
    host.decadeLabelFormatter?.(year) ??
    (host.decadeLabelFormat === 'range' ? `${year}-${year + 9}` : `${year}s`);
  return Array.from({ length: 12 }, (_, i) => ({
    year: century - 10 + i * 10,
    outside: i === 0 || i === 11,
  }))
    .filter(({ year }) => year >= 0 && year <= 9999)
    .map(({ year, outside }) => ({
      wall: getFirstDay(year, 1),
      label: label(year),
      outside,
    }));
}

/** The cells of the month, quarter, year or decade view. */
export function handleCells(host: DateTimePickerHost): PeriodCell[] {
  if (host.view === 'month') {
    const { year } = wallParts(host.cursor);
    return monthNames(getFormatLocale(host), host.monthFormat).map(
      (label, i) => ({
        wall: getFirstDay(year, i + 1),
        label,
      }),
    );
  }
  if (host.view === 'quarter') return getQuarterCells(host);
  if (host.view === 'year') return getYearCells(host);
  return host.view === 'decade' ? getDecadeCells(host) : [];
}
