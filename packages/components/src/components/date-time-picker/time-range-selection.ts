import { type WarTimePickerRangeResult, parseRangeMinutes } from './time-range-types.js';
import { TimeRangeForm } from './time-range-form.js';


/** Multiple-time selection edits of the time range controller. */
export class TimeRangeSelection extends TimeRangeForm {
  // ---- programmatic API ----

  protected fail<T>(error: string): WarTimePickerRangeResult<T> {
    return { ok: false, error };
  }


  // ---- multiple mode ----

  /** Adds a time (or removes it when already chosen, unless duplicates are allowed). */
  addTime(time: string): WarTimePickerRangeResult<string[]> {
    if (this.isRange) return this.fail('modeMismatch');
    const m = parseRangeMinutes(time);
    if (m === null) return this.fail('invalidTime');
    if (this.values.includes(m) && !this.options.allowDuplicates)
      return this.removeTime(time);
    const problem = this.multiProblem(m);
    if (problem) {
      this.violation(problem, m);
      return this.fail(problem);
    }
    this.values.push(m);
    if (this.options.sortValues) this.values.sort((a, b) => a - b);
    return this.changed();
  }


  removeTime(time: string): WarTimePickerRangeResult<string[]> {
    if (this.isRange) return this.fail('modeMismatch');
    const m = parseRangeMinutes(time);
    const at = m === null ? -1 : this.values.indexOf(m);
    if (at < 0) return this.fail('notSelected');
    this.values.splice(at, 1);
    return this.changed();
  }


  protected changed(): WarTimePickerRangeResult<string[]> {
    this.pushValues();
    this.applyConstraints();
    const values = this.getValues();
    this.dispatch('values-change', { values, source: 'api' });
    this.say('count', { count: String(values.length) });
    this.touched = true;
    return { ok: true, value: values };
  }
}
