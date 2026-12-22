import { html, type TemplateResult } from 'lit';
import {
  formatIsoTime,
  isTimeInRange,
  localeHourCycle,
  parseIsoTime,
  parseTypedTime,
  toIsoTime,
} from '@warlockcode/warui-core/datetime/plain-time';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarDateField } from '../../date-fields/date-field.js';
import type { DateFieldInput, DateFieldProblem } from '../../date-fields/field-types.js';

/**
 * A time of day, typed or chosen from a list and spin buttons. The value is
 * plain ISO text, `HH:mm` or `HH:mm:ss`, with no date and no time zone.
 * Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-time-picker
 *
 * @csspart label - The visible label.
 * @csspart control - Box around the input and the button.
 * @csspart input - Text input.
 * @csspart toggle - Button that opens the popup.
 * @csspart message - Validation or loading message.
 * @csspart dialog - The popup dialog.
 * @csspart spinbutton - Hours, minutes, seconds or AM/PM spin button.
 * @csspart listbox - List of times.
 * @csspart option - One time.
 * @csspart footer - Now, clear and close buttons.
 * @fires {CustomEvent<{value: string}>} war-before-change - Cancelable; the user is about to change the value.
 * @fires {CustomEvent<{value: string}>} war-change - The user changed the value.
 * @fires {CustomEvent<{open: boolean}>} war-open-change - The user opened or closed the popup.
 */
export class WarTimePicker extends WarDateField {
  static override features = defineFeatures({
    popup: {
      props: { open: false },
      load: () => import('./features/popup.js'),
    },
  });

  static override properties = {
    ...WarDateField.properties,
    min: { type: String },
    max: { type: String },
    minuteStep: { type: Number, attribute: 'minute-step' },
    showSeconds: { type: Boolean, attribute: 'show-seconds' },
    hourCycle: { type: String, attribute: 'hour-cycle' },
  };

  /** Earliest time, `HH:mm`; after `max` the range crosses midnight. */
  declare min: string;
  /** Latest time, `HH:mm`. */
  declare max: string;
  /** Minutes between valid times, counted from `min`; unset, any minute is valid. */
  declare minuteStep: number | undefined;
  declare showSeconds: boolean;
  /** 12 or 24 hour clock; by default the locale's. */
  declare hourCycle: 'h12' | 'h23' | undefined;

  constructor() {
    super();
    this.min = '';
    this.max = '';
    this.minuteStep = undefined;
    this.showSeconds = false;
    this.hourCycle = undefined;
  }

  /** The clock in use. */
  get resolvedHourCycle(): 'h12' | 'h23' {
    return this.hourCycle ?? localeHourCycle(this.locale);
  }

  /** A time of day, in seconds since midnight, as the element shows it. */
  formatSeconds(seconds: number): string {
    return this.#format(toIsoTime(seconds, true));
  }

  #format(time: string): string {
    if (parseIsoTime(time) === undefined) return time;
    return formatIsoTime(time, {
      locale: this.locale,
      hourCycle: this.resolvedHourCycle,
      showSeconds: this.showSeconds,
    });
  }

  protected override get fields(): DateFieldInput[] {
    return [
      {
        key: 'value',
        label: this.text('Time'),
        text: this.#format(this.value),
        placeholder:
          this.placeholder || (this.showSeconds ? 'hh:mm:ss' : 'hh:mm'),
      },
    ];
  }

  protected override get popupLabel(): string {
    return this.text('ChooseTime');
  }

  protected override readText(_key: DateFieldInput['key'], text: string): string | undefined {
    if (text === '') return '';
    const seconds = parseTypedTime(text, this.locale);
    return seconds === undefined ? undefined : toIsoTime(seconds, this.showSeconds);
  }

  protected override describeBadText(): string {
    return this.text('BadTime', { example: this.formatSeconds(14 * 3600 + 30 * 60) });
  }

  protected override findProblem(): DateFieldProblem | undefined {
    const seconds = parseIsoTime(this.value);
    if (seconds === undefined)
      return { flags: { badInput: true }, message: this.describeBadText() };
    return this.#getLimitProblem(seconds) ?? this.#getStepProblem(seconds);
  }

  #getLimitProblem(seconds: number): DateFieldProblem | undefined {
    const min = parseIsoTime(this.min);
    const max = parseIsoTime(this.max);
    if (isTimeInRange(seconds, min, max)) return undefined;
    const early = min !== undefined && seconds < min && (max === undefined || min <= max);
    return {
      flags: early ? { rangeUnderflow: true } : { rangeOverflow: true },
      message: this.text('TimeOutside', {
        min: this.formatSeconds(min ?? 0),
        max: this.formatSeconds(max ?? 86_399),
      }),
    };
  }

  #getStepProblem(seconds: number): DateFieldProblem | undefined {
    if (!this.minuteStep || this.minuteStep <= 0) return undefined;
    const base = parseIsoTime(this.min) ?? 0;
    const step = this.minuteStep * 60;
    const over = (((seconds - base) % step) + step) % step;
    if (over === 0) return undefined;
    return {
      flags: { stepMismatch: true },
      message: this.text('Step', { example: this.formatSeconds(seconds - over) }),
    };
  }

  protected override renderIcon(): TemplateResult {
    return html`<svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2"></path>
    </svg>`;
  }
}

defineWarElement('time-picker', WarTimePicker);

declare global {
  interface HTMLElementTagNameMap {
    'war-time-picker': WarTimePicker;
  }
}
