/** Resolves a fiscal period to a [start, end) UTC range. fiscalYearStartMonth is 1-12 and the fiscal year is named for the calendar year it ends in. */
export function resolveGridFiscalRange(
  fiscalYear: number,
  period: 'year' | 'Q1' | 'Q2' | 'Q3' | 'Q4',
  fiscalYearStartMonth = 1,
): { start: Date; end: Date } {
  const startYear = fiscalYearStartMonth === 1 ? fiscalYear : fiscalYear - 1;
  const first = Date.UTC(startYear, fiscalYearStartMonth - 1, 1);
  const q = period === 'year' ? 0 : Number(period.slice(1)) - 1;
  const months = period === 'year' ? 12 : 3;
  const at = (offset: number) =>
    new Date(
      Date.UTC(
        new Date(first).getUTCFullYear(),
        new Date(first).getUTCMonth() + offset,
        1,
      ),
    );
  return { start: at(q * 3), end: at(q * 3 + months) };
}

/** Which fiscal quarter a date falls in. */
export function getGridFiscalPeriod(
  date: Date,
  fiscalYearStartMonth = 1,
): { year: number; quarter: number } {
  const m = date.getUTCMonth() + 1;
  const shifted = (m - fiscalYearStartMonth + 12) % 12;
  const year =
    fiscalYearStartMonth === 1 || m < fiscalYearStartMonth
      ? date.getUTCFullYear()
      : date.getUTCFullYear() + 1;
  return { year, quarter: Math.floor(shifted / 3) + 1 };
}
