import { type WarDateTimePickerTimeView, type WarDateTimePickerFormatContext, type WarDateTimePickerParseContext, type WarDateTimePickerSlotContext, type WarDateTimePickerSlotContent, type WarDateTimePickerCellContext } from './time-panel.js';
import { type WarDateTimePickerConstraintPreset, type WarDateTimePickerTimeValidator, type WarDateTimePickerAsyncTimeValidator } from './time-rules.js';
import { type PropertyDeclarations } from 'lit';
import { DateTimePickerPopupPropertiesBase } from './date-time-picker-base-popup-properties.js';

/** Declares the label, locale and separator properties of the date-time picker. */
export class DateTimePickerLabelsPropertiesBase extends DateTimePickerPopupPropertiesBase {
  static override properties: PropertyDeclarations = {
    nowLabel: { attribute: 'now-label' },
    nowRounding: { attribute: 'now-rounding' },
    timeView: { attribute: 'time-view' },
    allowPartial: { attribute: 'allow-partial', converter: (value: string | null) => (value === null ? undefined : value !== 'false') },
    segmentedInput: { type: Boolean, attribute: 'segmented-input' },
    spinAcceleration: { attribute: 'spin-acceleration', converter: (value: string | null) => value !== 'false' },
    wrapAround: { type: Boolean, attribute: 'wrap-around' },
    innerRingPosition: { attribute: 'inner-ring-position' },
    typeaheadTimeout: { type: Number, attribute: 'typeahead-timeout' },
    pageSize: { type: Number, attribute: 'page-size' },
    wrapNavigation: { type: Boolean, attribute: 'wrap-navigation' },
    clockAutoAdvance: { type: Boolean, attribute: 'clock-auto-advance' },
    clockInnerRing: { type: Boolean, attribute: 'clock-inner-ring' },
    clockInnerHours: { attribute: 'clock-inner-hours' },
    clockDrag: { type: Boolean, attribute: 'clock-drag' },
    dragSnap: { attribute: 'drag-snap' },
    stepperRepeatDelay: { type: Number, attribute: 'stepper-repeat-delay' },
    stepperRepeatRate: { type: Number, attribute: 'stepper-repeat-rate' },
    stepperWrap: { type: Boolean, attribute: 'stepper-wrap' },
    stepperCarry: { type: Boolean, attribute: 'stepper-carry' },
    nowTimeZone: { attribute: 'now-time-zone' },
    separator: { attribute: 'separator' },
    parseSeparators: { attribute: false },
    disabledHours: { attribute: false },
    disabledMinutes: { attribute: false },
    disabledSeconds: { attribute: false },
    constraintPreset: { attribute: 'constraint-preset' },
    presetOverrides: { attribute: false },
    allowOvernight: { type: Boolean, attribute: 'allow-overnight' },
    overnightListOrder: { attribute: 'overnight-list-order' },
    timeValidators: { attribute: false },
    stopOnFirstError: { type: Boolean, attribute: 'stop-on-first-error' },
    asyncTimeValidator: { attribute: false },
    asyncDebounce: { type: Number, attribute: 'async-debounce' },
    asyncFailure: { attribute: 'async-failure' },
    submitWhilePending: { attribute: 'submit-while-pending' },
    linkedTo: { attribute: 'linked-to' },
    minDuration: { attribute: 'min-duration' },
    maxDuration: { attribute: 'max-duration' },
    autoAdjustEnd: { type: Boolean, attribute: 'auto-adjust-end' },
    relativeRefreshInterval: {
      type: Number,
      attribute: 'relative-refresh-interval',
    },
    disabledOptionMode: { attribute: 'disabled-option-mode' },
    emptyListMessage: { attribute: 'empty-list-message' },
    pendingTick: { state: true },
    timeSelections: { attribute: false },
    timeMultiple: { type: Boolean, attribute: 'time-multiple' },
    slotRange: { attribute: false },
    formatter: { attribute: false },
    parser: { attribute: false },
    timeViews: { attribute: false },
    showViewToggle: { type: Boolean, attribute: 'show-view-toggle' },
    timeViewControlled: { type: Boolean, attribute: 'time-view-controlled' },
    renderSlot: { attribute: false },
    slotClassName: { attribute: false },
    getOptionLabel: { attribute: false },
    slotMeta: { attribute: false },
    slotTemplate: { attribute: false },
    timeCellTemplate: { attribute: false },
    getOptionDescription: { attribute: false },
  };

  declare nowLabel: string | undefined;

  /** `step` snaps Now to the minute (or second) step. */
  declare nowRounding: 'none' | 'step';

  /** Time panel as scrolling columns or a single list of slots. */
  declare timeView: WarDateTimePickerTimeView;

  /** Hours (0-23) that cannot be chosen, whatever the display format. */
  declare disabledHours: number[] | undefined;

  declare disabledMinutes: number[] | undefined;

  declare disabledSeconds: number[] | undefined;

  /** Name of a constraint preset: `business`, `extended`, `retail` or one you registered. */
  declare constraintPreset: string | undefined;

  /** Preset fields replaced one by one (explicit properties still win). */
  declare presetOverrides: WarDateTimePickerConstraintPreset | undefined;

  /** A minTime after maxTime is a window across midnight. */
  declare allowOvernight: boolean | undefined;

  /** `from-min` starts the hour list at minTime and continues through midnight. */
  declare overnightListOrder: 'clock' | 'from-min' | undefined;

  /** Custom checks of the chosen time, run after the built-in constraints pass. */
  declare timeValidators: WarDateTimePickerTimeValidator[] | undefined;

  /** Report only the first custom failure. */
  declare stopOnFirstError: boolean | undefined;

  /** Server-style check of the chosen time (latest only, abortable). */
  declare asyncTimeValidator: WarDateTimePickerAsyncTimeValidator | undefined;

  declare asyncDebounce: number;

  /** `allow` keeps a failed check from blocking; `block` treats it as invalid. */
  declare asyncFailure: 'allow' | 'block';

  /** `block` keeps the form invalid until the pending check ends. */
  declare submitWhilePending: 'allow' | 'block';

  /** Id (or element) of the start picker this end picker follows. */
  declare linkedTo: string | HTMLElement | undefined;

  /** Shortest and longest span: an ISO duration or HH:mm, or a number of minutes. */
  declare minDuration: string | number | undefined;

  declare maxDuration: string | number | undefined;

  /** Move the end when the start change would make it invalid, keeping the duration. */
  declare autoAdjustEnd: boolean | undefined;

  /** Milliseconds between re-evaluations of relative bounds such as `now+PT30M`. */
  declare relativeRefreshInterval: number | undefined;

  /** What a disabled option looks like: shown disabled, hidden, or disabled with its reason. */
  declare disabledOptionMode:
    'disable' | 'hide' | 'disable-with-reason' | undefined;

  declare emptyListMessage: string | undefined;

  declare protected pendingTick: number;

  /** Chosen times (`HH:mm`) in a multiple selection; the list shows them selected. */
  declare timeSelections: string[] | undefined;

  /** A slot click reports `time-toggle` instead of choosing the time. */
  declare timeMultiple: boolean | undefined;

  /** Marks a slot as the range `start`, `end` or `in` between, for highlighting. */
  declare slotRange:
    ((time: string) => 'start' | 'end' | 'in' | undefined) | undefined;

  /** Custom display text; return undefined to use the built-in text. */
  declare formatter:
    | ((
        value: Date,
        context: WarDateTimePickerFormatContext,
      ) => string | undefined)
    | undefined;

  /** Custom typed-text reading; return undefined to use the built-in parser. */
  declare parser:
    | ((
        text: string,
        context: WarDateTimePickerParseContext,
      ) => Date | number | null | undefined)
    | undefined;

  /** The views the time panel can show; the toggle cycles through them. */
  declare timeViews: WarDateTimePickerTimeView[] | undefined;

  /** Shows the view toggle when more than one view is allowed. */
  declare showViewToggle: boolean;

  /** The toggle only reports the wish; the host changes `timeView`. */
  declare timeViewControlled: boolean;

  /** Custom content of a time slot in the list view. */
  declare renderSlot:
    | ((context: WarDateTimePickerSlotContext) => WarDateTimePickerSlotContent)
    | undefined;

  /** Extra class names for a time slot; state attributes are untouched. */
  declare slotClassName:
    ((context: WarDateTimePickerSlotContext) => string) | undefined;

  /** Accessible name of a time slot; defaults to the time. */
  declare getOptionLabel:
    ((context: WarDateTimePickerSlotContext) => string) | undefined;

  /** Data handed to the slot callbacks, keyed by `HH:mm`. */
  declare slotMeta: Record<string, unknown> | undefined;

  /** Milliseconds a typed digit sequence in a column stays one search. */
  declare typeaheadTimeout: number;

  /** Options moved by PageUp and PageDown in a column. */
  declare pageSize: number;

  /** Arrow keys wrap from the last option to the first in a column. */
  declare wrapNavigation: boolean;

  /** The clock moves on to minutes (then seconds) after a pick. */
  declare clockAutoAdvance: boolean;

  /** A 24-hour clock shows 13-00 on an inner ring. */
  declare clockInnerRing: boolean;

  /** `13-00` (default), or `12-23`: the outer ring then holds 0 to 11. */
  declare clockInnerHours: '13-00' | '12-23' | undefined;

  /** The clock hand can be dragged. */
  declare clockDrag: boolean;

  /** Dragging snaps to the step or to the five-unit labels. */
  declare dragSnap: 'step' | 'label';

  declare stepperRepeatDelay: number;

  declare stepperRepeatRate: number;

  /** Stepper buttons wrap at the bounds instead of stopping. */
  declare stepperWrap: boolean;

  /** A minute or second rolling over moves the hour. */
  declare stepperCarry: boolean;

  /** IANA zone whose wall clock the Now button reads; the display zone when unset. */
  declare nowTimeZone: string | undefined;

  /** Text between hour and minute: `auto` takes the locale's, otherwise up to five characters. */
  declare separator: string | undefined;

  /** Other separators accepted when typing a time. */
  declare parseSeparators: string[] | undefined;

  /** Like `renderSlot`. */
  declare slotTemplate: ((context: WarDateTimePickerSlotContext) => WarDateTimePickerSlotContent) | undefined;

  /** Content of a time column cell; return nothing to keep the number. Not for buttons or links. */
  declare timeCellTemplate: ((context: WarDateTimePickerCellContext) => WarDateTimePickerSlotContent | undefined) | undefined;

  /** Words added after the time in the accessible name of a slot or cell. */
  declare getOptionDescription: ((context: { value: string }) => string | undefined) | undefined;

  constructor() {
    super();
    this.nowRounding = 'none';
    this.timeView = 'columns';
    this.typeaheadTimeout = 800;
    this.pageSize = 10;
    this.wrapNavigation = false;
    this.clockAutoAdvance = true;
    this.clockInnerRing = false;
    this.clockDrag = true;
    this.dragSnap = 'step';
    this.stepperRepeatDelay = 500;
    this.stepperRepeatRate = 150;
    this.stepperWrap = false;
    this.stepperCarry = false;
    this.asyncDebounce = 300;
    this.asyncFailure = 'allow';
    this.submitWhilePending = 'block';
    this.pendingTick = 0;
    this.showViewToggle = true;
    this.timeViewControlled = false;
    this.spinAcceleration = true;
  }

  /** False sends `null` when the field is left with a half-typed time; unset keeps the last value. */
  declare allowPartial: boolean | undefined;

  /**
   * Splits the input into segments. Each time column and segment is one tab stop. An hour digit
   * stays until `:`, Right or the next digit; on a 12-hour clock a second digit that does not
   * fit starts the hour again (1 then 3 gives 3).
   */
  declare segmentedInput: boolean | undefined;

  /** Holding a stepper button repeats faster and faster; false keeps `stepperRepeatRate`. */
  declare spinAcceleration: boolean;

  /** Lets the stepper wrap from the last value to the first, like `stepperWrap`. */
  declare wrapAround: boolean | undefined;

  /** Where the second ring of the 24-hour clock sits; `outer` puts it outside the first. */
  declare innerRingPosition: 'inner' | 'outer' | undefined;
}
