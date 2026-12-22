import { html, type TemplateResult } from 'lit';
import {
  dateFieldOrder,
  formatIsoDate,
  isIsoDate,
  parseTypedDate,
  todayIso,
} from '@warlockcode/warui-core/datetime/plain-date';
import { WarDateField } from './date-field.js';
import type { DateFieldProblem } from './field-types.js';

/** Splits the `disabled-dates` attribute into dates. */
const parseDateList = (value: string | null): string[] =>
  value?.split(/[\s,]+/).filter(Boolean) ?? [];

/**
 * What the date and date range pickers share: the limits of the calendar and
 * how dates are written and read in the element's language.
 */
export abstract class WarCalendarField extends WarDateField {
  static override properties = {
    ...WarDateField.properties,
    min: { type: String },
    max: { type: String },
    disabledDates: { attribute: 'disabled-dates', converter: parseDateList },
    isDateDisabled: { attribute: false },
    firstDayOfWeek: { type: Number, attribute: 'first-day-of-week' },
  };

  /** First date that can be chosen, as `YYYY-MM-DD`. */
  declare min: string;
  /** Last date that can be chosen, as `YYYY-MM-DD`. */
  declare max: string;
  /** Dates that cannot be chosen; the attribute takes a comma separated list. */
  declare disabledDates: readonly string[];
  /** Disables any date the function accepts; it receives `YYYY-MM-DD`. */
  declare isDateDisabled: ((date: string) => boolean) | null;
  /** First column of the calendar, 0 (Sunday) to 6; by default the locale's. */
  declare firstDayOfWeek: number | undefined;

  constructor() {
    super();
    this.min = '';
    this.max = '';
    this.disabledDates = [];
    this.isDateDisabled = null;
    this.firstDayOfWeek = undefined;
  }

  /** Whether a date is outside the limits or disabled. */
  isDateUnavailable(date: string): boolean {
    return this.findDateProblem(date) !== undefined;
  }

  /** A date as the inputs show it; the text itself when it is not a date. */
  protected formatDate(date: string): string {
    return isIsoDate(date) ? formatIsoDate(date, this.locale) : date;
  }

  /** Reads typed text as `YYYY-MM-DD`; `''` when it is not a date. */
  protected parseDate(text: string): string {
    return parseTypedDate(text, this.locale);
  }

  /** The pattern of the locale, such as `dd/mm/yyyy`, as the default hint. */
  protected get dateHint(): string {
    const year = this.locale.startsWith('es') ? 'aaaa' : 'yyyy';
    const names = { day: 'dd', month: 'mm', year };
    return dateFieldOrder(this.locale)
      .map((field) => names[field])
      .join('/');
  }

  protected override describeBadText(): string {
    const example = this.formatDate(`${todayIso().slice(0, 4)}-12-31`);
    return this.text('BadDate', { example });
  }

  /** What is wrong with one date of the value. */
  protected findDateProblem(date: string): DateFieldProblem | undefined {
    if (!isIsoDate(date))
      return { flags: { badInput: true }, message: this.describeBadText() };
    if (isIsoDate(this.min) && date < this.min)
      return {
        flags: { rangeUnderflow: true },
        message: this.text('TooEarly', { min: this.formatDate(this.min) }),
      };
    if (isIsoDate(this.max) && date > this.max)
      return {
        flags: { rangeOverflow: true },
        message: this.text('TooLate', { max: this.formatDate(this.max) }),
      };
    if (this.disabledDates.includes(date) || this.isDateDisabled?.(date))
      return { flags: { customError: true }, message: this.text('Unavailable') };
    return undefined;
  }

  protected override renderIcon(): TemplateResult {
    return html`<svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16v13H4zM4 11h16M8 4v5M16 4v5"></path>
    </svg>`;
  }
}
