import type { ReactiveController, TemplateResult } from 'lit';
import { formatIsoDay } from './time-today.js';
import {
  formatJoinedValue,
  getValueDay,
  getValueSeconds,
} from './time-clock.js';
import { getTimeRefusal } from './time-limits.js';
import { handleNow } from './time-now.js';
import { TimeInput } from './time-input.js';
import { renderTimePanel } from './time-panel-view.js';
import { TimeSlots } from './time-slots.js';
import { formatClock, formatShownValue, parseTypedValue } from './time-text.js';
import type { DateFieldProblem } from '../../date-fields/field-types.js';
import type { WarDatePicker } from './war-date-picker.js';

/** Values, limits and events of the time modes. */
export class TimeFieldController implements ReactiveController {
  readonly slots: TimeSlots;
  readonly input: TimeInput;
  /** What the live region says after the picker moved a time itself. */
  notice = '';

  constructor(readonly host: WarDatePicker) {
    this.slots = new TimeSlots(host);
    this.input = new TimeInput(host);
  }

  hostUpdate(): void {
    this.slots.reset();
  }

  hostUpdated(): void {
    this.input.handleRendered();
  }

  get example(): string {
    return formatJoinedValue(
      this.host.mode === 'datetime' ? formatIsoDay(new Date()) : '',
      52_200,
      this.host.showSeconds,
    );
  }

  formatValue(value: string): string {
    return formatShownValue(this.host, value);
  }

  formatHint(): string {
    const clock = formatClock(this.host, 0)
      .replace(/\d+/, 'HH')
      .replace(/:\d\d/, ':mm')
      .replace(/:\d\d/, ':ss');
    const hint = clock.replace(/\s\D+$/, ' a');
    return this.host.mode === 'datetime'
      ? `${formatShownValue(this.host, '') || 'yyyy-mm-dd'} ${hint}`
      : hint;
  }

  parseValue(text: string): string | undefined {
    const value = parseTypedValue(this.host, text);
    if (value === undefined) this.handleRefusal('parse');
    return value;
  }

  findProblem(value: string): DateFieldProblem | undefined {
    const host = this.host;
    const day = getValueDay(value);
    const seconds = getValueSeconds(value);
    const dated = host.mode === 'datetime';
    if (seconds === undefined || (dated && !day))
      return {
        flags: { badInput: true },
        message: host.text('BadTime', {
          example: this.formatValue(this.example),
        }),
      };
    const dayProblem = dated ? host.findDayProblem(day) : undefined;
    if (dayProblem) return dayProblem;
    const refusal = getTimeRefusal(host, dated ? day : '', seconds);
    if (!refusal) return undefined;
    if (refusal === 'disabled')
      return {
        flags: { customError: true },
        message: host.disabledReason || host.text('Unavailable'),
      };
    return {
      flags:
        refusal === 'minTime'
          ? { rangeUnderflow: true }
          : { rangeOverflow: true },
      message: host.text('TimeOutside', {
        min: host.minTime || '00:00',
        max: host.maxTime || '23:59',
      }),
    };
  }

  handleRefusal(reason: string): void {
    this.host.handleTimeEvent('invalid', { reason });
  }

  /** Says which part changed, and why the new value cannot be accepted. */
  handleCommit(previous: string): void {
    const { host } = this;
    const value = host.value;
    if (
      host.mode === 'datetime' &&
      getValueDay(value) !== getValueDay(previous)
    )
      host.handleTimeEvent('date-change', { value: getValueDay(value) });
    if (getValueSeconds(value) !== getValueSeconds(previous)) {
      const at = getValueSeconds(value);
      host.handleTimeEvent('time-change', {
        value:
          at === undefined ? '' : formatJoinedValue('', at, host.showSeconds),
      });
    }
    const seconds = getValueSeconds(value);
    const refusal =
      seconds === undefined
        ? undefined
        : getTimeRefusal(host, getValueDay(value), seconds);
    if (refusal) this.handleRefusal(refusal);
  }

  /** A time chosen in a column; a date-time without a day takes today. */
  handleTimePick(seconds: number): void {
    const { host } = this;
    const day =
      host.mode === 'datetime'
        ? getValueDay(host.value) || formatIsoDay(host.getNow?.() ?? new Date())
        : '';
    this.notice = '';
    host.commit(formatJoinedValue(day, seconds, host.showSeconds));
  }

  /** A new day: `timeRetention` decides the time. */
  handleDayPick(day: string): void {
    const { host } = this;
    if (host.mode === 'time' || !host.isEditable) return;
    const before = getValueSeconds(host.value);
    const wanted = before ?? getValueSeconds(host.defaultTime) ?? 0;
    const policy = host.timeRetention;
    let next: number | undefined = wanted;
    if (before !== undefined && policy === 'reset')
      next = getValueSeconds(host.defaultTime) ?? 0;
    else if (before !== undefined && policy === 'clear') next = undefined;
    else if (policy === 'clamp' && !this.slots.isFree(day, wanted))
      next = this.slots.getNearest(day, wanted);
    this.notice = '';
    const adjusted = policy === 'clamp' && next !== wanted;
    if (adjusted) this.notice = this.getAdjustedNotice(next);
    const from = formatJoinedValue(day, wanted, host.showSeconds);
    const value = formatJoinedValue(day, next, host.showSeconds);
    if (host.commit(value) && adjusted)
      host.handleTimeEvent('time-adjusted', { from, to: value });
  }

  private getAdjustedNotice(seconds: number | undefined): string {
    return seconds === undefined
      ? this.host.text('Unavailable')
      : this.host.text('TimeAdjusted', {
          time: formatClock(this.host, seconds),
        });
  }

  handleNowClick(): void {
    handleNow(this);
  }

  renderPanel(): TemplateResult {
    return renderTimePanel(this);
  }
}
