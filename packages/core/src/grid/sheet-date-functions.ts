import { isSheetError } from './sheet-errors.js';
import {
  first,
  toNumber,
  type FunctionRegistry,
  type Scalar,
  type SheetArg,
} from './sheet-functions.js';

const EPOCH = Date.UTC(1899, 11, 30);
const DAY = 86_400_000;

/** Serial day number (1900 system, 1 = 1900-01-01) for a UTC date. */
export function toSerial(date: Date): number {
  return (
    (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) -
      EPOCH) /
    DAY
  );
}
export function fromSerial(serial: number): Date {
  return new Date(EPOCH + Math.floor(serial) * DAY);
}

const num = (arg: SheetArg | undefined): number => {
  const v = first(arg);
  const n =
    typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
      ? toSerial(new Date(v + 'T00:00:00Z'))
      : toNumber(v);
  if (isSheetError(n)) throw n;
  return n;
};

function addMonths(serial: number, months: number): number {
  const d = fromSerial(serial);
  const day = d.getUTCDate();
  const target = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1),
  );
  const last = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  target.setUTCDate(Math.min(day, last));
  return toSerial(target);
}

/** Registers DATE, YEAR, MONTH, DAY, WEEKDAY, EDATE, EOMONTH, DAYS, TODAY and NOW. TODAY and NOW are volatile. */
export function registerDateFunctions(registry: FunctionRegistry): void {
  const reg = (
    name: string,
    minArgs: number,
    maxArgs: number | undefined,
    summary: string,
    impl: (args: readonly SheetArg[], now: Date) => Scalar,
    volatile = false,
  ) =>
    registry.register({
      name,
      minArgs,
      maxArgs,
      summary,
      volatile,
      impl: (args, ctx) => impl(args, ctx.now),
    });
  reg(
    'DATE',
    3,
    3,
    'Serial number of a year, month and day; months and days may overflow.',
    ([y, m, d]) => toSerial(new Date(Date.UTC(num(y), num(m) - 1, num(d)))),
  );
  reg('YEAR', 1, 1, 'Year of a serial date.', ([a]) =>
    fromSerial(num(a)).getUTCFullYear(),
  );
  reg(
    'MONTH',
    1,
    1,
    'Month 1-12.',
    ([a]) => fromSerial(num(a)).getUTCMonth() + 1,
  );
  reg('DAY', 1, 1, 'Day of the month.', ([a]) =>
    fromSerial(num(a)).getUTCDate(),
  );
  reg(
    'WEEKDAY',
    1,
    2,
    'Day of the week; 1 = Sunday (type 1) or 1 = Monday (type 2).',
    ([a, t]) => {
      const w = fromSerial(num(a)).getUTCDay();
      return t !== undefined && num(t) === 2 ? ((w + 6) % 7) + 1 : w + 1;
    },
  );
  reg(
    'EDATE',
    2,
    2,
    'Same day, some months later; clamps to the month end.',
    ([a, m]) => addMonths(Math.floor(num(a)), Math.trunc(num(m))),
  );
  reg(
    'EOMONTH',
    2,
    2,
    'Last day of the month, some months later.',
    ([a, m]) => {
      const d = fromSerial(addMonths(Math.floor(num(a)), Math.trunc(num(m))));
      return toSerial(
        new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)),
      );
    },
  );
  reg(
    'DAYS',
    2,
    2,
    'Days between two dates (end, start).',
    ([e, s]) => Math.floor(num(e)) - Math.floor(num(s)),
  );
  reg(
    'TODAY',
    0,
    0,
    'Today as a serial date. Volatile.',
    (_a, now) => toSerial(now),
    true,
  );
  reg(
    'NOW',
    0,
    0,
    'Now as a serial date with time. Volatile.',
    (_a, now) =>
      toSerial(now) +
      (now.getUTCHours() * 3600 +
        now.getUTCMinutes() * 60 +
        now.getUTCSeconds()) /
        86400,
    true,
  );
}

/** Display text of a serial date. */
export function formatSerial(serial: number): string {
  return fromSerial(serial).toISOString().slice(0, 10);
}
