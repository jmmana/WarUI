import type { PivotDateLevel, PivotDateMember, WarPivotGridDateFormat } from './pivot-schema.js';

const formatPaddedNumber = (n: number) => String(n).padStart(2, '0');

/** Member key of a date period. */
export function getGroupKey(l: PivotDateLevel, m: PivotDateMember): string {
  return l === 'year'
    ? `${m.year}`
    : l === 'quarter'
      ? `${m.year}-Q${m.quarter}`
      : l === 'month'
        ? `${m.year}-${formatPaddedNumber(m.month)}`
        : l === 'week'
          ? `${m.year}-W${formatPaddedNumber(m.week)}`
          : `${m.year}-${formatPaddedNumber(m.month)}-${formatPaddedNumber(m.day)}`;
}

/** Sort value of a date period. */
export function getGroupSort(l: PivotDateLevel, m: PivotDateMember): number {
  return (
    m.year * 10000 +
    (l === 'quarter'
      ? m.quarter * 100
      : l === 'month'
        ? m.month * 100
        : l === 'week'
          ? m.week * 100
          : l === 'day'
            ? m.month * 100 + m.day
            : 0)
  );
}

/** Label of a date period: the key, or the formatted date when a format is set. */
export function getGroupLabel(
  l: PivotDateLevel,
  m: PivotDateMember,
  key: string,
  df: WarPivotGridDateFormat | undefined,
  locale: string | undefined,
): string {
  if (!df) return key;
  const when = new Date(
    Date.UTC(
      m.year,
      l === 'quarter' ? (m.quarter - 1) * 3 : m.month - 1,
      l === 'day' ? m.day : 1,
    ),
  );
  const opts: Intl.DateTimeFormatOptions = {
    ...(df.options ?? { dateStyle: df.preset ?? 'medium' }),
    timeZone: 'UTC',
  };
  try {
    return new Intl.DateTimeFormat(df.locale ?? locale, opts).format(when);
  } catch {
    return key;
  }
}
