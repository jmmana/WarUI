import { formatRelativeTime } from './formatters.js';

type Step = readonly [Intl.RelativeTimeFormatUnit, number, number];

/** Each unit, the seconds it lasts and how many of it make the next one. */
const STEPS: readonly Step[] = [
  ['second', 1, 60],
  ['minute', 60, 60],
  ['hour', 3600, 24],
  ['day', 86_400, 7],
  ['week', 604_800, 5],
  ['month', 2_629_746, 12],
  ['year', 31_556_952, Infinity],
];

/**
 * Says how far a date is from `now` ("3 minutes ago", "in 2 days"), choosing
 * the largest unit that keeps a whole number; "" if either date is invalid.
 */
export function formatTimeDistance(
  value: Date | number,
  locale: string,
  options: Intl.RelativeTimeFormatOptions & { now?: Date | number } = {},
): string {
  const { now = Date.now(), ...format } = options;
  const seconds = (Number(value) - Number(now)) / 1000;
  if (!Number.isFinite(seconds)) return '';
  const [unit, length] = STEPS.find(
    ([, length, next]) => Math.round(Math.abs(seconds) / length) < next,
  )!;
  // `|| 0` turns -0, which reads "ago", into 0.
  const amount = Math.round(seconds / length) || 0;
  return formatRelativeTime(amount, unit, locale, {
    numeric: 'auto',
    ...format,
  });
}
