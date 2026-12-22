/** What the analog face is told about its clock. */
import type { ClockReading } from './clock-time.js';
import type { WarClock } from './war-clock.js';

/** Options of the analog face; `resumes` restarts a sweeping hand in step. */
export function getFaceOptions(
  host: WarClock,
  reading: ClockReading | undefined,
  locale: string,
  resumes: number,
) {
  const isSweeping =
    host.secondHand === 'smooth' &&
    !host.paused &&
    (host.value === null || host.value === '');
  return {
    numerals: host.numerals,
    ticks: host.ticks,
    showSeconds: host.showSeconds,
    locale,
    sweepKey: isSweeping
      ? `${resumes}:${host.clockOffset}:${reading?.zone}`
      : undefined,
  };
}
