import { devWarn } from '../../base/dev-warn.js';
import { getStepValues, getTimeRefusal } from './time-limits.js';
import type { WarDatePicker } from './war-date-picker.js';

/** The hours, minutes and seconds of the columns, and which times are free. */
export class TimeSlots {
  private memo = new Map<string, boolean>();
  /** A further rule, such as what the start of a range leaves to its end. */
  isAllowed: ((day: string, seconds: number) => boolean) | undefined;

  constructor(private readonly host: WarDatePicker) {}

  reset(): void {
    this.memo.clear();
  }

  getHours(): number[] {
    return getStepValues(this.host.hourStep, 24);
  }

  /** Whether minutes are offered; seconds cannot be shown without them. */
  hasMinutes(): boolean {
    const { showMinutes, showSeconds } = this.host;
    if (showMinutes !== false) return true;
    if (showSeconds)
      devWarn('war-date-picker', 'showSeconds keeps the minutes shown');
    return !!showSeconds;
  }

  getMinutes(): number[] {
    return this.hasMinutes() ? getStepValues(this.host.minuteStep, 60) : [0];
  }

  getSeconds(): number[] {
    return this.host.showSeconds
      ? getStepValues(this.host.secondStep, 60)
      : [0];
  }

  isFree(day: string, seconds: number): boolean {
    const key = `${day}/${seconds}`;
    let free = this.memo.get(key);
    if (free === undefined) {
      free =
        getTimeRefusal(this.host, day, seconds) === undefined &&
        (this.isAllowed?.(day, seconds) ?? true);
      this.memo.set(key, free);
    }
    return free;
  }

  /** The first free time of an hour (and of a minute), preferring the wanted minute and second. */
  getFreeInHour(
    day: string,
    hour: number,
    minute?: number,
    second?: number,
  ): number | undefined {
    const minutes =
      minute === undefined ? this.getMinutes() : [minute, ...this.getMinutes()];
    const seconds =
      second === undefined ? this.getSeconds() : [second, ...this.getSeconds()];
    for (const m of minutes)
      for (const s of seconds) {
        const at = hour * 3600 + m * 60 + (this.host.showSeconds ? s : 0);
        if (this.isFree(day, at)) return at;
      }
    return undefined;
  }

  /** Every free time on the step, in order. */
  getFreeTimes(day: string): number[] {
    const times: number[] = [];
    for (const h of this.getHours())
      for (const m of this.getMinutes())
        for (const s of this.getSeconds()) {
          const at = h * 3600 + m * 60 + s;
          if (this.isFree(day, at)) times.push(at);
        }
    return times;
  }

  getNearest(day: string, seconds: number): number | undefined {
    let best: number | undefined;
    for (const at of this.getFreeTimes(day))
      if (
        best === undefined ||
        Math.abs(at - seconds) < Math.abs(best - seconds)
      )
        best = at;
    return best;
  }
}
