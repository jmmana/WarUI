import { type WarDateTimePickerCollisionPadding } from './date-time-picker-popup-position.js';
import { type WarDateTimePickerStepRounding } from './time-view.js';
import { type PropertyDeclarations } from 'lit';
import { DateTimePickerPeriodPropertiesBase } from './date-time-picker-base-period-properties.js';

/** Reads `first-day-of-week`: a number from 0 (Sunday) to 6, or `locale`. */
function parseFirstDay(value: string | null): number | 'locale' | undefined {
  if (value === null) return undefined;
  return value === 'locale' ? value : Number(value);
}

/** Declares the popup, flip and now-button properties of the date-time picker. */
export class DateTimePickerPopupPropertiesBase extends DateTimePickerPeriodPropertiesBase {
  static override properties: PropertyDeclarations = {
    flipStrategy: { attribute: 'flip-strategy' },
    shift: { attribute: false },
    limitShift: { type: Boolean, attribute: 'limit-shift' },
    collisionBoundary: { attribute: false },
    collisionPadding: { attribute: false },
    closeOnSelect: { type: Boolean, attribute: 'close-on-select' },
    startView: { attribute: 'start-view' },
    minView: { attribute: 'min-view' },
    maxView: { attribute: 'max-view' },
    variant: {},
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    mobileQuery: { attribute: 'mobile-query' },
    useNativeOnMobile: { type: Boolean, attribute: 'use-native-on-mobile' },
    datetimeLayout: { attribute: 'datetime-layout' },
    timePanelLayout: { attribute: 'time-panel-layout' },
    layoutBreakpoint: { type: Number, attribute: 'layout-breakpoint' },
    closeOnTimeSelect: { type: Boolean, attribute: 'close-on-time-select' },
    showFooter: { attribute: 'show-footer', converter: (value: string | null) => (value === null ? undefined : value !== 'false') },
    okLabel: { attribute: 'ok-label' },
    cancelLabel: { attribute: 'cancel-label' },
    allowedModes: {
      attribute: 'allowed-modes',
      converter: {
        fromAttribute: (value: string | null) =>
          value === null
            ? undefined
            : value
                .split(',')
                .map((s) => s.trim())
                .filter((s) => s !== ''),
        toAttribute: (value: unknown) =>
          Array.isArray(value) ? value.join(',') : null,
      },
    },
    commitMode: { attribute: 'commit-mode' },
    weekNumbering: { attribute: 'week-numbering' },
    showWeekNumbers: { type: Boolean, attribute: 'show-week-numbers' },
    today: { attribute: false },
    viewDate: { attribute: false },
    monthFormat: { attribute: 'month-format' },
    monthColumns: { type: Number, attribute: 'month-columns' },
    monthValueAnchor: { attribute: 'month-value-anchor' },
    yearValueAnchor: { attribute: 'year-value-anchor' },
    decadeValueAnchor: { attribute: 'decade-value-anchor' },
    prevLabel: { attribute: 'prev-label' },
    nextLabel: { attribute: 'next-label' },
    showTodayIndicator: { type: Boolean, attribute: 'show-today-indicator' },
    todayLabel: { attribute: 'today-label' },
    showAdjacentDays: { type: Boolean, attribute: 'show-adjacent-days' },
    selectAdjacentDays: { type: Boolean, attribute: 'select-adjacent-days' },
    navigateOnAdjacentSelect: {
      type: Boolean,
      attribute: 'navigate-on-adjacent-select',
    },
    firstDayOfWeek: { attribute: 'first-day-of-week', converter: parseFirstDay },
    weekInfoProvider: { attribute: false },
    weekdayFormat: { attribute: 'weekday-format' },
    weekdayFormatter: { attribute: false },
    showWeekdayHeader: { type: Boolean, attribute: 'show-weekday-header' },
    fixedWeeks: { type: Boolean, attribute: 'fixed-weeks' },
    weekNumberMode: { attribute: 'week-number-mode' },
    weekNumberHeaderLabel: { attribute: 'week-number-header-label' },
    weekNumberFn: { attribute: false },
    selectWeekOnWeekNumberClick: {
      type: Boolean,
      attribute: 'select-week-on-week-number-click',
    },
    weekStartsOn: { type: Number, attribute: 'week-starts-on' },
    minimalDaysInFirstWeek: {
      type: Number,
      attribute: 'minimal-days-in-first-week',
    },
    fiscalYearStartMonth: {
      type: Number,
      attribute: 'fiscal-year-start-month',
    },
    yearsPerPage: { type: Number, attribute: 'years-per-page' },
    quarterLabelFormatter: { attribute: false },
    decadeLabelFormatter: { attribute: false },
    secondStep: { type: Number, attribute: 'second-step' },
    hourStep: { type: Number, attribute: 'hour-step' },
    showMilliseconds: { type: Boolean, attribute: 'show-milliseconds' },
    millisecondStep: { type: Number, attribute: 'millisecond-step' },
    stepRounding: { attribute: 'step-rounding' },
    showNowButton: { type: Boolean, attribute: 'show-now-button' },
  };

  declare flipStrategy: 'best-fit' | 'first-fit' | undefined;

  declare shift: boolean | undefined;

  declare limitShift: boolean | undefined;

  declare collisionBoundary: Element | undefined;

  declare collisionPadding: WarDateTimePickerCollisionPadding | undefined;

  declare closeOnSelect: boolean;

  declare startView:
    'day' | 'month' | 'quarter' | 'year' | 'decade' | undefined;

  declare minView: 'day' | 'month' | 'quarter' | 'year' | 'decade' | undefined;

  declare maxView: 'day' | 'month' | 'quarter' | 'year' | 'decade' | undefined;

  declare variant: 'auto' | 'desktop' | 'mobile';

  declare mobileBreakpoint: number;

  declare mobileQuery: string | undefined;

  declare useNativeOnMobile: boolean;

  declare datetimeLayout: 'tabs' | 'side-by-side' | 'stacked';

  declare allowedModes:
    | (
        | 'date'
        | 'time'
        | 'datetime'
        | 'month'
        | 'quarter'
        | 'year'
        | 'decade'
        | 'week'
      )[]
    | undefined;

  declare commitMode: 'immediate' | 'confirm';

  declare weekNumbering: 'iso' | 'us' | 'locale' | 'custom';

  declare showWeekNumbers: boolean;

  declare viewDate: Date | number | undefined;

  declare monthFormat: 'short' | 'long' | 'narrow';
  /** Columns of the month grid; unset is 4. */
  declare monthColumns: 3 | 4 | undefined;

  declare monthValueAnchor: 'start' | 'end' | undefined;

  declare yearValueAnchor: 'start' | 'end' | undefined;

  declare decadeValueAnchor: 'start' | 'end' | undefined;

  declare prevLabel: string | undefined;

  declare nextLabel: string | undefined;

  declare today: Date | number | null | undefined;

  declare showTodayIndicator: boolean;

  declare todayLabel: string | undefined;

  declare showAdjacentDays: boolean;

  declare selectAdjacentDays: boolean;

  declare navigateOnAdjacentSelect: boolean;

  declare firstDayOfWeek: number | 'locale' | undefined;

  declare weekInfoProvider:
    | ((
        locale: string,
      ) => { firstDay: number; minimalDays?: number } | undefined)
    | undefined;

  declare weekdayFormat: 'narrow' | 'short' | 'long';

  declare weekdayFormatter:
    ((weekday: number, locale: string | undefined) => string) | undefined;

  declare showWeekdayHeader: boolean;

  declare fixedWeeks: boolean;

  declare weekNumberMode: 'iso' | 'locale' | undefined;

  declare weekNumberHeaderLabel: string | undefined;

  declare weekNumberFn: ((dates: Date[]) => number | string) | undefined;

  declare selectWeekOnWeekNumberClick: boolean;

  declare weekStartsOn: number | undefined;

  declare minimalDaysInFirstWeek: number | undefined;

  declare fiscalYearStartMonth: number;

  declare yearsPerPage: number;

  declare quarterLabelFormatter:
    ((quarter: number, wall: number) => string) | undefined;

  declare decadeLabelFormatter: ((startYear: number) => string) | undefined;

  declare secondStep: number;

  /** Step of the hours column (1, 2, 3, ...). */
  declare hourStep: number;

  /** Adds a milliseconds column to the time panel. */
  declare showMilliseconds: boolean | undefined;

  /** Step of the milliseconds column. */
  declare millisecondStep: number;

  /** How the Now button snaps to the steps. */
  declare stepRounding: WarDateTimePickerStepRounding;

  /** Shows a Now button that picks the current time. */
  declare showNowButton: boolean | undefined;

  /** Like `datetimeLayout`, with `side` and `auto`; it wins when set. */
  declare timePanelLayout: 'side' | 'stacked' | 'tabs' | 'auto' | undefined;

  /** Below this width in pixels `timePanelLayout="auto"` uses tabs (600 when unset). */
  declare layoutBreakpoint: number | undefined;

  /** Also closes after a time slot or the last time column is picked, when `closeOnSelect` is on. */
  declare closeOnTimeSelect: boolean | undefined;

  /** Shows the OK and Cancel footer; unset shows it in confirm mode only. */
  declare showFooter: boolean | undefined;

  /** Text of the OK button. */
  declare okLabel: string | undefined;

  /** Text of the Cancel button. */
  declare cancelLabel: string | undefined;

  constructor() {
    super();
    this.closeOnSelect = true;
    this.variant = 'auto';
    this.mobileBreakpoint = 640;
    this.useNativeOnMobile = false;
    this.datetimeLayout = 'side-by-side';
    this.commitMode = 'immediate';
    this.weekNumbering = 'iso';
    this.showWeekNumbers = false;
    this.showTodayIndicator = true;
    this.monthFormat = 'short';
    this.showAdjacentDays = true;
    this.selectAdjacentDays = true;
    this.navigateOnAdjacentSelect = true;
    this.weekdayFormat = 'short';
    this.showWeekdayHeader = true;
    this.fixedWeeks = true;
    this.selectWeekOnWeekNumberClick = false;
    this.fiscalYearStartMonth = 1;
    this.yearsPerPage = 12;
    this.secondStep = 1;
    this.hourStep = 1;
    this.millisecondStep = 100;
    this.stepRounding = 'nearest';
  }
}
