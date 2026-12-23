import type { TemplateResult } from 'lit';
import {
  defineFeatures,
  getFeatureController,
  loadFeature,
} from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarCalendarField } from '../../date-fields/calendar-field.js';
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
 * @csspart now - Button that sets the current time.
 * @csspart option-reason - Why a time is disabled.
 * @fires {CustomEvent<{value: string}>} war-before-change - Cancelable; the user is about to change the value.
 * @fires {CustomEvent<{value: string}>} war-change - The user changed the value.
 * @fires {CustomEvent<{value: string}>} war-date-change - With a time mode: the day changed.
 * @fires {CustomEvent<{value: string}>} war-time-change - With a time mode: the time changed.
 * @fires {CustomEvent<{from: string, to: string}>} war-time-adjusted - `timeRetention` moved the time.
 * @fires {CustomEvent<{reason: string}>} war-invalid - A time mode got a value it cannot accept: `parse`, `minTime`, `maxTime` or `disabled`.
 * @fires {CustomEvent} war-now-click - The user pressed Now, before the value changes.
 * @fires {CustomEvent<{open: boolean}>} war-open-change - The user opened or closed the calendar.
 */
export class WarDatePicker extends WarCalendarField {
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
    ...WarCalendarField.properties,
    mode: { type: String, reflect: true },
    hourCycle: { type: String, attribute: 'hour-cycle' },
    hourStep: { type: Number, attribute: 'hour-step' },
    minuteStep: { type: Number, attribute: 'minute-step' },
    secondStep: { type: Number, attribute: 'second-step' },
    showSeconds: { type: Boolean, attribute: 'show-seconds' },
    showMeridiem: { attribute: false },
    meridiemLabels: { attribute: false },
    minTime: { type: String, attribute: 'min-time' },
    maxTime: { type: String, attribute: 'max-time' },
    disabledTimes: { attribute: false },
    isTimeDisabled: { attribute: false },
    disabledReason: { attribute: 'disabled-reason' },
    hideDisabled: { type: Boolean, attribute: 'hide-disabled' },
    showNowButton: { type: Boolean, attribute: 'show-now-button' },
    nowRounding: { attribute: 'now-rounding' },
    nowLabel: { attribute: 'now-label' },
    getNow: { attribute: false },
    timeRetention: { attribute: 'time-retention' },
    defaultTime: { attribute: 'default-time' },
    timePanelPosition: { attribute: 'time-panel-position' },
    parseTime: { attribute: false },
    segmentEditing: { type: Boolean, attribute: 'segment-editing' },
    editable: { attribute: false },
    typeAheadTimeout: { type: Number, attribute: 'type-ahead-timeout' },
  };

  /** What is picked. */
  declare mode: 'date' | 'time' | 'datetime';
  /** How hours are written; by default the locale's 12 or 24 hour clock. */
  declare hourCycle: 'h11' | 'h12' | 'h23' | 'h24' | undefined;
  declare hourStep: number;
  declare minuteStep: number;
  declare secondStep: number;
  declare showSeconds: boolean;
  /** `false` hides the AM/PM column of a 12-hour clock. */
  declare showMeridiem: boolean;
  declare meridiemLabels: { am: string; pm: string } | undefined;
  /** Earliest time of every day; after `maxTime` the window crosses midnight. */
  declare minTime: string;
  declare maxTime: string;
  /** Ranges that cannot be chosen; `to` is not included and may be `24:00`. */
  declare disabledTimes: readonly { from: string; to: string }[];
  /** Disables a time; receives `YYYY-MM-DDTHH:mm[:ss]` (no date in time mode). */
  declare isTimeDisabled:
    ((value: string, unit: 'minute' | 'second') => boolean) | null;
  declare disabledReason: string;
  declare hideDisabled: boolean;
  declare showNowButton: boolean;
  declare nowRounding: 'none' | 'nearest' | 'floor' | 'ceil';
  declare nowLabel: string;
  declare getNow: (() => Date) | null;
  /** What happens to the time when another day is picked. */
  declare timeRetention: 'keep' | 'reset' | 'clamp' | 'clear';
  declare defaultTime: string;
  declare timePanelPosition: 'end' | 'bottom';
  /** Replaces the reading of typed times; returns `HH:mm[:ss]` or undefined. */
  declare parseTime: ((text: string) => string | undefined) | null;
  /** ArrowUp and ArrowDown in the input change the part under the caret. */
  declare segmentEditing: boolean;
  /** `false` stops typing; the popup still works. */
  declare editable: boolean;
  declare typeAheadTimeout: number;

  constructor() {
    super();
    this.mode = 'date';
    this.hourCycle = undefined;
    this.hourStep = this.minuteStep = this.secondStep = 1;
    this.showSeconds =
      this.hideDisabled =
      this.showNowButton =
      this.segmentEditing =
        false;
    this.showMeridiem = this.editable = true;
    this.meridiemLabels = undefined;
    this.minTime =
      this.maxTime =
      this.defaultTime =
      this.disabledReason =
      this.nowLabel =
        '';
    this.disabledTimes = [];
    this.isTimeDisabled = this.getNow = this.parseTime = null;
    this.nowRounding = 'nearest';
    this.timeRetention = 'keep';
    this.timePanelPosition = 'end';
    this.typeAheadTimeout = 500;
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

  override commit(value: string): boolean {
    const previous = this.value;
    const done = super.commit(value);
    if (done && this.mode !== 'date') this.time?.handleCommit(previous);
    return done;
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
    return /^[\d-]*T?\d\d:\d\d(:\d\d)?$/.test(text) ? text : undefined;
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
