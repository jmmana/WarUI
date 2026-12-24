import { getPrecision } from './time-millis.js';
import { html, nothing, type TemplateResult } from 'lit';
import {
  SegmentEditor,
  type SegmentKind,
} from '@warlockcode/warui-core/datetime/segments';
import { dateFieldOrder } from '@warlockcode/warui-core/datetime/plain-date';
import {
  formatJoinedValue,
  getValueDay,
  getValueSeconds,
} from './time-clock.js';
import { formatDigits, parseDigits } from './time-digits.js';
import { getHourCycle, getPeriodLabels } from './time-text.js';
import { formatIsoDay } from './time-today.js';
import type { WarDatePicker } from './war-date-picker.js';

const HOURS = { h11: 'K', h12: 'h', h23: 'HH', h24: 'kk' } as const;
const NAMES: Partial<Record<SegmentKind, string>> = {
  year: 'Year',
  month: 'Month',
  day: 'Date',
  hour: 'Hours',
  minute: 'Minutes',
  second: 'Seconds',
  period: 'DayPeriod',
};
const STEPS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'];

/** The wall time of a value, on 1970-01-01 when it has no day. */
function getWall(value: string): number | null {
  const seconds = getValueSeconds(value);
  if (seconds === undefined) return null;
  return (
    Date.parse(`${getValueDay(value) || '1970-01-01'}T00:00:00Z`) +
    seconds * 1000
  );
}

function getPattern(host: WarDatePicker): string {
  const cycle = getHourCycle(host);
  const period = cycle === 'h11' || cycle === 'h12' ? ' a' : '';
  const time = `${HOURS[cycle]}:mm${host.showSeconds ? ':ss' : ''}${period}`;
  if (host.mode === 'time') return time;
  const names = { day: 'dd', month: 'MM', year: 'yyyy' };
  return `${dateFieldOrder(host.locale)
    .map((field) => names[field])
    .join('/')} ${time}`;
}

/** The typed field as spin buttons, one for each part, over the shared segment editor. */
export class TimeSegments {
  private editor: SegmentEditor | undefined;
  private pattern = '';
  private loaded: string | undefined;

  constructor(private readonly host: WarDatePicker) {}

  private getEditor(): SegmentEditor {
    const { host } = this;
    const pattern = getPattern(host);
    const options = {
      locale: host.locale,
      meridiemLabels: getPeriodLabels(host),
      minuteStep: host.minuteStep,
      secondStep: host.secondStep,
      reference: () => getWall(host.value) ?? 0,
    };
    if (!this.editor || this.pattern !== pattern) {
      this.pattern = pattern;
      this.editor = new SegmentEditor(pattern, options);
      this.loaded = undefined;
    } else this.editor.configure(options);
    if (this.loaded !== host.value) {
      this.loaded = host.value;
      this.editor.load(getWall(host.value));
    }
    return this.editor;
  }

  /** Commits the value once every part has one. */
  private handleCommit(): void {
    const { host } = this;
    const editor = this.editor!;
    if (!editor.complete) return;
    const {
      year,
      month,
      day,
      hour = 0,
      minute = 0,
      second = 0,
    } = editor.parts();
    const date =
      host.mode === 'datetime'
        ? formatIsoDay(new Date(year!, month! - 1, day))
        : getValueDay(host.value);
    const value = formatJoinedValue(
      date,
      hour * 3600 + minute * 60 + second,
      getPrecision(host),
    );
    this.loaded = value;
    host.commit(value);
  }

  /** Changes the parts for a key; false for a key the field does not use. */
  private handleEdit(editor: SegmentEditor, key: string): boolean {
    const { host } = this;
    if (key === 'ArrowLeft' || key === 'ArrowRight')
      editor.move(key === 'ArrowRight' ? 1 : -1);
    else if (key === 'Enter') this.handleCommit();
    else if (!host.isEditable || !host.editable) return false;
    else if (STEPS.includes(key)) {
      if (editor.step(key.endsWith('Up') ? 1 : -1, key.startsWith('Page')))
        this.handleCommit();
    } else if (key === 'Backspace' || key === 'Delete') {
      editor.backspace();
      if (editor.empty) host.commit('');
    } else if (key.length === 1) {
      if (editor.type(parseDigits(key)).advanced) this.handleCommit();
    } else return false;
    return true;
  }

  private handleKey(event: KeyboardEvent): void {
    const { host } = this;
    const editor = this.getEditor();
    // focus() drops the digits typed so far, so only when another part is meant.
    const index = Number(
      (event.currentTarget as HTMLElement).dataset['segment'],
    );
    if (index !== editor.active) editor.focus(index);
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!this.handleEdit(editor, event.key)) return;
    event.preventDefault();
    // Now, not after the render: keys typed fast must reach the next part.
    host.renderRoot
      .querySelector<HTMLElement>(`[data-segment="${editor.active}"]`)
      ?.focus();
    host.requestUpdate();
  }

  private renderSegment(editor: SegmentEditor, index: number): TemplateResult {
    const { host } = this;
    const segment = editor.segments[index]!;
    if (segment.literal || !segment.kind)
      return html`<span aria-hidden="true">${segment.token}</span>`;
    const text = formatDigits(host, editor.segmentText(index));
    return html`<span
      part="segment"
      role="spinbutton"
      tabindex=${host.effectivelyDisabled ? '-1' : '0'}
      data-segment=${index}
      data-kind=${segment.kind}
      aria-label=${host.text(NAMES[segment.kind] ?? 'Time')}
      aria-valuemin=${segment.min}
      aria-valuemax=${segment.max}
      aria-valuenow=${editor.values[segment.kind] ?? nothing}
      aria-valuetext=${text}
      aria-readonly=${host.readonly || !host.editable ? 'true' : nothing}
      @focus=${() => {
        if (index !== editor.active) editor.focus(index);
      }}
      @keydown=${(event: KeyboardEvent) => this.handleKey(event)}
      >${text}</span
    >`;
  }

  /** The group of spin buttons. */
  render(invalid: boolean): TemplateResult {
    const editor = this.getEditor();
    return html`<div
      part="input segments"
      role="group"
      aria-label=${this.host.label || this.host.getPopupTitle()}
      aria-invalid=${invalid ? 'true' : nothing}
      @focusout=${(event: FocusEvent) => {
        const group = event.currentTarget as Node;
        if (!group.contains(event.relatedTarget as Node | null))
          this.handleCommit();
      }}
    >
      ${editor.segments.map((_, index) => this.renderSegment(editor, index))}
    </div>`;
  }
}
