import type { TemplateResult } from 'lit';
import {
  defineFeatures,
  getFeatureController,
  loadFeature,
} from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarTimeModeField } from './time-mode-field.js';
import type {
  DateFieldInput,
  DateFieldProblem,
} from '../../date-fields/field-types.js';
import type { TimeFieldController } from './time-field-controller.js';

/**
 * A date, a time of day or both, typed or chosen from a popup. The value is
 * plain ISO text with no time zone: `YYYY-MM-DD`, with `mode="time"` `HH:mm`
 * (`HH:mm:ss` with `showSeconds`) and with `mode="datetime"` both joined by
 * `T`. The calendar and the time code load when first needed. Spanish texts:
 * `@warlockcode/warui/locales/es`.
 * @tag war-date-picker
 *
 * @csspart label - The visible label.
 * @csspart control - Box around the input and the button.
 * @csspart input - Text input.
 * @csspart toggle - Button that opens the calendar.
 * @csspart message - Validation or loading message.
 * @csspart dialog - The popup dialog.
 * @csspart grid - Month grid.
 * @csspart day - One day.
 * @csspart footer - Today, clear and close buttons.
 * @csspart time - Time columns of the time modes.
 * @csspart endpoints - Tabs of the start and end of a range.
 * @csspart endpoint - One tab.
 * @csspart duration - Length of the range.
 * @csspart now - Button that sets the current time.
 * @csspart option-reason - Why a time is disabled.
 * @csspart offsets - The two offsets of a repeated time.
 * @csspart offset - One of the two offsets.
 * @fires {CustomEvent<{value: string}>} war-before-change - Cancelable; the user is about to change the value.
 * @fires {CustomEvent<{value: string}>} war-change - The user changed the value.
 * @fires {CustomEvent<{value: string}>} war-date-change - With a time mode: the day changed.
 * @fires {CustomEvent<{value: string}>} war-time-change - With a time mode: the time changed.
 * @fires {CustomEvent<{from: string, to: string}>} war-time-adjusted - `timeRetention` moved the time.
 * @fires {CustomEvent<{reason: string}>} war-invalid - A time mode got a value it cannot accept: `parse`, `minTime`, `maxTime` or `disabled`.
 * @fires {CustomEvent<{start: string, end: string, duration?: number}>} war-range-change - A range changed; `duration` is in minutes.
 * @fires {CustomEvent<{endpoint: 'start' | 'end'}>} war-endpoint-change - The popup edits the other end of the range.
 * @fires {CustomEvent} war-now-click - The user pressed Now, before the value changes.
 * @fires {CustomEvent<{open: boolean}>} war-open-change - The user opened or closed the calendar.
 */
export class WarDatePicker extends WarTimeModeField {
  static override features = defineFeatures({
    popup: {
      props: { open: false },
      load: () => import('./features/popup.js'),
    },
    time: {
      props: { mode: 'date' },
      load: () => import('./features/time.js'),
    },
  });

  static override properties = {
    ...WarTimeModeField.properties,
  };

  /** Changes the time only; `silent` sends no events. */
  async setTime(time: string, options?: { silent?: boolean }): Promise<void> {
    if (this.mode === 'date' || !(await loadFeature(this, 'time'))) return;
    this.time?.handleSetTime(time, options?.silent);
  }

  /** The time of the value in numbers, or null. */
  getTime(): {
    hours: number;
    minutes: number;
    seconds: number;
    milliseconds: number;
  } | null {
    const found = /(?:^|T)(\d\d):(\d\d)(?::(\d\d)(?:\.(\d{3}))?)?$/.exec(
      this.value,
    );
    if (!found) return null;
    const [hours, minutes, seconds, milliseconds] = found
      .slice(1)
      .map((n) => Number(n ?? 0));
    return {
      hours: hours!,
      minutes: minutes!,
      seconds: seconds!,
      milliseconds: milliseconds!,
    };
  }

  /** Focuses a column of the open popup. */
  focusColumn(column: 'hours' | 'minutes' | 'seconds' | 'period'): void {
    if (this.open) this.time?.input.handleFocusColumn(column);
  }

  /** @internal The time code, once it has loaded. */
  get time(): TimeFieldController | undefined {
    return getFeatureController<TimeFieldController>(this, 'time');
  }

  /** Changes the day and keeps, moves or clears the time as `timeRetention` says. */
  setDate(date: string): void {
    if (this.mode === 'date') this.commit(date);
    else this.time?.handleDayPick(date);
  }

  protected override handleValueSet(previous: string): void {
    if (this.mode !== 'date') this.time?.handleCommit(previous);
  }

  protected override async handlePopupLoad(): Promise<void> {
    const time = this.mode === 'date' ? undefined : loadFeature(this, 'time');
    await super.handlePopupLoad();
    if (time && !(await time)) this.hasLoadFailed = true;
  }

  protected override get fields(): DateFieldInput[] {
    const date = this.mode === 'date';
    return [
      {
        key: 'value',
        label: this.text(date ? 'Date' : 'Time'),
        text: date
          ? this.formatDate(this.value)
          : (this.time?.formatValue(this.value) ?? this.value),
        placeholder:
          this.placeholder ||
          (date ? this.dateHint : (this.time?.formatHint() ?? '')),
      },
    ];
  }

  protected override renderInput(
    field: DateFieldInput,
    invalid: boolean,
  ): TemplateResult {
    const segments =
      this.mode === 'date' ? undefined : this.time?.renderSegments(invalid);
    return segments ?? super.renderInput(field, invalid);
  }

  protected override get popupLabel(): string {
    return this.getPopupTitle();
  }

  /** @internal The accessible name of the popup button and the popup. */
  getPopupTitle(): string {
    if (this.mode === 'date') return this.text('ChooseDate');
    return this.text(this.mode === 'time' ? 'ChooseTime' : 'ChooseDateTime');
  }

  protected override readText(
    _key: DateFieldInput['key'],
    text: string,
  ): string | undefined {
    if (text === '') return '';
    if (this.mode === 'date') return this.parseDate(text) || undefined;
    if (this.time) return this.time.parseValue(text);
    // Until the time code arrives only ISO text can be read.
    return /^[\d-]*T?\d\d:\d\d(:\d\d(\.\d{3})?)?$/.test(text)
      ? text
      : undefined;
  }

  protected override findProblem(): DateFieldProblem | undefined {
    if (this.mode === 'date') return this.findDateProblem(this.value);
    return this.time?.findProblem(this.value);
  }

  protected override describeBadText(): string {
    if (this.mode === 'date' || !this.time) return super.describeBadText();
    return this.text('BadTime', {
      example: this.time.formatValue(this.time.example),
    });
  }

  /** @internal Whether the time code could not be loaded. */
  get hasTimeFailed(): boolean {
    return this.mode !== 'date' && !this.time && this.hasLoadFailed;
  }

  /** @internal Loads the popup again after a failure. */
  handleRetry(): void {
    void this.handlePopupLoad();
  }

  /** @internal Sends one of the time events, for the time code. */
  handleTimeEvent(name: string, detail?: unknown): void {
    this.emit(name, detail);
  }

  /** @internal A date of the calendar, for the time code. */
  findDayProblem(date: string): DateFieldProblem | undefined {
    return this.findDateProblem(date);
  }

  /** @internal A day as the input shows it, and typed text read as a day, for the time code. */
  formatDay(date: string): string {
    return this.formatDate(date);
  }

  parseDay(text: string): string {
    return this.parseDate(text);
  }
}

defineWarElement('date-picker', WarDatePicker);

declare global {
  interface HTMLElementTagNameMap {
    'war-date-picker': WarDatePicker;
  }
}
