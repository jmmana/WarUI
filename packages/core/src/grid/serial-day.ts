/** Serial day numbers and dates, without the date functions of formulas. */
const EPOCH = Date.UTC(1899, 11, 30);
const DAY = 86_400_000;

/** Serial day number (1900 system, 1 = 1900-01-01) for a UTC date. */
export function computeSerialDay(date: Date): number {
  return (
    (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) -
      EPOCH) /
    DAY
  );
}
/** The UTC date of a serial day number; the time of day is dropped. */
export function createSerialDate(serial: number): Date {
  return new Date(EPOCH + Math.floor(serial) * DAY);
}
