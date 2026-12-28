import { type WarDateTimePickerReversePolicy } from './range-extras.js';
import { type WarDateTimePickerValueShape, type WarDateTimePickerEndBoundary, type WarDateTimePickerRangeAdapter } from './range-shape.js';
import { type WarDateTimePickerRange } from './range-selection.js';
import { type WarDateTimePickerRangeGranularity, type WarDateTimePickerPeriod, type WarDateTimePickerRetailCalendar } from './range-granularity.js';
import { type WarDateTimePickerTimePrecision } from './range-time.js';
import { type WarDateTimePickerValidateOn, type WarDateTimePickerErrorDisplay } from './range-bounds.js';
import { type WarDateTimePickerPreset } from './presets.js';
import { type WarDateTimePickerCompareMode } from './range-compare.js';
import { type PropertyDeclarations } from 'lit';
import { DateTimePickerClockPropertiesBase } from './date-time-picker-base-clock-properties.js';

/** Declares the position target and compare resolver properties of the date-time picker. */
export class DateTimePickerPositionPropertiesBase extends DateTimePickerClockPropertiesBase {
  static override properties: PropertyDeclarations = {
    positionTarget: { attribute: 'position-target' },
    resizeBehavior: { attribute: 'resize-behavior' },
    reversePolicy: { attribute: 'reverse-policy' },
    touchDragDelay: { type: Number, attribute: 'touch-drag-delay' },
    autoNavigateDelay: { type: Number, attribute: 'auto-navigate-delay' },
    navigationAnimation: { attribute: 'navigation-animation' },
    rangeGranularity: { attribute: 'range-granularity' },
    customPeriods: { attribute: false },
    retailCalendar: { attribute: false },
    singlePeriod: { type: Boolean, attribute: 'single-period' },
    minPeriods: { type: Number, attribute: 'min-periods' },
    maxPeriods: { type: Number, attribute: 'max-periods' },
    showRangeTime: { type: Boolean, attribute: 'show-range-time' },
    rangeStartPolicy: { attribute: 'range-start-policy' },
    endpointTabs: { type: Boolean, attribute: 'endpoint-tabs' },
    contiguousOnly: { type: Boolean, attribute: 'contiguous-only' },
    startTimeEnabled: { type: Boolean, attribute: 'start-time-enabled' },
    endTimeEnabled: { type: Boolean, attribute: 'end-time-enabled' },
    timeRequired: { type: Boolean, attribute: 'time-required' },
    rangeTimePrecision: { attribute: 'range-time-precision' },
    rangeTimeLayout: { attribute: 'range-time-layout' },
    allDay: { type: Boolean, attribute: 'all-day' },
    showAllDayToggle: { type: Boolean, attribute: 'show-all-day-toggle' },
    rangeMinTime: { attribute: 'range-min-time' },
    rangeMaxTime: { attribute: 'range-max-time' },
    showDuration: { type: Boolean, attribute: 'show-duration' },
    rangeTimeOnly: { type: Boolean, attribute: 'range-time-only' },
    showTimeZoneLabel: { type: Boolean, attribute: 'show-time-zone-label' },
    dstGapPolicy: { attribute: 'dst-gap-policy' },
    disabledRangeTime: { attribute: false },
    timePresets: { attribute: false },
    nowTime: { attribute: false },
    minRelative: { attribute: 'min-relative' },
    maxRelative: { attribute: 'max-relative' },
    spanExcludesDisabled: {
      type: Boolean,
      attribute: 'span-excludes-disabled',
    },
    minSpanFor: { attribute: false },
    maxSpanFor: { attribute: false },
    validateOn: { attribute: 'validate-on' },
    errorDisplay: { attribute: 'error-display' },
    messageResolver: { attribute: false },
    skipDisabledOnArrow: { type: Boolean, attribute: 'skip-disabled-on-arrow' },
    presetInvalidBehavior: { attribute: 'preset-invalid-behavior' },
    presetPlacement: { attribute: 'preset-placement' },
    presetBreakpoint: { type: Number, attribute: 'preset-breakpoint' },
    presetDropdownLabel: { attribute: 'preset-dropdown-label' },
    presetPreview: { type: Boolean, attribute: 'preset-preview' },
    presetTemplate: { attribute: false },
    recentPresets: { type: Boolean, attribute: 'recent-presets' },
    recentLimit: { type: Number, attribute: 'recent-limit' },
    pinnablePresets: { type: Boolean, attribute: 'pinnable-presets' },
    presetStorage: { attribute: 'preset-storage' },
    compareEnabled: { type: Boolean, attribute: 'compare-enabled' },
    compareMode: { attribute: 'compare-mode' },
    compareValue: { attribute: false },
    compareLockLength: { type: Boolean, attribute: 'compare-lock-length' },
    compareResolver: { attribute: false },
    valueShape: { attribute: 'value-shape' },
    endBoundary: { attribute: 'end-boundary' },
    rangeAdapter: { attribute: false },
    formatRangeValue: { attribute: false },
    parseRangeValue: { attribute: false },
    loopColumns: { type: Boolean, attribute: 'loop-columns' },
    snapScroll: { type: Boolean, attribute: 'snap-scroll' },
    snapSelects: { type: Boolean, attribute: 'snap-selects' },
  };

  /** CSS selector of the element the popup aligns to instead of the field. */
  declare positionTarget: string | undefined;

  /** What a window resize does to an open popup. */
  declare resizeBehavior: 'reposition' | 'close' | undefined;

  declare reversePolicy: WarDateTimePickerReversePolicy | undefined;

  /** External range shape: `{ start, end }` or `[start, end]`. */
  declare valueShape: WarDateTimePickerValueShape | undefined;

  /** `exclusive` reports the day after the last selected day as the end. */
  declare endBoundary: WarDateTimePickerEndBoundary | undefined;

  /** Converts ISO days to the consumer's date type: `iso`, `date` or a custom adapter. */
  declare rangeAdapter:
    'iso' | 'date' | WarDateTimePickerRangeAdapter | undefined;

  declare formatRangeValue:
    ((range: WarDateTimePickerRange) => unknown) | undefined;

  declare parseRangeValue:
    ((raw: unknown) => WarDateTimePickerRange | null) | undefined;

  /** Milliseconds a touch must be held before a drag selection starts; a tap stays a click. */
  declare touchDragDelay: number | undefined;

  /** While a selection is in progress, hovering a month arrow navigates every this many ms; null/0 disables. */
  declare autoNavigateDelay: number | null | undefined;

  /** Animates month changes: `slide` shows the direction of travel, `fade` cross-fades. Off by default, and off under reduced motion. */
  declare navigationAnimation: 'slide' | 'fade' | undefined;

  /** Snaps range ends to whole periods: week, month, quarter, year, custom or retail. */
  declare rangeGranularity: WarDateTimePickerRangeGranularity | undefined;

  /** Explicit periods, or a function returning the period of a day, for `custom` granularity. */
  declare customPeriods:
    | readonly WarDateTimePickerPeriod[]
    | ((day: string) => WarDateTimePickerPeriod | undefined)
    | undefined;

  /** Period layout for `retail` granularity (4-4-5, 53-week years). */
  declare retailCalendar: WarDateTimePickerRetailCalendar | undefined;

  /** One click selects a whole period. */
  declare singlePeriod: boolean | undefined;

  /** Fewest and most periods a range may span. */
  declare minPeriods: number | undefined;

  declare maxPeriods: number | undefined;

  /** Shows start and end time inputs under the calendar. */
  declare showRangeTime: boolean | undefined;

  /** What a start moved past the end does to it: keep the minimum duration, or empty it. */
  declare rangeStartPolicy: 'shift' | 'clear' | 'keep-duration' | undefined;

  /** Start and End tabs: the time panel edits one end at a time. */
  declare endpointTabs: boolean | undefined;

  /** Refuses a range that spans disabled days or times. */
  declare contiguousOnly: boolean | undefined;

  declare startTimeEnabled: boolean | undefined;

  declare endTimeEnabled: boolean | undefined;

  /** A range without both times is invalid. */
  declare timeRequired: boolean | undefined;

  declare rangeTimePrecision: WarDateTimePickerTimePrecision | undefined;

  /** `inputs` (typed), `columns` (hour/minute lists) or `dial` (numbered ring). */
  declare rangeTimeLayout: 'inputs' | 'columns' | 'dial' | undefined;

  declare allDay: boolean | undefined;

  declare showAllDayToggle: boolean | undefined;

  declare rangeMinTime: string | undefined;

  declare rangeMaxTime: string | undefined;

  declare showDuration: boolean | undefined;

  /** Hides the calendar: the picker chooses only a start and end time. */
  declare rangeTimeOnly: boolean | undefined;

  declare showTimeZoneLabel: boolean | undefined;

  declare dstGapPolicy: 'forward' | 'reject' | undefined;

  declare disabledRangeTime:
    ((time: string, edge: 'start' | 'end') => boolean) | undefined;

  /** Quick start/end pairs, e.g. working hours. */
  declare timePresets:
    | readonly { id: string; label: string; start: string; end: string }[]
    | undefined;

  /** Overrides the clock for the Now button (`HH:mm`). */
  declare nowTime: string | undefined;

  /** Relative bounds such as `today`, `-30d`, `+1y`, re-evaluated by reevaluateBounds(). */
  declare minRelative: string | undefined;

  declare maxRelative: string | undefined;

  /** Span limits count only days that are not disabled. */
  declare spanExcludesDisabled: boolean | undefined;

  /** Span limits that depend on the chosen start day. */
  declare minSpanFor: ((start: string) => number | undefined) | undefined;

  declare maxSpanFor: ((start: string) => number | undefined) | undefined;

  /** When range errors appear: on every change, after blur, or after submit. */
  declare validateOn: WarDateTimePickerValidateOn | undefined;

  declare errorDisplay: WarDateTimePickerErrorDisplay | undefined;

  /** Builds the message for a violation code. */
  declare messageResolver:
    ((code: string, context: { locale: string }) => string) | undefined;

  declare skipDisabledOnArrow: boolean | undefined;

  /** A preset that breaks a rule: `disable` (default) or `clamp` it into the allowed window. */
  declare presetInvalidBehavior: 'disable' | 'clamp' | undefined;

  /** Where presets sit: side, footer, top, dropdown or hidden; presetBreakpoint switches to a dropdown below that width. */
  declare presetPlacement:
    'side' | 'footer' | 'top' | 'dropdown' | 'hidden' | undefined;

  declare presetBreakpoint: number | undefined;

  declare presetDropdownLabel: string | undefined;

  /** Hovering or focusing a preset previews its range on the calendar. */
  declare presetPreview: boolean | undefined;

  declare presetTemplate:
    | ((
        preset: WarDateTimePickerPreset,
        range: { start: string; end: string } | undefined,
      ) => unknown)
    | undefined;

  declare recentPresets: boolean | undefined;

  declare recentLimit: number | undefined;

  declare pinnablePresets: boolean | undefined;

  /** localStorage key that remembers recent and pinned presets; unset keeps them in memory. */
  declare presetStorage: string | undefined;

  /** Adds a secondary comparison range next to the primary one. */
  declare compareEnabled: boolean | undefined;

  declare compareMode: WarDateTimePickerCompareMode | undefined;

  /** The comparison range when compareMode is `custom`. */
  declare compareValue: { start: string; end: string } | undefined;

  /** A custom comparison keeps the length of the primary range. */
  declare compareLockLength: boolean | undefined;

  /** Computes the comparison range yourself (fiscal calendars and the like). */
  declare compareResolver:
    | ((primary: { start: string; end: string }) => {
        start: string;
        end: string;
      } | null)
    | undefined;

  /**
   * Time columns scroll round from the last value to the first. A column holds one button per
   * value, so the page does not grow while it turns.
   */
  declare loopColumns: boolean | undefined;

  /** Time columns stop with a cell exactly in the middle, with room to centre the ends. */
  declare snapScroll: boolean | undefined;

  /** The cell a column stops on becomes the value. */
  declare snapSelects: boolean | undefined;

  constructor() {
    super();

  }
}
