import type { WarDateTimePickerModeSwitchPolicy } from './date-time-picker-mode-switch.js';
import { parseList } from './date-time-picker-text-parsing.js';
import { type WarDateTimePickerRange } from './range-selection.js';
import { type WarDateTimePickerReselectMode, type WarDateTimePickerEdgeAdvance, type WarDateTimePickerIncompleteOnClose, type WarDateTimePickerRangeValidator } from './range-extras.js';
import { type WarDateTimePickerYearRange } from './header-dropdowns.js';
import { type WarDateTimePickerDisabledRange } from './day-rules.js';
import { type WarDateTimePickerValidator, type WarDateTimePickerAsyncValidator } from './validation.js';
import { type WarDateTimePickerKeyBindings } from './keymap.js';
import { type WarDateTimePickerSelection } from './multi-selection.js';
import { type PropertyDeclarations } from 'lit';
import { DateTimePickerComparePropertiesBase } from './date-time-picker-base-compare-properties.js';

/** Declares the selection extend mode and selected dates properties of the date-time picker. */
export class DateTimePickerSelectionPropertiesBase extends DateTimePickerComparePropertiesBase {
  static override properties: PropertyDeclarations = {
    disabledDates: {
      attribute: 'disabled-dates',
      converter: { fromAttribute: parseList },
    },
    disabledWeekdays: {
      attribute: 'disabled-weekdays',
      converter: { fromAttribute: (v: string | null) => parseList(v)?.map(Number) },
    },
    disabledRanges: { attribute: false },
    isDateDisabled: { attribute: false },
    loadUnavailable: { attribute: false },
    validators: { attribute: false },
    asyncValidator: { attribute: false },
    errorMessages: { attribute: false },
    showValidationOn: { attribute: 'show-validation-on' },
    serializeForm: { attribute: false },
    keyBindings: { attribute: false },
    typeToJump: { type: Boolean, attribute: 'type-to-jump' },
    typeAheadTimeout: { type: Number, attribute: 'type-ahead-timeout' },
    shortcutHelp: { type: Boolean, attribute: 'shortcut-help' },
    showTodayButton: { type: Boolean, attribute: 'show-today-button' },
    showClearButton: { type: Boolean, attribute: 'show-clear-button' },
    selection: { reflect: true },
    modeSwitchPolicy: { attribute: 'mode-switch-policy' },
    selectedDates: { attribute: false },
    tick: { state: true },
    editing: { state: true },
    reselectMode: { attribute: 'reselect-mode' },
    shiftExtendMode: { attribute: 'shift-extend-mode' },
    edgeDrag: { type: Boolean, attribute: 'edge-drag' },
    rangeAnnouncements: { type: Boolean, attribute: 'range-announcements' },
    formatAnnouncement: { attribute: false },
    activeEdgeAdvance: { attribute: 'active-edge-advance' },
    closeOnComplete: { type: Boolean, attribute: 'close-on-complete' },
    allowOpenStart: { type: Boolean, attribute: 'allow-open-start' },
    incompleteOnClose: { attribute: 'incomplete-on-close' },
    stampEvents: { type: Boolean, attribute: 'stamp-events' },
    exclusiveEnd: { type: Boolean, attribute: 'exclusive-end' },
    showRangeEnds: { type: Boolean, attribute: 'show-range-ends' },
    noSameDay: { type: Boolean, attribute: 'no-same-day' },
    shiftOnSelect: { attribute: 'shift-on-select' },
    scrollMode: { type: Boolean, attribute: 'scroll-mode' },
    scrollMonths: { type: Number, attribute: 'scroll-months' },
    virtualize: { type: Boolean },
    overscanMonths: { type: Number, attribute: 'overscan-months' },
    infiniteScroll: { type: Boolean, attribute: 'infinite-scroll' },
    stickyMonthHeaders: { type: Boolean, attribute: 'sticky-month-headers' },
    scrollBehavior: { attribute: 'scroll-behavior' },
    rangeMonths: { type: Number, attribute: 'range-months' },
    numberOfMonths: { type: Number, attribute: 'number-of-months' },
    panelOrientation: { attribute: 'panel-orientation' },
    responsiveBreakpoint: { type: Number, attribute: 'responsive-breakpoint' },
    panelGap: { type: Number, attribute: 'panel-gap' },
    monthsPerRow: { type: Number, attribute: 'months-per-row' },
    navigationStep: { type: Number, attribute: 'navigation-step' },
    pagedNavigation: { type: Boolean, attribute: 'paged-navigation' },
    showFastJump: { type: Boolean, attribute: 'show-fast-jump' },
    fastJumpStep: { type: Number, attribute: 'fast-jump-step' },
    monthDropdown: { type: Boolean, attribute: 'month-dropdown' },
    yearDropdown: { type: Boolean, attribute: 'year-dropdown' },
    yearRange: { attribute: false },
    yearOrder: { attribute: 'year-order' },
    rangeSummary: { type: Boolean, attribute: 'range-summary' },
    rangeValidator: { attribute: false },
    rangeTimes: { type: Boolean, attribute: 'range-times' },
    defaultStartTime: { attribute: 'default-start-time' },
    defaultEndTime: { attribute: 'default-end-time' },
    rangeInputs: { type: Boolean, attribute: 'range-inputs' },
    activeEnd: { state: true },
    draft: { state: true },
    tab: { state: true },
    mobile: { state: true },
  };

  /** 'active-endpoint' grows a committed range from the endpoint under focus. */
  declare shiftExtendMode: 'anchor-start' | 'active-endpoint' | undefined;

  /** Dragging the start or end cell of a complete range moves only that edge. */
  declare edgeDrag: boolean | undefined;

  /** Announces range progress (start chosen, range committed) in the live region. */
  declare rangeAnnouncements: boolean | undefined;

  /** Overrides the announcement text for a range change. */
  declare formatAnnouncement:
    ((range: WarDateTimePickerRange, text: string) => string) | undefined;

  declare reselectMode: WarDateTimePickerReselectMode | undefined;

  /** After an edge is set: toggle to the other edge, stay on it, or follow the natural order. */
  declare activeEdgeAdvance: WarDateTimePickerEdgeAdvance | undefined;

  /** Closes the popup once both ends are set (alias of closeOnSelect for ranges). */
  declare closeOnComplete: boolean | undefined;

  /** Lets the end be chosen first, giving an open-start range. */
  declare allowOpenStart: boolean | undefined;

  /** Closing with only a start: keep it, revert to the last full range, or make it a one-day range. */
  declare incompleteOnClose: WarDateTimePickerIncompleteOnClose | undefined;

  /** Adds `sequence` and `timestamp` to every event detail. */
  declare stampEvents: boolean | undefined;

  /** Reports the range end as the exclusive day after the last night, for booking systems. */
  declare exclusiveEnd: boolean | undefined;

  declare showRangeEnds: boolean | undefined;

  declare noSameDay: boolean | undefined;

  /** With several panes, `start-to-first-pane` moves the clicked month to the first pane. */
  declare shiftOnSelect: 'none' | 'start-to-first-pane' | undefined;

  /** Renders the months in one scrollable column instead of paging. */
  declare scrollMode: boolean | undefined;

  /** Months in the scrollable column (1 to 1200). */
  declare scrollMonths: number | undefined;

  /** In scroll mode, only months near the viewport render their days. */
  declare virtualize: boolean | undefined;

  declare overscanMonths: number | undefined;

  /** Extends the scrollable list by a year when the end nears. */
  declare infiniteScroll: boolean | undefined;

  declare stickyMonthHeaders: boolean | undefined;

  declare scrollBehavior: 'auto' | 'smooth' | undefined;

  declare rangeMonths: number | undefined;

  /** Month panels (1 to 4); the arrows then move all of them together. */
  declare numberOfMonths: number | undefined;

  declare panelOrientation: 'horizontal' | 'vertical' | 'auto' | undefined;

  /** In `auto` orientation, panels stack when the parent element is narrower (px). */
  declare responsiveBreakpoint: number | undefined;

  declare panelGap: number | undefined;

  /** Month panels in one row; more panels wrap to new rows, filled from the reading start. */
  declare monthsPerRow: number | undefined;

  /** Months moved by the arrows (default 1). */
  declare navigationStep: number | undefined;

  declare pagedNavigation: boolean | undefined;

  declare showFastJump: boolean | undefined;

  declare fastJumpStep: number | undefined;

  /** Native month and year selects in the header of the day view. */
  declare monthDropdown: boolean | undefined;

  declare yearDropdown: boolean | undefined;

  declare yearRange: WarDateTimePickerYearRange | undefined;

  declare yearOrder: 'asc' | 'desc' | undefined;

  declare rangeSummary: boolean | undefined;

  declare rangeValidator: WarDateTimePickerRangeValidator | undefined;

  declare rangeTimes: boolean | undefined;

  declare defaultStartTime: string | undefined;

  declare defaultEndTime: string | undefined;

  declare rangeInputs: boolean | undefined;

  declare protected activeEnd: 'start' | 'end' | undefined;

  declare protected draft: number | undefined;

  declare protected tab: 'date' | 'time';

  declare protected mobile: boolean;

  declare protected tick: number;

  declare protected editing: string | undefined;

  /** Calendar days (`yyyy-mm-dd`) that cannot be chosen. */
  declare disabledDates: string[] | undefined;

  /** Weekdays that cannot be chosen, 0 is Sunday. */
  declare disabledWeekdays: number[] | undefined;

  declare disabledRanges: WarDateTimePickerDisabledRange[] | undefined;

  /** Return true, or a reason, to disable a day. The date is midnight UTC of the day. */
  declare isDateDisabled: ((date: Date) => boolean | string) | undefined;

  /** Resolves the unavailable days of the month on screen. */
  declare loadUnavailable:
    | ((month: { year: number; month: number }) => Promise<readonly string[]>)
    | undefined;

  declare validators: WarDateTimePickerValidator[] | undefined;

  declare asyncValidator: WarDateTimePickerAsyncValidator | undefined;

  /** Replaces built-in messages by reason, for translation. */
  declare errorMessages: Record<string, string> | undefined;

  declare showValidationOn: 'immediate' | 'blur' | 'submit' | undefined;

  /** Builds the submitted form value from the selected day. */
  declare serializeForm:
    ((value: unknown) => string | FormData | null) | undefined;

  declare keyBindings: WarDateTimePickerKeyBindings | undefined;

  declare typeToJump: boolean | undefined;
  /** Milliseconds `typeToJump` keeps what was typed; 900 when unset. */
  declare typeAheadTimeout: number | undefined;

  declare shortcutHelp: boolean | undefined;

  declare showTodayButton: boolean | undefined;

  declare showClearButton: boolean | undefined;

  declare selection: WarDateTimePickerSelection | undefined;

  /**
   * What a change of `selection` or of the mode does with the value: `clear` it,
   * `convert` it or keep its first day, and say so with
   * `war-selection-mode-change`. Without it nothing changes.
   */
  declare modeSwitchPolicy: WarDateTimePickerModeSwitchPolicy | undefined;

  /** Chosen days (`yyyy-MM-dd`, pick order) when `selection` is `multiple`. */
  declare selectedDates: string[] | undefined;

  constructor() {
    super();
    this.tick = 0;
    this.draft = undefined;
    this.tab = 'date';
    this.mobile = false;
  }
}
