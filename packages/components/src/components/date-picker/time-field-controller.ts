import type { ReactiveController, TemplateResult } from 'lit';
import { formatIsoDay } from './time-today.js';
import { getClock, getWallText } from './time-zone.js';
import { parseDigits } from './time-digits.js';
import {
  formatJoinedValue,
  getValueDay,
  getValueSeconds,
} from './time-clock.js';
import { getTimeRefusal } from './time-limits.js';
import { TimeInput } from './time-input.js';
import { TimeSegments } from './time-segments.js';
import { getRoundedValue, isOnStep } from './time-steps.js';
import { handleNow } from './time-now.js';
import { renderTimePanel } from './time-panel-view.js';
import { handleDayPick } from './time-day.js';
import { handleSetTime } from './time-set.js';
import { getInstant, getShiftedValue } from './time-dst.js';
import { TimeDraft } from './time-draft.js';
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

  private readonly segments: TimeSegments;
  /** The choice not yet applied, with `commitMode="confirm"`. */
  readonly draft: TimeDraft;
  /** A move of the picker itself, sent with the events of its commit. */
  adjusted: { from: string; to: string } | undefined;
  /** The last value whose step was looked at. */
  checked: string | undefined;

  constructor(readonly host: WarDatePicker) {
    this.slots = new TimeSlots(host);
    this.input = new TimeInput(host, () => {
      this.notice = host.text('Unavailable');
      host.requestUpdate();
    });
    this.segments = new TimeSegments(host);
    this.draft = new TimeDraft(this);
  }

  /** The offset chosen for one repeated time. */
  private overlap: { value: string; side: 'earlier' | 'later' } | undefined;

  /** The offset meant for a repeated time. */
  getOverlap(value: string): 'earlier' | 'later' | undefined {
    return this.overlap?.value === value ? this.overlap.side : undefined;
  }

  /** The user picks one of the two offsets of the chosen time. */
  handleOverlap(side: 'earlier' | 'later'): void {
    const value = this.current;
    this.overlap = { value, side };
    this.host.handleTimeEvent('time-change', this.getTimeDetail(value));
    this.host.requestUpdate();
  }

  /** A time the zone skips, moved; the move is announced and sent as an event. */
  shiftGap(value: string): string {
    const moved = getShiftedValue(this.host, value);
    if (moved === value) return value;
    this.adjusted = { from: value, to: moved };
    this.notice = this.host.text('TimeAdjusted', {
      time: formatClock(this.host, getValueSeconds(moved)!),
    });
    return moved;
  }

  /** The time of a value, and with a `timeZone` the moment it names. */
  private getTimeDetail(value: string): { value: string; instant?: string } {
    const seconds = getValueSeconds(value);
    const time =
      seconds === undefined
        ? ''
        : formatJoinedValue('', seconds, this.host.showSeconds);
    const instant = getInstant(this.host, value, this.getOverlap(value));
    return instant ? { value: time, instant } : { value: time };
  }

  /** The draft while there is one, or else the value. */
  get current(): string {
    return this.draft.value ?? this.host.value;
  }

  /** `stepStrict` on a value set from code. */
  private handleStep(): void {
    const { host } = this;
    const value = host.value;
    if (value === this.checked) return;
    this.checked = value;
    const rounded = getRoundedValue(host, this.slots, value);
    const seconds = getValueSeconds(value);
    if (rounded !== undefined) {
      const day = getValueDay(value);
      host.commit(formatJoinedValue(day, rounded, host.showSeconds));
      this.handleRounded(rounded);
    } else if (
      host.stepStrict === 'reject' &&
      seconds !== undefined &&
      !isOnStep(host, seconds)
    )
      this.handleRefusal('step');
  }

  private handleRounded(seconds: number): void {
    const time = formatClock(this.host, seconds);
    this.notice = this.host.text('TimeRounded', { time });
    this.host.requestUpdate();
  }

  /** Whether a whole day is outside `minDateTime` and `maxDateTime`. */
  isDayOutside(date: string): boolean {
    const { host } = this;
    if (host.mode !== 'datetime') return false;
    const min = getWallText(host, host.minDateTime ?? '').slice(0, 10);
    const max = getWallText(host, host.maxDateTime ?? '').slice(0, 10);
    if ((min && date < min) || (max && date > max)) return true;
    if (date !== min && date !== max) return false;
    return this.slots.getFreeTimes(date).length === 0;
  }

  hostUpdate(): void {
    this.slots.reset();
    this.input.handleUpdate();
    this.handleDateObject();
  }

  /** A `Date` given as value keeps its day; time mode shows and changes the time only. */
  private handleDateObject(): void {
    const given = this.host.value as unknown;
    if (!(given instanceof Date)) return;
    const seconds =
      given.getHours() * 3600 + given.getMinutes() * 60 + given.getSeconds();
    this.host.value = Number.isNaN(seconds)
      ? ''
      : formatJoinedValue(formatIsoDay(given), seconds, this.host.showSeconds);
  }

  /** The spin buttons that replace the input while `segmentEditing` is on. */
  renderSegments(invalid: boolean): TemplateResult | undefined {
    return this.host.segmentEditing ? this.segments.render(invalid) : undefined;
  }

  hostUpdated(): void {
    // The popup says its language even when the page writes another one.
    const dialog = this.host.renderRoot.querySelector('dialog');
    if (dialog) dialog.lang = this.host.locale;
    this.input.handleRendered();
    this.handleStep();
    this.draft.handleClosed();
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
    const clock = parseDigits(formatClock(this.host, 0))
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
    if (value === undefined) {
      this.handleRefusal('parse');
      return value;
    }
    const rounded = getRoundedValue(this.host, this.slots, value);
    if (rounded === undefined) return this.shiftGap(value);
    queueMicrotask(() => this.handleRounded(rounded));
    return formatJoinedValue(
      getValueDay(value),
      rounded,
      this.host.showSeconds,
    );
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
    if (host.stepStrict === 'reject' && !isOnStep(host, seconds))
      return {
        flags: { stepMismatch: true },
        message: host.text('OffStep'),
      };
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

  /** Says what changed: a move or a refusal first, then the date and the time. */
  handleCommit(previous: string): void {
    const { host } = this;
    const value = host.value;
    const seconds = getValueSeconds(value);
    this.checked = value;
    if (this.adjusted?.to !== value || !host.timeZone)
      this.notice = value
        ? host.text('TimeChosen', { value: this.formatValue(value) })
        : '';
    if (this.adjusted) host.handleTimeEvent('time-adjusted', this.adjusted);
    this.adjusted = undefined;
    this.handleRefused(value, seconds);
    if (
      host.mode === 'datetime' &&
      getValueDay(value) !== getValueDay(previous)
    )
      host.handleTimeEvent('date-change', { value: getValueDay(value) });
    if (seconds !== getValueSeconds(previous))
      host.handleTimeEvent('time-change', this.getTimeDetail(value));
  }

  private handleRefused(value: string, seconds: number | undefined): void {
    const { host } = this;
    if (seconds === undefined) return;
    const refusal = getTimeRefusal(host, getValueDay(value), seconds);
    if (refusal) this.handleRefusal(refusal);
    else if (host.stepStrict === 'reject' && !isOnStep(host, seconds))
      this.handleRefusal('step');
  }

  /** A time chosen in a column; a date-time without a day takes today. */
  handleTimePick(seconds: number): void {
    const { host } = this;
    // Time mode keeps a day it was given; a date-time without one takes today.
    let day = getValueDay(this.current);
    if (!day && host.mode === 'datetime') day = formatIsoDay(getClock(host));
    this.draft.handleChange(formatJoinedValue(day, seconds, host.showSeconds));
  }

  handleDayPick(day: string): void {
    handleDayPick(this, day);
  }

  /** `setTime()`. */
  handleSetTime(text: string, silent?: boolean): void {
    handleSetTime(this, text, silent);
  }

  handleNowClick(): void {
    handleNow(this);
  }

  renderPanel(): TemplateResult {
    return renderTimePanel(this);
  }
}
