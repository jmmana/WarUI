import type { DateTimeConfig } from '@warlockcode/warui-core/datetime/model';
import {
  fiscalYearOf,
  quarterOf,
} from '@warlockcode/warui-core/datetime/period';
import { getDateFormatConfig } from './date-time-picker-value-format.js';
import { getWeekFormatConfig } from './range-format.js';

/** The fiscal settings a quarter is named with. */
export interface PeriodNaming {
  fiscalStart: number;
  yearLabel: 'start' | 'end';
}

type Kind = 'month' | 'quarter' | 'year';

const getIsoDay = (year: number, month: number, day = 1): string => {
  const at = new Date(Date.UTC(2000, month - 1, day));
  at.setUTCFullYear(year, month - 1, day);
  return at.toISOString().slice(0, 10);
};

/** The first day `YYYY-Qn` names, or the text itself when it names none. */
function parseQuarter(text: string, naming: PeriodNaming): string {
  const match = /^(\d{4})-Q([1-4])$/.exec(text);
  if (!match) return text;
  const { fiscalStart, yearLabel } = naming;
  const isEndNamed = yearLabel === 'end' && fiscalStart > 1;
  const year = Number(match[1]) - (isEndNamed ? 1 : 0);
  const month0 = fiscalStart - 1 + (Number(match[2]) - 1) * 3;
  return getIsoDay(year + Math.floor(month0 / 12), (month0 % 12) + 1);
}

/** `YYYY-MM`, `YYYY-Qn` or `YYYY` as the first day of that period. */
function parseText(kind: Kind, text: string, naming: PeriodNaming): string {
  if (kind === 'quarter') return parseQuarter(text, naming);
  if (kind === 'month')
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(text) ? `${text}-01` : text;
  return /^\d{4}$/.test(text) ? `${text}-01-01` : text;
}

/**
 * Reads a month, quarter or year: its text, `{ quarter }`, or a day (also
 * `start`) written in the format given after the colon.
 */
function parsePeriod(
  kind: Kind,
  raw: unknown,
  format: string,
  naming: PeriodNaming,
): unknown {
  const parts =
    typeof raw === 'object' && raw && !(raw instanceof Date)
      ? (raw as { quarter?: unknown; start?: unknown })
      : undefined;
  const given = parts ? (parts.quarter ?? parts.start ?? raw) : raw;
  const isYear = kind === 'year' && typeof given === 'number';
  const value = isYear && given >= 1000 && given <= 9999 ? `${given}` : given;
  if (typeof value === 'string') {
    const day = parseText(kind, value, naming);
    if (day !== value) return day;
  }
  return getDateFormatConfig(format).parseValue!(value);
}

/** The `{ quarter, start, end }` of the quarter that holds a day. */
function formatQuarter(
  wall: number,
  format: string,
  naming: PeriodNaming,
): unknown {
  const { fiscalStart, yearLabel } = naming;
  const { index, start } = quarterOf(wall, fiscalStart);
  const first = new Date(start);
  const year = fiscalYearOf(wall, fiscalStart, yearLabel);
  const month = first.getUTCMonth() + 1;
  const write = getDateFormatConfig(format).serializeValue!;
  return {
    quarter: `${year}-Q${index + 1}`,
    start: write(getIsoDay(first.getUTCFullYear(), month)),
    end: write(getIsoDay(first.getUTCFullYear(), month + 3, 0)),
  };
}

/** Writes the period that holds a day; without a format, a month or year is text. */
function formatPeriod(
  kind: Kind,
  value: unknown,
  format: string,
  naming: PeriodNaming,
): unknown {
  if (typeof value !== 'string') return value;
  const wall = Date.parse(value.slice(0, 10));
  if (Number.isNaN(wall)) return value;
  if (kind === 'quarter') return formatQuarter(wall, format || 'iso', naming);
  const size = kind === 'month' ? 7 : 4;
  if (!format) return value.slice(0, size);
  const month = kind === 'month' ? value.slice(5, 7) : '01';
  const first = `${value.slice(0, 4)}-${month}-01`;
  return getDateFormatConfig(format).serializeValue!(first);
}

/**
 * Gets the model settings of `value-format="<mode>[:<format>]"` in week, month,
 * quarter and year mode; undefined for any other `valueFormat`.
 */
export function getPeriodFormatConfig(
  mode: string,
  valueFormat: string | undefined,
  getWeekStart: () => number,
  getNaming: () => PeriodNaming,
): Partial<DateTimeConfig> | undefined {
  const [kind] = (valueFormat ?? '').split(':', 1);
  if (kind !== mode) return undefined;
  if (mode === 'week') return getWeekFormatConfig(valueFormat!, getWeekStart);
  if (mode !== 'month' && mode !== 'quarter' && mode !== 'year')
    return undefined;
  const format = valueFormat!.slice(mode.length + 1);
  return {
    valueType: 'iso',
    isoFormat: 'date',
    parseValue: (raw) => parsePeriod(mode, raw, format, getNaming()),
    serializeValue: (value) => formatPeriod(mode, value, format, getNaming()),
  };
}
