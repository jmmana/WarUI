import { diffIsoDates, isIsoDate } from '@warlockcode/warui-core/datetime/plain-date';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarCalendarField } from '../../date-fields/calendar-field.js';
import type { DateFieldInput, DateFieldProblem } from '../../date-fields/field-types.js';
import type {
  WarDateRangePickerPreset,
  WarDateRangePickerValue,
} from './date-range-picker-types.js';

export type * from './date-range-picker-types.js';

/** What separates two dates typed in one input. */
const BETWEEN = /\s*[–—]\s*|\s+(?:-|to|a|al|hasta)\s+/i;

const formatInterval = (start: string, end: string): string =>
  start || end ? `${start}/${end}` : '';

/**
 * A start and an end date, typed or chosen from one or two months. The value is
 * the ISO interval `YYYY-MM-DD/YYYY-MM-DD`; `rangeValue` gives it as
 * `{start, end}`. Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-date-range-picker
 *
 * @csspart label - The visible label.
 * @csspart control - Box around the inputs and the button.
 * @csspart input - Text input.
 * @csspart toggle - Button that opens the calendar.
 * @csspart message - Validation or loading message.
 * @csspart dialog - The calendar dialog.
 * @csspart presets - List of quick ranges.
 * @csspart grid - Month grid.
 * @csspart day - One day.
 * @csspart footer - Today, clear and close buttons.
 * @fires {CustomEvent<{value: string}>} war-before-change - Cancelable; the user is about to change the value.
 * @fires {CustomEvent<{value: string}>} war-change - The user changed the value.
 * @fires {CustomEvent<{open: boolean}>} war-open-change - The user opened or closed the calendar.
 */
export class WarDateRangePicker extends WarCalendarField {
  static override features = defineFeatures({
    popup: {
      props: { open: false },
      load: () => import('./features/popup.js'),
    },
  });

  static override properties = {
    ...WarCalendarField.properties,
    rangeValue: { attribute: false, noAccessor: true },
    singleField: { type: Boolean, attribute: 'single-field' },
    presets: { attribute: false },
    minDays: { type: Number, attribute: 'min-days' },
    maxDays: { type: Number, attribute: 'max-days' },
  };

  /** One input for both dates, in place of one for each. */
  declare singleField: boolean;
  declare presets: readonly WarDateRangePickerPreset[];
  /** Fewest days of a range, both ends counted. */
  declare minDays: number | undefined;
  /** Most days of a range, both ends counted. */
  declare maxDays: number | undefined;

  constructor() {
    super();
    this.singleField = false;
    this.presets = [];
    this.minDays = undefined;
    this.maxDays = undefined;
  }

  /** The range as two dates; null when empty. */
  get rangeValue(): WarDateRangePickerValue | null {
    const [start = '', end = ''] = this.value.split('/');
    return start || end ? { start, end } : null;
  }

  set rangeValue(range: WarDateRangePickerValue | null) {
    this.value = range ? formatInterval(range.start, range.end) : '';
  }

  /** Days of a range, both ends counted. */
  countDays(start: string, end: string): number {
    return diffIsoDates(start, end) + 1;
  }

  /** The inputs' text for one end. */
  #formatEnd(end: 'start' | 'end'): string {
    return this.formatDate(this.rangeValue?.[end] ?? '');
  }

  protected override get fields(): DateFieldInput[] {
    const hint = this.dateHint;
    if (this.singleField) {
      const texts = [this.#formatEnd('start'), this.#formatEnd('end')];
      return [
        {
          key: 'value',
          label: this.text('Range'),
          text: this.value ? texts.join(' – ') : '',
          placeholder: this.placeholder || `${hint} – ${hint}`,
        },
      ];
    }
    return (['start', 'end'] as const).map((key) => ({
      key,
      label: this.text(key === 'start' ? 'Start' : 'End'),
      text: this.#formatEnd(key),
      placeholder: this.placeholder || hint,
    }));
  }

  protected override get popupLabel(): string {
    return this.text('ChooseDates');
  }

  protected override readText(key: DateFieldInput['key'], text: string): string | undefined {
    if (key === 'value') return this.#parseBoth(text);
    const date = text === '' ? '' : this.parseDate(text);
    if (text !== '' && !date) return undefined;
    const range = { start: '', end: '', ...this.rangeValue, [key]: date };
    return formatInterval(range.start, range.end);
  }

  #parseBoth(text: string): string | undefined {
    if (text === '') return '';
    const [start, end, extra] = text.split(BETWEEN).map((part) => this.parseDate(part));
    return start && end && extra === undefined ? formatInterval(start, end) : undefined;
  }

  protected override findProblem(): DateFieldProblem | undefined {
    const { start, end } = this.rangeValue!;
    if (!start || !end)
      return { flags: { valueMissing: true }, message: this.text('Incomplete') };
    const date = this.findDateProblem(start) ?? this.findDateProblem(end);
    if (date) return date;
    if (end < start)
      return { flags: { customError: true }, message: this.text('Order') };
    return this.findLengthProblem(start, end);
  }

  /** What is wrong with how many days a range of real dates has. */
  findLengthProblem(start: string, end: string): DateFieldProblem | undefined {
    if (!isIsoDate(start) || !isIsoDate(end)) return undefined;
    const days = this.countDays(start, end);
    if (this.minDays !== undefined && days < this.minDays)
      return {
        flags: { rangeUnderflow: true },
        message: this.text('MinDays', { count: this.minDays }),
      };
    if (this.maxDays !== undefined && days > this.maxDays)
      return {
        flags: { rangeOverflow: true },
        message: this.text('MaxDays', { count: this.maxDays }),
      };
    return undefined;
  }
}

defineWarElement('date-range-picker', WarDateRangePicker);

declare global {
  interface HTMLElementTagNameMap {
    'war-date-range-picker': WarDateRangePicker;
  }
}
