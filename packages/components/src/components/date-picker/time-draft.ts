import type { TimeFieldController } from './time-field-controller.js';

/** The choice of `commitMode="confirm"` until Apply, Cancel or a click outside. */
export class TimeDraft {
  value: string | undefined;

  constructor(private readonly time: TimeFieldController) {
    time.host.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.value = undefined;
    });
  }

  get canApply(): boolean {
    return this.value !== undefined && !this.time.findProblem(this.value);
  }

  /** A choice made in the popup: the value, or the draft until Apply. */
  handleChange(chosen: string): boolean {
    const { host } = this.time;
    const value = this.time.compose(this.time.shiftGap(chosen));
    if (host.commitMode !== 'confirm' || !host.open) return host.commit(value);
    this.value = value;
    if (value === chosen || value.includes('/'))
      this.time.notice = value
        ? host.text('TimeChosen', { value: this.time.formatValue(value) })
        : '';
    host.requestUpdate();
    return true;
  }

  handleApply(): void {
    if (!this.canApply) return;
    const value = this.value!;
    const { host } = this.time;
    this.value = undefined;
    host.handleTimeEvent('apply', { value });
    host.commit(value);
    host.setUserOpen(false);
  }

  handleCancel(): void {
    this.value = undefined;
    this.time.host.handleTimeEvent('cancel');
    this.time.host.setUserOpen(false);
  }

  /** A popup closed by a click outside drops the draft, unless asked to keep it. */
  handleClosed(): void {
    const { host } = this.time;
    if (host.open || this.value === undefined) return;
    const keep = host.outsideClick === 'apply' && this.canApply;
    const value = this.value;
    this.value = undefined;
    if (keep) host.commit(value);
    host.requestUpdate();
  }
}
