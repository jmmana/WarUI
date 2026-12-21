import { DAY, formatRangeDuration, type WarTimePickerRangeValidity, getMinutesOption } from './time-range-types.js';
import { minutesOfText } from './time-rules.js';
import { TimeRangeRules } from './time-range-rules.js';


/** Constraint application and validity of the time range controller. */
export class TimeRangeValidity extends TimeRangeRules {
  /** Re-applies the rules to the pickers. Call after changing `options`. */
  applyConstraints(): void {
    const own =
      (which: 'start' | 'end') => (_u: unknown, _v: number, date: Date) => {
        const m = date.getUTCHours() * 60 + date.getUTCMinutes();
        if (!this.isRange) return this.multiProblem(m) !== undefined;
        return (
          (which === 'start' ? this.startProblem(m) : this.endProblem(m)) !==
          undefined
        );
      };
    this.startPicker.isTimeDisabled = own('start');
    this.startPicker.requestUpdate();
    if (this.endPicker) {
      this.endPicker.isTimeDisabled = own('end');
      if (this.options.showOptionDuration)
        this.endPicker.renderSlot = (ctx) => {
          const m = ctx.hour * 60 + ctx.minute;
          if (this.start === null) return ctx.time;
          const overnight = !!this.options.allowOvernight && m < this.start;
          const d = overnight ? DAY - this.start + m : m - this.start;
          return d < 0
            ? ctx.time
            : `${ctx.time} (${formatRangeDuration(d, this.options.durationFormat, this.options.locale, this.options.decimalPrecision)})`;
        };
      if (this.options.highlightRange)
        this.endPicker.slotRange = (time) =>
          this.markOf(minutesOfText(time) ?? -1);
      this.endPicker.requestUpdate();
    }
    if (!this.isRange) {
      this.startPicker.timeMultiple = true;
      this.startPicker.slotRange = undefined;
    }
  }


  // ---- validity and forms ----

  /** The validity flags of the range. */
  validity(): WarTimePickerRangeValidity {
    const required = !!this.options.required;
    const startMissing = required && this.start === null;
    const endMissing = required && this.end === null && this.isRange;
    let isBelowMinDuration = false;
    let isAboveMaxDuration = false;
    let isOutOfBounds = false;
    const duration = this.getDuration();
    if (duration !== null) {
      const min = getMinutesOption(this.options.minDuration);
      const max = getMinutesOption(this.options.maxDuration);
      isBelowMinDuration = min !== undefined && duration < min;
      isAboveMaxDuration = max !== undefined && duration > max;
    }
    if (this.start !== null && !this.insideWindow(this.start, 'start'))
      isOutOfBounds = true;
    if (this.end !== null && !this.insideWindow(this.end, 'end'))
      isOutOfBounds = true;
    const badOrder =
      this.start !== null &&
      this.end !== null &&
      this.end < this.start &&
      !this.options.allowOvernight &&
      this.options.swapBehavior === 'invalid';
    this.custom =
      this.options.validate?.(this.getValue()) ??
      (badOrder ? this.msg('violation', { reason: 'endBeforeStart' }) : null);
    const custom = this.custom !== null;
    return {
      startMissing,
      endMissing,
      belowMinDuration: isBelowMinDuration,
      aboveMaxDuration: isAboveMaxDuration,
      outOfBounds: isOutOfBounds,
      custom,
      valid: !(
        startMissing ||
        endMissing ||
        isBelowMinDuration ||
        isAboveMaxDuration ||
        isOutOfBounds ||
        custom
      ),
    };
  }
}
