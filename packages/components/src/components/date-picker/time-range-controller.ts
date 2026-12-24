import type { TemplateResult } from 'lit';
import { getValueDay } from './time-clock.js';
import { TimeFieldController } from './time-field-controller.js';
import { getComposedRange } from './time-range-compose.js';
import {
  getDuration,
  getRangeEnds,
  getShiftedDay,
  isRangeValid,
  getJoinedRange,
} from './time-range-rules.js';
import { renderRange } from './time-range-view.js';
import { handleBlockedReset } from './time-range-blocked.js';
import type { DateFieldProblem } from '../../date-fields/field-types.js';
import type { WarDatePicker } from './war-date-picker.js';

/** The time modes with `selectionMode="range"`: two ends, one edited at a time. */
export class RangeTimeController extends TimeFieldController {
  /** What `rangeStart` and `rangeEnd` last said, to see the page writing them. */
  private seen: [string?, string?] = [];
  private isCleared = false;

  constructor(host: WarDatePicker) {
    super(host);
    this.slots.isAllowed = (day, seconds) => this.isEndAllowed(day, seconds);
  }

  get isRange(): boolean {
    return this.host.selectionMode === 'range';
  }

  get endpoint(): 'start' | 'end' {
    return this.host.activeEndpoint ?? 'start';
  }

  /** The active end of a value. */
  private getEnd(value: string): string {
    return getRangeEnds(value)[this.endpoint === 'start' ? 0 : 1];
  }

  override get committed(): string {
    return this.isRange ? this.getEnd(this.host.value) : this.host.value;
  }

  override get current(): string {
    const value = this.draft.value ?? this.host.value;
    return this.isRange ? this.getEnd(value) : value;
  }

  private isEndAllowed(day: string, seconds: number): boolean {
    if (!this.isRange || this.endpoint === 'start') return true;
    const [start] = getRangeEnds(this.draft.value ?? this.host.value);
    if (!start) return true;
    const time = new Date(seconds * 1000).toISOString().slice(11, 19);
    let end = day ? `${day}T${time}` : time;
    // Overnight, an earlier time of the first day is one of the next.
    if (day && this.host.allowOvernight && day === getValueDay(start))
      if (end < start.padEnd(19, ':00'))
        end = `${getShiftedDay(getValueDay(end), 1)}${end.slice(10)}`;
    return isRangeValid(this.host, start, end);
  }

  override compose(chosen: string): string {
    if (!this.isRange) return chosen;
    const before = this.draft.value ?? this.host.value;
    const found = getComposedRange(this.host, before, this.endpoint, chosen);
    this.isCleared = found.cleared;
    return found.value;
  }

  /** The popup edits the other end. */
  handleEndpoint(endpoint: 'start' | 'end'): void {
    if (endpoint === this.endpoint) return;
    this.host.activeEndpoint = endpoint;
    this.host['emit']('endpoint-change', { endpoint });
    this.host.requestUpdate();
  }

  override handleDayPick(day: string): void {
    super.handleDayPick(day);
    // Two clicks on two days set both ends.
    if (this.isRange && this.endpoint === 'start') this.handleEndpoint('end');
  }

  /** A drag in progress goes with the element. */
  hostDisconnected(): void {
    this.input.handleDisconnect();
  }

  override hostUpdate(): void {
    handleBlockedReset(this.host);
    super.hostUpdate();
    if (this.isRange) this.handleEnds();
  }

  /** `value`, `{start, end}` and `rangeStart` with `rangeEnd` say one range. */
  private handleEnds(): void {
    const { host, seen } = this;
    const given = host.value as unknown;
    // Frameworks say empty with null.
    if (given === null || given === undefined) host.value = '';
    else if (typeof given === 'object') {
      const { start, end } = given as { start?: string; end?: string };
      host.value = getJoinedRange(start ?? '', end ?? '');
    } else if (host.rangeStart !== seen[0] || host.rangeEnd !== seen[1])
      host.value = getJoinedRange(host.rangeStart ?? '', host.rangeEnd ?? '');
    const [start, end] = getRangeEnds(host.value);
    host.rangeStart = seen[0] = start;
    host.rangeEnd = seen[1] = end;
  }

  override renderSegments(invalid: boolean): TemplateResult | undefined {
    return this.isRange ? undefined : super.renderSegments(invalid);
  }

  override formatValue(value: string): string {
    if (!value?.includes('/')) return super.formatValue(value ?? '');
    return getRangeEnds(value)
      .map((end) => (end ? super.formatValue(end) : '…'))
      .join(' – ');
  }

  override formatHint(): string {
    const hint = super.formatHint();
    return this.isRange ? `${hint} – ${hint}` : hint;
  }

  /** `09:00 – 17:30`, or the ISO `09:00/17:30`; one time is the start. */
  override parseValue(text: string): string | undefined {
    if (!this.isRange) return super.parseValue(text);
    const parts = /^[\dT:.-]+\/[\dT:.-]*$/.test(text)
      ? text.split('/')
      : text.split(/\s*[–—]\s*|\s+-\s+/);
    if (parts.length > 2) return undefined;
    const ends = parts.map((part) =>
      part.trim() && part.trim() !== '…' ? super.parseValue(part.trim()) : '',
    );
    if (ends.includes(undefined)) return undefined;
    return getJoinedRange(ends[0]!, ends[1] ?? '');
  }

  override findProblem(value: string): DateFieldProblem | undefined {
    if (!this.isRange) return super.findProblem(value);
    const [start, end] = getRangeEnds(value);
    for (const part of [start, end]) {
      const problem = part ? super.findProblem(part) : undefined;
      if (problem) return problem;
    }
    if (!start || !end)
      return this.host.required
        ? {
            flags: { valueMissing: true },
            message: this.host.text('RangeInvalid'),
          }
        : undefined;
    return isRangeValid(this.host, start, end)
      ? undefined
      : {
          flags: { customError: true },
          message: this.host.text('RangeInvalid'),
        };
  }

  override handleCommit(previous: string): void {
    if (!this.isRange) return super.handleCommit(previous);
    const { host } = this;
    const [start, end] = getRangeEnds(host.value);
    this.notice = this.isCleared
      ? host.text('EndCleared')
      : host.value
        ? host.text('TimeChosen', { value: this.formatValue(host.value) })
        : '';
    this.isCleared = false;
    if (this.adjusted) host['emit']('time-adjusted', this.adjusted);
    this.adjusted = undefined;
    const duration = end ? getDuration(host, start, end) : undefined;
    host['emit']('range-change', { start, end, duration });
  }

  override renderPanel(): TemplateResult {
    const panel = super.renderPanel();
    return this.isRange ? renderRange(this, panel) : panel;
  }
}
