/** A plain date as UTC milliseconds, for the date arithmetic. */

/** UTC midnight of a date; also right for years below 100. */
export function wallOfParts(year: number, month: number, day: number): number {
  const date = new Date(Date.UTC(2000, 0, 1));
  date.setUTCFullYear(year, month - 1, day);
  return date.getTime();
}
