import type { WarDateTimePicker } from './war-date-time-picker.js';
import { clockText } from './time-rules.js';
import { TimeRangeValidity } from './time-range-validity.js';


/** Value writes and change dispatch of the time range controller. */
export class TimeRangeChanges extends TimeRangeValidity {
  // ---- events from the pickers ----

  protected silently(run: () => void): void {
    const was = this.syncing;
    this.syncing = true;
    try {
      run();
    } finally {
      this.syncing = was;
    }
  }


  protected put(picker: WarDateTimePicker, m: number | null): void {
    this.silently(() => {
      if (m === null) picker.clear({ silent: true });
      else picker.setValue(`${clockText(m)}:00`, { silent: true });
    });
  }


  protected pushValues(): void {
    this.startPicker.timeSelections = this.values.map(clockText);
    this.startPicker.requestUpdate();
  }


  /** Swap handling for an end before the start when linked constraints are off. Returns true when handled. */
  protected reconcile(): boolean {
    if (this.start === null || this.end === null) return false;
    if (this.end >= this.start) return true;
    const behavior = this.options.swapBehavior ?? 'none';
    if (behavior === 'swap') {
      const original = this.getValue();
      [this.start, this.end] = [this.end, this.start];
      this.put(this.startPicker, this.start);
      this.put(this.endPicker!, this.end);
      this.dispatch('range-swap', { original, corrected: this.getValue() });
      this.say('swap', {
        start: clockText(this.start),
        end: clockText(this.end),
      });
      return true;
    }
    if (behavior === 'overnight') {
      if (this.options.allowOvernight) return true;
      console.warn(
        'WarTimePickerRange: swapBehavior "overnight" needs allowOvernight; using "invalid".',
      );
      return false;
    }
    return behavior === 'none';
  }


  protected emitChange(source: 'user' | 'api', part?: 'start' | 'end'): void {
    const value = this.getValue();
    this.endPicker?.requestUpdate();
    this.dispatch('range-change', { value, source });
    if (part) this.dispatch(`${part}-change`, { value: value[part], source });
    if (this.start !== null && this.end !== null) {
      this.dispatch('range-commit', { value, source });
      this.say('complete', {
        start: value.start ?? '',
        end: value.end ?? '',
        duration: this.durationText(),
      });
    }
    this.dispatch('validity-change', { validity: this.validity() });
  }


  protected violation(reason: string, attempted: number): void {
    this.dispatch('constraint-violation', {
      reason,
      attempted: clockText(attempted),
    });
    this.say('violation', { reason });
  }
}
