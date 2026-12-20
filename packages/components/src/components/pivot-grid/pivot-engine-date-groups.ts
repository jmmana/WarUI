import type { PivotDateLevel, PivotDateMember, WarPivotGridDateFormat } from './pivot-schema.js';

const pad = (n: number) => String(n).padStart(2, '0');

/** Member key of a date period. */
export function groupKey(l: PivotDateLevel, m: PivotDateMember): string {
  return l === 'year'
    ? `${m.year}`
    : l === 'quarter'
      ? `${m.year}-Q${m.quarter}`
      : l === 'month'
        ? `${m.year}-${pad(m.month)}`
        : l === 'week'
          ? `${m.year}-W${pad(m.week)}`
          : `${m.year}-${pad(m.month)}-${pad(m.day)}`;
}

/** Sort value of a date period. */
export function groupSort(l: PivotDateLevel, m: PivotDateMember): number {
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
export function groupLabel(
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
