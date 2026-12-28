import { type WarDateTimePickerPlacement } from './date-time-picker-popup-position.js';
import { type PropertyDeclarations } from 'lit';
import { DateTimePickerInputFocusBase } from './date-time-picker-base-input-focus.js';

/** Declares the value, format, zone, constraint and placement properties of the date-time picker. */
export class DateTimePickerValuePropertiesBase extends DateTimePickerInputFocusBase {
  static override properties: PropertyDeclarations = {
    value: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    valueType: { attribute: 'value-type', reflect: true },
    emitAs: { attribute: 'emit-as' },
    mode: { reflect: true },
    plainValues: { type: Boolean, attribute: 'plain-values' },
    isoFormat: { attribute: 'iso-format' },
    isoPrecision: { attribute: 'iso-precision' },
    epochUnit: { attribute: 'epoch-unit' },
    timeZone: { attribute: 'time-zone' },
    overlap: {},
    precision: {},
    precisionMode: { attribute: 'precision-mode' },
    minuteStep: { type: Number, attribute: 'minute-step' },
    min: {},
    max: {},
    outOfRange: { attribute: 'out-of-range' },
    commitOn: { attribute: 'commit-on' },
    normalizeOnReceive: { type: Boolean, attribute: 'normalize-on-receive' },
    adapter: { attribute: false },
    parseValue: { attribute: false },
    valueFormat: { attribute: 'value-format' },
    emitPartialRange: {
      attribute: 'emit-partial-range',
      converter: (value: string | null) => value !== 'false',
    },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    mask: { type: Boolean },
    lenient: { type: Boolean },
    partialDateCompletion: {
      type: Boolean,
      attribute: 'partial-date-completion',
    },
    serializeValue: { attribute: false },
    referenceDate: { attribute: false },
    defaultTime: { attribute: 'default-time' },
    preserveTimeOnDateChange: {
      type: Boolean,
      attribute: 'preserve-time-on-date-change',
    },
    isEqual: { attribute: false },
    equalityGranularity: { attribute: 'equality-granularity' },
    externalUpdatePolicy: { attribute: 'external-update-policy' },
    emptyValue: { attribute: false },
    submitFormat: { attribute: 'submit-format' },
    emptySubmit: { attribute: 'empty-submit' },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    clearable: { type: Boolean },
    clearTarget: { attribute: 'clear-target' },
    label: {},
    description: {},
    invalid: { type: Boolean, reflect: true },
    placeholder: {},
    devWarnings: { type: Boolean, attribute: 'dev-warnings' },
    now: { attribute: false },
    format: {},
    strictFormat: { type: Boolean, attribute: 'strict-format' },
    formatFallback: { attribute: 'format-fallback' },
    locale: {},
    hourCycle: { attribute: 'hour-cycle' },
    showSeconds: { type: Boolean, attribute: 'show-seconds' },
    periodValue: { attribute: 'period-value' },
    display: { reflect: true },
    open: { type: Boolean, reflect: true },
    placement: {},
    flip: { attribute: false },
    fallbackPlacements: { attribute: false },
    mobileMode: { attribute: 'mobile-mode', reflect: true },
    useNativeInput: { type: Boolean, attribute: 'use-native-input' },
  };

  declare value: unknown;

  declare defaultValue: unknown;

  declare valueType:
    'date' | 'iso' | 'epoch' | 'plain-date' | 'plain-time' | 'adapter' | 'auto';

  declare emitAs:
    | 'date'
    | 'iso'
    | 'epoch'
    | 'plain-date'
    | 'plain-time'
    | 'adapter'
    | 'mirror'
    | undefined;

  declare mode:
    | 'date'
    | 'time'
    | 'datetime'
    | 'month'
    | 'quarter'
    | 'year'
    | 'decade'
    | 'week';

  declare plainValues: boolean;

  declare isoFormat: 'date' | 'local' | 'utc' | 'offset' | undefined;

  declare isoPrecision: 'minute' | 'second' | 'millisecond' | undefined;

  declare epochUnit: 'ms' | 's' | undefined;

  declare timeZone: string | undefined;

  declare overlap: 'earlier' | 'later' | undefined;

  declare precision: 'day' | 'minute' | 'second' | 'millisecond' | undefined;

  declare precisionMode: 'truncate' | 'round' | undefined;

  declare minuteStep: number | undefined;

  declare min: unknown;

  declare max: unknown;

  declare outOfRange: 'clamp' | 'reject' | undefined;

  declare commitOn: 'input' | 'explicit' | undefined;

  declare normalizeOnReceive: boolean;

  declare adapter: object | string | undefined;

  /** Reads an incoming value; also told the picker's mode. */
  declare parseValue: ((raw: unknown, mode: string) => unknown) | undefined;

  /**
   * How values are written in the day modes: a token pattern such as
   * `dd.MM.yyyy`, or for a single date or several `iso` (`YYYY-MM-DD`), `date`
   * or `timestamp`. The last two are midnight of the selected day on this
   * machine, whatever `timeZone` says; use `valueType` for the zone's midnight.
   */
  declare valueFormat: string | undefined;
  /** `false` keeps a range with only a start out of events and output; default `true`. */
  declare emitPartialRange: boolean | undefined;

  /** Opens the popup when the input takes the focus. */
  declare openOnFocus: boolean | undefined;

  /** Typed digits fill the numeric date pattern and the separators appear by themselves. */
  declare mask: boolean | undefined;

  /** Accepts other separators, month names and a weekday in front of a typed date. */
  declare lenient: boolean | undefined;

  /** Accepts `5` or `3/5` and completes the rest from `referenceDate` (or today). */
  declare partialDateCompletion: boolean | undefined;

  /** Writes a value; also told the picker's mode. */
  declare serializeValue: ((value: unknown, mode: string) => unknown) | undefined;

  declare referenceDate: Date | number | undefined;

  declare defaultTime: string | undefined;

  declare preserveTimeOnDateChange: boolean;

  declare isEqual: ((a: unknown, b: unknown) => boolean) | undefined;

  declare equalityGranularity:
    'day' | 'minute' | 'second' | 'millisecond' | undefined;

  declare externalUpdatePolicy: 'overwrite' | 'defer' | 'ignore' | undefined;

  declare emptyValue: unknown;

  declare submitFormat: 'value' | 'iso' | 'date' | 'epoch';

  declare emptySubmit: 'omit' | 'empty';

  declare name: string;

  declare disabled: boolean;

  declare readonly: boolean;

  declare required: boolean;

  declare clearable: boolean;

  declare label: string;

  declare description: string;

  declare invalid: boolean;

  declare placeholder: string;

  declare devWarnings: boolean;

  declare now: (() => number) | undefined;

  declare format: string | undefined;

  declare strictFormat: boolean;

  /** `default` shows the default format of the mode when `format` does not fit it. */
  declare formatFallback: 'default' | undefined;

  declare locale: string | undefined;

  declare hourCycle: 'h12' | 'h23' | 'auto' | undefined;

  declare showSeconds: boolean;

  declare periodValue: 'start' | 'end' | 'range';

  declare display: 'popup' | 'inline';

  declare open: boolean;

  declare placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

  /** Popup collision handling; flip and shift are on unless set to `false`. */
  declare flip: boolean | undefined;

  declare fallbackPlacements: WarDateTimePickerPlacement[] | undefined;

  /** `timeOnly` clears only the time of a single date and time; a range or other value is cleared whole. */
  declare clearTarget: 'all' | 'timeOnly' | undefined;

  /** `sheet` or `popup` fixes the surface, `native` uses the browser's own field; `auto` follows the width. */
  declare mobileMode: 'auto' | 'sheet' | 'popup' | 'native' | undefined;

  /**
   * Uses the browser's own date or time field, which gets `min`, `max` and `step`. It has no
   * panel: disabled-time rules, templates and custom formats do not apply to it.
   */
  declare useNativeInput: boolean | undefined;

  constructor() {
    super();
    this.value = undefined;
    this.defaultValue = undefined;
    this.valueType = 'auto';
    this.mode = 'datetime';
    this.plainValues = false;
    this.normalizeOnReceive = false;
    this.preserveTimeOnDateChange = true;
    this.submitFormat = 'value';
    this.emptySubmit = 'omit';
    this.name = '';
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.clearable = false;
    this.label = '';
    this.description = '';
    this.invalid = false;
    this.placeholder = '';
    this.devWarnings = true;
    this.strictFormat = false;
    this.showSeconds = false;
    this.periodValue = 'start';
    this.display = 'popup';
    this.open = false;
    this.placement = 'bottom-start';
  }
}
