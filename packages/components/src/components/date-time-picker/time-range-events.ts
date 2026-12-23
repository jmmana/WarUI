import { parseRangeMinutes, getWrappedMinutes, getMinutesOption } from './time-range-types.js';
import { TimeRangeSelection } from './time-range-selection.js';


/** Picker event handlers of the time range controller. */
export class TimeRangeEvents extends TimeRangeSelection {
  protected readonly onToggle = (event: Event): void => {
    if (!this.isRange)
      this.addTime((event as CustomEvent<{ time: string }>).detail.time);
  };


  protected readonly onHover = (event: Event): void => {
    const m = parseRangeMinutes((event as CustomEvent<{ time: string }>).detail.time);
    if (this.options.highlightRange && this.end === null) this.preview(m);
  };

  /** Previews a range end while hovering or focusing an option. */
  preview(m: number | null): void {
    this.hover = m;
    this.endPicker?.requestUpdate();
  }


  protected readonly onStart = (): void => {
    if (this.syncing) return;
    if (!this.isRange) return;
    const m = this.startPicker.getTimeMinutes() ?? null;
    if (m !== null && this.startProblem(m)) {
      this.violation(this.startProblem(m)!, m);
      this.put(this.startPicker, this.start);
      return;
    }
    const before = this.start;
    this.start = m;
    this.touched = true;
    if (
      m !== null &&
      this.end === null &&
      this.options.defaultDuration !== undefined
    ) {
      const target = getWrappedMinutes(
        m + (getMinutesOption(this.options.defaultDuration) ?? 0),
      );
      if (this.endProblem(target, m) === undefined) {
        this.end = target;
        this.put(this.endPicker!, target);
      }
    } else if (m !== null && before !== null && this.end !== null) {
      if (this.options.preserveDurationOnStartChange) {
        const d = this.lastDuration ?? this.end - before;
        const target = getWrappedMinutes(m + d);
        if (this.endProblem(target, m) === undefined) {
          this.end = target;
          this.put(this.endPicker!, target);
        } else {
          this.end = null;
          this.put(this.endPicker!, null);
        }
      } else if (
        this.endProblem(this.end, m) !== undefined &&
        !this.reconcile()
      ) {
        this.end = null;
        this.put(this.endPicker!, null);
      }
    }
    this.emitChange('user', 'start');
    if (m !== null && this.end === null) this.endPicker?.focus();
  };


  protected readonly onEnd = (): void => {
    if (this.syncing || !this.isRange) return;
    const m = this.endPicker!.getTimeMinutes() ?? null;
    if (m !== null) {
      const problem = this.endProblem(m);
      if (problem) {
        this.violation(problem, m);
        this.put(this.endPicker!, this.end);
        return;
      }
    }
    this.end = m;
    this.touched = true;
    if (this.start !== null && this.end !== null) this.reconcile();
    if (this.start !== null && this.end !== null)
      this.lastDuration = this.getDuration() ?? undefined;
    this.emitChange('user', 'end');
  };
}
