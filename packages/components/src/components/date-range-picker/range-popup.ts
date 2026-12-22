import { html, nothing, type TemplateResult } from 'lit';
import { todayIso } from '@warlockcode/warui-core/datetime/plain-date';
import { CalendarPopup } from '../../date-fields/calendar-popup.js';
import type { DayMark } from '../../date-fields/calendar-view.js';
import type { WarDateRangePickerPreset } from './date-range-picker-types.js';
import type { WarDateRangePicker } from './war-date-range-picker.js';

/** Two months need this much room. */
const WIDE = '(min-width: 40rem)';

/** The choice in progress: the chosen start and the day being looked at. */
class RangeChoice {
  private anchor = '';
  private hovered = '';

  constructor(private readonly host: WarDateRangePicker) {}

  reset(): void {
    this.anchor = '';
    this.hovered = '';
  }

  /** The ends to paint: the choice with its preview, else the value. */
  private getEnds(): [string, string] {
    if (!this.anchor) {
      const value = this.host.rangeValue;
      return [value?.start ?? '', value?.end ?? ''];
    }
    const other = this.hovered || this.anchor;
    return other < this.anchor ? [other, this.anchor] : [this.anchor, other];
  }

  mark(date: string): DayMark {
    const [start, end] = this.getEnds();
    if (date === start) return 'start';
    if (date === end) return 'end';
    return start && end && date > start && date < end ? 'inside' : undefined;
  }

  isDisabled(date: string): boolean {
    if (this.host.isDateUnavailable(date)) return true;
    if (!this.anchor || date === this.anchor) return false;
    const [start, end] = date < this.anchor ? [date, this.anchor] : [this.anchor, date];
    return this.host.findLengthProblem(start, end) !== undefined;
  }

  preview(date: string): void {
    if (!this.anchor || date === this.hovered) return;
    this.hovered = date;
    this.host.requestUpdate();
  }

  /** The first pick is one end; the second completes the range and closes. */
  pick(date: string): void {
    if (!this.anchor) {
      this.anchor = date;
      this.hovered = date;
      return;
    }
    const [start, end] = date < this.anchor ? [date, this.anchor] : [this.anchor, date];
    if (this.host.findLengthProblem(start, end)) return;
    this.choose(start, end);
  }

  choose(start: string, end: string): void {
    this.reset();
    this.host.commit(`${start}/${end}`);
    this.host.setUserOpen(false);
  }

  status(): string {
    const host = this.host;
    const format = (date: string): string =>
      new Intl.DateTimeFormat(host.locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
        new Date(`${date}T00:00:00Z`),
      );
    if (this.anchor) return host.text('ChooseEnd', { date: format(this.anchor) });
    return host.text('ChooseStart');
  }
}

const getRangeOf = (preset: WarDateRangePickerPreset) =>
  typeof preset.range === 'function' ? preset.range() : preset.range;

function renderPresets(
  host: WarDateRangePicker,
  choice: RangeChoice,
): TemplateResult | typeof nothing {
  if (!host.presets.length) return nothing;
  return html`<div part="presets" role="group" aria-label=${host.text('Presets')}>
    ${host.presets.map((preset) => {
      const { start, end } = getRangeOf(preset);
      const blocked =
        host.isDateUnavailable(start) ||
        host.isDateUnavailable(end) ||
        host.findLengthProblem(start, end) !== undefined;
      return html`<button
        part="preset"
        type="button"
        aria-pressed=${host.value === `${start}/${end}` ? 'true' : 'false'}
        ?disabled=${blocked}
        @click=${() => choice.choose(start, end)}
      >
        ${preset.label}
      </button>`;
    })}
  </div>`;
}

/** The calendar dialog of a range picker: two months when there is room. */
export function createRangePopup(host: WarDateRangePicker): CalendarPopup {
  const choice = new RangeChoice(host);
  const wide = globalThis.matchMedia?.(WIDE);
  wide?.addEventListener?.('change', () => host.requestUpdate());
  return new CalendarPopup(
    {
      host,
      get label() {
        return host.label || host.text('ChooseDates');
      },
      get min() {
        return host.min;
      },
      get max() {
        return host.max;
      },
      get firstDayOfWeek() {
        return host.firstDayOfWeek;
      },
      months: () => (globalThis.matchMedia?.(WIDE).matches ? 2 : 1),
      isDisabled: (date) => choice.isDisabled(date),
      isSelected: (date) => {
        const mark = choice.mark(date);
        return mark === 'start' || mark === 'end';
      },
      mark: (date) => choice.mark(date),
      pick: (date) => choice.pick(date),
      preview: (date) => choice.preview(date),
    },
    {
      initialDate: () => host.rangeValue?.start ?? '',
      prepare: () => choice.reset(),
      aside: () => renderPresets(host, choice),
      status: () => choice.status(),
      today: () => choice.pick(todayIso()),
    },
  );
}
