import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import type { WarDateTimePickerCalendarContext } from './calendar-context.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import {
  DateTimeModel,
  type DateTimeConfig,
  type DateTimeChangeSource,
} from '@warlockcode/warui-core/datetime/model';
import { SegmentEditor, type SegmentKind } from '@warlockcode/warui-core/datetime/segments';
import {
  type TwoDigitYearOptions,
  dayPeriods,
  analyzeFormat,
  defaultPattern,
  formatTokens,
  monthNames,
  parseTokens,
  weekdayNames,
  type FormatOptions,
  type ParsedParts,
} from '@warlockcode/warui-core/datetime/format';
import {
  addUnits,
  monthGrid,
  periodBounds,
  representative,
  resolveViews,
  startOfDay,
  viewLadder,
  weekNumber,
  weekStartOf,
  weekSystem,
  type PeriodOptions,
  type PickerMode,
  type ViewName,
} from '@warlockcode/warui-core/datetime/period';
import {
  formatWall,
  type InvalidReason,
  type Precision,
  type ValueType,
} from '@warlockcode/warui-core/datetime/codec';
import {
  partsToWall,
  wallParts,
  instantToWall,
  resolveZone,
} from '@warlockcode/warui-core/datetime/zone';
import { type WarDateAdapter } from '@warlockcode/warui-core/datetime/adapter';
import {
  OverlayController,
  type OverlayCloseReason,
  type OverlayOptions,
} from '../../controllers/overlay/overlay-controller.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

import {
  DAY_MS,
  dayProblem,
  dayWall,
  isoDay,
  spanBlocked,
  type DayProblem,
  type DayRuleSet,
  type WarDateTimePickerDisabledRange,
  type WarDateTimePickerRuleCode,
} from './day-rules.js';
import {
  completeDate,
  looseDate,
  maskDate,
  valueFormatHooks,
  timeValueFormatHooks,
} from './entry.js';
import {
  constraintConflicts,
  dayPredicate,
  nearestAllowed,
  timeOptionBlocked,
  timeProblem,
  type ConstraintSet,
  type WarDateTimePickerDisabledTime,
  type WarDateTimePickerTimeUnit,
} from './constraints.js';
import {
  shorthandWall,
  styledText,
  zoneText,
  type WarDateTimePickerFormatStyle,
  type WarDateTimePickerHeaderFormats,
  type WarDateTimePickerShorthands,
} from './text-formats.js';
import {
  advanceEdge,
  reselectRange,
  type WarDateTimePickerEdgeAdvance,
  type WarDateTimePickerIncompleteOnClose,
  type WarDateTimePickerReselectMode,
  rangeSummaryText,
  type WarDateTimePickerRangeValidator,
  type WarDateTimePickerReversePolicy,
} from './range-extras.js';
import {
  createCapabilities,
  createEventStamper,
  clampPanes,
  distributeFragment,
  offsetOfMonth,
  shiftPanesOnSelect,
  snapToStep,
  topMonthAt,
  virtualWindow,
  toExclusiveEnd,
  type PickerCapabilities,
} from './range-more.js';
import { extraPickerStyles } from './more-styles.js';
import {
  EventHub,
  summarizeValidity,
  type ValidationResult,
  type WarDateTimeFocusTarget,
  type WarDateTimeHandler,
  type WarDateTimeSubscribeOptions,
} from './api.js';
import type {
  OffsetLabelFormat,
  WarDateTimePickerValueMode,
  WarDateTimePickerZoneFallback,
  WarDateTimePickerZoneProvider,
  ZoneMessageKey,
} from './zones.js';
import {
  durationLabel,
  minutesOf,
  snapWall,
  timeSlots,
  type WarDateTimePickerStepRounding,
} from './time-view.js';
import { en as dateTimePickerEnglish } from '@warlockcode/warui-core/i18n/messages/date-time-picker';
import { registerMessages } from '../../base/messages.js';

registerMessages('date-time-picker', 'en', dateTimePickerEnglish);
export type {
  WarDateTimePickerDisabledTime,
  WarDateTimePickerFormatStyle,
  WarDateTimePickerHeaderFormats,
  WarDateTimePickerRangeValidator,
  WarDateTimePickerReversePolicy,
  WarDateTimePickerReselectMode,
  WarDayMeta,
  WarDayCategory,
  WarHeatmapOptions,
  WarDateTimePickerCompareMode,
  WarDateTimePickerNamedRange,
  WarDateTimePickerOverlapPolicy,
  WarDateTimePickerTimePrecision,
  WarDateTimePickerRangeTimes,
  WarDateTimePickerTimeViolation,
  WarDateTimePickerPeriod,
  WarDateTimePickerRangeGranularity,
  WarDateTimePickerRetailCalendar,
  WarDateTimePickerEdgeAdvance,
  WarDateTimePickerIncompleteOnClose,
  WarDateTimePickerValueShape,
  WarDateTimePickerEndBoundary,
  WarDateTimePickerRangeAdapter,
  WarDateTimePickerShorthands,
  WarDateTimePickerTimeUnit,
};
import {
  rangeInput,
  rangeOutput,
  sameRange as sameRangeValue,
  type RangeShapeOptions,
  type WarDateTimePickerEndBoundary,
  type WarDateTimePickerRangeAdapter,
  type WarDateTimePickerValueShape,
} from './range-shape.js';
import {
  addIsoDays,
  customPeriod,
  periodLabel,
  periodsIn,
  retailPeriod,
  snapRange,
  type WarDateTimePickerPeriod,
  type WarDateTimePickerRangeGranularity,
  type WarDateTimePickerRetailCalendar,
} from './range-granularity.js';
import {
  durationText,
  normalizeTime,
  rangeDateTimes,
  rangeMinutes,
  timeMs,
  timeViolation,
  zonedInstant,
  type RangeTimeRules,
  type WarDateTimePickerRangeTimes,
  type WarDateTimePickerTimePrecision,
  type WarDateTimePickerTimeViolation,
} from './range-time.js';
import {
  DEFAULT_VIOLATION_MESSAGES,
  resolveRelativeBound,
  spanDays,
  type WarDateTimePickerErrorDisplay,
  type WarDateTimePickerValidateOn,
} from './range-bounds.js';
import {
  addToRanges,
  comparisonFor,
  days as spanOfDays,
  parseCombined,
  sameDay,
  serializeCombined,
  type WarDateTimePickerCompareMode,
  type WarDateTimePickerNamedRange,
  type WarDateTimePickerOverlapPolicy,
} from './range-compare.js';
import {
  annotationText,
  heatLevel,
  type WarDayCategory,
  type WarDayMeta,
  type WarHeatmapOptions,
} from './range-annotations.js';
import { AvailabilityStore } from './availability.js';
import {
  commandFor,
  keymapConflicts,
  resolveKeymap,
  typeToJumpTarget,
  type WarDateTimePickerCommand,
  type WarDateTimePickerKeyBindings,
} from './keymap.js';
import {
  rangeLength,
  rangeFromWalls,
  EMPTY_RANGE,
  pickRange,
  rangeViolation,
  type RangeRules,
  type WarDateTimePickerRange,
} from './range-selection.js';
import {
  addDays,
  cleanDays,
  daySpan,
  type WarDateTimePickerBeforeSelection,
  type WarDateTimePickerSelection,
  type WarDateTimePickerSelectionSource,
} from './multi-selection.js';
import {
  dropdownYears,
  type WarDateTimePickerYearRange,
} from './header-dropdowns.js';
import {
  cellContentStyles,
  cellMarks,
  type WarDateTimePickerBadge,
  type WarDateTimePickerCellContext,
  type WarDateTimePickerIndicator,
  type WarDateTimePickerIndicatorCategory,
} from './cell-content.js';
import {
  resolvePreset,
  sameRange,
  toPresets,
  type WarDateTimePickerPreset,
} from './presets.js';
import {
  fromDigits,
  fromAnyDigits,
  otherCalendarDay,
  relativeDay,
  safeLocale,
  toDigits,
  translate,
  type WarDateTimePickerMessages,
} from './strings.js';
import { BackButton, swipeDirection, wheelOrder } from './gestures.js';
import {
  AsyncCheck,
  type WarDateTimePickerAsyncValidator,
  type WarDateTimePickerShowValidation,
  type WarDateTimePickerValidator,
} from './validation.js';
import {
  closeQuotes,
  localeSeparator,
  withMeridiemPosition,
  withSeparator,
} from './format-options.js';
import {
  clockText,
  constraintPreset,
  disabledByLists,
  minutesOfText,
  resolveRelativeTime,
  runTimeValidators,
  TimeAsyncCheck,
  type WarDateTimePickerAsyncTimeValidator,
  type WarDateTimePickerConstraintPreset,
  type WarDateTimePickerTimeError,
  type WarDateTimePickerTimeValidator,
} from './time-rules.js';
import { adoptPartStyles, pickerParts } from './plugins.js';
import type { WarDateTimePickerTimePanel } from './plugins.js';
import type { TimeParts } from './time-panel.js';
import type {
  WarDateTimePickerSlotContext,
  WarDateTimePickerSlotContent,
  WarDateTimePickerTimeView,
  WarDateTimePickerFormatContext,
  WarDateTimePickerParseContext,
} from './time-panel.js';

export type { WarDateTimePickerPreset, WarDateTimePickerMessages };
export type {
  WarDateTimePickerAsyncValidator,
  WarDateTimePickerCommand,
  WarDateTimePickerDisabledRange,
  WarDateTimePickerKeyBindings,
  WarDateTimePickerRange,
  WarDateTimePickerRuleCode,
  WarDateTimePickerShowValidation,
  WarDateTimePickerValidator,
};

const themeTokens = (): readonly string[] => pickerParts.theme?.tokens ?? [];

const list = (value: string | null): string[] | undefined =>
  value === null
    ? undefined
    : value
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s !== '');

let nextId = 0;
export type WarDateTimePickerPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'right';
export type WarDateTimePickerCollisionPadding =
  number | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>;
export type DateTimeMode = PickerMode;
export type PickerVariant = 'auto' | 'desktop' | 'mobile';
export type DatetimeLayout = 'tabs' | 'side-by-side' | 'stacked';
export type SubmitFormat = 'value' | 'iso' | 'date' | 'epoch';

const TEXT =
  /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/;
const TIME_TEXT = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/;

/** ISO-style text (`2024-03-05 14:30`, `14:30`) as parts: the lenient fallback of typed input. */
function isoParts(text: string): ParsedParts | undefined {
  const time = TIME_TEXT.exec(text);
  if (time)
    return {
      hour: Number(time[1]),
      minute: Number(time[2]),
      second: Number(time[3] ?? 0),
      millisecond: Number((time[4] ?? '0').padEnd(3, '0')),
    };
  const m = TEXT.exec(text);
  if (!m) return undefined;
  return {
    year: Number(m[1]),
    month: Number(m[2]),
    day: Number(m[3]),
    ...(m[4] === undefined
      ? {}
      : {
          hour: Number(m[4]),
          minute: Number(m[5]),
          second: Number(m[6] ?? 0),
          millisecond: Number((m[7] ?? '0').padEnd(3, '0')),
        }),
  };
}

export type WarDateTimePickerOffsetLabelFormat = OffsetLabelFormat;
export type WarDateTimePickerZoneMessageKey = ZoneMessageKey;

/** A duration given as minutes, `HH:mm`, an ISO duration, or a numeric string, in minutes. */
function durationAsMinutes(
  value: string | number | undefined,
): number | undefined {
  if (typeof value === 'number') return value;
  const text = value?.trim();
  if (!text) return undefined;
  return (
    minutesOfText(text) ??
    (Number.isFinite(Number(text)) ? Number(text) : undefined)
  );
}

/**
 * Date and time picker. This area provides the value model: controlled and uncontrolled values,
 * value types, normalization, commit workflow, invalid state and form participation.
 * @tag war-date-time-picker
 * @attr {string} default-value - Initial value of an uncontrolled picker (a string).
 * @attr {string} value-type - Value type: auto, date, iso, epoch, plain-date, plain-time or adapter.
 * @attr {string} emit-as - Emitted type: mirror (default) or any value type.
 * @attr {string} mode - date, time or datetime.
 * @attr {boolean} plain-values - Emit zone-free plain values for the mode.
 * @attr {string} iso-format - ISO output: utc, local, offset or date.
 * @attr {string} iso-precision - ISO output precision: minute, second or millisecond.
 * @attr {string} epoch-unit - Epoch unit: ms or s.
 * @attr {string} time-zone - IANA zone, UTC or local.
 * @attr {string} overlap - Repeated wall time policy: earlier or later.
 * @attr {string} precision - Finest unit kept: day, minute, second or millisecond.
 * @attr {string} precision-mode - truncate or round.
 * @attr {number} minute-step - Minute step used by precision normalization.
 * @attr {string} min - Minimum value (a string in the value type).
 * @attr {string} max - Maximum value (a string in the value type).
 * @attr {string} out-of-range - clamp or reject.
 * @attr {string} commit-on - input (every parseable value commits) or explicit.
 * @attr {boolean} normalize-on-receive - Emit one change when a received value is normalized.
 * @attr {string} default-time - Time applied when a date is picked without a prior time.
 * @attr {boolean} preserve-time-on-date-change - Keep the time when the date changes (default true).
 * @attr {string} equality-granularity - Granularity used to suppress equal emissions.
 * @attr {string} external-update-policy - overwrite, defer or ignore while editing.
 * @attr {string} submit-format - Form value: value, iso, date or epoch.
 * @attr {string} empty-submit - omit or empty: what an empty value submits.
 * @attr {string} name - Form field name.
 * @attr {boolean} disabled - Disable the control.
 * @attr {boolean} readonly - Show the value but block edits.
 * @attr {boolean} required - A value is required.
 * @attr {boolean} clearable - Show a clear button.
 * @attr {string} label - Visible label of the field.
 * @attr {string} description - Helper text linked to the field with aria-describedby.
 * @attr {boolean} invalid - Marks the field invalid, for application-side validation.
 * @attr {string} placeholder - Placeholder text.
 * @attr {boolean} dev-warnings - Log development warnings (default true).
 * @fires {CustomEvent<{value: unknown, previousValue: unknown, source: string}>} war-value-input - A parseable intermediate value.
 * @fires {CustomEvent<{value: unknown, previousValue: unknown, source: string}>} war-value-change - A committed value that differs from the last one.
 * @fires {CustomEvent<{text: string, reason: string}>} war-invalid - The text cannot become a value.
 * @fires {CustomEvent<{value: {start: string, end: string}}>} war-before-commit - Cancelable; fires before a complete range is committed.
 * @fires {CustomEvent<{serverToday: string, clientToday: string, reconciled: boolean}>} war-hydrate-reconcile - After hydration of server markup that carried data-ssr-today.
 * @fires {CustomEvent<{attempted: unknown, bound: string, limit: unknown, policy: string}>} war-range-violation - A value broke min or max.
 * @fires {CustomEvent<{value: string[], added: string[], removed: string[], source: string}>} war-dates-change - The multiple selection changed.
 * @fires {CustomEvent<{value: unknown, source: string, mode: string, setValue: (value: unknown) => void}>} war-before-selection-change - Cancelable; fired before a selection is applied.
 * @fires {CustomEvent<{max: number, day: string}>} war-max-selections-reached - A date was refused or replaced because of maxSelections.
 * @fires {CustomEvent<{placement: string}>} war-placement-change - The popup took a side after collision handling.
 * @fires {CustomEvent<{selection: string, reason: string}>} war-selection-mode-change - Ctrl/Cmd-click upgraded single selection to multiple.
 * @fires {CustomEvent<{type: string}>} war-value-type-resolved - Auto type detection resolved.
 * @fires {CustomEvent<{pendingText: string, pendingValue: unknown, incoming: unknown, policy: string}>} war-external-update-conflict - The host set a value while the user was editing.
 * @fires {CustomEvent<void>} war-reset-request - A form reset asked a controlled picker to reset.
 * @csspart base - Wrapper of the input and the clear button.
 * @csspart input - The text input.
 * @csspart clear - The clear button.
 * @csspart description - The helper text.
 * @csspart badge - The count badge of a day.
 * @csspart indicators - The dots of a day.
 * @csspart indicator - One dot.
 * @slot header - Content above the calendar header.
 * @slot navigation - Replaces the previous, title and next controls.
 * @slot footer - Content below the calendar.
 * @fires {CustomEvent<{viewDate: string, view: string}>} war-calendar-update - The state of slotted header, navigation or footer content changed.
 */
export class WarDateTimePicker extends WarElement {
  static readonly formAssociated = true;

  /** Loaded when one of their properties is set; `date-time-picker/full` loads all. */
  static override features = {
    zones: {
      props: [
        'displayTimeZone',
        'valueTimeZone',
        'valueMode',
        'showOffsetLabel',
        'offsetLabelFormat',
        'showZoneSelector',
        'zoneChangePolicy',
        'allowZoneInInput',
        'timeZoneProvider',
        'showZoneBadge',
        'timeZoneFallback',
        'gapPolicy',
        'overlapPolicy',
      ],
      load: () => import('./features/zones.js'),
    },
  };
  static override properties = {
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
    label: {},
    description: {},
    invalid: { type: Boolean, reflect: true },
    placeholder: {},
    devWarnings: { type: Boolean, attribute: 'dev-warnings' },
    now: { attribute: false },
    format: {},
    strictFormat: { type: Boolean, attribute: 'strict-format' },
    locale: {},
    hourCycle: { attribute: 'hour-cycle' },
    showSeconds: { type: Boolean, attribute: 'show-seconds' },
    periodValue: { attribute: 'period-value' },
    display: { reflect: true },
    open: { type: Boolean, reflect: true },
    placement: {},
    flip: { attribute: false },
    fallbackPlacements: { attribute: false },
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
    firstDayOfWeek: { type: Number, attribute: 'first-day-of-week' },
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
    nowLabel: { attribute: 'now-label' },
    nowRounding: { attribute: 'now-rounding' },
    timeView: { attribute: 'time-view' },
    listInterval: { type: Number, attribute: 'list-interval' },
    listStart: { attribute: 'list-start' },
    listEnd: { attribute: 'list-end' },
    durationFrom: { attribute: 'duration-from' },
    typeaheadTimeout: { type: Number, attribute: 'typeahead-timeout' },
    pageSize: { type: Number, attribute: 'page-size' },
    wrapNavigation: { type: Boolean, attribute: 'wrap-navigation' },
    clockAutoAdvance: { type: Boolean, attribute: 'clock-auto-advance' },
    clockInnerRing: { type: Boolean, attribute: 'clock-inner-ring' },
    clockDrag: { type: Boolean, attribute: 'clock-drag' },
    dragSnap: { attribute: 'drag-snap' },
    stepperRepeatDelay: { type: Number, attribute: 'stepper-repeat-delay' },
    stepperRepeatRate: { type: Number, attribute: 'stepper-repeat-rate' },
    stepperWrap: { type: Boolean, attribute: 'stepper-wrap' },
    stepperCarry: { type: Boolean, attribute: 'stepper-carry' },
    nowTimeZone: { attribute: 'now-time-zone' },
    separator: { attribute: 'separator' },
    parseSeparators: { attribute: false },
    meridiemLabels: { attribute: false },
    meridiemParseAliases: { attribute: false },
    meridiemPosition: { attribute: 'meridiem-position' },
    editFormat: { attribute: 'edit-format' },
    editFocused: { state: true },
    parseAnyDigits: { type: Boolean, attribute: 'parse-any-digits' },
    nowFallback: { attribute: 'now-fallback' },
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
    timePanelPosition: { attribute: 'time-panel-position' },
    showChips: { type: Boolean, attribute: 'show-chips' },
    chipLimit: { type: Number, attribute: 'chip-limit' },
    chipText: { attribute: false },
    autoAdvanceToTime: { type: Boolean, attribute: 'auto-advance-to-time' },
    showInput: { type: Boolean, attribute: 'show-input' },
    mobilePresentation: { attribute: 'mobile-presentation' },
    showModeSwitcher: { type: Boolean, attribute: 'show-mode-switcher' },
    coerceOnModeChange: { attribute: 'coerce-on-mode-change' },
    allowTyping: { type: Boolean, attribute: 'allow-typing' },
    ariaLabels: { attribute: false },
    fiscalYearLabel: { attribute: 'fiscal-year-label' },
    inputMode: { attribute: 'input-mode' },
    formatHint: { attribute: 'format-hint' },
    showFormatHint: { type: Boolean, attribute: 'show-format-hint' },
    hintPosition: { attribute: 'hint-position' },
    clearButtonVisibility: { attribute: 'clear-button-visibility' },
    clearButtonLabel: { attribute: 'clear-button-label' },
    autoAdvance: { type: Boolean, attribute: 'auto-advance' },
    tabNavigatesSegments: {
      type: Boolean,
      attribute: 'tab-navigates-segments',
    },
    separatorAdvances: { type: Boolean, attribute: 'separator-advances' },
    segmentWrap: { attribute: 'segment-wrap' },
    pageStep: { attribute: false },
    snapTypedToStep: { attribute: 'snap-typed-to-step' },
    clearAllShortcut: { attribute: 'clear-all-shortcut' },
    allowPartialOnBlur: { type: Boolean, attribute: 'allow-partial-on-blur' },
    parseFormats: { attribute: false },
    parse: { attribute: false },
    twoDigitYear: { attribute: 'two-digit-year' },
    twoDigitYearPivot: { type: Number, attribute: 'two-digit-year-pivot' },
    yearWindow: { attribute: false },
    pasteMode: { attribute: 'paste-mode' },
    inputEditable: { type: Boolean, attribute: 'input-editable' },
    openOnInputClick: { type: Boolean, attribute: 'open-on-input-click' },
    openOnKey: { type: Boolean, attribute: 'open-on-key' },
    commitTriggers: {
      attribute: 'commit-triggers',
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
    invalidOnBlur: { attribute: 'invalid-on-blur' },
    errorMessage: { attribute: 'error-message' },
    escapeReverts: { type: Boolean, attribute: 'escape-reverts' },
    inputModeHint: { attribute: 'input-mode-hint' },
    autocomplete: {},
    announce: { type: Boolean },
    announcementMessages: { attribute: false },
    liveRegionPoliteness: { attribute: 'live-region-politeness' },
    announceVerbosity: { attribute: 'announce-verbosity' },
    disabledDates: {
      attribute: 'disabled-dates',
      converter: { fromAttribute: list },
    },
    disabledWeekdays: {
      attribute: 'disabled-weekdays',
      converter: { fromAttribute: (v: string | null) => list(v)?.map(Number) },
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
    shortcutHelp: { type: Boolean, attribute: 'shortcut-help' },
    showTodayButton: { type: Boolean, attribute: 'show-today-button' },
    showClearButton: { type: Boolean, attribute: 'show-clear-button' },
    presets: { attribute: 'presets', converter: { fromAttribute: list } },
    presetLayout: { attribute: 'preset-layout' },
    presetApply: { attribute: 'preset-apply' },
    presetExcludeToday: { type: Boolean, attribute: 'preset-exclude-today' },
    presetCompact: { type: Boolean, attribute: 'preset-compact' },
    presetBuilder: { type: Boolean, attribute: 'preset-builder' },
    presetHints: { type: Boolean, attribute: 'preset-hints' },
    presetValueMode: { attribute: 'preset-value-mode' },
    relativeValue: { attribute: 'relative-value' },
    presetUrlParam: { attribute: 'preset-url-param' },
    uiLocale: { attribute: 'ui-locale' },
    fallbackLocale: { attribute: 'fallback-locale' },
    messages: { attribute: false },
    loadMessages: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    secondaryCalendar: { attribute: 'secondary-calendar' },
    highlightWeekends: { type: Boolean, attribute: 'highlight-weekends' },
    relativeLabel: { type: Boolean, attribute: 'relative-label' },
    localizedUi: { type: Boolean, attribute: 'localized-ui' },
    appearance: { reflect: true },
    size: { reflect: true },
    density: { reflect: true },
    colorScheme: { attribute: 'color-scheme', reflect: true },
    accent: { reflect: true },
    unstyled: { type: Boolean, reflect: true },
    noAnimation: { type: Boolean, attribute: 'no-animation', reflect: true },
    classNames: { attribute: false },
    slotStyles: { attribute: false },
    dayStyle: { attribute: false },
    renderDayCell: { attribute: false },
    getCellDescription: { attribute: false },
    dayBadges: { attribute: false },
    badgeMax: { type: Number, attribute: 'badge-max' },
    hideZeroBadges: { type: Boolean, attribute: 'hide-zero-badges' },
    dayIndicators: { attribute: false },
    indicatorCategories: { attribute: false },
    maxIndicators: { type: Number, attribute: 'max-indicators' },
    indicatorPosition: { attribute: 'indicator-position' },
    swipeNavigation: { type: Boolean, attribute: 'swipe-navigation' },
    swipeDismiss: { type: Boolean, attribute: 'swipe-dismiss' },
    dragSelect: { type: Boolean, attribute: 'drag-select' },
    pickerStyle: { attribute: 'picker-style' },
    wheelLoop: { type: Boolean, attribute: 'wheel-loop' },
    headerWheel: { type: Boolean, attribute: 'header-wheel' },
    pickerOnly: { type: Boolean, attribute: 'picker-only' },
    nativeFallback: { attribute: 'native-fallback' },
    backButtonCloses: { type: Boolean, attribute: 'back-button-closes' },
    mobileOverrides: { attribute: false },
    wheelOpen: { state: true },
    customOpen: { state: true },
    staged: { state: true },
    coarse: { state: true },
    selection: { reflect: true },
    selectedDates: { attribute: false },
    defaultSelectedDates: { attribute: false },
    selectionOrder: { attribute: 'selection-order' },
    maxSelections: { type: Number, attribute: 'max-selections' },
    minSelections: { type: Number, attribute: 'min-selections' },
    maxSelectionsBehavior: { attribute: 'max-selections-behavior' },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    modifierSelection: { type: Boolean, attribute: 'modifier-selection' },
    allowModifierUpgrade: {
      type: Boolean,
      attribute: 'allow-modifier-upgrade',
    },
    modifierPlatform: { attribute: 'modifier-platform' },
    multiSerialization: { attribute: 'multi-serialization' },
    multiSeparator: { attribute: 'multi-separator' },
    sortOnSubmit: { attribute: false },
    rangeValue: { attribute: false },
    defaultRangeValue: { attribute: false },
    rangeSeparator: { attribute: 'range-separator' },
    startLabel: { attribute: 'start-label' },
    endLabel: { attribute: 'end-label' },
    minRangeLength: { type: Number, attribute: 'min-range-length' },
    maxRangeLength: { type: Number, attribute: 'max-range-length' },
    rangeUnit: { attribute: 'range-unit' },
    allowDisabledInRange: {
      type: Boolean,
      attribute: 'allow-disabled-in-range',
    },
    allowOpenRange: { type: Boolean, attribute: 'allow-open-range' },
    live: { state: true },
    segTick: { state: true },
    tick: { state: true },
    editing: { state: true },
    view: { state: true },
    cursor: { state: true },
    minTime: { attribute: 'min-time' },
    maxTime: { attribute: 'max-time' },
    minDateTime: { attribute: 'min-date-time' },
    maxDateTime: { attribute: 'max-date-time' },
    disabledTimes: { attribute: false },
    isTimeDisabled: { attribute: false },
    disablePast: { type: Boolean, attribute: 'disable-past' },
    disableFuture: { type: Boolean, attribute: 'disable-future' },
    enabledDates: { attribute: false },
    clampDisabled: { type: Boolean, attribute: 'clamp-disabled' },
    showDisabledReason: { type: Boolean, attribute: 'show-disabled-reason' },
    shorthand: { type: Boolean, attribute: 'shorthand' },
    shorthands: { attribute: false },
    formatStyle: { attribute: 'format-style' },
    formatValue: { attribute: false },
    headerFormats: { attribute: false },
    zoneDisplay: { attribute: 'zone-display' },
    displayTimeZone: { attribute: 'display-time-zone' },
    valueTimeZone: { attribute: 'value-time-zone' },
    valueMode: { attribute: 'value-mode' },
    timeZoneFallback: { attribute: 'time-zone-fallback' },
    showOffsetLabel: { type: Boolean, attribute: 'show-offset-label' },
    offsetLabelFormat: { attribute: 'offset-label-format' },
    showZoneSelector: { type: Boolean, attribute: 'show-zone-selector' },
    zoneChoices: { attribute: false },
    zoneSearch: { type: Boolean, attribute: 'zone-search' },
    zoneGroupBy: { attribute: 'zone-group-by' },
    zoneLabelFormatter: { attribute: false },
    zoneChangePolicy: { attribute: 'zone-change-policy' },
    gapPolicy: { attribute: 'gap-policy' },
    overlapPolicy: { attribute: 'overlap-policy' },
    preserveInboundFormat: {
      type: Boolean,
      attribute: 'preserve-inbound-format',
    },
    allowZoneInInput: { type: Boolean, attribute: 'allow-zone-in-input' },
    abbreviationMap: { attribute: false },
    timeZoneProvider: { attribute: false },
    offsetLabelRounding: { attribute: 'offset-label-rounding' },
    announceAdjustments: { type: Boolean, attribute: 'announce-adjustments' },
    announcementVerbosity: { attribute: 'announcement-verbosity' },
    zoneMessages: { attribute: false },
    parsePreview: { type: Boolean, attribute: 'parse-preview' },
    popupOffset: { type: Number, attribute: 'popup-offset' },
    keepOnOutside: { type: Boolean, attribute: 'keep-on-outside' },
    keepOnEscape: { type: Boolean, attribute: 'keep-on-escape' },
    outsideIgnore: { attribute: 'outside-ignore' },
    closeOnTabOut: { type: Boolean, attribute: 'close-on-tab-out' },
    noReturnFocus: { type: Boolean, attribute: 'no-return-focus' },
    scrollPolicy: { attribute: 'scroll-policy' },
    popupAnimation: { attribute: 'popup-animation' },
    modalPopup: { type: Boolean, attribute: 'modal-popup' },
    popupType: { attribute: 'popup-type' },
    dialogLabel: { attribute: 'dialog-label' },
    clockStep: { type: Number, attribute: 'clock-step' },
    clockView: { attribute: 'clock-view' },
    autoSwitchView: { type: Boolean, attribute: 'auto-switch-view' },
    clockAccessibleMode: { attribute: 'clock-accessible-mode' },
    showInputModeToggle: { type: Boolean, attribute: 'show-input-mode-toggle' },
    clockInputMode: { attribute: 'clock-input-mode', reflect: true },
    clockAriaLabel: { attribute: 'clock-aria-label' },
    showSteppers: { type: Boolean, attribute: 'show-steppers' },
    pointerCommit: { attribute: 'pointer-commit' },
    pointerCancel: { type: Boolean, attribute: 'pointer-cancel' },
    dialHitRadius: { type: Number, attribute: 'dial-hit-radius' },
    targetSize: { type: Number, attribute: 'target-size' },
    scrollPadding: { type: Number, attribute: 'scroll-padding' },
    popupCollision: { attribute: 'popup-collision' },
    forcedColorsAdjust: { attribute: 'forced-colors-adjust', reflect: true },
    highContrastTheme: {
      type: Boolean,
      attribute: 'high-contrast-theme',
      reflect: true,
    },
    stateIndicators: {
      type: Boolean,
      attribute: 'state-indicators',
      reflect: true,
    },
    showCurrentTimeMarker: {
      type: Boolean,
      attribute: 'show-current-time-marker',
    },
    popupLayout: { attribute: 'popup-layout' },
    segmentDirection: { attribute: 'segment-direction' },
    dayPeriodLabels: { attribute: false },
    segmentNavigation: { attribute: 'segment-navigation' },
    selectOnFocus: { type: Boolean, attribute: 'select-on-focus' },
    textDir: { attribute: 'text-dir' },
    columnOrder: { attribute: 'column-order', reflect: true },
    mapErrors: { attribute: false },
    showTriggerIcon: { type: Boolean, attribute: 'show-trigger-icon' },
    triggerAriaLabel: { attribute: 'trigger-aria-label' },
    focusTrap: { type: Boolean, attribute: 'focus-trap' },
    whenAnchorHidden: { attribute: 'when-anchor-hidden' },
    editorMode: { type: Boolean, attribute: 'editor-mode' },
    commitOnTab: { type: Boolean, attribute: 'commit-on-tab' },
    escapeAction: { attribute: 'escape-action' },
    openOnEditStart: { type: Boolean, attribute: 'open-on-edit-start' },
    icons: { attribute: false },
    renderActionBar: { attribute: false },
    showColumnHeaders: { type: Boolean, attribute: 'show-column-headers' },
    columnLabels: { attribute: false },
    weekStrip: { type: Boolean, attribute: 'week-strip' },
    focusRingWidth: { type: Number, attribute: 'focus-ring-width' },
    focusRingOffset: { type: Number, attribute: 'focus-ring-offset' },
    highContrast: { type: Boolean, attribute: 'high-contrast', reflect: true },
    directionSource: { attribute: 'direction-source' },
    observeDirection: { type: Boolean, attribute: 'observe-direction' },
    bidiIsolation: { type: Boolean, attribute: 'bidi-isolation' },
    inputDir: { attribute: 'input-dir' },
    comparison: { type: Boolean },
    comparisonMode: { attribute: 'comparison-mode' },
    comparisonAlign: { attribute: 'comparison-align' },
    comparisonValue: { attribute: false },
    comparisonLabel: { attribute: 'comparison-label' },
    comparisonInputLayout: { attribute: 'comparison-input-layout' },
    comparisonSeparator: { attribute: 'comparison-separator' },
    backdrop: { type: Boolean },
    closeOnBackdropClick: {
      type: Boolean,
      attribute: 'close-on-backdrop-click',
    },
    zIndex: { type: Number, attribute: 'z-index' },
    showArrow: { type: Boolean, attribute: 'show-arrow' },
    arrowSize: { type: Number, attribute: 'arrow-size' },
    maxPopupHeight: { type: Number, attribute: 'max-popup-height' },
    positionTarget: { attribute: 'position-target' },
    resizeBehavior: { attribute: 'resize-behavior' },
    reversePolicy: { attribute: 'reverse-policy' },
    reselectMode: { attribute: 'reselect-mode' },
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
    showCompareToggle: { type: Boolean, attribute: 'show-compare-toggle' },
    multipleRanges: { type: Boolean, attribute: 'multiple-ranges' },
    maxRanges: { type: Number, attribute: 'max-ranges' },
    rangeOverlapPolicy: { attribute: 'range-overlap-policy' },
    ranges: { attribute: false },
    rangePatterns: { type: Boolean, attribute: 'range-patterns' },
    combinedApply: { type: Boolean, attribute: 'combined-apply' },
    sharedKey: { attribute: 'shared-key' },
    dayMeta: { attribute: false },
    dayMetaResolver: { attribute: false },
    holidays: { attribute: false },
    holidayProvider: { attribute: false },
    holidayDisplay: { attribute: 'holiday-display' },
    disableHolidays: { type: Boolean, attribute: 'disable-holidays' },
    dayCategories: { attribute: false },
    showLegend: { type: Boolean, attribute: 'show-legend' },
    legendPosition: { attribute: 'legend-position' },
    dayTooltip: { type: Boolean, attribute: 'day-tooltip' },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    tooltipTemplate: { attribute: false },
    tooltipLoader: { attribute: false },
    annotationAnnouncement: {
      type: Boolean,
      attribute: 'annotation-announcement',
    },
    monthCaptionTemplate: { attribute: false },
    monthFooterTemplate: { attribute: false },
    weekdayHeaderTemplate: { attribute: false },
    footerTemplate: { attribute: false },
    heatmap: { attribute: false },
    annotationPlacement: { attribute: 'annotation-placement' },
    dayMetaLoader: { attribute: false },
    metaLoadingDisplay: { attribute: 'meta-loading-display' },
    dayRenderKey: { attribute: false },
    initialFocus: { attribute: 'initial-focus' },
    showKeyboardPreview: { type: Boolean, attribute: 'show-keyboard-preview' },
    escapeBehavior: { attribute: 'escape-behavior' },
    focusOnOpen: { type: Boolean, attribute: 'focus-on-open' },
    crossOffset: { type: Number, attribute: 'cross-offset' },
    disablePortal: { type: Boolean, attribute: 'disable-portal' },
    positionStrategy: { attribute: 'position-strategy' },
    repositionOnResize: { type: Boolean, attribute: 'reposition-on-resize' },
    layerZIndex: { type: Number, attribute: 'layer-z-index' },
    confirmDiscard: { type: Boolean, attribute: 'confirm-discard' },
    mountStrategy: { attribute: 'mount-strategy' },
    startName: { attribute: 'start-name' },
    endName: { attribute: 'end-name' },
    keywordTokens: { attribute: false },
    historyLimit: { type: Number, attribute: 'history-limit' },
    shiftExtend: { type: Boolean, attribute: 'shift-extend' },
    shiftExtendMode: { attribute: 'shift-extend-mode' },
    restoreFocus: { attribute: 'restore-focus' },
    haptics: { type: Boolean },
    todayTimeZone: { attribute: 'today-time-zone' },
    sanitizeInput: { type: Boolean, attribute: 'sanitize-input' },
    ambiguityMode: { attribute: 'ambiguity-mode' },
    iconMirror: { attribute: false },
    dayDescriptionFormatter: { attribute: false },
    inRangeLabel: { attribute: 'in-range-label' },
    contrast: { reflect: true },
    touchTargetMode: { attribute: 'touch-target-mode', reflect: true },
    previewDescriptionTemplate: { attribute: 'preview-description-template' },
    adjustMode: { attribute: 'adjust-mode' },
    edgeDrag: { type: Boolean, attribute: 'edge-drag' },
    rangeAnnouncements: { type: Boolean, attribute: 'range-announcements' },
    formatAnnouncement: { attribute: false },
    valueShape: { attribute: 'value-shape' },
    endBoundary: { attribute: 'end-boundary' },
    rangeAdapter: { attribute: false },
    formatRangeValue: { attribute: false },
    parseRangeValue: { attribute: false },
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

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding: 0 var(--war-control-padding-inline);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
      }
      :host([disabled]) [part='base'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
      }
      [part='label'] {
        display: block;
        margin-block-end: var(--war-space-xs);
      }
      [part='description'] {
        font-size: 0.875em;
      }
      [part='base'][data-invalid] {
        border-color: var(--war-color-danger);
      }
      [part='input'] {
        flex: 1;
        min-inline-size: 8rem;
        border: 0;
        outline: none;
        background: transparent;
        color: inherit;
        font: inherit;
      }
      [part='clear'],
      [part='trigger'] {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part~='segments'] {
        display: inline-flex;
        flex: 1;
        align-items: center;
      }
      [part='segment'] {
        padding: 0 1px;
        border-radius: var(--war-radius-md);
        outline: none;
        font-variant-numeric: tabular-nums;
      }
      [part='segment'][data-empty] {
        color: var(--war-color-on-disabled);
      }
      [part='segment']:focus {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [part='hint'] {
        font-size: var(--war-font-size-sm);
      }
      [part='error'] {
        color: var(--war-color-danger);
        font-size: var(--war-font-size-sm);
      }
      [part='live'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      [part='clear'][data-visibility='hoverOrFocus'] {
        opacity: 0;
      }
      [part='base']:hover [part='clear'],
      [part='base']:focus-within [part='clear'] {
        opacity: 1;
      }
      [part='popup'] {
        position: fixed;
        margin: 0;
        padding: var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        box-shadow: var(--war-elevation-md);
        inline-size: max-content;
        max-inline-size: var(--war-overlay-available-width, 100vw);
      }
      [part='popup'][hidden],
      [part='sheet'][hidden] {
        display: none;
      }
      [part='sheet'] {
        inline-size: 100%;
        max-inline-size: 100%;
        margin: auto 0 0;
        padding: var(--war-space-sm);
        border: 0;
        border-radius: var(--war-radius-lg) var(--war-radius-lg) 0 0;
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }
      [part='sheet'][data-presentation='fullscreen'] {
        block-size: 100%;
        max-block-size: 100%;
        border-radius: 0;
      }
      [part='inline'] {
        display: inline-block;
      }
      .panel {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-sm);
      }
      .panel[data-layout='side-by-side'] .body {
        display: flex;
        gap: var(--war-space-sm);
      }
      .panel[data-layout='stacked'] .body {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-sm);
      }
      .panel[data-variant='mobile'] .cell,
      .panel[data-variant='mobile'] button {
        min-block-size: 2.75rem;
        min-inline-size: 2.75rem;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs);
      }
      .dropdowns {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs);
      }
      .dropdowns select {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm);
      }
      .title {
        font-weight: var(--war-font-weight-semibold);
      }
      .row {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: 1fr;
        text-align: center;
      }
      .cells {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: var(--war-space-xs);
      }
      .cell {
        border: var(--war-border-width) solid transparent;
        border-radius: var(--war-radius-md);
        background: transparent;
        color: inherit;
        font: inherit;
        padding: var(--war-space-xs);
        cursor: pointer;
      }
      .cell[data-outside] {
        opacity: 0.6;
      }
      .cell[data-today] {
        border-color: var(--war-color-border);
      }
      .cell[data-selected],
      .column [data-selected],
      .modes [aria-pressed='true'],
      .tabs [aria-selected='true'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      .cell:disabled {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      .row[data-hidden-header] {
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        position: absolute;
      }
      .cell[data-today] {
        font-weight: var(--war-font-weight-semibold);
      }
      .cell.placeholder {
        pointer-events: none;
      }
      button.week-number {
        border: 0;
        background: transparent;
        font: inherit;
        cursor: pointer;
      }
      @media (hover: hover) {
        .cell:hover:not(:disabled):not([data-selected]) {
          background: var(
            --war-color-surface-hover,
            color-mix(in srgb, currentColor 10%, transparent)
          );
        }
      }
      .cell:focus-visible {
        outline: 2px solid var(--war-color-focus-ring, currentColor);
        outline-offset: 1px;
      }
      @media (forced-colors: active) {
        .cell[data-selected] {
          forced-color-adjust: none;
          background: var(--war-color-primary);
          color: var(--war-color-on-primary);
        }
        .cell[data-today] {
          outline: 2px solid var(--war-color-on-surface);
        }
      }
      .week-number {
        color: var(--war-color-on-disabled);
        font-size: var(--war-font-size-sm);
      }
      .time {
        display: flex;
        gap: var(--war-space-xs);
      }
      .column {
        display: flex;
        flex-direction: column;
        max-block-size: 14rem;
        overflow-y: auto;
      }
      .column button {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        padding: var(--war-space-xs);
        cursor: pointer;
      }
      .modes,
      .tabs,
      .footer {
        display: flex;
        gap: var(--war-space-xs);
      }
      .footer {
        justify-content: flex-end;
      }
      :focus-visible {
        outline: var(--war-focus-ring-width) solid var(--war-focus-ring-color);
        outline-offset: var(--war-focus-ring-offset);
      }
    `,
    extraPickerStyles,
    cellContentStyles,
  ];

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
  declare parseValue: ((raw: unknown) => unknown) | undefined;
  /** Token pattern for string values, for example `dd.MM.yyyy`. Day mode only. */
  declare valueFormat: string | undefined;
  /** Opens the popup when the input takes the focus. */
  declare openOnFocus: boolean | undefined;
  /** Typed digits fill the numeric date pattern and the separators appear by themselves. */
  declare mask: boolean | undefined;
  /** Accepts other separators, month names and a weekday in front of a typed date. */
  declare lenient: boolean | undefined;
  /** Accepts `5` or `3/5` and completes the rest from `referenceDate` (or today). */
  declare partialDateCompletion: boolean | undefined;
  declare serializeValue: ((value: unknown) => unknown) | undefined;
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
  declare locale: string | undefined;
  declare hourCycle: 'h12' | 'h23' | undefined;
  declare showSeconds: boolean;
  declare periodValue: 'start' | 'end' | 'range';
  declare display: 'popup' | 'inline';
  declare open: boolean;
  declare placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  /** Popup collision handling; flip and shift are on unless set to `false`. */
  declare flip: boolean | undefined;
  declare fallbackPlacements: WarDateTimePickerPlacement[] | undefined;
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
  declare monthFormat: 'short' | 'long';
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
  declare firstDayOfWeek: number | undefined;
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
  /** Shortest and longest duration after the linked start, `HH:mm` or ISO 8601. */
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
  declare private pendingTick: number;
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
  /** Text for AM and PM instead of the locale's. */
  declare meridiemLabels: { am: string; pm: string } | undefined;
  /** Extra words accepted for AM and PM when typing. */
  declare meridiemParseAliases:
    Partial<Record<'am' | 'pm', string[]>> | undefined;
  /** Puts AM/PM before or after the time; `auto` keeps the locale's order. */
  declare meridiemPosition: 'auto' | 'before' | 'after' | undefined;
  /** Pattern of the text while the field has focus; `format` otherwise. */
  declare editFormat: string | undefined;
  declare private editFocused: boolean;
  /** Typed digits of any numbering system (and fullwidth) are read, not only `numberingSystem`. */
  declare parseAnyDigits: boolean | undefined;
  /** `nearest` moves a blocked Now to the closest allowed time; `none` disables the button. */
  declare nowFallback: 'none' | 'nearest';
  private timePanelPart: WarDateTimePickerTimePanel | undefined;
  /** Minutes between slots of the `list` time view. */
  declare listInterval: number;
  declare listStart: string | undefined;
  declare listEnd: string | undefined;
  /** `HH:mm` reference: each list slot shows its duration from it. */
  declare durationFrom: string | undefined;
  /** Whether the time panel comes before or after the calendar. */
  declare timePanelPosition: 'start' | 'end';
  /** Shows each chosen day of a multiple selection as a removable chip. */
  declare showChips: boolean | undefined;
  /** Chips shown before the rest collapse into "+N more". */
  declare chipLimit: number | undefined;
  /** Custom chip label for a day (`yyyy-MM-dd`). */
  declare chipText: ((day: string) => string) | undefined;
  declare autoAdvanceToTime: boolean;
  declare showInput: boolean;
  declare mobilePresentation: 'sheet' | 'fullscreen';
  declare showModeSwitcher: boolean | undefined;
  declare coerceOnModeChange: 'truncate' | 'clear' | 'keep';
  declare allowTyping: boolean;
  declare inputMode: 'freeText' | 'segments';
  declare formatHint: string | undefined;
  declare showFormatHint: boolean;
  declare hintPosition: 'below' | 'inline-suffix';
  declare clearButtonVisibility: 'always' | 'hasValue' | 'hoverOrFocus';
  declare clearButtonLabel: string | undefined;
  declare autoAdvance: boolean;
  declare tabNavigatesSegments: boolean;
  declare separatorAdvances: boolean;
  declare segmentWrap: 'wrap' | 'clamp' | 'roll';
  declare pageStep: Partial<Record<string, number>> | undefined;
  declare snapTypedToStep: 'nearest' | 'floor' | 'none' | 'reject';
  declare clearAllShortcut: 'ctrl-backspace' | 'none';
  declare allowPartialOnBlur: boolean;
  declare parseFormats: string[] | undefined;
  declare parse:
    | ((
        text: string,
        context: {
          mode:
            | 'date'
            | 'time'
            | 'datetime'
            | 'month'
            | 'quarter'
            | 'year'
            | 'decade'
            | 'week';
          format: string;
          locale?: string;
        },
      ) => Date | number | null | undefined)
    | undefined;
  declare twoDigitYear: 'pivot' | 'window' | 'reject';
  declare twoDigitYearPivot: number;
  declare yearWindow: { past?: number; future?: number } | undefined;
  declare pasteMode: 'parse' | 'insert' | 'disabled';
  declare inputEditable: boolean;
  declare openOnInputClick: boolean;
  declare openOnKey: boolean;
  declare commitTriggers: ('blur' | 'enter' | 'complete')[] | undefined;
  declare invalidOnBlur: 'revert' | 'keep' | 'clear';
  declare errorMessage: string | undefined;
  declare escapeReverts: boolean;
  declare inputModeHint: 'numeric' | 'text' | 'none' | undefined;
  declare autocomplete: string;
  declare announce: boolean;
  declare announcementMessages:
    | Partial<
        Record<'segment' | 'commit' | 'error' | 'cleared' | 'reverted', string>
      >
    | undefined;
  declare liveRegionPoliteness: 'polite' | 'assertive';
  declare announceVerbosity: 'minimal' | 'full';
  declare private live: string;
  declare private segTick: number;
  declare fiscalYearLabel: 'start-year' | 'end-year';
  declare ariaLabels:
    | Partial<Record<'previous' | 'next' | 'trigger' | 'clear', string>>
    | undefined;
  declare private view: ViewName;
  declare private cursor: number;
  declare minTime: string | undefined;
  declare maxTime: string | undefined;
  declare minDateTime: string | undefined;
  declare maxDateTime: string | undefined;
  declare disabledTimes: WarDateTimePickerDisabledTime[] | undefined;
  declare isTimeDisabled:
    | ((unit: WarDateTimePickerTimeUnit, value: number, date: Date) => boolean)
    | undefined;
  declare disablePast: boolean | undefined;
  declare disableFuture: boolean | undefined;
  declare enabledDates: string[] | undefined;
  declare clampDisabled: boolean | undefined;
  declare showDisabledReason: boolean | undefined;
  declare shorthand: boolean | undefined;
  declare shorthands: WarDateTimePickerShorthands | undefined;
  declare formatStyle: WarDateTimePickerFormatStyle | undefined;
  declare formatValue: ((date: Date, text: string) => string) | undefined;
  declare headerFormats: WarDateTimePickerHeaderFormats | undefined;
  declare zoneDisplay: 'offset' | 'name' | undefined;
  declare displayTimeZone: string | undefined;
  declare valueTimeZone: string | undefined;
  declare valueMode: WarDateTimePickerValueMode | undefined;
  declare timeZoneFallback: WarDateTimePickerZoneFallback | undefined;
  declare showOffsetLabel: boolean | undefined;
  declare offsetLabelFormat: WarDateTimePickerOffsetLabelFormat | undefined;
  declare showZoneSelector: boolean | undefined;
  declare zoneChoices: readonly string[] | undefined;
  declare zoneSearch: boolean | undefined;
  declare zoneGroupBy: 'region' | 'offset' | 'none' | undefined;
  declare zoneLabelFormatter:
    ((id: string, offset: string) => string) | undefined;
  declare zoneChangePolicy: 'keep-instant' | 'keep-wall' | undefined;
  declare gapPolicy: 'forward' | 'backward' | 'reject' | undefined;
  declare overlapPolicy: 'earlier' | 'later' | 'reject' | 'prompt' | undefined;
  declare preserveInboundFormat: boolean | undefined;
  declare allowZoneInInput: boolean | undefined;
  declare abbreviationMap: Readonly<Record<string, number>> | undefined;
  declare timeZoneProvider: WarDateTimePickerZoneProvider | undefined;
  declare offsetLabelRounding: 'round' | 'truncate' | 'seconds' | undefined;
  declare announceAdjustments: boolean | undefined;
  declare announcementVerbosity: 'terse' | 'verbose' | undefined;
  declare zoneMessages:
    Partial<Record<WarDateTimePickerZoneMessageKey, string>> | undefined;
  /** The IANA zone dates are shown in, after aliases and the fallback. */
  get resolvedDisplayTimeZone(): string {
    return this.zones?.displayZone() ?? this.timeZone;
  }
  /** The offset (minutes) kept from the inbound value in `offset` mode. */
  get preservedOffset(): number | null {
    return this.zones?.preservedOffset ?? null;
  }
  /** Commits a wall-clock time in the display zone under `gapPolicy` and `overlapPolicy`. */
  pickWallTime(wall: number): void {
    this.zones?.pickWall(wall);
  }
  /** Answers the repeated-time prompt of `overlapPolicy="prompt"`. */
  chooseOverlap(which: 'earlier' | 'later'): void {
    this.zones?.choose(which);
  }
  setZoneInstant(instant: number, overlap?: 'earlier' | 'later'): void {
    const current = this.value ?? this.model?.getValue();
    const express =
      this.feature<typeof import('./features/zones.js')>('zones')
        ?.expressInstant;
    const raw =
      this.valueType === 'iso' || typeof current === 'string'
        ? express
          ? express(instant, { mode: 'utc' })
          : new Date(instant).toISOString()
        : this.valueType === 'epoch' || typeof current === 'number'
          ? instant
          : new Date(instant);
    if (this.value === undefined && this.model) {
      if (overlap) this.model.update({ overlap });
      this.model.setValue(raw);
      if (overlap) this.model.update({ overlap: this.overlap ?? 'earlier' });
      this.requestUpdate();
      return;
    }
    this.value = raw;
  }
  announceZone(text: string): void {
    this.live = text;
    this.emit('announce', { message: text });
  }
  zoneInstant(): number | null {
    return this.model?.ms ?? null;
  }
  protected get zones() {
    return this.feature<typeof import('./features/zones.js')>(
      'zones',
    )?.controllerFor(this);
  }
  protected syncZoneConfig(): void {
    this.model?.update(this.config());
  }
  declare parsePreview: boolean | undefined;
  declare popupOffset: number | undefined;
  declare keepOnOutside: boolean | undefined;
  declare keepOnEscape: boolean | undefined;
  declare outsideIgnore: string | undefined;
  declare closeOnTabOut: boolean | undefined;
  declare noReturnFocus: boolean | undefined;
  declare scrollPolicy: 'reposition' | 'close' | 'block' | undefined;
  declare popupAnimation: 'fade' | 'scale' | 'slide' | undefined;
  declare modalPopup: boolean | undefined;
  /** `dialog` (default) or `listbox`: a listbox popup keeps focus in the field and uses aria-activedescendant. */
  declare popupType: 'dialog' | 'listbox' | undefined;
  /** Accessible name of the dialog popup, shown as a visually hidden heading. */
  declare dialogLabel: string | undefined;
  /** Minutes (or seconds) one arrow press moves on the clock face. */
  declare clockStep: number | undefined;
  /** The clock unit being shown; settable. */
  declare clockView: 'hour' | 'minute' | 'second' | undefined;
  /** Overrides `clockAutoAdvance` when set. */
  declare autoSwitchView: boolean | undefined;
  /** Role of the single keyboard proxy for the clock face. */
  declare clockAccessibleMode: 'slider' | 'spinbutton' | undefined;
  declare showInputModeToggle: boolean | undefined;
  /** `clock` or `text`; text replaces the dial with labelled spinbuttons. */
  declare clockInputMode: 'clock' | 'text' | undefined;
  declare clockAriaLabel: string | undefined;
  /** Shows increase/decrease buttons beside the clock face. */
  declare showSteppers: boolean | undefined;
  /** When a pointer tap commits on the clock: on release (default) or on click. */
  declare pointerCommit: 'pointerup' | 'click' | undefined;
  /** Releasing outside the dial cancels the drag and restores the value. */
  declare pointerCancel: boolean | undefined;
  /** Radius of the hit area around each dial number, in dial units. */
  declare dialHitRadius: number | undefined;
  /** Minimum size of interactive targets in px; overrides `density`. */
  declare targetSize: number | undefined;
  /** Space kept clear at the list edges when scrolling an option into view, in px. */
  declare scrollPadding: number | undefined;
  declare popupCollision: 'flip' | 'shift' | 'none' | undefined;
  declare forcedColorsAdjust: 'auto' | 'none' | undefined;
  declare highContrastTheme: boolean | undefined;
  /** Marks selection with a check mark and the current time with a diamond. */
  declare stateIndicators: boolean | undefined;
  declare showCurrentTimeMarker: boolean | undefined;
  declare popupLayout: 'auto' | 'anchored' | 'sheet' | undefined;
  /** Reading order of the time segments: follow the locale (default), or force `ltr` or `rtl` inside any chrome. */
  declare segmentDirection: 'locale' | 'ltr' | 'rtl' | undefined;
  /** Locale-independent AM/PM text (same shape as `meridiemLabels`, which it overrides). */
  declare dayPeriodLabels: { am: string; pm: string } | undefined;
  /** In RTL, `visual` (default) makes the right arrow move right; `logical` makes it move to the next segment. */
  declare segmentNavigation: 'visual' | 'logical' | undefined;
  /** Selects the segment text when a segment receives focus. */
  declare selectOnFocus: boolean | undefined;
  /** Direction of label, placeholder and helper text: `auto` follows their content. */
  /** Order of the time columns: `match-segments` (default) or `mirror` them. */
  declare columnOrder: 'match-segments' | 'mirror' | undefined;
  /** Replacement text or glyphs for the built-in icons. */
  declare icons: { trigger?: string; clear?: string } | undefined;
  /** Replaces the action buttons; the context carries the actions to call. */
  declare renderActionBar:
    | ((actions: {
        accept: () => void;
        cancel: () => void;
        clear: () => void;
        now: () => void;
      }) => unknown)
    | undefined;
  /** Shows a heading above each stepper column. */
  declare showColumnHeaders: boolean | undefined;
  /** Heading text per column; the localized unit name by default. */
  declare columnLabels:
    Partial<Record<'hour' | 'minute' | 'second', string>> | undefined;
  /** Shows the clock toggle button of a popup picker (default true). */
  declare showTriggerIcon: boolean | undefined;
  /** Accessible name of the toggle button. */
  declare triggerAriaLabel: string | undefined;
  /** Keeps Tab inside the open popup. */
  declare focusTrap: boolean | undefined;
  /** `close` closes the popup when its anchor scrolls out of view; `keep` leaves it. */
  declare whenAnchorHidden: 'close' | 'keep' | undefined;
  /** Behaves as a cell editor: opens on start, Tab and Enter commit, Escape cancels. */
  declare editorMode: boolean | undefined;
  /** In editor mode, Tab commits the value before focus moves on (default true). */
  declare commitOnTab: boolean | undefined;
  /** In editor mode, what Escape does: `cancel` (default) or `commit`. */
  declare escapeAction: 'cancel' | 'commit' | undefined;
  /** In editor mode, opens the popup as soon as editing starts (default true). */
  declare openOnEditStart: boolean | undefined;
  /** Turns the current errors into the messages shown and reported; defaults to each error's own message. */
  declare mapErrors:
    ((errors: WarDateTimePickerTimeError[]) => string[]) | undefined;
  declare textDir: 'auto' | 'inherit' | undefined;
  /** Shows only the week holding the cursor; previous and next step seven days. */
  declare weekStrip: boolean | undefined;
  /** Focus ring thickness and offset in pixels (maps to --war-dtp-focus-width and -offset). */
  declare focusRingWidth: number | undefined;
  private readonly focusRingApplied = new Set<string>();
  declare focusRingOffset: number | undefined;
  /** Adds non-colour state cues: selected, today and disabled days differ by shape too. */
  declare highContrast: boolean | undefined;
  /** Where the layout direction comes from: the DOM (default) or the locale. */
  declare directionSource: 'dom' | 'locale' | undefined;
  /** Re-reads the direction when the document's dir attribute changes. */
  declare observeDirection: boolean | undefined;
  /** Isolates the input text so mixed-direction values do not reorder neighbours. */
  declare bidiIsolation: boolean | undefined;
  declare inputDir: 'ltr' | 'rtl' | 'auto' | undefined;
  /** Derives a second range to compare the picked range with. */
  declare comparison: boolean | undefined;
  declare comparisonMode:
    'previousPeriod' | 'previousYear' | 'custom' | undefined;
  /** Year mode keeps the same calendar date or the same weekday. */
  declare comparisonAlign: 'date' | 'weekday' | undefined;
  /** The comparison range when the mode is custom. */
  declare comparisonValue: { start: string; end: string } | undefined;
  declare comparisonLabel: string | undefined;
  declare comparisonInputLayout: 'inline' | 'stacked' | 'hidden' | undefined;
  declare comparisonSeparator: string | undefined;
  /** Dims the page behind the popup and captures outside clicks. */
  declare backdrop: boolean | undefined;
  /** With a backdrop, a click on it closes the popup unless set to false. */
  declare closeOnBackdropClick: boolean | undefined;
  /** Stacking order of the popup. */
  declare zIndex: number | undefined;
  declare showArrow: boolean | undefined;
  declare arrowSize: number | undefined;
  /** Largest popup height in pixels; taller content scrolls inside. */
  declare maxPopupHeight: number | undefined;
  /** CSS selector of the element the popup aligns to instead of the field. */
  declare positionTarget: string | undefined;
  /** What a window resize does to an open popup. */
  declare resizeBehavior: 'reposition' | 'close' | undefined;
  declare reversePolicy: WarDateTimePickerReversePolicy | undefined;
  /** What a click does once a range is complete: restart, move the nearest edge, or extend outwards. */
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
  private lastEmitted: WarDateTimePickerRange | undefined;
  private internalRange = false;
  /** Milliseconds a touch must be held before a drag selection starts; a tap stays a click. */
  declare touchDragDelay: number | undefined;
  /** While a selection is in progress, hovering a month arrow navigates every this many ms; null/0 disables. */
  declare autoNavigateDelay: number | null | undefined;
  private holdTimer: ReturnType<typeof setTimeout> | undefined;
  private autoTimer: ReturnType<typeof setInterval> | undefined;
  /** Animates month changes: `slide` shows the direction of travel, `fade` cross-fades. Off by default, and off under reduced motion. */
  declare navigationAnimation: 'slide' | 'fade' | undefined;
  private slideKey: string | undefined;
  private slideCount = 0;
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
  private timeProblem: WarDateTimePickerTimeViolation | undefined;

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
  private presetPreviewRange: { start: string; end: string } | undefined;
  private pinned: string[] = [];
  private recent: string[] = [];
  private narrowPresets = false;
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
  declare showCompareToggle: boolean | undefined;
  /** Several independent ranges instead of one. */
  declare multipleRanges: boolean | undefined;
  declare maxRanges: number | undefined;
  declare rangeOverlapPolicy: WarDateTimePickerOverlapPolicy | undefined;
  declare ranges: WarDateTimePickerNamedRange[] | undefined;
  /** Adds hatching so ranges differ without relying on colour. */
  declare rangePatterns: boolean | undefined;
  /** Combined edits wait for applyCombined() / cancelCombined(). */
  declare combinedApply: boolean | undefined;
  /** Pickers with the same key share one combined value. */
  declare sharedKey: string | undefined;
  private comparePicking: string | undefined;
  private combinedSnapshot: string | undefined;
  /** Per-day annotations keyed by ISO day (dots, badge, price, category, tooltip, holiday, heat value). */
  declare dayMeta: Record<string, WarDayMeta> | undefined;
  declare dayMetaResolver:
    ((day: string) => WarDayMeta | undefined) | undefined;
  /** Holidays as `{ day: name }`, or computed per year by holidayProvider. */
  declare holidays: Record<string, string> | undefined;
  declare holidayProvider:
    ((year: number) => Record<string, string>) | undefined;
  declare holidayDisplay: 'dot' | 'background' | undefined;
  declare disableHolidays: boolean | undefined;
  declare dayCategories: Record<string, WarDayCategory> | undefined;
  declare showLegend: boolean | undefined;
  declare legendPosition: 'top' | 'bottom' | undefined;
  /** Shows a tooltip after tooltipDelay ms on hover or focus. */
  declare dayTooltip: boolean | undefined;
  declare tooltipDelay: number | undefined;
  declare tooltipTemplate:
    | ((day: string, meta: WarDayMeta | undefined, loaded?: string) => unknown)
    | undefined;
  /** Loads tooltip text on demand; results are cached, a newer hover aborts the older request. */
  declare tooltipLoader:
    ((day: string, signal: AbortSignal) => Promise<string>) | undefined;
  /** Adds the annotations to each day's accessible name. */
  declare annotationAnnouncement: boolean | undefined;
  declare monthCaptionTemplate:
    | ((context: { year: number; month: number; label: string }) => unknown)
    | undefined;
  declare monthFooterTemplate:
    ((context: { year: number; month: number }) => unknown) | undefined;
  declare weekdayHeaderTemplate:
    ((context: { weekday: number; label: string }) => unknown) | undefined;
  declare footerTemplate: (() => unknown) | undefined;
  declare heatmap: WarHeatmapOptions | undefined;
  declare annotationPlacement: 'below' | 'corner' | undefined;
  /** Loads metadata for the visible month; `invalidateMeta()` forces a reload. */
  declare dayMetaLoader:
    | ((
        range: { from: string; to: string },
        signal: AbortSignal,
      ) => Promise<Record<string, WarDayMeta>>)
    | undefined;
  declare metaLoadingDisplay: 'spinner' | 'dim' | 'none' | undefined;
  declare initialFocus:
    'selection-start' | 'today' | 'first-enabled' | 'none' | undefined;
  declare focusOnOpen: boolean | undefined;
  declare showKeyboardPreview: boolean | undefined;
  /** 'layered' lets Escape first cancel a half-picked range, then close. */
  declare escapeBehavior: 'layered' | 'close' | undefined;
  declare crossOffset: number | undefined;
  declare disablePortal: boolean | undefined;
  declare positionStrategy: 'fixed' | 'absolute' | undefined;
  declare repositionOnResize: boolean | undefined;
  declare layerZIndex: number | undefined;
  /** Deferred mode asks before an accidental dismissal drops pending changes. */
  declare confirmDiscard: boolean | undefined;
  declare mountStrategy:
    'lazy' | 'eager' | 'keep-mounted' | 'destroy-on-close' | undefined;
  /** Cache key for a day's resolved metadata; unchanged keys skip the resolver. */
  declare dayRenderKey: ((day: string) => string) | undefined;
  private loadedMeta = new Map<string, WarDayMeta>();
  private metaMonths = new Set<string>();
  private metaPending = false;
  private metaAbort: AbortController | undefined;
  private tipDay: string | undefined;
  private tipText = new Map<string, string>();
  private tipTimer: ReturnType<typeof setTimeout> | undefined;
  private tipAbort: AbortController | undefined;
  private resolved = new Map<
    string,
    { key: string; meta: WarDayMeta | undefined }
  >();
  private holidayCache = new Map<number, Record<string, string>>();
  /** Form field names for the two ends; the range is then submitted as two entries. */
  declare startName: string | undefined;
  declare endName: string | undefined;
  /** Typed keywords (e.g. `today`) mapped to a range or a function that builds one. */
  declare keywordTokens:
    | Record<string, WarDateTimePickerRange | (() => WarDateTimePickerRange)>
    | undefined;
  /** How many range edits undo() can step back through (default 50). */
  declare historyLimit: number | undefined;
  private past: WarDateTimePickerRange[] = [];
  private future: WarDateTimePickerRange[] = [];
  /** Shift plus an arrow extends a range from an anchor day. */
  declare shiftExtend: boolean | undefined;
  /** Where focus goes after the popup closes. */
  /** Strips invisible bidi marks from typed or pasted text (default on). */
  declare sanitizeInput: boolean | undefined;
  /** 'reject' refuses slash dates that read differently as day-first and month-first. */
  declare ambiguityMode: 'accept' | 'reject' | undefined;
  /** Forces the text direction of the date inputs, isolated from the page. */
  /** Per-slot icon mirroring for the previous and next buttons. */
  declare iconMirror:
    | Partial<Record<'previous' | 'next', 'auto' | 'always' | 'never'>>
    | undefined;
  /** IANA zone that decides which calendar day counts as today. */
  declare todayTimeZone: string | undefined;
  /** Short vibration when a range is committed, where the device supports it. */
  declare haptics: boolean | undefined;
  declare restoreFocus: 'trigger' | 'end-input' | 'none' | undefined;
  /** Appends text to every day cell's description. */
  declare dayDescriptionFormatter:
    ((iso: string) => string | undefined) | undefined;
  declare inRangeLabel: string | undefined;
  /** 'high' raises text and range-state contrast; 'auto' follows prefers-contrast. */
  declare contrast: 'standard' | 'high' | 'auto' | undefined;
  /** 'auto' enlarges day cells to a 44px touch target. */
  declare touchTargetMode: 'auto' | 'off' | undefined;
  /** Template for the focused cell's description while the end is pending; {n} is the day count. */
  declare previewDescriptionTemplate: string | undefined;
  declare adjustMode: 'tap-to-move' | 'keyboard-only' | undefined;
  /** 'active-endpoint' grows a committed range from the endpoint under focus. */
  declare shiftExtendMode: 'anchor-start' | 'active-endpoint' | undefined;
  /** Dragging the start or end cell of a complete range moves only that edge. */
  declare edgeDrag: boolean | undefined;
  /** Announces range progress (start chosen, range committed) in the live region. */
  declare rangeAnnouncements: boolean | undefined;
  /** Overrides the announcement text for a range change. */
  declare formatAnnouncement:
    ((range: WarDateTimePickerRange, text: string) => string) | undefined;
  private shiftAnchor: number | undefined;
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
  /** Months moved by the arrows (default 1). */
  declare navigationStep: number | undefined;
  declare pagedNavigation: boolean | undefined;
  declare showFastJump: boolean | undefined;
  declare fastJumpStep: number | undefined;
  private narrow = false;
  private panelObserver: ResizeObserver | undefined;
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
  declare private activeEnd: 'start' | 'end' | undefined;
  declare private draft: number | undefined;
  declare private tab: 'date' | 'time';
  declare private mobile: boolean;
  declare private tick: number;
  declare private editing: string | undefined;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private readonly uid = `war-date-time-picker-${++nextId}`;
  private model: DateTimeModel | undefined;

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
    this.tick = 0;
    this.strictFormat = false;
    this.showSeconds = false;
    this.periodValue = 'start';
    this.display = 'popup';
    this.open = false;
    this.placement = 'bottom-start';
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
    this.nowRounding = 'none';
    this.timeView = 'columns';
    this.editFocused = false;
    this.listInterval = 30;
    this.typeaheadTimeout = 800;
    this.pageSize = 10;
    this.wrapNavigation = false;
    this.clockAutoAdvance = true;
    this.clockAccessibleMode = 'spinbutton';
    this.clockInputMode = 'clock';
    this.pointerCommit = 'pointerup';
    this.pointerCancel = true;
    this.popupLayout = 'auto';
    this.clockInnerRing = false;
    this.clockDrag = true;
    this.dragSnap = 'step';
    this.stepperRepeatDelay = 500;
    this.stepperRepeatRate = 150;
    this.stepperWrap = false;
    this.stepperCarry = false;
    this.nowFallback = 'none';
    this.asyncDebounce = 300;
    this.asyncFailure = 'allow';
    this.submitWhilePending = 'block';
    this.pendingTick = 0;
    this.showViewToggle = true;
    this.timeViewControlled = false;
    this.timePanelPosition = 'end';
    this.autoAdvanceToTime = true;
    this.showInput = false;
    this.mobilePresentation = 'sheet';
    this.coerceOnModeChange = 'truncate';
    this.allowTyping = true;
    this.fiscalYearLabel = 'start-year';
    this.inputMode = 'freeText';
    this.showFormatHint = false;
    this.hintPosition = 'below';
    this.clearButtonVisibility = 'hasValue';
    this.autoAdvance = true;
    this.tabNavigatesSegments = false;
    this.separatorAdvances = true;
    this.segmentWrap = 'wrap';
    this.snapTypedToStep = 'floor';
    this.clearAllShortcut = 'ctrl-backspace';
    this.allowPartialOnBlur = false;
    this.twoDigitYear = 'pivot';
    this.twoDigitYearPivot = 70;
    this.pasteMode = 'parse';
    this.inputEditable = true;
    this.openOnInputClick = false;
    this.openOnKey = true;
    this.invalidOnBlur = 'keep';
    this.escapeReverts = true;
    this.autocomplete = 'off';
    this.announce = false;
    this.liveRegionPoliteness = 'polite';
    this.announceVerbosity = 'full';
    this.live = '';
    this.segTick = 0;
    this.view = 'day';
    this.cursor = 0;
    this.draft = undefined;
    this.tab = 'date';
    this.mobile = false;
    this.addEventListener('war-close', this.onOverlayClose);
  }

  // ---- imperative API ---------------------------------------------------------------------

  private api(method: string): DateTimeModel {
    if (!this.model)
      throw new Error(
        `war-date-time-picker: ${method}() was called before the element was mounted. Wait for the element to connect and update first.`,
      );
    return this.model;
  }

  /** The committed value in the emitted type (never uncommitted text). */
  getValue(): unknown {
    return this.api('getValue').getValue();
  }

  getInputText(): string {
    const model = this.api('getInputText');
    if (this.segmented) return this.ensureEditor()?.text() ?? model.inputText;
    return this.editing ?? this.input?.value ?? model.inputText;
  }

  setValue(
    value: unknown,
    options: { silent?: boolean; commit?: boolean } = {},
  ): boolean {
    const changed = this.api('setValue').setValue(value, options);
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  /**
   * Enters partial wall-clock parts as typing would. Missing parts come from the current value,
   * or from `referenceDate` (or now) while the picker is empty.
   */
  enterParts(parts: {
    year?: number;
    month?: number;
    day?: number;
    hour?: number;
    minute?: number;
    second?: number;
    millisecond?: number;
  }): boolean {
    const model = this.api('enterParts');
    const ms = model.completeParts(parts);
    if (ms === undefined) return false;
    const changed = model.input(ms, { source: 'typing' });
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  /** Time of day of the value as HH:mm:ss, or null while empty. */
  getTime(): string | null {
    const wall = this.selectedWall();
    if (wall === undefined) return null;
    const p = wallParts(wall);
    const two = (n: number) => String(n).padStart(2, '0');
    return `${two(p.hour)}:${two(p.minute)}:${two(p.second)}`;
  }

  /** Sets the time of day from "HH:mm" or "HH:mm:ss". A bad time emits `invalid` and changes nothing. */
  setTime(time: string): boolean {
    const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time.trim());
    const [h, min, sec] = [Number(m?.[1]), Number(m?.[2]), Number(m?.[3] ?? 0)];
    if (!m || h > 23 || min > 59 || sec > 59) {
      this.emit('invalid', { reason: 'time', input: time });
      return false;
    }
    const changed = this.enterParts({ hour: h, minute: min, second: sec });
    if (changed) this.emit('time-change', { time: this.getTime() });
    return changed;
  }

  /** Moves focus to the Hours, Minutes or Seconds column. */
  focusColumn(name: 'hour' | 'minute' | 'second'): boolean {
    const label = {
      hour: this.ui('hours', 'Hours'),
      minute: this.ui('minutes', 'Minutes'),
      second: this.ui('seconds', 'Seconds'),
    }[name];
    const option = this.renderRoot.querySelector<HTMLElement>(
      `[role=listbox][aria-label=${label}] [role=option][tabindex="0"], [role=listbox][aria-label=${label}] [role=option]`,
    );
    option?.focus();
    return !!option;
  }

  /** Picks a calendar date as if the user chose it, applying `defaultTime` or the current time. */
  selectDate(date: { year: number; month: number; day: number }): boolean {
    const changed = this.api('selectDate').selectDate(date, 'selection');
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  clear(options: { silent?: boolean } = {}): boolean {
    const changed = this.api('clear').clear(options);
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  commit(): boolean {
    const changed = this.api('commit').commit();
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  /** The resolved value type, once `auto` detection has seen a value. */
  get resolvedValueType(): ValueType | undefined {
    return this.model?.resolvedValueType;
  }

  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }

  /** Snapshot of the picker for code that cannot subscribe to events. */
  getState(): {
    value: WarDateTimePickerRange | null;
    isOpen: boolean;
    visibleMonth: string;
    activeView: string;
  } {
    return {
      value: this.rangeValue ? { ...this.rangeValue } : null,
      isOpen: !!this.open,
      visibleMonth: isoDay(this.cursor).slice(0, 7),
      activeView: this.view,
    };
  }

  /** The current range, or null while nothing is selected. */
  getRange(): WarDateTimePickerRange | null {
    return this.getState().value;
  }

  /** The range as submitted: with `exclusiveEnd` the end is the day after the last night. */
  getBookingRange(): WarDateTimePickerRange | null {
    const r = this.getRange();
    if (!r || !this.exclusiveEnd || !r.end) return r;
    return { ...r, end: toExclusiveEnd(r.end) };
  }

  override focus(options?: FocusOptions): void {
    if (this.segmented) {
      this.renderRoot
        .querySelector<HTMLElement>('[part~=segment][tabindex="0"]')
        ?.focus(options);
      return;
    }
    this.input?.focus(options);
  }

  formResetCallback(): void {
    this.model?.reset();
    this.editing = undefined;
    if (this.selection === 'range')
      this.rangeValue = this.defaultRangeValue
        ? { ...this.defaultRangeValue }
        : { ...EMPTY_RANGE };
    if (this.selection === 'multiple')
      this.selectedDates = cleanDays(this.defaultSelectedDates);
    this.anchorDay = undefined;
    this.rangeProblem = undefined;
    this.typedRangeBad = false;
    this.isDirty = this.isTouched = this.submitted = false;
    this.removeAttribute('data-dirty');
    this.removeAttribute('data-touched');
    this.refresh();
  }

  formDisabledCallback(disabled: boolean): void {
    // Kept apart from `disabled`: reflecting it would keep the control disabled for good.
    this.formDisabled = disabled;
    this.requestUpdate();
    this.syncForm();
  }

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
  declare shortcutHelp: boolean | undefined;
  declare showTodayButton: boolean | undefined;
  declare showClearButton: boolean | undefined;
  declare selection: WarDateTimePickerSelection | undefined;
  /** Chosen days (`yyyy-MM-dd`, pick order) when `selection` is `multiple`. */
  declare selectedDates: string[] | undefined;
  declare defaultSelectedDates: string[] | undefined;
  declare selectionOrder: 'chronological' | 'pick-order' | undefined;
  declare maxSelections: number | undefined;
  declare minSelections: number | undefined;
  declare maxSelectionsBehavior: 'block' | 'replace-oldest' | undefined;
  /** Choosing the selected date again clears it (single and period modes). */
  declare allowDeselect: boolean | undefined;
  /** Shift and Ctrl/Cmd gestures with pointer and keyboard. */
  declare modifierSelection: boolean | undefined;
  declare allowModifierUpgrade: boolean | undefined;
  declare modifierPlatform: 'mac' | 'other' | undefined;
  declare multiSerialization: 'repeated' | 'joined' | undefined;
  declare multiSeparator: string | undefined;
  declare sortOnSubmit: boolean | undefined;
  private anchorDay: string | undefined;
  declare rangeValue: WarDateTimePickerRange | undefined;
  declare defaultRangeValue: WarDateTimePickerRange | undefined;
  declare rangeSeparator: string | undefined;
  declare startLabel: string | undefined;
  declare endLabel: string | undefined;
  declare minRangeLength: number | undefined;
  declare maxRangeLength: number | undefined;
  declare rangeUnit: 'days' | 'nights' | undefined;
  declare allowDisabledInRange: boolean | undefined;
  declare allowOpenRange: boolean | undefined;

  /** Quick choices: expressions such as `last:7:day`, or preset objects. */
  declare presets: (string | WarDateTimePickerPreset)[] | undefined;
  declare presetLayout: 'side' | 'footer' | 'hidden' | undefined;
  declare presetApply: 'immediate' | 'staged' | undefined;
  declare presetExcludeToday: boolean | undefined;
  declare presetCompact: boolean | undefined;
  declare presetBuilder: boolean | undefined;
  declare presetHints: boolean | undefined;
  declare presetValueMode: 'absolute' | 'relative' | undefined;
  /** The rolling expression kept in relative mode. */
  declare relativeValue: string | undefined;
  /** Query-string parameter that mirrors the relative expression. */
  declare presetUrlParam: string | undefined;
  /** Language of the interface text, when it differs from the date format. */
  declare uiLocale: string | undefined;
  declare fallbackLocale: string | undefined;
  /** Replaces interface text by key. */
  declare messages: WarDateTimePickerMessages | undefined;
  /** Loads a locale pack the first time its language is used. */
  declare loadMessages:
    ((locale: string) => Promise<WarDateTimePickerMessages>) | undefined;
  declare numberingSystem: string | undefined;
  declare secondaryCalendar: string | undefined;
  declare highlightWeekends: boolean | undefined;
  declare relativeLabel: boolean | undefined;
  /** Translates buttons and ARIA labels from the locale's catalog. */
  declare localizedUi: boolean | undefined;
  declare appearance: 'outlined' | 'filled' | 'borderless' | undefined;
  declare size: 'sm' | 'md' | 'lg' | undefined;
  declare density: 'compact' | 'comfortable' | 'touch' | 'auto' | undefined;
  declare colorScheme: 'light' | 'dark' | 'auto' | undefined;
  /** Hex colour of the selection; the text colour is chosen for contrast. */
  declare accent: string | undefined;
  declare unstyled: boolean | undefined;
  declare noAnimation: boolean | undefined;
  /** Extra part names and classes by part. */
  declare classNames: Record<string, string> | undefined;
  /** Inline CSS declarations by part. */
  declare slotStyles: Record<string, string> | undefined;
  /**
   * Replaces the content of a day cell; return text, a node or a Lit template.
   * Without it, a child with `slot="day-yyyy-MM-dd"` replaces that day.
   */
  declare renderDayCell:
    ((context: WarDateTimePickerCellContext) => unknown) | undefined;
  /** Extra accessible description of a day, such as its price. */
  declare getCellDescription:
    ((context: WarDateTimePickerCellContext) => string) | undefined;
  declare dayBadges: WarDateTimePickerBadge[] | undefined;
  declare badgeMax: number | undefined;
  declare hideZeroBadges: boolean | undefined;
  declare dayIndicators: WarDateTimePickerIndicator[] | undefined;
  declare indicatorCategories: WarDateTimePickerIndicatorCategory[] | undefined;
  declare maxIndicators: number | undefined;
  declare indicatorPosition: 'bottom' | 'top' | 'corner' | undefined;
  declare dayStyle:
    ((date: Date) => { part?: string; style?: string } | undefined) | undefined;
  declare swipeNavigation: boolean | undefined;
  declare swipeDismiss: boolean | undefined;
  declare dragSelect: boolean | undefined;
  declare pickerStyle: 'calendar' | 'wheel' | undefined;
  declare wheelLoop: boolean | undefined;
  declare headerWheel: boolean | undefined;
  /** No on-screen keyboard: the field only opens the picker. */
  declare pickerOnly: boolean | undefined;
  /** `auto` uses the platform input on touch devices when it can express the rules. */
  declare nativeFallback: 'auto' | 'never' | undefined;
  declare backButtonCloses: boolean | undefined;
  /** Property values applied only while the mobile layout is active. */
  declare mobileOverrides: Record<string, unknown> | undefined;
  declare private wheelOpen: boolean;
  declare private customOpen: boolean;
  declare private staged: string | undefined;
  declare private coarse: boolean;

  private readonly packs = new Map<string, WarDateTimePickerMessages>();
  private readonly missingReported = new Set<string>();
  private packRequested = new Set<string>();
  private readonly back = new BackButton(() => {
    this.hide();
  });
  private pointerStart: { x: number; y: number } | undefined;
  private dragFrom: number | undefined;
  private sheets: CSSStyleSheet[] | undefined;
  private desktopValues: Record<string, unknown> | undefined;
  private urlRead = false;

  private get formatLocale(): string | undefined {
    if (this.locale === undefined) return undefined;
    return safeLocale(this.locale === 'auto' ? this.i18n.locale : this.locale);
  }

  private get textLocale(): string {
    return this.uiLocale ?? this.formatLocale ?? this.i18n.locale;
  }

  private get translated(): boolean {
    return !!(this.localizedUi || this.uiLocale || this.messages);
  }

  /** Interface text for a key, following the fallback chain. */
  text(key: string, values: Record<string, string | number> = {}): string {
    return translate(key, this.textLocale, values, {
      overrides: this.messages,
      packs: this.packs,
      fallback: this.fallbackLocale,
      onMissing: (missing, locale) => {
        const id = `${locale}:${missing}`;
        if (this.missingReported.has(id)) return;
        this.missingReported.add(id);
        this.emit('missing-translation', { key: missing, locale });
      },
    });
  }

  /** English `fallback` unless translation was asked for. */
  private ui(
    key: string,
    fallback: string,
    values: Record<string, string | number> = {},
  ): string {
    return this.translated ? this.text(key, values) : fallback;
  }

  private loadPack(): void {
    const load = this.loadMessages;
    const locale = this.textLocale;
    if (!load || this.packRequested.has(locale)) return;
    this.packRequested.add(locale);
    void load(locale).then(
      (pack) => {
        this.packs.set(locale, pack);
        this.requestUpdate();
        this.emit('messages-loaded', { locale });
      },
      () => this.packRequested.delete(locale),
    );
  }

  private digits(text: string): string {
    return toDigits(text, this.numberingSystem);
  }

  // ---- presets -----------------------------------------------------------------------------

  private presetContext() {
    return {
      today: isoDay(this.todayWall()),
      weekStartsOn: this.system().weekStartsOn,
      fiscalStart: this.fiscalYearStartMonth,
      includeToday: !this.presetExcludeToday,
    };
  }

  private presetList(): WarDateTimePickerPreset[] {
    const today = isoDay(this.todayWall());
    const all = toPresets(this.presets ?? []).filter(
      (p) => !p.hidden && (!p.when || p.when(today)),
    );
    if (!this.pinnablePresets && !this.recentPresets) return all;
    const rank = (p: WarDateTimePickerPreset): number => {
      const pin = this.pinned.indexOf(p.id);
      if (pin >= 0) return pin;
      const rec = this.recent.indexOf(p.id);
      return rec >= 0 && this.recentPresets ? 1000 + rec : 5000;
    };
    return [...all].sort((a, b) => rank(a) - rank(b));
  }

  /** Pins or unpins a preset (kept first); persisted under presetStorage when set. */
  togglePinnedPreset(id: string): void {
    this.pinned = this.pinned.includes(id)
      ? this.pinned.filter((p) => p !== id)
      : [...this.pinned, id];
    this.savePresetState();
    this.emit('pinned-change', { pinned: [...this.pinned] });
    this.requestUpdate();
  }

  private savePresetState(): void {
    if (!this.presetStorage) return;
    try {
      localStorage.setItem(
        this.presetStorage,
        JSON.stringify({ pinned: this.pinned, recent: this.recent }),
      );
    } catch {
      /* storage unavailable: stay in memory */
    }
  }

  private loadPresetState(): void {
    if (!this.presetStorage) return;
    try {
      const data = JSON.parse(
        localStorage.getItem(this.presetStorage) ?? '{}',
      ) as {
        pinned?: string[];
        recent?: string[];
      };
      this.pinned = data.pinned ?? [];
      this.recent = data.recent ?? [];
    } catch {
      /* ignore corrupt storage */
    }
  }

  /** The reason a preset's range breaks a rule, or undefined when it can be applied. */
  validatePreset(id: string): string | undefined {
    const range = this.presetRange(id);
    if (!range) return 'unresolved';
    if (this.selection === 'range') {
      const v = rangeViolation(range, this.rangeRules());
      if (v) return v;
    }
    return this.presetAllowed(range) ? undefined : 'disabled-inside';
  }

  private presetRange(id: string) {
    const preset = this.presetList().find((p) => p.id === id) ?? {
      id,
      expression: id,
    };
    return resolvePreset(preset, this.presetContext());
  }

  private presetLabel(preset: WarDateTimePickerPreset): string {
    if (preset.label) return preset.label;
    const [head, count, unit] = (preset.expression ?? preset.id).split(':');
    if (head === 'last' && unit)
      return this.text(`last:${unit}`, { count: Number(count) });
    return this.text(preset.expression ?? preset.id);
  }

  private clampPresetRange(range: { start: string; end: string }): {
    start: string;
    end: string;
  } {
    const limits = this.model?.limits;
    let { start, end } = range;
    if (limits?.min !== undefined) {
      const lo = isoDay(startOfDay(this.model!.toWall(limits.min)));
      if (start < lo) start = lo;
      if (end < lo) end = lo;
    }
    if (limits?.max !== undefined) {
      const hi = isoDay(startOfDay(this.model!.toWall(limits.max)));
      if (end > hi) end = hi;
      if (start > hi) start = hi;
    }
    return { start, end };
  }

  private presetAllowed(range: { start: string; end: string }): boolean {
    const first = dayWall(range.start) ?? 0;
    if (this.selection === 'range')
      return rangeViolation(range, this.rangeRules()) === undefined &&
        !dayProblem(first, this.rules()) &&
        !dayProblem(dayWall(range.end) ?? 0, this.rules())
        ? true
        : false;
    return (
      !dayProblem(first, this.rules()) &&
      !this.blocked(first, first + DAY_MS - 1)
    );
  }

  /** The preset whose range equals the current value. */
  getActivePreset(): string | undefined {
    if (this.relativeValue) return this.relativeValue;
    const day = this.selectedDay();
    const current =
      this.selection === 'range'
        ? this.rangeValue
        : day
          ? { start: day, end: day }
          : undefined;
    return this.presetList().find((p) => {
      const range = resolvePreset(p, this.presetContext());
      return range && sameRange(current, range);
    })?.id;
  }

  /** Applies a preset by id or expression; `war-before-preset` can cancel it. */
  applyPreset(id: string): boolean {
    let range = this.presetRange(id);
    if (range && this.presetInvalidBehavior === 'clamp')
      range = this.clampPresetRange(range);
    if (!range || this.locked || !this.presetAllowed(range)) return false;
    if (this.recentPresets) {
      this.recent = [id, ...this.recent.filter((r) => r !== id)].slice(
        0,
        this.recentLimit ?? 3,
      );
      this.savePresetState();
    }
    if (!this.emit('before-preset', { id, ...range }, { cancelable: true }))
      return false;
    this.staged = undefined;
    if (this.presetValueMode === 'relative') this.relativeValue = id;
    this.writeRange(range);
    this.emit('preset-select', { id, ...range });
    this.writeUrl();
    return true;
  }

  private writeRange(range: { start: string; end: string }): void {
    const wall = dayWall(range.start) ?? 0;
    this.cursor = dayWall(range.end) ?? wall;
    if (this.selection === 'range')
      this.applyRange(
        this.rangeGranularity && this.rangeGranularity !== 'day'
          ? snapRange(range, (d) => this.periodOfDay(d))
          : range,
      );
    else {
      const p = wallParts(wall);
      this.api('applyPreset').selectDate(p, 'selection');
      this.editing = undefined;
      this.markDirty();
      this.refresh();
    }
  }

  /** Turns the rolling expression into fixed dates. */
  pinRelative(): void {
    this.relativeValue = undefined;
    this.presetValueMode = 'absolute';
    this.writeUrl();
    this.syncForm();
  }

  private resolveRelative(): void {
    if (!this.relativeValue || !this.model) return;
    const range = this.presetRange(this.relativeValue);
    if (!range) return;
    const day = this.selectedDay();
    const current =
      this.selection === 'range'
        ? this.rangeValue
        : day
          ? { start: day, end: day }
          : undefined;
    const single = this.selection !== 'range' && day === range.start;
    if (!single && !sameRange(current, range)) {
      this.writeRange(range);
      this.emit('relative-resolve', { id: this.relativeValue, ...range });
    }
  }

  private writeUrl(): void {
    const name = this.presetUrlParam;
    if (!name) return;
    const url = new URL(location.href);
    if (this.relativeValue) url.searchParams.set(name, this.relativeValue);
    else url.searchParams.delete(name);
    history.replaceState(history.state, '', url);
  }

  private readUrl(): void {
    const name = this.presetUrlParam;
    if (this.urlRead || !name || !this.model) return;
    this.urlRead = true;
    const found = new URL(location.href).searchParams.get(name);
    if (found && this.presetRange(found)) {
      this.presetValueMode = 'relative';
      this.relativeValue = found;
    }
  }

  private readonly onPresetKey = (event: KeyboardEvent): void => {
    const buttons = [
      ...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(
        'button[data-preset]',
      ),
    ];
    const at = buttons.indexOf(event.target as HTMLElement);
    const step = ['ArrowDown', 'ArrowRight'].includes(event.key)
      ? 1
      : ['ArrowUp', 'ArrowLeft'].includes(event.key)
        ? -1
        : 0;
    if (step && at >= 0) {
      event.preventDefault();
      buttons[(at + step + buttons.length) % buttons.length]?.focus();
      return;
    }
    const hit = this.presetList().find((p) => p.key === event.key);
    if (hit) {
      event.preventDefault();
      this.applyPreset(hit.id);
    }
  };

  private choosePreset(id: string): void {
    if (this.presetApply !== 'staged') {
      if (this.applyPreset(id) && this.closeOnSelect) this.hide();
      return;
    }
    this.staged = id;
    const range = this.presetRange(id);
    if (range) this.cursor = dayWall(range.end) ?? this.cursor;
  }

  private previewPreset(
    range: { start: string; end: string } | null | undefined,
  ): void {
    if (!this.presetPreview) return;
    this.presetPreviewRange = range ?? undefined;
    this.emit('preset-preview', { range: range ?? null });
    this.requestUpdate();
  }

  private renderPresetDropdown() {
    return html`<label part="preset-dropdown"
      >${this.presetDropdownLabel ?? 'Presets'}
      <select
        @change=${(e: Event) => {
          const id = (e.target as HTMLSelectElement).value;
          if (id) this.choosePreset(id);
        }}
      >
        <option value="">-</option>
        ${this.presetList().map(
          (preset) =>
            html`<option value=${preset.id} ?disabled=${preset.disabled}>
              ${this.presetLabel(preset)}
            </option>`,
        )}
      </select></label
    >`;
  }

  private renderPresets() {
    const active = this.staged ?? this.getActivePreset();
    let group: string | undefined;
    return html`<div
      part="presets"
      role="group"
      aria-label=${this.text('presets')}
      @keydown=${this.onPresetKey}
    >
      ${this.presetList().map((preset) => {
        const range = resolvePreset(preset, this.presetContext());
        const heading = preset.group !== group ? preset.group : undefined;
        group = preset.group;
        return html`${
            heading ? html`<div part="preset-group">${heading}</div>` : nothing
          }<button
            type="button"
            part="preset"
            data-preset=${preset.id}
            aria-pressed=${preset.id === active ? 'true' : 'false'}
            aria-keyshortcuts=${ifDefined(preset.key)}
            title=${ifDefined(preset.description)}
            ?disabled=${this.locked || preset.disabled || !range || !this.presetAllowed(range)}
            @click=${() => {
              this.choosePreset(preset.id);
            }}
            @pointerenter=${() => this.previewPreset(range)}
            @pointerleave=${() => this.previewPreset(undefined)}
            @focus=${() => this.previewPreset(range)}
            @blur=${() => this.previewPreset(undefined)}
          >
            ${this.presetTemplate ? this.presetTemplate(preset, range ?? undefined) : this.presetLabel(preset)}${
              this.pinnablePresets
                ? html`<span
                    part="preset-pin"
                    role="button"
                    tabindex="0"
                    aria-pressed=${this.pinned.includes(preset.id) ? 'true' : 'false'}
                    aria-label=${`Pin ${this.presetLabel(preset)}`}
                    @click=${(e: Event) => {
                      e.stopPropagation();
                      this.togglePinnedPreset(preset.id);
                    }}
                    >${this.pinned.includes(preset.id) ? '★' : '☆'}</span
                  >`
                : nothing
            }${
              this.presetHints && range
                ? html`<small
                    >${this.formatDay(range.start)} –
                    ${this.formatDay(range.end)}</small
                  >`
                : nothing
            }
          </button>`;
      })}
      ${
        this.presetBuilder
          ? html`<div part="preset-builder">
              <label
                >${this.text('lastN')}
                <input type="number" min="1" value="3" size="3"
              /></label>
              <select aria-label="Unit">
                <option value="day">day</option>
                <option value="week">week</option>
                <option value="month">month</option>
              </select>
              <button
                type="button"
                part="preset-build"
                @click=${(event: Event) => {
                  const box = (event.target as HTMLElement).parentElement!;
                  this.choosePreset(
                    `last:${box.querySelector('input')!.value}:${box.querySelector('select')!.value}`,
                  );
                }}
              >
                ${this.text('apply')}
              </button>
            </div>`
          : nothing
      }
      ${
        this.presetApply === 'staged'
          ? html`<button
              type="button"
              part="preset-apply"
              ?disabled=${!this.staged}
              @click=${() => {
                if (this.staged) this.applyPreset(this.staged);
              }}
            >
              ${this.text('apply')}
            </button>`
          : nothing
      }
      ${
        this.presetCompact && !this.customOpen
          ? html`<button
              type="button"
              part="custom-range"
              @click=${() => {
                this.customOpen = true;
              }}
            >
              ${this.text('customRange')}
            </button>`
          : nothing
      }
    </div>`;
  }

  private withPresets(body: unknown) {
    const placement = this.presetPlacement ?? this.presetLayout ?? 'side';
    const layout =
      this.narrowPresets && this.presetBreakpoint ? 'dropdown' : placement;
    if (!this.presets?.length || layout === 'hidden') return body;
    if (layout === 'dropdown' || layout === 'top')
      return html`<div class="with-presets" data-preset-layout=${layout}>
        ${layout === 'dropdown' ? this.renderPresetDropdown() : this.renderPresets()}${body}
      </div>`;
    const calendar = this.presetCompact && !this.customOpen ? nothing : body;
    return html`<div class="with-presets" data-preset-layout=${layout}>
      ${layout === 'side' ? this.renderPresets() : nothing}${calendar}${
        layout === 'footer' ? this.renderPresets() : nothing
      }
    </div>`;
  }

  // ---- touch -------------------------------------------------------------------------------

  private readonly onPanelDown = (event: PointerEvent): void => {
    this.pointerStart = { x: event.clientX, y: event.clientY };
  };

  private readonly onPanelUp = (event: PointerEvent): void => {
    const start = this.pointerStart;
    this.pointerStart = undefined;
    if (!start || event.pointerType === 'mouse') return;
    const way = swipeDirection(
      event.clientX - start.x,
      event.clientY - start.y,
    );
    const fromGrabber = (event.target as Element).matches?.('[part=grabber]');
    if (way === 'down' && this.swipeDismiss && fromGrabber) this.hide();
    else if (this.swipeNavigation && (way === 'left' || way === 'right'))
      this.navigate(
        (way === 'left') !== this.rtlSign() < 0 ? 'next' : 'previous',
      );
  };

  private dragStart(view: ViewName, wall: number, event?: PointerEvent): void {
    clearTimeout(this.holdTimer);
    if (event?.pointerType === 'touch' && this.touchDragDelay) {
      this.holdTimer = setTimeout(
        () => this.beginDrag(view, wall),
        this.touchDragDelay,
      );
      return;
    }
    this.beginDrag(view, wall);
  }

  /** True while a click selection or drag is in progress, so edge hovering may navigate. */
  private selecting(): boolean {
    const r = this.rangeValue;
    return this.dragFrom !== undefined || !!(r?.start && !r.end);
  }

  private autoNavigate(direction: 'previous' | 'next', on: boolean): void {
    clearInterval(this.autoTimer);
    this.autoTimer = undefined;
    const delay = this.autoNavigateDelay;
    if (!on || !delay || !this.selecting()) return;
    this.autoTimer = setInterval(() => {
      if (!this.selecting()) return this.autoNavigate(direction, false);
      this.navigate(direction, 'drag');
    }, delay);
  }

  /** The selection phase: idle, start-pending, dragging, edge-dragging or complete. */
  getSelectionState(): {
    phase: 'idle' | 'start-pending' | 'dragging' | 'edge-dragging' | 'complete';
    activeEdge: 'start' | 'end' | undefined;
  } {
    const r = this.rangeValue;
    const phase =
      this.dragFrom !== undefined
        ? this.activeEnd && r?.start && r.end
          ? 'edge-dragging'
          : 'dragging'
        : r?.start && r.end
          ? 'complete'
          : r?.start
            ? 'start-pending'
            : 'idle';
    return { phase, activeEdge: this.activeEnd };
  }

  private beginDrag(view: ViewName, wall: number): void {
    if (view !== 'day' || this.selection !== 'range') return;
    const r = this.rangeValue;
    if (this.edgeDrag && r?.start && r.end) {
      const day = isoDay(wall);
      const edge =
        day === r.end ? 'end' : day === r.start ? 'start' : undefined;
      if (edge) {
        this.activeEnd = edge;
        this.dragFrom = dayWall(edge === 'end' ? r.start : r.end);
        return;
      }
    }
    if (this.dragSelect) this.dragFrom = wall;
  }

  private dragEnd(event: PointerEvent): void {
    clearTimeout(this.holdTimer);
    this.autoNavigate('next', false);
    const from = this.dragFrom;
    this.dragFrom = undefined;
    if (from === undefined || this.locked) return;
    // Touch keeps the pointer captured on the first cell, so look under the finger.
    const under =
      (this.renderRoot as ShadowRoot).elementFromPoint?.(
        event.clientX,
        event.clientY,
      ) ?? (event.target as Element);
    const day = under.closest?.('[data-day]')?.getAttribute('data-day');
    const to = day ? dayWall(day) : undefined;
    if (to === undefined || to === from) return;
    const range = rangeFromWalls(from, to);
    if (!rangeViolation(range, this.rangeRules())) this.applyRange(range);
  }

  private renderWheel() {
    const p = wallParts(this.cursor);
    const locale = this.formatLocale ?? 'en';
    const days = new Date(Date.UTC(p.year, p.month, 0)).getUTCDate();
    const names = monthNames(this.formatLocale, 'short');
    const columns = {
      year: Array.from({ length: 21 }, (_, i) => p.year - 10 + i),
      month: Array.from({ length: 12 }, (_, i) => i + 1),
      day: Array.from({ length: days }, (_, i) => i + 1),
    };
    const choose = (unit: 'year' | 'month' | 'day', value: number) => {
      const next = { year: p.year, month: p.month, day: p.day, [unit]: value };
      const last = new Date(Date.UTC(next.year, next.month, 0)).getUTCDate();
      next.day = Math.min(next.day, last);
      const wall = partsToWall(next);
      if (wall === undefined) return;
      this.cursor = this.clampWall(wall);
      if (!this.locked && !dayProblem(wall, this.rules())) {
        this.api('wheel').selectDate(next, 'selection');
        this.editing = undefined;
        this.refresh();
      }
    };
    return html`<div part="wheel">
      ${wheelOrder(locale).map((unit) => {
        const items = columns[unit];
        const loops = this.wheelLoop && unit !== 'year' ? 3 : 1;
        return html`<div role="listbox" aria-label=${unit} data-unit=${unit}>
          ${Array.from({ length: loops }, (_, loop) =>
            items.map(
              (value) =>
                html`<button
                  type="button"
                  role="option"
                  data-value=${value}
                  data-loop=${loop}
                  aria-selected=${value === p[unit] ? 'true' : 'false'}
                  @click=${() => {
                    choose(unit, value);
                  }}
                >
                  ${unit === 'month' ? names[value - 1] : this.digits(String(value))}
                </button>`,
            ),
          )}
        </div>`;
      })}
    </div>`;
  }

  /** Centres the selected wheel row without moving the page. */
  private centerWheel(): void {
    for (const column of this.renderRoot.querySelectorAll<HTMLElement>(
      '[part=wheel] [role=listbox]',
    )) {
      const rows = column.querySelectorAll<HTMLElement>('[aria-selected=true]');
      const row = rows[Math.floor(rows.length / 2)];
      if (row)
        column.scrollTop =
          row.offsetTop -
          column.offsetTop -
          (column.clientHeight - row.offsetHeight) / 2;
    }
  }

  private syncMobile(): void {
    const mobile = this.resolvedVariant === 'mobile';
    this.setAttribute('data-variant', this.resolvedVariant);
    const overrides = this.mobileOverrides;
    const self = this as unknown as Record<string, unknown>;
    if (overrides && mobile && !this.desktopValues) {
      this.desktopValues = {};
      for (const [key, value] of Object.entries(overrides)) {
        this.desktopValues[key] = self[key];
        self[key] = value;
      }
    } else if (!mobile && this.desktopValues) {
      Object.assign(this, this.desktopValues);
      this.desktopValues = undefined;
    }
    this.back.sync(
      !!this.backButtonCloses && this.open && this.display === 'popup',
    );
  }

  private syncTheme(): void {
    const root = this.renderRoot as ShadowRoot;
    if (this.unstyled) {
      if (!this.sheets && root.adoptedStyleSheets?.length) {
        this.sheets = [...root.adoptedStyleSheets];
        root.adoptedStyleSheets = [];
      }
    } else if (this.sheets) {
      root.adoptedStyleSheets = this.sheets;
      this.sheets = undefined;
    }
    if (this.accent) {
      this.style.setProperty('--war-dtp-accent', this.accent);
      if (pickerParts.theme)
        this.style.setProperty(
          '--war-dtp-on-accent',
          pickerParts.theme.onAccent(this.accent),
        );
    }
    this.toggleAttribute('data-open', this.open);
    this.toggleAttribute('data-empty', !this.selectedDay());
    pickerParts.theme?.decorate(root, this.classNames, this.slotStyles);
  }

  /** Serializes the theme tokens as JSON a theme builder can store. */
  exportTheme(): string {
    const computed = this.getThemeTokens();
    const tokens = Object.fromEntries(
      themeTokens()
        .map((name): [string, string] => [
          name,
          this.style.getPropertyValue(name).trim() || (computed[name] ?? ''),
        ])
        .filter(([, v]) => v !== ''),
    );
    return JSON.stringify({ version: 1, tokens }, null, 2);
  }

  /** Applies tokens from `exportTheme()`; unknown names are ignored. Returns the names applied. */
  importTheme(json: string): string[] {
    const applied: string[] = [];
    try {
      const data = JSON.parse(json) as { tokens?: Record<string, string> };
      for (const [name, value] of Object.entries(data.tokens ?? {})) {
        if (!themeTokens().includes(name) || typeof value !== 'string')
          continue;
        this.style.setProperty(name, value);
        applied.push(name);
      }
    } catch {
      this.warnOnce(
        'import-theme',
        'WarDateTimePicker: importTheme needs JSON from exportTheme().',
      );
    }
    return applied;
  }

  /** State and attribute bags for building a custom UI on top of the picker. */
  getHeadless(): {
    open: boolean;
    value: unknown;
    input: Record<string, string>;
    trigger: Record<string, string>;
    popup: Record<string, string>;
  } {
    const panel = `${this.id || 'war-dtp'}-panel`;
    return {
      open: this.open,
      value: this.getValue(),
      input: {
        role: 'combobox',
        'aria-expanded': String(this.open),
        'aria-controls': panel,
      },
      trigger: {
        type: 'button',
        'aria-haspopup': 'dialog',
        'aria-expanded': String(this.open),
      },
      popup: {
        id: panel,
        role: this.popupType === 'listbox' ? 'listbox' : 'dialog',
      },
    };
  }

  /** The theme custom properties and their current values on this instance. */
  getThemeTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    return Object.fromEntries(
      themeTokens().map((name) => [name, style.getPropertyValue(name).trim()]),
    );
  }

  private relativeText(): string {
    const day = this.selectedDay();
    const wall = day ? dayWall(day) : undefined;
    return wall === undefined
      ? ''
      : relativeDay(
          Math.round((wall - this.todayWall()) / DAY_MS),
          this.textLocale,
        );
  }

  private readonly availability = new AvailabilityStore(() => {
    this.requestUpdate();
  });
  private readonly timeCheck = new TimeAsyncCheck(() => {
    this.pendingTick++;
    this.emit('validation-pending', { pending: this.timeCheck.pending });
  });

  /** True while an `asyncTimeValidator` check of the chosen time is running. */
  get validationPending(): boolean {
    return this.timeCheck.pending;
  }

  /** Checks the chosen time again after a failed async check. */
  retryValidation(): void {
    this.timeCheck.retry();
    this.requestUpdate();
  }

  private errorCache: { key: string; list: WarDateTimePickerTimeError[] } = {
    key: '',
    list: [],
  };

  private timeValue() {
    const wall = this.selectedWall();
    if (wall === undefined) return null;
    const t = wallParts(wall);
    return {
      hour: t.hour,
      minute: t.minute,
      second: t.second,
      time: clockText(t.hour * 60 + t.minute),
    };
  }

  /** Custom validator failures of the chosen time; built-in constraints are checked first. */
  private timeErrors(): WarDateTimePickerTimeError[] {
    const validators = this.timeValidators;
    if (!validators?.length) return [];
    const wall = this.selectedWall();
    if (wall !== undefined && timeProblem(wall, this.constraints())) return [];
    return runTimeValidators(
      validators,
      this.timeValue(),
      this.formatLocale,
      !!this.stopOnFirstError,
    );
  }

  /** Every current error: the built-in one, else the custom ones, then errors set by the server. */
  getErrors(): WarDateTimePickerTimeError[] {
    const wall = this.selectedWall();
    const late =
      wall === undefined ? undefined : timeProblem(wall, this.constraints());
    const own = late
      ? [{ key: late.code, message: late.message }]
      : this.timeErrors();
    return [
      ...own,
      ...this.serverErrors.map((message) => ({ key: 'server', message })),
    ];
  }

  /** The messages for the current errors, after `mapErrors`. */
  getErrorMessages(): string[] {
    const errors = this.getErrors();
    return this.mapErrors
      ? this.mapErrors(errors)
      : errors.map((e) => e.message);
  }

  private serverErrors: string[] = [];

  /** Shows errors from the server; they clear on the next value change or with an empty list. */
  setServerErrors(messages: string[]): void {
    this.serverErrors = [...messages];
    this.setCustomValidity(messages[0] ?? '');
    this.emit('server-errors-change', { errors: this.getErrors() });
  }

  /** False once the user changed the value; `markPristine()` starts over. */
  get pristine(): boolean {
    return !this.isDirty;
  }

  /** True while the picker is disabled itself or by a fieldset or form. */
  get effectiveDisabled(): boolean {
    return !!this.disabled || this.formDisabled;
  }

  markPristine(): void {
    if (!this.isDirty) return;
    this.isDirty = false;
    this.removeAttribute('data-dirty');
    this.emit('dirty-change', { dirty: false });
  }

  markUntouched(): void {
    if (!this.isTouched) return;
    this.isTouched = false;
    this.removeAttribute('data-touched');
    this.emit('touched-change', { touched: false });
    this.requestUpdate();
  }

  private changeCallback: ((value: unknown) => void) | undefined;
  private touchedCallback: (() => void) | undefined;

  /** Form-adapter contract: writes a value from the outside without reporting it back. */
  writeValue(value: string | null): void {
    this.silent = true;
    try {
      if (value === null || value === '') this.clear();
      else this.setTime(value);
    } finally {
      this.silent = false;
    }
  }

  private silent = false;

  /** Form-adapter contract: calls `fn` with every user-driven value change. */
  registerOnChange(fn: (value: unknown) => void): void {
    this.changeCallback = fn;
  }

  /** Form-adapter contract: calls `fn` the first time focus leaves the picker. */
  registerOnTouched(fn: () => void): void {
    this.touchedCallback = fn;
  }

  /** Form-adapter contract: disables or enables the picker from the outside. */
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }

  private readonly asyncCheck = new AsyncCheck(() => {
    this.requestUpdate();
  });
  private customMessage = '';
  private rangeProblem: string | undefined;
  private typedRangeBad = false;
  private hoverWall: number | undefined;
  private validationKey = '';
  private jumpBuffer = '';
  private jumpTimer: ReturnType<typeof setTimeout> | undefined;
  private submitted = false;
  private isTouched = false;
  private isDirty = false;
  private formDisabled = false;

  /** True once focus has left the control. */
  get touched(): boolean {
    return this.isTouched;
  }

  /** True once the user changed the value since the last reset. */
  get dirty(): boolean {
    return this.isDirty;
  }

  setCustomValidity(message: string): void {
    this.customMessage = message;
    this.syncForm();
    this.requestUpdate();
  }

  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }

  get willValidate(): boolean {
    return this.internals?.willValidate ?? false;
  }

  checkValidity(): boolean {
    this.syncForm();
    return this.internals?.checkValidity() ?? true;
  }

  reportValidity(): boolean {
    this.syncForm();
    return this.internals?.reportValidity() ?? true;
  }

  formStateRestoreCallback(state: unknown): void {
    if (typeof state !== 'string') return;
    if (this.selection === 'range') {
      const [start, end] = state.split('/');
      this.rangeValue = { start: start || null, end: end || null };
    } else this.value = state;
  }

  /** Forgets loaded availability so the visible month is requested again. */
  reloadAvailability(): void {
    this.availability.clear();
  }

  /** Every grid command with the chords that run it. */
  getShortcuts(): { command: string; keys: readonly string[] }[] {
    return Object.entries(resolveKeymap(this.keyBindings))
      .filter(
        ([command]) =>
          this.modifierSelection ||
          !(command.startsWith('extend') || command === 'toggleDate'),
      )
      .map(([command, keys]) => ({ command, keys }));
  }

  /** Chords bound to more than one command. */
  getKeyConflicts(): { chord: string; commands: string[] }[] {
    return keymapConflicts(this.keyBindings);
  }

  /** Why a `yyyy-mm-dd` day cannot be chosen, or undefined. */
  getDisabledReason(day: string): string | undefined {
    const wall = dayWall(day);
    if (wall === undefined) return undefined;
    if (this.blocked(wall, wall + DAY_MS - 1))
      return (
        dayProblem(wall, this.rules())?.message ??
        'This date is outside the allowed range.'
      );
    return dayProblem(wall, this.rules())?.message;
  }

  private presetValues(): WarDateTimePickerConstraintPreset | undefined {
    const name = this.constraintPreset;
    const found = constraintPreset(name);
    if (name && name !== 'none' && name !== 'custom' && !found)
      this.warnOnce(
        `preset-${name}`,
        `WarDateTimePicker: unknown constraintPreset "${name}"; no constraints applied.`,
      );
    return found;
  }

  /** The linked start picker, if `linkedTo` names one. */
  private linkedStart(): WarDateTimePicker | undefined {
    const ref = this.linkedTo;
    if (!ref) return undefined;
    if (typeof ref !== 'string') return ref as WarDateTimePicker;
    const root = this.getRootNode() as Document | ShadowRoot;
    return (root.getElementById?.(ref) ?? undefined) as
      WarDateTimePicker | undefined;
  }

  /** Minutes of the day of the chosen time, or undefined. */
  getTimeMinutes(): number | undefined {
    const wall = this.selectedWall();
    if (wall === undefined) return undefined;
    const t = wallParts(wall);
    return t.hour * 60 + t.minute;
  }

  private linkedWindow():
    { min: string; max: string | undefined; start: number } | undefined {
    const start = this.linkedStart()?.getTimeMinutes();
    if (start === undefined) return undefined;
    const min = start + (durationAsMinutes(this.minDuration) ?? 0);
    const span = durationAsMinutes(this.maxDuration);
    const overnight = !!this.allowOvernight;
    const clip = (m: number): number =>
      overnight ? m : Math.min(1439, Math.max(0, m));
    return {
      start,
      min: clockText(clip(min)),
      max: span === undefined ? undefined : clockText(clip(start + span)),
    };
  }

  /** Constraints with the preset, relative bounds, link and lists folded in. */
  private constraints(): ConstraintSet {
    const preset = this.presetValues();
    const over = this.presetOverrides ?? {};
    const link = this.linkedWindow();
    const now = this.nowWall();
    const lists = disabledByLists(
      {
        hours: this.disabledHours,
        minutes: this.disabledMinutes,
        seconds: this.withSeconds ? this.disabledSeconds : undefined,
      },
      (message) => {
        this.warnOnce(`lists-${message}`, `WarDateTimePicker: ${message}`);
      },
    );
    if (this.disabledSeconds?.length && !this.withSeconds)
      this.warnOnce(
        'seconds-hidden',
        'WarDateTimePicker: disabledSeconds is ignored while seconds are hidden.',
      );
    const own = this.isTimeDisabled;
    return {
      minTime:
        link?.min ??
        resolveRelativeTime(
          this.minTime ?? over.minTime ?? preset?.minTime,
          now,
        ),
      maxTime:
        link === undefined
          ? resolveRelativeTime(
              this.maxTime ?? over.maxTime ?? preset?.maxTime,
              now,
            )
          : (link.max ?? this.maxTime ?? over.maxTime ?? preset?.maxTime),
      minDateTime: this.minDateTime,
      maxDateTime: this.maxDateTime,
      disabledTimes:
        this.disabledTimes ?? over.disabledTimes ?? preset?.disabledTimes,
      isTimeDisabled:
        lists || own
          ? (unit, value, date) =>
              (lists?.(unit, value) ?? false) ||
              (own?.(unit, value, date) ?? false)
          : undefined,
      disablePast: this.disablePast,
      disableFuture: this.disableFuture,
      enabledDates: this.enabledDates,
      allowOvernight:
        this.allowOvernight ?? over.allowOvernight ?? preset?.allowOvernight,
    };
  }

  /** The minute step: the property, else the preset's. */
  private get stepMinutes(): number | undefined {
    return (
      this.minuteStep ??
      this.presetOverrides?.minuteStep ??
      this.presetValues()?.minuteStep
    );
  }

  /** Settings that contradict each other, so nothing could be picked. */
  getConstraintConflicts(): string[] {
    return constraintConflicts({
      ...this.constraints(),
      min: this.min,
      max: this.max,
      disabledWeekdays: this.disabledWeekdays,
    });
  }

  /** A disabled day or time moved to the closest allowed one. */
  private allowedWall(wall: number): number {
    const day = (w: number) =>
      !dayProblem(startOfDay(w), this.rules()) && !this.blocked(w, w);
    const timed = this.mode === 'datetime' || this.mode === 'time';
    let next = day(wall) ? wall : (nearestAllowed(wall, DAY_MS, day) ?? wall);
    if (timed)
      next =
        nearestAllowed(
          next,
          60_000,
          (w) => !timeProblem(w, this.constraints()),
        ) ?? next;
    return next;
  }

  private rules(): DayRuleSet {
    return {
      weekdays: this.disabledWeekdays,
      dates: this.disabledDates,
      ranges: this.disabledRanges,
      predicate: dayPredicate(
        this.constraints(),
        this.todayWall(),
        this.disableHolidays
          ? (d: Date) =>
              !!this.holidayFor(d.toISOString().slice(0, 10)) ||
              (this.isDateDisabled?.(d) ?? false)
          : this.isDateDisabled,
      ),
      unavailable: this.availability.days,
    };
  }

  private rangeRules(): RangeRules {
    return {
      minLength: this.spanExcludesDisabled ? undefined : this.minRangeLength,
      maxLength: this.spanExcludesDisabled ? undefined : this.maxRangeLength,
      unit: this.rangeUnit ?? 'days',
      allowDisabledInside: this.allowDisabledInRange ?? false,
      blocked: (wall) =>
        this.blocked(wall, wall + DAY_MS - 1) ||
        dayProblem(wall, this.rules()) !== undefined,
    };
  }

  private selectedDay(): string | null {
    const wall = this.selectedWall();
    return wall === undefined ? null : isoDay(wall);
  }

  /** The first failed constraint that the value model does not know about. */
  private problem(): { reason: string; message: string } | undefined {
    const found = this.findProblem();
    if (!found) return undefined;
    const template = this.errorMessages?.[found.reason];
    if (template === undefined)
      return { reason: found.reason, message: found.message };
    const clock = (hhmm: string | undefined): string => {
      const [h, m] = (hhmm ?? '').split(':').map(Number);
      return h === undefined || m === undefined || Number.isNaN(h + m)
        ? ''
        : this.patternText(Date.UTC(1970, 0, 1, h, m));
    };
    const wall = this.selectedWall();
    return {
      reason: found.reason,
      message: template.replace(/\{(\w+)\}/g, (all, key: string) => {
        if (key === 'min') return clock(this.minTime);
        if (key === 'max') return clock(this.maxTime);
        if (key === 'time')
          return wall === undefined ? '' : this.patternText(wall);
        return all;
      }),
    };
  }

  private findProblem(): { reason: string; message: string } | undefined {
    if (this.customMessage)
      return { reason: 'custom', message: this.customMessage };
    let day = this.selectedDay();
    if (this.multiple) {
      const days = this.getSelectedDates();
      day = days[0] ?? null;
      if (this.required && !days.length)
        return { reason: 'required', message: 'Please fill in this field.' };
      const min = this.minSelections ?? 0;
      if (days.length && days.length < min)
        return {
          reason: 'min-selections',
          message: `Choose at least ${min} dates.`,
        };
    }
    if (this.selection === 'range') {
      const range = this.rangeValue ?? EMPTY_RANGE;
      day = range.start;
      if (this.typedRangeBad)
        return { reason: 'bad-input', message: 'Enter a valid date range.' };
      const violation =
        this.rangeProblem ?? rangeViolation(range, this.rangeRules());
      if (violation && !(violation === 'incomplete' && this.allowOpenRange))
        return {
          reason: violation,
          message:
            violation === 'min-length'
              ? `Choose at least ${this.minRangeLength} ${this.rangeUnit ?? 'days'}.`
              : violation === 'max-length'
                ? `Choose at most ${this.maxRangeLength} ${this.rangeUnit ?? 'days'}.`
                : violation === 'disabled-inside'
                  ? 'The range includes unavailable dates.'
                  : 'Choose both dates of the range.',
        };
      if (this.required && !range.start)
        return { reason: 'required', message: 'Please fill in this field.' };
    }
    if (day && (this.mode === 'date' || this.mode === 'datetime')) {
      const wall = dayWall(day);
      const found: DayProblem | undefined =
        wall === undefined ? undefined : dayProblem(wall, this.rules());
      if (found) return { reason: found.code, message: found.message };
    }
    if (this.selection === 'range') {
      const { start, end } = this.rangeValue ?? EMPTY_RANGE;
      const message =
        start && end ? this.rangeValidator?.({ start, end }) : undefined;
      if (message) return { reason: 'range-validator', message };
    } else if (this.mode === 'datetime' || this.mode === 'time') {
      const wall = this.selectedWall();
      const late =
        wall === undefined ? undefined : timeProblem(wall, this.constraints());
      if (late)
        return {
          reason: this.linkedStart() ? 'range-mismatch' : late.code,
          message: late.message,
        };
      const custom = this.timeErrors()[0];
      if (custom) return { reason: custom.key, message: custom.message };
    }
    for (const validator of this.validators ?? []) {
      const message = validator(day);
      if (message) return { reason: 'validator', message };
    }
    if (this.asyncCheck.message)
      return { reason: 'async', message: this.asyncCheck.message };
    const check = this.timeCheck;
    if (check.message && (!check.failed || this.asyncFailure === 'block'))
      return { reason: 'async', message: check.message };
    if (check.pending && this.submitWhilePending === 'block')
      return { reason: 'pending', message: 'Checking this time…' };
    return undefined;
  }

  /** Whether the invalid state is shown yet, according to `showValidationOn`. */
  private get showsProblem(): boolean {
    const when = this.showValidationOn ?? 'immediate';
    return (
      when === 'immediate' ||
      this.submitted ||
      (when === 'blur' && this.isTouched)
    );
  }

  private reportValidation(): void {
    const validity = this.internals?.validity;
    const problem = this.problem();
    const valid = validity ? validity.valid : !problem;
    const reason = valid
      ? ''
      : (problem?.reason ??
        (validity?.valueMissing
          ? 'required'
          : validity?.badInput
            ? 'bad-input'
            : 'out-of-range'));
    const message = valid
      ? ''
      : (problem?.message ?? this.internals?.validationMessage ?? '');
    const key = `${reason}|${message}`;
    this.toggleAttribute('data-invalid', !valid);
    if (key === this.validationKey) return;
    const first = this.validationKey === '';
    this.validationKey = key;
    if (first && valid) return;
    this.emit('validation', { valid, reason, message });
  }

  private markDirty(): void {
    const first = !this.isDirty;
    this.isDirty = true;
    this.toggleAttribute('data-dirty', true);
    if (first) this.emit('dirty-change', { dirty: true });
  }

  /** The name of the input: text of an external `aria-labelledby` element wins over `label`. */
  private accessibleName(): string | undefined {
    const ids = this.getAttribute('aria-labelledby')
      ?.split(/\s+/)
      .filter(Boolean);
    if (ids?.length) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const text = ids
        .map((id) => root.getElementById?.(id)?.textContent.trim() ?? '')
        .filter(Boolean)
        .join(' ');
      if (text) return text;
    }
    return this.label || undefined;
  }

  private readonly onFocusIn = (): void => {
    if (this.relativeTimer !== undefined) this.refreshRelative();
    if (this.editFormat && !this.editFocused) this.editFocused = true;
  };

  private readonly onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && (this.shadowRoot?.contains(next) || this.contains(next)))
      return;
    if (this.editFocused) this.editFocused = false;
    if (this.isTouched) return;
    this.isTouched = true;
    this.toggleAttribute('data-touched', true);
    this.touchedCallback?.();
    this.emit('touched-change', { touched: true });
    this.requestUpdate();
  };

  private readonly onHostInvalid = (): void => {
    this.submitted = true;
    this.requestUpdate();
  };

  private formatDay(day: string | null): string {
    const wall = day ? dayWall(day) : undefined;
    return wall === undefined
      ? ''
      : formatTokens(wall, this.effectiveFormat, this.formatOptions);
  }

  private rangeText(): string {
    const { start, end } = this.rangeValue ?? EMPTY_RANGE;
    if (!start) return '';
    const g = this.rangeGranularity;
    if (g && g !== 'day' && end) {
      const periods = this.getRangePeriods();
      const first = periods[0]?.label;
      const last = periods.at(-1)?.label;
      if (first && last)
        return first === last
          ? first
          : `${first}${this.rangeSeparator ?? ' – '}${last}`;
    }
    return `${this.formatDay(start)}${this.rangeSeparator ?? ' – '}${this.formatDay(end)}`;
  }

  /** Stores a range chosen by the user and announces it. */
  private applyRange(range: WarDateTimePickerRange, history = true): void {
    if (
      history &&
      range.start &&
      range.end &&
      !this.emit('before-commit', { value: { ...range } }, { cancelable: true })
    )
      return;
    if (history) this.beginCombined();
    if (history) {
      this.past.push({ ...(this.rangeValue ?? EMPTY_RANGE) });
      this.past = this.past.slice(-(this.historyLimit ?? 50));
      this.future = [];
    }
    if (this.haptics && range.start && range.end) navigator.vibrate?.(10);
    this.internalRange = true;
    this.rangeValue = range;
    this.rangeProblem = undefined;
    this.typedRangeBad = false;
    this.markDirty();
    if (sameRangeValue(range, this.lastEmitted)) {
      this.syncForm();
      return;
    }
    this.lastEmitted = { ...range };
    const complete = !!(range.start && range.end);
    const output = this.getRangeOutput();
    this.emit('range-change', { value: { ...range }, complete, output });
    if (complete) this.emit('range-commit', { value: { ...range }, output });
    if (this.announce || this.rangeAnnouncements) {
      const text = !range.start
        ? 'Range cleared'
        : complete
          ? `Range selected from ${this.formatDay(range.start)} to ${this.formatDay(range.end)}`
          : `Start date ${this.formatDay(range.start)}, choose an end date`;
      this.live = this.formatAnnouncement?.(range, text) ?? text;
      this.emit('announce', { kind: 'range', message: this.live });
    }
    this.syncForm();
  }

  private pickRangeDay(
    wall: number,
    source: WarDateTimePickerSelectionSource = 'api',
  ): void {
    const current = this.rangeValue ?? EMPTY_RANGE;
    const day = isoDay(wall);
    if (this.pickPeriodDay(day, source)) return;
    this.shiftPanesForPick(wall, current);
    const reversed = !!current.start && !current.end && day < current.start;
    if (this.allowOpenStart && this.activeEnd === 'end' && !current.start) {
      const open = { start: null, end: day };
      const vet = this.vetted(open, source, 'range');
      if (!vet) return;
      this.hoverWall = undefined;
      this.activeEnd = advanceEdge(this.activeEdgeAdvance, 'end');
      this.applyRange(vet.value as WarDateTimePickerRange);
      return;
    }
    if (current.start && current.end && !this.activeEnd && this.reselectMode) {
      const moved = reselectRange(
        { start: current.start, end: current.end },
        day,
        this.reselectMode,
      );
      if (moved && !rangeViolation(moved, this.rangeRules())) {
        const vet = this.vetted(moved, source, 'range');
        if (!vet) return;
        this.hoverWall = undefined;
        this.applyRange(vet.value as WarDateTimePickerRange);
        if (this.closeOnSelect || this.closeOnComplete) this.hide();
        return;
      }
    }
    if (reversed && this.reversePolicy === 'restart') {
      this.applyRange({ start: day, end: null });
      return;
    }
    const refused =
      (reversed && this.reversePolicy === 'reject') ||
      (this.noSameDay && !current.end && current.start === day);
    const result = refused
      ? { range: current, violation: 'order' as const }
      : pickRange(current, day, this.rangeRules(), this.activeEnd);
    if (result.violation) {
      this.rangeProblem = result.violation;
      this.emit('range-invalid', {
        reason: result.violation,
        day: isoDay(wall),
      });
      this.requestUpdate();
      this.syncForm();
      return;
    }
    const spanBad = this.spanProblem(result.range);
    if (spanBad) {
      this.rangeProblem = spanBad;
      this.emit('range-invalid', { reason: spanBad, day: isoDay(wall) });
      this.requestUpdate();
      return;
    }
    const checked = this.vetted(result.range, source, 'range');
    if (!checked) return;
    this.hoverWall = undefined;
    const edited = this.activeEnd;
    this.activeEnd = advanceEdge(this.activeEdgeAdvance, edited);
    this.applyRange(checked.value as WarDateTimePickerRange);
    if (this.multipleRanges && result.range.end) {
      const done = { start: result.range.start!, end: result.range.end };
      if (this.addRange(done))
        this.applyRange({ start: null, end: null }, false);
      return;
    }
    if (result.range.end && (this.closeOnSelect || this.closeOnComplete))
      this.hide();
  }

  private get multiple(): boolean {
    return (
      this.selection === 'multiple' &&
      ['date', 'week', 'month', 'quarter', 'year'].includes(this.mode)
    );
  }

  /** Several weeks, months, quarters or years; each is stored by its first day. */
  private get multiplePeriods(): boolean {
    return this.multiple && this.mode !== 'date';
  }

  private periodKey(wall: number): string {
    return isoDay(periodBounds(this.mode, wall, this.periodOptions).start);
  }

  private periodSpan(from: string, to: string): string[] {
    const [first, last] = [from, to].sort() as [string, string];
    const keys: string[] = [];
    let key = first;
    while (key <= last) {
      keys.push(key);
      const end = periodBounds(
        this.mode,
        dayWall(key) ?? 0,
        this.periodOptions,
      ).end;
      key = this.periodKey(startOfDay(end) + DAY_MS);
    }
    return keys;
  }

  /** `2024-W10`, `2024-03`, `2024-Q1` or `2024`. */
  private periodText(key: string): string {
    const wall = dayWall(key) ?? 0;
    const p = wallParts(wall);
    if (this.mode === 'year') return String(p.year);
    if (this.mode === 'month') return key.slice(0, 7);
    if (this.mode === 'week') {
      const n = weekNumber(wall, this.system());
      return `${n.weekYear}-W${String(n.week).padStart(2, '0')}`;
    }
    const offset = (p.month - this.fiscalYearStartMonth + 12) % 12;
    const year = p.month >= this.fiscalYearStartMonth ? p.year : p.year - 1;
    return `${year}-Q${Math.floor(offset / 3) + 1}`;
  }

  /** The chosen days, sorted unless `selectionOrder` is `pick-order`. */
  getSelectedDates(): string[] {
    const days = cleanDays(this.selectedDates);
    return this.selectionOrder === 'pick-order' ? days : days.sort();
  }

  /** The chosen days in the configured value type (ISO strings by default). */
  getSelectedValues(): (string | number | Date)[] {
    if (this.multiplePeriods)
      return this.getSelectedDates().map((key) => this.periodText(key));
    return this.getSelectedDates().map((day) => {
      const wall = dayWall(day) ?? 0;
      return this.valueType === 'date'
        ? new Date(wall)
        : this.valueType === 'epoch'
          ? wall / (this.epochUnit === 's' ? 1000 : 1)
          : day;
    });
  }

  setSelectedDates(days: readonly string[]): boolean {
    const next = this.vetted(cleanDays(days), 'api', 'multiple');
    if (!next) return false;
    this.writeDates(cleanDays(next.value as string[]), 'api');
    return true;
  }

  /** Runs `war-before-selection-change`; undefined means vetoed. */
  private vetted(
    value: unknown,
    source: WarDateTimePickerSelectionSource,
    mode: WarDateTimePickerSelection = this.selection ?? 'single',
  ): { value: unknown } | undefined {
    const result = { value };
    const detail: WarDateTimePickerBeforeSelection = {
      value,
      source,
      mode,
      setValue: (next) => {
        result.value = next;
      },
    };
    return this.emit('before-selection-change', detail, { cancelable: true })
      ? result
      : undefined;
  }

  private writeDates(
    days: string[],
    source: WarDateTimePickerSelectionSource,
  ): void {
    const before = cleanDays(this.selectedDates);
    const max = this.maxSelections;
    const next = max === undefined ? days : days.slice(0, Math.max(max, 0));
    const added = next.filter((d) => !before.includes(d));
    const removed = before.filter((d) => !next.includes(d));
    if (!added.length && !removed.length) return;
    this.selectedDates = next;
    this.markDirty();
    this.emit('dates-change', {
      value: this.getSelectedDates(),
      added,
      removed,
      source,
    });
    if (this.announce)
      this.live =
        max === undefined
          ? `${next.length} dates selected`
          : `${next.length} of ${max} dates selected`;
    this.syncForm();
  }

  private dayAllowed(day: string): boolean {
    const wall = dayWall(day);
    if (wall !== undefined && this.multiplePeriods) {
      const bounds = periodBounds(this.mode, wall, this.periodOptions);
      return !this.blocked(bounds.start, bounds.end);
    }
    return (
      wall !== undefined &&
      !this.blocked(wall, wall + DAY_MS - 1) &&
      !dayProblem(wall, this.rules())
    );
  }

  /** Adds days (a span or one), or removes the one day when it is chosen. */
  private pickDates(
    days: string[],
    source: WarDateTimePickerSelectionSource,
    toggle: boolean,
  ): void {
    const current = cleanDays(this.selectedDates);
    const only = days.length === 1 ? days[0] : undefined;
    let next: string[];
    let limited = false;
    if (toggle && only && current.includes(only)) {
      if (current.length <= (this.minSelections ?? 0)) return;
      next = current.filter((d) => d !== only);
    } else {
      ({ days: next, limited } = addDays(
        current,
        days.filter((d) => this.dayAllowed(d)),
        { max: this.maxSelections, behavior: this.maxSelectionsBehavior },
      ));
    }
    if (limited) {
      this.emit('max-selections-reached', {
        max: this.maxSelections,
        day: days.at(-1),
      });
      if (this.announce)
        this.live = `Maximum of ${this.maxSelections} dates reached`;
    }
    if (next.join() === current.join()) return;
    const checked = this.vetted(next, source, 'multiple');
    if (checked) this.writeDates(cleanDays(checked.value as string[]), source);
  }

  /** Whether the event carries the platform's additive modifier. */
  private additive(event: MouseEvent): boolean {
    const mac = this.modifierPlatform
      ? this.modifierPlatform === 'mac'
      : /Mac|iP(hone|ad)/.test(navigator.platform);
    return mac ? event.metaKey : event.ctrlKey;
  }

  /** Multiple selection and modifier gestures on a day cell. */
  private pickGesture(wall: number, event: MouseEvent | undefined): boolean {
    const day = isoDay(wall);
    const source = event && event.detail > 0 ? 'pointer' : 'keyboard';
    const modifiers = this.modifierSelection && event;
    const shift = !!modifiers && event.shiftKey;
    const extra = !!modifiers && this.additive(event);
    if (this.multiplePeriods) return false;
    if (this.multiple) {
      if (shift && this.anchorDay)
        this.pickDates(daySpan(this.anchorDay, day), source, false);
      else {
        this.pickDates([day], source, true);
        if (!extra) this.anchorDay = day;
      }
      return true;
    }
    if (this.selection === 'range') {
      const { start, end } = this.rangeValue ?? EMPTY_RANGE;
      if (!shift || !start || !end) return false;
      const at = (d: string) => dayWall(d) ?? 0;
      const nearStart =
        Math.abs(wall - at(start)) < Math.abs(wall - at(end)) || day < start;
      const range = nearStart ? { start: day, end } : { start, end: day };
      const checked = this.vetted(range, source, 'range');
      if (checked) this.applyRange(checked.value as WarDateTimePickerRange);
      return true;
    }
    if (extra && this.allowModifierUpgrade && this.mode === 'date') {
      const selected = this.selectedDay();
      this.selectedDates = selected ? [selected] : [];
      this.selection = 'multiple';
      this.emit('selection-mode-change', {
        selection: 'multiple',
        reason: 'modifier',
      });
      this.pickDates([day], source, false);
      return true;
    }
    this.anchorDay = day;
    return false;
  }

  /** Keyboard counterpart of the pointer modifiers. */
  private modifierKey(
    command: string | undefined,
    event: KeyboardEvent,
  ): boolean {
    if (
      !this.modifierSelection ||
      !this.multiple ||
      this.mode !== 'date' ||
      this.view !== 'day'
    )
      return false;
    const arrows: Record<string, number> = {
      ArrowLeft: -this.rtlSign(),
      ArrowRight: this.rtlSign(),
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const extend = command?.startsWith('extend');
    const jump = event.ctrlKey ? arrows[event.key] : undefined;
    if (command === 'toggleDate') {
      event.preventDefault();
      if (!this.locked) this.pickDates([isoDay(this.cursor)], 'keyboard', true);
      return true;
    }
    if (!extend && jump === undefined) return false;
    event.preventDefault();
    const delta =
      jump ??
      {
        extendPreviousDay: -this.rtlSign(),
        extendNextDay: this.rtlSign(),
        extendPreviousWeek: -7,
        extendNextWeek: 7,
      }[command as 'extendNextDay'];
    const from = isoDay(this.cursor);
    this.cursor = this.clampWall(addUnits(this.cursor, delta, 'day'));
    this.pendingFocus = true;
    if (extend && !this.locked) {
      this.anchorDay ??= from;
      this.pickDates(
        daySpan(this.anchorDay, isoDay(this.cursor)),
        'keyboard',
        false,
      );
    }
    return true;
  }

  private commitRangeText(text: string): void {
    this.editing = undefined;
    if (text.trim() === '') {
      this.applyRange(EMPTY_RANGE);
      return;
    }
    const token = this.keywordTokens?.[text.trim().toLowerCase()];
    if (token) {
      this.applyRange(typeof token === 'function' ? token() : { ...token });
      return;
    }
    const separator = (this.rangeSeparator ?? ' – ').trim();
    const parts = text.split(separator === '-' ? ' - ' : separator);
    const days = parts.map((part) => {
      const parsed = this.parseText(part);
      return typeof parsed === 'object' && 'wall' in parsed
        ? isoDay(parsed.wall)
        : null;
    });
    const [a, b] = days;
    const open = parts.length === 1 || parts[1]?.trim() === '';
    if (!a || parts.length > 2 || (!open && !b)) {
      this.typedRangeBad = true;
      this.editing = text;
      this.emit('range-invalid', { reason: 'bad-input', day: text });
      this.requestUpdate();
      this.syncForm();
      return;
    }
    const end = b ?? null;
    if (end && end < a && (this.reversePolicy ?? 'swap') !== 'swap') {
      this.typedRangeBad = true;
      this.editing = text;
      this.emit('range-invalid', { reason: 'order', day: text });
      this.requestUpdate();
      this.syncForm();
      return;
    }
    const typed = end && end < a ? { start: end, end: a } : { start: a, end };
    this.applyRange(
      this.rangeGranularity && this.rangeGranularity !== 'day'
        ? snapRange(typed, (d) => this.periodOfDay(d))
        : typed,
    );
  }

  /** Where a day sits in the chosen or hovered range. */
  /** Sets both ends as a user would; false when a range rule refuses it. */
  setRange(start: string, end: string | null = null): boolean {
    const range = { start, end };
    const violation = rangeViolation(range, this.rangeRules());
    if (violation && violation !== 'incomplete') {
      this.emit('range-invalid', { reason: violation, day: end ?? start });
      return false;
    }
    this.applyRange(range);
    return true;
  }

  /** The period holding a day at the configured granularity; undefined for plain days. */
  private periodOfDay(day: string): WarDateTimePickerPeriod | undefined {
    const g = this.rangeGranularity;
    if (!g || g === 'day') return undefined;
    if (g === 'custom') {
      const c = this.customPeriods;
      return typeof c === 'function' ? c(day) : customPeriod(day, c ?? []);
    }
    if (g === 'retail')
      return this.retailCalendar
        ? retailPeriod(day, this.retailCalendar)
        : undefined;
    if (g === 'year' && this.fiscalYearStartMonth > 1) {
      const w = wallParts(dayWall(day) ?? 0);
      const year = w.month >= this.fiscalYearStartMonth ? w.year : w.year - 1;
      const pad = (n: number) => String(n).padStart(2, '0');
      const from = `${year}-${pad(this.fiscalYearStartMonth)}-01`;
      return {
        start: from,
        end: addIsoDays(`${year + 1}-${pad(this.fiscalYearStartMonth)}-01`, -1),
      };
    }
    const b = periodBounds(g, dayWall(day) ?? 0, this.periodOptions);
    return { start: isoDay(b.start), end: isoDay(startOfDay(b.end)) };
  }

  /** The periods a range covers, with labels. */
  getRangePeriods(): WarDateTimePickerPeriod[] {
    const g = this.rangeGranularity ?? 'day';
    return periodsIn(this.rangeValue ?? EMPTY_RANGE, (d) =>
      this.periodOfDay(d),
    ).map((p) => ({
      ...p,
      label: periodLabel(g, p, this.formatLocale ?? 'en'),
    }));
  }

  /** Picks a day at period granularity; true when it handled the click. */
  private pickPeriodDay(
    day: string,
    source: WarDateTimePickerSelectionSource,
  ): boolean {
    const p = this.periodOfDay(day);
    if (!p) return false;
    const current = this.rangeValue ?? EMPTY_RANGE;
    const pending = !!current.start && !current.end && !this.singlePeriod;
    const first = pending ? this.periodOfDay(current.start!) : undefined;
    const range =
      pending && first
        ? {
            start: p.start < first.start ? p.start : first.start,
            end: p.end > first.end ? p.end : first.end,
          }
        : this.singlePeriod
          ? { start: p.start, end: p.end }
          : { start: p.start, end: null };
    const count = periodsIn(range, (d) => this.periodOfDay(d)).length;
    const limits = this.model?.limits;
    const outside = (d: string): boolean => {
      const w = dayWall(d) ?? 0;
      return (
        dayProblem(w, this.rules()) !== undefined ||
        (limits?.min !== undefined &&
          w < startOfDay(this.model!.toWall(limits.min))) ||
        (limits?.max !== undefined && w > this.model!.toWall(limits.max))
      );
    };
    const problem = [p.start, p.end].some(outside)
      ? 'disabled-inside'
      : this.minPeriods !== undefined && range.end && count < this.minPeriods
        ? 'min-length'
        : this.maxPeriods !== undefined && range.end && count > this.maxPeriods
          ? 'max-length'
          : undefined;
    if (problem) {
      this.rangeProblem = problem;
      this.emit('range-invalid', { reason: problem, day });
      this.requestUpdate();
      return true;
    }
    const checked = this.vetted(range, source, 'range');
    if (!checked) return true;
    this.hoverWall = undefined;
    this.activeEnd = undefined;
    this.applyRange(checked.value as WarDateTimePickerRange);
    if (range.end && (this.closeOnSelect || this.closeOnComplete)) this.hide();
    return true;
  }

  private rangeShapeOptions(): RangeShapeOptions {
    return {
      shape: this.valueShape,
      boundary: this.endBoundary,
      adapter: this.rangeAdapter,
      format: this.formatRangeValue,
      parse: this.parseRangeValue,
    };
  }

  /** The range in the shape, end boundary and date type the consumer configured. */
  getRangeOutput(): unknown {
    return rangeOutput(
      this.rangeValue ?? EMPTY_RANGE,
      this.rangeShapeOptions(),
    );
  }

  /** Sets the range from a value in the configured shape; false when it cannot be read. */
  setRangeOutput(raw: unknown): boolean {
    const range = rangeInput(raw, this.rangeShapeOptions());
    if (!range) return false;
    this.rangeValue = range;
    this.lastEmitted = { ...range };
    return true;
  }

  /** Steps back through range edits; false when there is nothing to undo. */
  undo(): boolean {
    const prev = this.past.pop();
    if (!prev) return false;
    this.future.push({ ...(this.rangeValue ?? EMPTY_RANGE) });
    this.applyRange(prev, false);
    return true;
  }

  /** Re-applies an undone range edit. */
  redo(): boolean {
    const next = this.future.pop();
    if (!next) return false;
    this.past.push({ ...(this.rangeValue ?? EMPTY_RANGE) });
    this.applyRange(next, false);
    return true;
  }

  /** Recomputes `minRelative`/`maxRelative` against today (call after midnight or a clock change). */
  reevaluateBounds(): void {
    const today = isoDay(this.todayWall());
    if (this.minRelative)
      this.min = resolveRelativeBound(this.minRelative, today);
    if (this.maxRelative)
      this.max = resolveRelativeBound(this.maxRelative, today);
  }

  /** Days in a range, leaving out disabled days when spanExcludesDisabled. */
  getSpanLength(range = this.rangeValue ?? EMPTY_RANGE): number {
    if (!range.start || !range.end) return range.start ? 1 : 0;
    return spanDays(
      range.start,
      range.end,
      this.spanExcludesDisabled
        ? (d) => dayProblem(dayWall(d) ?? 0, this.rules()) !== undefined
        : undefined,
    );
  }

  /** Span rules that cannot live in RangeRules: disabled days excluded, start-dependent limits. */
  private spanProblem(range: WarDateTimePickerRange): string | undefined {
    if (!range.start || !range.end) return undefined;
    const len = this.getSpanLength(range);
    const min = this.minSpanFor?.(range.start) ?? undefined;
    const max = this.maxSpanFor?.(range.start) ?? undefined;
    if (min !== undefined && len < min) return 'min-length';
    if (max !== undefined && len > max) return 'max-length';
    if (this.spanExcludesDisabled) {
      if (this.minRangeLength !== undefined && len < this.minRangeLength)
        return 'min-length';
      if (this.maxRangeLength !== undefined && len > this.maxRangeLength)
        return 'max-length';
    }
    return undefined;
  }

  /** The error text for the current range problem, once validateOn allows showing it. */
  getRangeError(): string | undefined {
    const code = this.rangeProblem ?? this.timeProblem;
    if (!code || this.errorDisplay === 'none') return undefined;
    const when = this.validateOn ?? 'change';
    if (when === 'blur' && !this.isTouched && !this.submitted) return undefined;
    if (when === 'submit' && !this.submitted) return undefined;
    const locale = this.formatLocale ?? 'en';
    return (
      this.messageResolver?.(code, { locale }) ??
      (typeof this.messages?.[code as 'required'] === 'string'
        ? (this.messages[code as 'required'] as string)
        : undefined) ??
      DEFAULT_VIOLATION_MESSAGES[code] ??
      code
    );
  }

  /** The comparison range for the current primary range, or undefined. */
  getComparisonRange(): { start: string; end: string } | undefined {
    const r = this.rangeValue;
    if (!this.compareEnabled || !r?.start || !r.end) return undefined;
    const primary = { start: r.start, end: r.end };
    if (this.compareResolver) return this.compareResolver(primary) ?? undefined;
    return comparisonFor(
      this.compareMode ?? 'previous-period',
      primary,
      this.compareValue,
      this.compareLockLength,
    );
  }

  /** One object holding the primary range, comparison, mode and extra ranges. */
  getCombinedValue(): {
    primary: WarDateTimePickerRange | undefined;
    comparison: { start: string; end: string } | undefined;
    mode: WarDateTimePickerCompareMode | undefined;
    ranges: WarDateTimePickerNamedRange[];
  } {
    return {
      primary: this.rangeValue ? { ...this.rangeValue } : undefined,
      comparison: this.getComparisonRange(),
      mode: this.compareEnabled
        ? (this.compareMode ?? 'previous-period')
        : undefined,
      ranges: (this.ranges ?? []).map((r) => ({ ...r })),
    };
  }

  /** The combined value as JSON text. */
  serializeCombined(): string {
    return serializeCombined(this.getCombinedValue());
  }

  /** Restores a combined value from JSON text; false when it cannot be read. */
  parseCombinedValue(text: string): boolean {
    const v = parseCombined(text) as
      ReturnType<WarDateTimePicker['getCombinedValue']> | undefined;
    if (!v || typeof v !== 'object') return false;
    if (v.primary) this.rangeValue = { ...v.primary };
    this.compareEnabled = !!v.mode;
    if (v.mode) {
      this.compareMode = v.mode;
      if (v.mode === 'custom' && v.comparison) this.compareValue = v.comparison;
    }
    this.ranges = v.ranges ?? [];
    this.emitCombined('api');
    return true;
  }

  private beginCombined(): void {
    if (this.combinedApply && !this.combinedSnapshot)
      this.combinedSnapshot = this.serializeCombined();
  }

  private emitCombined(reason: string): void {
    const value = this.getCombinedValue();
    this.emit('combined-change', { reason, value });
    if (this.rangeAnnouncements)
      this.live = this.getComparisonSummary() ?? reason;
    if (this.sharedKey && reason !== 'shared')
      globalThis.dispatchEvent?.(
        new CustomEvent('war-range-shared', {
          detail: {
            key: this.sharedKey,
            from: this,
            text: this.serializeCombined(),
          },
        }),
      );
    this.requestUpdate();
  }

  private readonly onShared = (event: Event): void => {
    const d = (
      event as CustomEvent<{ key: string; from: unknown; text: string }>
    ).detail;
    if (d.key !== this.sharedKey || d.from === this) return;
    const v = parseCombined(d.text) as ReturnType<
      WarDateTimePicker['getCombinedValue']
    >;
    if (!v) return;
    if (v.primary) this.rangeValue = { ...v.primary };
    this.compareEnabled = !!v.mode;
    if (v.mode) this.compareMode = v.mode;
    this.ranges = v.ranges ?? [];
    this.emitCombined('shared');
  };

  /** Switches the comparison on or off, or picks its mode (and custom range). */
  setComparison(
    value: WarDateTimePickerCompareMode | { start: string; end: string } | null,
  ): void {
    this.beginCombined();
    if (value === null) this.compareEnabled = false;
    else if (typeof value === 'string') {
      this.compareEnabled = true;
      this.compareMode = value;
    } else {
      this.compareEnabled = true;
      this.compareMode = 'custom';
      this.compareValue = value;
    }
    this.emitCombined(value === null ? 'comparison-off' : 'comparison');
  }

  /** Adds a range to the list; false when the limit or overlap policy refuses it. */
  addRange(range: WarDateTimePickerNamedRange): boolean {
    this.beginCombined();
    const violation = rangeViolation(range, this.rangeRules());
    if (violation && violation !== 'incomplete') {
      this.emit('range-invalid', { reason: violation, day: range.end });
      return false;
    }
    const next = addToRanges(
      this.ranges ?? [],
      range,
      this.rangeOverlapPolicy ?? 'merge',
      this.maxRanges,
    );
    if (!next) {
      this.emit('range-invalid', { reason: 'range-limit', day: range.end });
      return false;
    }
    this.ranges = next;
    this.emitCombined('range-added');
    return true;
  }

  removeRange(index: number): boolean {
    this.beginCombined();
    const list = [...(this.ranges ?? [])];
    if (index < 0 || index >= list.length) return false;
    list.splice(index, 1);
    this.ranges = list;
    this.emitCombined('range-removed');
    return true;
  }

  updateRange(
    index: number,
    patch: Partial<WarDateTimePickerNamedRange>,
  ): boolean {
    const list = [...(this.ranges ?? [])];
    const cur = list[index];
    if (!cur) return false;
    list[index] = { ...cur, ...patch };
    this.ranges = list;
    this.emitCombined('range-updated');
    return true;
  }

  /** Moves a range within the list (reordering labels). */
  moveRange(from: number, to: number): boolean {
    this.beginCombined();
    const list = [...(this.ranges ?? [])];
    if (!list[from] || to < 0 || to >= list.length) return false;
    list.splice(to, 0, ...list.splice(from, 1));
    this.ranges = list;
    this.emitCombined('range-moved');
    return true;
  }

  clearRanges(): void {
    this.beginCombined();
    this.ranges = [];
    this.emitCombined('ranges-cleared');
  }

  /** One line describing the primary range and its comparison. */
  getComparisonSummary(): string | undefined {
    const r = this.rangeValue;
    if (!r?.start || !r.end) return undefined;
    const c = this.getComparisonRange();
    const base = `${this.formatDay(r.start)} – ${this.formatDay(r.end)} (${spanOfDays(r.start, r.end)} days)`;
    return c
      ? `${base} vs ${this.formatDay(c.start)} – ${this.formatDay(c.end)}`
      : base;
  }

  /** Confirms the pending combined edits (combinedApply). */
  applyCombined(): void {
    this.combinedSnapshot = undefined;
    this.emitCombined('apply');
  }

  /** Discards combined edits made since they began (combinedApply). */
  cancelCombined(): void {
    if (this.combinedSnapshot) this.parseCombinedValue(this.combinedSnapshot);
    this.combinedSnapshot = undefined;
    this.emitCombined('cancel');
  }

  private commitCompareText(text: string): void {
    const sep = (this.rangeSeparator ?? ' – ').trim();
    const parts = text
      .split(sep === '-' ? ' - ' : sep)
      .map((t) => this.parseText(t));
    const [a, b] = parts.map((p) =>
      typeof p === 'object' && 'wall' in p ? isoDay(p.wall) : null,
    );
    if (!a || !b) {
      this.emit('range-invalid', { reason: 'bad-input', day: text });
      return;
    }
    this.setComparison(a <= b ? { start: a, end: b } : { start: b, end: a });
  }

  private renderCompare() {
    if (this.selection !== 'range') return nothing;
    const c = this.getComparisonRange();
    const mode = this.compareMode ?? 'previous-period';
    const modes: WarDateTimePickerCompareMode[] = [
      'previous-period',
      'previous-year',
      'weekday-aligned',
      'week-aligned-year',
      'custom',
    ];
    return html`${
      this.showCompareToggle || this.compareEnabled
        ? html`<div part="compare">
            <label
              ><input
                type="checkbox"
                part="compare-toggle"
                .checked=${!!this.compareEnabled}
                @change=${(e: Event) => {
                  this.compareEnabled = (e.target as HTMLInputElement).checked;
                  this.emitCombined('toggle');
                }}
              />
              Compare</label
            >
            ${
              this.compareEnabled
                ? html`<select
                      part="compare-mode"
                      aria-label="Comparison mode"
                      @change=${(e: Event) => {
                        this.compareMode = (e.target as HTMLSelectElement)
                          .value as WarDateTimePickerCompareMode;
                        this.emitCombined('mode');
                      }}
                    >
                      ${modes.map(
                        (m) =>
                          html`<option value=${m} ?selected=${m === mode}>
                            ${m}
                          </option>`,
                      )}
                    </select>
                    ${
                      mode === 'custom'
                        ? html`<input
                            part="compare-input"
                            aria-label="Comparison range"
                            .value=${this.compareValue ? `${this.formatDay(this.compareValue.start)}${this.rangeSeparator ?? ' – '}${this.formatDay(this.compareValue.end)}` : ''}
                            @change=${(e: Event) => {
                              this.commitCompareText(
                                (e.target as HTMLInputElement).value,
                              );
                            }}
                          />`
                        : nothing
                    }
                    <span part="compare-legend">
                      <i part="legend-primary"></i> Selected
                      <i part="legend-comparison"></i>
                      ${c ? `${this.formatDay(c.start)} – ${this.formatDay(c.end)}` : 'Comparison'}
                    </span>
                    <span part="compare-summary"
                      >${this.getComparisonSummary() ?? ''}</span
                    >`
                : nothing
            }
          </div>`
        : nothing
    }${
      this.multipleRanges || this.ranges?.length
        ? html`<ul part="range-list" aria-label="Ranges">
            ${(this.ranges ?? []).map(
              (r, i) =>
                html`<li part="range-item" data-index=${i}>
                  <span
                    >${r.label ?? `${this.formatDay(r.start)} – ${this.formatDay(r.end)}`}</span
                  >
                  <button
                    type="button"
                    part="range-up"
                    aria-label="Move up"
                    ?disabled=${i === 0}
                    @click=${() => this.moveRange(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    part="range-remove"
                    aria-label=${`Remove range ${i + 1}`}
                    @click=${() => this.removeRange(i)}
                  >
                    ×
                  </button>
                </li>`,
            )}
          </ul>`
        : nothing
    }${
      this.combinedApply
        ? html`<div part="combined-actions">
            <button
              type="button"
              part="combined-apply"
              @click=${() => this.applyCombined()}
            >
              Apply
            </button>
            <button
              type="button"
              part="combined-cancel"
              @click=${() => this.cancelCombined()}
            >
              Cancel
            </button>
          </div>`
        : nothing
    }`;
  }

  /** Where a day sits relative to the comparison and extra ranges. */
  private compareMarks(day: string): {
    compare?: string;
    extra: boolean;
    overlap: boolean;
  } {
    const c = this.getComparisonRange();
    const compare =
      c && day >= c.start && day <= c.end
        ? day === c.start
          ? 'start'
          : day === c.end
            ? 'end'
            : 'middle'
        : undefined;
    const extra = (this.ranges ?? []).some(
      (r) => day >= r.start && day <= r.end,
    );
    const overlap = !!compare && sameDay(this.rangeValue, day);
    return { compare, extra, overlap };
  }

  /** Chooses which end of a range the next click edits. */
  setActiveEdge(edge: 'start' | 'end' | undefined): void {
    this.activeEnd = edge;
  }

  clearRange(): void {
    this.activeEnd = undefined;
    this.hoverWall = undefined;
    this.applyRange(EMPTY_RANGE);
  }

  /** The two ends with their times, honouring all-day and the end boundary. */
  getRangeDateTimes(): { start: string | null; end: string | null } {
    return rangeDateTimes(
      this.rangeValue ?? EMPTY_RANGE,
      this.rangeTimeValues,
      !!this.allDay,
      this.endBoundary === 'exclusive',
    );
  }

  private readonly rangeClock: { start?: string; end?: string } = {};

  private timeOf(which: 'start' | 'end'): string {
    return (
      this.rangeClock[which] ??
      (which === 'start'
        ? (this.defaultStartTime ?? '00:00')
        : (this.defaultEndTime ?? '23:59'))
    );
  }

  private setRangeTime(which: 'start' | 'end', value: string): void {
    this.rangeClock[which] = value;
    const times = this.getRangeDateTimes();
    const order = !!times.start && !!times.end && times.end < times.start;
    this.rangeProblem = order ? 'order' : undefined;
    this.emit(order ? 'range-invalid' : 'range-time-change', times);
    this.requestUpdate();
    this.syncForm();
  }

  private typeRangeEnd(which: 'start' | 'end', text: string): void {
    const date = text.trim() ? this.parseDate(text) : null;
    if (text.trim() && !date) {
      this.typedRangeBad = true;
      this.requestUpdate();
      this.syncForm();
      return;
    }
    const range = {
      ...(this.rangeValue ?? EMPTY_RANGE),
      [which]: date ? isoDay(date.getTime()) : null,
    };
    this.applyRange(range);
  }

  private get rangeTimeValues(): WarDateTimePickerRangeTimes {
    return { start: this.timeOf('start'), end: this.timeOf('end') };
  }

  private rangeTimeRules(): RangeTimeRules {
    return {
      precision: this.rangeTimePrecision ?? 'minute',
      steps: {
        hour: this.hourStep || 1,
        minute: this.minuteStep || 1,
        second: this.secondStep || 1,
      },
      minTime: this.rangeMinTime,
      maxTime: this.rangeMaxTime,
      minDuration: durationAsMinutes(this.minDuration),
      maxDuration: durationAsMinutes(this.maxDuration),
      overnight: this.allowOvernight,
      disabled: this.disabledRangeTime,
    };
  }

  /** Sets the start or end time; false when a time rule refuses it. */
  setRangeTimeValue(edge: 'start' | 'end', value: string): boolean {
    const rules = this.rangeTimeRules();
    const time = normalizeTime(value, rules);
    if (Number.isNaN(timeMs(time))) {
      this.timeProblem = 'time-order';
      this.emit('range-invalid', { reason: 'bad-input', day: value });
      this.requestUpdate();
      return false;
    }
    const next = { ...this.rangeTimeValues, [edge]: time };
    const problem = timeViolation(
      this.rangeValue ?? { start: null, end: null },
      next,
      rules,
      edge,
    );
    this.timeProblem = problem;
    if (problem && problem !== 'time-order') {
      this.emit('range-invalid', { reason: problem, day: time });
      this.requestUpdate();
      return false;
    }
    this.rangeClock[edge] = time;
    this.emitRangeTime();
    return !problem;
  }

  private emitRangeTime(): void {
    this.requestUpdate();
    const detail = this.getRangeDateTimes();
    this.emit('range-time-change', {
      times: { ...this.rangeTimeValues },
      allDay: !!this.allDay,
      ...detail,
      minutes: this.rangeDurationMinutes(),
    });
    if (this.rangeAnnouncements) {
      this.live = `Time range ${this.rangeTimeValues.start} to ${this.rangeTimeValues.end}`;
    }
    this.syncForm();
  }

  private rangeDurationMinutes(): number | undefined {
    const m = rangeMinutes(
      this.rangeValue ?? { start: null, end: null },
      this.rangeTimeValues,
    );
    return m === undefined
      ? undefined
      : m < 0 && this.allowOvernight
        ? m + 1440
        : m;
  }

  /** The two ends as UTC instants in `timeZone`; null for a skipped (gap) time when gaps are rejected. */
  getRangeInstants(): { start: number | null; end: number | null } {
    const { start, end } = this.getRangeDateTimes();
    const zone = this.timeZone ?? 'UTC';
    const gap = this.dstGapPolicy ?? 'forward';
    return {
      start: start ? zonedInstant(start, zone, gap) : null,
      end: end ? zonedInstant(end, zone, gap) : null,
    };
  }

  private fmtTime(time: string): string {
    const t = timeMs(time);
    if (Number.isNaN(t)) return time;
    return new Intl.DateTimeFormat(this.formatLocale ?? 'en', {
      timeZone: 'UTC',
      hour: 'numeric',
      minute: '2-digit',
      hourCycle: this.hourCycle,
      numberingSystem: this.numberingSystem,
    }).format(t);
  }

  private nowRangeTime(): string {
    const d = new Date();
    const hhmm =
      this.nowTime ??
      `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return this.nowRounding === 'step'
      ? normalizeTime(hhmm, this.rangeTimeRules())
      : hhmm;
  }

  private renderRangeTime() {
    if (this.selection !== 'range' || !this.showRangeTime) return nothing;
    const times = this.rangeTimeValues;
    const rules = this.rangeTimeRules();
    const edges = (['start', 'end'] as const).filter((e) =>
      e === 'start'
        ? this.startTimeEnabled !== false
        : this.endTimeEnabled !== false,
    );
    const step =
      rules.precision === 'hour'
        ? 3600 * rules.steps.hour
        : rules.precision === 'minute'
          ? 60 * rules.steps.minute
          : rules.precision === 'second'
            ? rules.steps.second
            : 0.001;
    const label = (e: 'start' | 'end') =>
      `${e === 'start' ? (this.startLabel ?? 'Start') : (this.endLabel ?? 'End')} time`;
    const layout = this.rangeTimeLayout ?? 'inputs';
    const field = (e: 'start' | 'end') => {
      const [h = '09', m = '00'] = times[e].split(':');
      const pick = (hh: string, mm: string) =>
        this.setRangeTimeValue(e, `${hh}:${mm}`);
      if (layout === 'columns')
        return html`<span
          part="time-columns"
          role="group"
          aria-label=${label(e)}
        >
          <select
            aria-label="Hour"
            data-time=${e}
            data-unit="hour"
            @change=${(ev: Event) => pick((ev.target as HTMLSelectElement).value, m)}
          >
            ${Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map((v) => html`<option value=${v} ?selected=${v === h.padStart(2, '0')}>${v}</option>`)}
          </select>
          <select
            aria-label="Minute"
            data-time=${e}
            data-unit="minute"
            @change=${(ev: Event) => pick(h, (ev.target as HTMLSelectElement).value)}
          >
            ${Array.from({ length: Math.floor(60 / rules.steps.minute) }, (_, i) => String(i * rules.steps.minute).padStart(2, '0')).map((v) => html`<option value=${v} ?selected=${v === m}>${v}</option>`)}
          </select>
        </span>`;
      if (layout === 'dial')
        return html`<span part="time-dial" role="group" aria-label=${label(e)}>
          ${Array.from({ length: 12 }, (_, i) => i * 2).map((hr) => html`<button type="button" data-time=${e} data-hour=${hr} aria-pressed=${Number(h) === hr ? 'true' : 'false'} @click=${() => pick(String(hr).padStart(2, '0'), m)}>${hr}</button>`)}
        </span>`;
      return html`<input
        type="time"
        part="time-input"
        data-time=${e}
        aria-label=${label(e)}
        .value=${times[e].slice(0, rules.precision === 'hour' || rules.precision === 'minute' ? 5 : 12)}
        step=${step}
        ?required=${this.timeRequired}
        ?disabled=${this.allDay || this.locked}
        @change=${(ev: Event) => {
          const el = ev.target as HTMLInputElement;
          if (!this.setRangeTimeValue(e, el.value)) el.value = times[e];
        }}
      />`;
    };
    const minutes = this.rangeDurationMinutes();
    return html`<div
      part="range-time"
      data-layout=${layout}
      data-all-day=${ifDefined(this.allDay ? '' : undefined)}
    >
      ${
        this.showAllDayToggle
          ? html`<label part="all-day"
              ><input
                type="checkbox"
                .checked=${!!this.allDay}
                @change=${(ev: Event) => {
                  this.allDay = (ev.target as HTMLInputElement).checked;
                  this.emit('all-day-change', { allDay: this.allDay });
                  this.emitRangeTime();
                }}
              />
              All day</label
            >`
          : nothing
      }
      ${edges.map((e) => html`<label part="time-field">${label(e)}${field(e)}</label>`)}
      ${
        this.timePresets?.length
          ? html`<span part="time-presets"
              >${this.timePresets.map(
                (pre) =>
                  html`<button
                    type="button"
                    data-preset=${pre.id}
                    @click=${() => {
                      this.emit('time-preset-select', { id: pre.id });
                      this.setRangeTimeValue('start', pre.start);
                      this.setRangeTimeValue('end', pre.end);
                    }}
                  >
                    ${pre.label}
                  </button>`,
              )}</span
            >`
          : nothing
      }
      ${
        this.showNowButton
          ? html`<button
              type="button"
              part="now"
              @click=${() => {
                this.setRangeTimeValue(
                  this.rangeValue?.end ? 'end' : 'start',
                  this.nowRangeTime(),
                );
              }}
            >
              Now
            </button>`
          : nothing
      }
      <span part="time-summary"
        >${this.fmtTime(times.start)} –
        ${this.fmtTime(times.end)}${this.timeProblem === 'time-order' && !this.allowOvernight ? ' (end is before start)' : ''}</span
      >
      ${this.showDuration && minutes !== undefined ? html`<span part="duration">${durationText(minutes)}</span>` : nothing}
      ${this.showTimeZoneLabel ? html`<span part="time-zone" dir="ltr">${this.timeZone ?? 'UTC'}</span>` : nothing}
      ${this.timeProblem && this.timeProblem !== 'time-order' ? html`<span part="time-error" role="alert">${this.timeProblem}</span>` : nothing}
    </div>`;
  }

  private renderRangeExtras() {
    if (this.selection !== 'range') return nothing;
    const { start, end } = this.rangeValue ?? EMPTY_RANGE;
    const label = (which: 'start' | 'end') =>
      which === 'start'
        ? (this.startLabel ?? 'Start')
        : (this.endLabel ?? 'End');
    const pending =
      start && !end && this.hoverWall !== undefined
        ? isoDay(this.hoverWall)
        : end;
    return html`${
      this.showRangeEnds
        ? html`<div class="ends" part="range-ends">
            ${(['start', 'end'] as const).map(
              (which) =>
                html`<button
                  type="button"
                  data-end=${which}
                  aria-pressed=${this.activeEnd === which ? 'true' : 'false'}
                  @click=${() => {
                    this.activeEnd = which;
                  }}
                >
                  ${label(which)}: ${(which === 'start' ? start : end) ?? '—'}
                </button>`,
            )}
          </div>`
        : nothing
    }
    ${
      this.rangeTimes
        ? html`<div class="ends" part="range-times">
            ${(['start', 'end'] as const).map(
              (which) =>
                html`<label
                  >${label(which)} time
                  <input
                    type="time"
                    data-end=${which}
                    .value=${this.timeOf(which)}
                    @change=${(e: Event) => {
                      this.setRangeTime(
                        which,
                        (e.target as HTMLInputElement).value,
                      );
                    }}
                /></label>`,
            )}
          </div>`
        : nothing
    }
    ${
      this.rangeSummary
        ? html`<div part="range-summary" role="status">
            ${start && pending && pending >= start ? rangeSummaryText(start, pending) : ''}
          </div>`
        : nothing
    }`;
  }

  private renderRangeInputs() {
    const range = this.rangeValue ?? EMPTY_RANGE;
    return html`${(['start', 'end'] as const).map(
      (which) =>
        html`<input
          part="input"
          dir=${ifDefined(this.inputDir)}
          data-end=${which}
          type="text"
          aria-label=${which === 'start' ? (this.startLabel ?? 'Start date') : (this.endLabel ?? 'End date')}
          .value=${this.formatDay(range[which])}
          ?disabled=${this.off}
          ?readonly=${this.readonly}
          @change=${(e: Event) => {
            this.typeRangeEnd(which, (e.target as HTMLInputElement).value);
          }}
        />`,
    )}`;
  }

  /** The range being compared against, or undefined when comparison is off. */
  get comparisonRange(): { start: string; end: string } | undefined {
    if (!this.comparison) return undefined;
    if (this.comparisonMode === 'custom') return this.comparisonValue;
    const { start, end } = this.rangeValue ?? EMPTY_RANGE;
    const a = start ? dayWall(start) : undefined;
    const b = end ? dayWall(end) : undefined;
    if (a === undefined || b === undefined) return undefined;
    if (this.comparisonMode === 'previousYear') {
      if (this.comparisonAlign === 'weekday')
        return {
          start: isoDay(a - 364 * DAY_MS),
          end: isoDay(b - 364 * DAY_MS),
        };
      const back = (w: number) => {
        const d = new Date(w);
        d.setUTCFullYear(d.getUTCFullYear() - 1);
        return isoDay(d.getTime());
      };
      return { start: back(a), end: back(b) };
    }
    const days = Math.round((b - a) / DAY_MS) + 1;
    return {
      start: isoDay(a - days * DAY_MS),
      end: isoDay(a - DAY_MS),
    };
  }

  private comparisonPart(wall: number): string | undefined {
    const c = this.comparisonRange;
    if (!c) return undefined;
    const day = isoDay(wall);
    if (day < c.start || day > c.end) return undefined;
    return day === c.start ? 'start' : day === c.end ? 'end' : 'middle';
  }

  private lastComparison: string | undefined;
  private reportComparison(): void {
    const c = this.comparisonRange;
    const key = c ? `${c.start}..${c.end}` : '';
    if (key === this.lastComparison) return;
    this.lastComparison = key;
    this.emit('comparison-change', { comparison: c ?? null });
  }

  private renderComparison() {
    const c = this.comparisonRange;
    if (!c || this.comparisonInputLayout === 'hidden') return nothing;
    return html`<div
      part="comparison-text"
      data-layout=${this.comparisonInputLayout ?? 'inline'}
    >
      <span part="comparison-label"
        >${this.comparisonLabel ?? 'Compared with'}</span
      >
      ${c.start}${this.comparisonSeparator ?? ' – '}${c.end}
    </div>`;
  }

  private rangePosition(wall: number): {
    part?: 'start' | 'middle' | 'end';
    preview: boolean;
  } {
    const { start, end } = this.rangeValue ?? EMPTY_RANGE;
    const pre = this.presetPreviewRange;
    if (pre && isoDay(wall) >= pre.start && isoDay(wall) <= pre.end)
      return { preview: true };
    if (!start) return { preview: false };
    const day = isoDay(wall);
    if (end || this.hoverWall === undefined) {
      const part =
        day === start
          ? 'start'
          : day === end
            ? 'end'
            : end && day > start && day < end
              ? 'middle'
              : undefined;
      return part ? { part, preview: false } : { preview: false };
    }
    const other = isoDay(this.hoverWall);
    const hp = this.periodOfDay(other);
    const fp = this.periodOfDay(start);
    if (hp && fp) {
      const low = hp.start < fp.start ? hp.start : fp.start;
      const high = hp.end > fp.end ? hp.end : fp.end;
      return { preview: day >= low && day <= high };
    }
    const [low, high] = other < start ? [other, start] : [start, other];
    if (day === start) return { part: 'start', preview: false };
    return { preview: day >= low && day <= high };
  }

  /** Selects today when it is allowed; otherwise only shows it. */
  private chooseToday(): void {
    const today = this.todayWall();
    this.goToToday();
    if (this.locked || this.blocked(today, today + DAY_MS - 1)) return;
    if (dayProblem(today, this.rules())) return;
    if (this.multiplePeriods)
      this.pickDates([this.periodKey(today)], 'keyboard', false);
    else if (this.multiple) this.pickDates([isoDay(today)], 'keyboard', false);
    else if (this.selection === 'range') this.pickRangeDay(today);
    else this.pickCell('day', today);
  }

  private clearFromPanel(): void {
    if (this.locked) return;
    this.markDirty();
    if (this.multiple) this.writeDates([], 'api');
    else if (this.selection === 'range') this.applyRange(EMPTY_RANGE);
    else this.onClear();
  }

  private jumpTo(character: string): void {
    clearTimeout(this.jumpTimer);
    this.jumpTimer = setTimeout(() => (this.jumpBuffer = ''), 900);
    this.jumpBuffer += character;
    const target = typeToJumpTarget(
      this.jumpBuffer,
      monthNames(this.formatLocale, 'long'),
    );
    if (!target) return;
    const p = wallParts(this.cursor);
    const wall = partsToWall({
      year: 'year' in target ? target.year : p.year,
      month: 'month' in target ? target.month : p.month,
      day: 1,
    });
    if (wall === undefined) return;
    if ('year' in target) this.jumpBuffer = '';
    this.cursor = this.clampWall(wall);
    this.pendingFocus = true;
  }

  private loadMonth(): void {
    const load = this.loadUnavailable;
    if (
      !load ||
      this.view !== 'day' ||
      (this.display === 'popup' && !this.open)
    )
      return;
    const { year, month } = wallParts(this.cursor);
    const key = `${year}-${month}`;
    if (this.availability.status(key)) return;
    this.availability.load(
      key,
      () => load({ year, month }),
      (error) => this.emit('availability-error', { year, month, error }),
    );
  }

  private renderAvailability() {
    if (!this.loadUnavailable) return nothing;
    const { year, month } = wallParts(this.cursor);
    const key = `${year}-${month}`;
    const status = this.availability.status(key);
    if (status === 'loading')
      return html`<div part="loading" role="status">
        Checking availability…
      </div>`;
    if (status !== 'error') return nothing;
    return html`<div part="load-error" role="alert">
      Availability could not be loaded.
      <button
        type="button"
        part="retry"
        @click=${() => {
          const load = this.loadUnavailable;
          if (load)
            this.availability.load(
              key,
              () => load({ year, month }),
              (error) =>
                this.emit('availability-error', { year, month, error }),
            );
        }}
      >
        Retry
      </button>
    </div>`;
  }

  private renderActions() {
    if (this.renderActionBar)
      return html`<div class="actions" part="actions">
        ${this.renderActionBar({
          accept: this.onConfirm,
          cancel: this.onCancel,
          clear: () => {
            this.clear();
          },
          now: () => {
            this.chooseToday();
          },
        })}
      </div>`;
    const today = this.showTodayButton;
    const clear = this.showClearButton;
    const help = this.shortcutHelp;
    const now = this.showNowButton && this.mode !== 'date';
    if (!today && !clear && !help && !now) return nothing;
    const wall = this.todayWall();
    return html`<div class="actions" part="actions">
      ${
        today
          ? html`<button
              type="button"
              part="today-button"
              ?disabled=${this.locked || this.blocked(wall, wall + DAY_MS - 1) || !!dayProblem(wall, this.rules())}
              @click=${() => {
                this.chooseToday();
              }}
            >
              ${this.todayLabel ?? this.ui('today', this.i18n.message('dtpToday'))}
            </button>`
          : nothing
      }
      ${
        now
          ? html`<button
              type="button"
              part="now-button"
              ?disabled=${this.locked || this.nowTarget() === undefined}
              @click=${() => {
                this.chooseNow();
              }}
            >
              ${this.nowLabel ?? this.ui('now', 'Now')}
            </button>`
          : nothing
      }
      ${
        clear
          ? html`<button
              type="button"
              part="clear-button"
              ?disabled=${this.locked}
              @click=${() => {
                this.clearFromPanel();
              }}
            >
              ${this.clearButtonLabel ?? this.ui('clear', 'Clear')}
            </button>`
          : nothing
      }
      ${
        help
          ? html`<details part="shortcuts">
              <summary>Keyboard shortcuts</summary>
              <dl>
                ${this.getShortcuts().map(
                  (s) =>
                    html`<dt>${s.command}</dt>
                      <dd>${s.keys.join(', ')}</dd>`,
                )}
              </dl>
            </details>`
          : nothing
      }
    </div>`;
  }

  // ---- internals --------------------------------------------------------------------------

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>('[part=input]');
  }

  private get off(): boolean {
    return this.disabled || this.formDisabled;
  }

  private get locked(): boolean {
    return this.off || this.readonly;
  }

  private refresh(): void {
    this.tick++;
    this.syncForm();
  }

  private config(): DateTimeConfig {
    this.zones?.capture(this.value ?? this.defaultValue);
    const plain = this.plainValues;
    const valueType: ValueType | 'auto' =
      plain && this.mode === 'date'
        ? 'plain-date'
        : plain && this.mode === 'time'
          ? 'plain-time'
          : this.valueType;
    const floating = plain && this.mode === 'datetime';
    const dayPrecision =
      this.mode === 'date' || (this.periodMode && this.periodValue !== 'end');
    const precision: Precision | undefined =
      this.precision ?? (dayPrecision ? 'day' : undefined);
    const base: DateTimeConfig = {
      defaultValue: this.defaultValue,
      valueType: floating && valueType === 'auto' ? 'iso' : valueType,
      isoFormat: floating ? 'local' : this.isoFormat,
      timeZone: floating
        ? 'UTC'
        : this.displayTimeZone === undefined
          ? this.timeZone
          : (this.zones?.displayZone() ?? this.timeZone),
      required: this.required,
      normalizeOnReceive: this.normalizeOnReceive,
      preserveTimeOnDateChange: this.preserveTimeOnDateChange,
      devWarnings: this.devWarnings,
      id: this.id || this.uid,
    };
    const optional: Partial<DateTimeConfig> = {
      emitAs: this.emitAs,
      isoPrecision: this.isoPrecision,
      epochUnit: this.epochUnit,
      overlap: this.overlap,
      precision,
      precisionMode:
        this.snapTypedToStep === 'nearest' && this.precisionMode === undefined
          ? 'round'
          : this.precisionMode,
      minuteStep:
        this.snapTypedToStep === 'none' || this.snapTypedToStep === 'reject'
          ? undefined
          : this.stepMinutes,
      min: this.min,
      max: this.max,
      outOfRange:
        this.outOfRange === ('invalid' as never) ? 'reject' : this.outOfRange,
      commitOn: this.commitTriggers ? 'explicit' : this.commitOn,
      adapter: this.adapter as WarDateAdapter | string | undefined,
      parseValue: this.parseValue,
      dateOnly: this.mode === 'date',
      serializeValue: this.serializeValue,
      referenceDate: this.referenceDate,
      defaultTime: this.defaultTime,
      isEqual: this.isEqual,
      equalityGranularity: this.equalityGranularity,
      externalUpdatePolicy: this.externalUpdatePolicy,
      emptyValue: this.emptyValue,
      now: this.now,
      periodRange:
        this.periodMode && this.periodValue === 'range'
          ? (ms: number) => {
              const model = this.model;
              if (!model) return undefined;
              const b = periodBounds(
                this.mode,
                model.toWall(ms),
                this.periodOptions,
              );
              return {
                start: model.toInstant(b.start),
                end: model.toInstant(b.end),
              };
            }
          : () => undefined,
    };
    for (const [key, value] of Object.entries(optional))
      if (value !== undefined) (base as Record<string, unknown>)[key] = value;
    if (this.valueFormat && this.mode === 'time') {
      Object.assign(base, timeValueFormatHooks(this.valueFormat), {
        valueType: 'plain-time',
      });
    } else if (this.valueFormat && this.mode === 'date') {
      Object.assign(base, valueFormatHooks(this.valueFormat), {
        valueType: 'iso',
        isoFormat: 'date',
      });
    }
    return base;
  }

  private createModel(): DateTimeModel {
    const config = this.config();
    if (this.value !== undefined) config.value = this.value;
    return new DateTimeModel(config, {
      onValueInput: (d) => this.emit('value-input', d),
      onValueChange: (d) => {
        if (!this.silent) this.markDirty();
        if (this.serverErrors.length) this.setServerErrors([]);
        if (!this.silent) this.changeCallback?.(this.getValue());
        this.emit('value-change', {
          ...d,
          formatted: this.model
            ? this.formatMs(this.model.displayMs)
            : undefined,
          validity: this.model?.validity,
          ...(this.zones?.detail(this.model?.ms ?? null) ?? {}),
        });
      },
      onInvalid: (d) => this.emit('invalid', d),
      onRangeViolation: (d) => this.emit('range-violation', d),
      onValueTypeResolved: (type) => this.emit('value-type-resolved', { type }),
      onExternalUpdateConflict: (d) => this.emit('external-update-conflict', d),
      onResetRequest: () => this.emit('reset-request', undefined),
      onWarn: (message, level) => {
        if (level === 'error') console.error(message);
        else console.warn(message);
      },
    });
  }

  private readonly popupOptions: OverlayOptions = {
    mode: 'popover',
    panel: () =>
      this.renderRoot.querySelector<HTMLElement>('[part=popup]') ?? undefined,
    anchor: () =>
      this.renderRoot.querySelector<HTMLElement>('[part=base]') ?? undefined,
    placement: 'bottom-start',
  };
  private readonly popup = new OverlayController(this, this.popupOptions);
  private readonly sheet = new OverlayController(this, {
    mode: 'modal',
    panel: () =>
      this.renderRoot.querySelector<HTMLElement>('[part=sheet]') ?? undefined,
    anchor: () =>
      this.renderRoot.querySelector<HTMLElement>('[part=base]') ?? undefined,
  });
  private mediaQuery: MediaQueryList | undefined;
  private mediaKey = '';
  private lastMode: PickerMode | undefined;
  private warned = new Set<string>();
  private pendingFocus = false;

  private readonly onMedia = (): void => {
    const next = this.mediaQuery?.matches === true;
    if (next === this.mobile) return;
    const before = this.resolvedVariant;
    this.mobile = next;
    if (this.resolvedVariant !== before) {
      this.closeOverlays();
      this.emit('variant-change', { variant: this.resolvedVariant });
    }
  };

  private readonly onOverlayClose = (event: Event): void => {
    if (event.target !== this) return;
    const reason = (event as CustomEvent<{ reason?: string }>).detail?.reason;
    if (this.open && reason !== undefined) {
      if (
        this.confirmDiscard &&
        this.commitMode === 'confirm' &&
        this.draft !== undefined &&
        (reason === 'outside-pointer' || reason === 'focus-leave')
      ) {
        this.discardAsk = true;
        this.requestUpdate();
        return;
      }
      if (reason === 'escape' && !this.noReturnFocus) this.focusTrigger();
      this.open = false;
      this.draft = undefined;
    }
  };

  private readonly discardConfirm = (): void => {
    this.discardAsk = false;
    this.draft = undefined;
    this.emit('discard-confirm', {});
    this.open = false;
  };

  private readonly discardCancel = (): void => {
    this.discardAsk = false;
    this.emit('discard-cancel', {});
    this.requestUpdate();
  };

  /** Whether the popup content exists, per mountStrategy. */
  private popupMounted(): boolean {
    if (this.open) return true;
    if (this.mountStrategy === 'eager') return true;
    return this.mountStrategy === 'keep-mounted' && this.mountedOnce;
  }

  private focusTrigger(): void {
    void this.updateComplete.then(() => {
      if (this.restoreFocus === 'none') return;
      const target =
        this.restoreFocus === 'end-input' ? '[data-end=end]' : '[part=trigger]';
      this.renderRoot.querySelector<HTMLElement>(target)?.focus();
    });
  }

  private warnOnce(key: string, message: string): void {
    if (!this.devWarnings || this.warned.has(key)) return;
    this.warned.add(key);
    console.warn(message);
  }

  private syncMedia(): void {
    const query =
      this.mobileQuery ??
      `(max-width: ${Math.max(0, this.mobileBreakpoint - 1)}px)`;
    if (query === this.mediaKey && this.mediaQuery) return;
    this.mediaQuery?.removeEventListener('change', this.onMedia);
    this.mediaKey = query;
    this.mediaQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia(query)
        : undefined;
    this.mediaQuery?.addEventListener('change', this.onMedia);
    this.mobile = this.mediaQuery?.matches === true;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.renderRoot instanceof ShadowRoot)
      for (const sheet of pickerParts.styles ?? [])
        adoptPartStyles(this.renderRoot, sheet);
    globalThis.addEventListener?.('war-range-shared', this.onShared);
    this.addEventListener('focusout', this.onFocusOut);
    this.addEventListener('focusin', this.onFocusIn);
    this.addEventListener('invalid', this.onHostInvalid);
    this.syncMedia();
    this.coarse = window.matchMedia?.('(pointer: coarse)').matches === true;
    this.toggleAttribute('data-pointer', this.coarse);
    if (this.coarse) this.setAttribute('data-pointer', 'coarse');
    this.scheduleRollover();
    const serverToday = this.getAttribute('data-ssr-today');
    if (serverToday !== null)
      void this.updateComplete.then(() => {
        const clientToday = isoDay(this.todayWall());
        this.emit('hydrate-reconcile', {
          serverToday,
          clientToday,
          reconciled: serverToday !== clientToday,
        });
        this.requestUpdate();
      });
  }

  private readonly i18n = new LocalizeController(this);

  private rolloverTimer: ReturnType<typeof setTimeout> | undefined;

  /** Re-renders when the local date changes so the today state follows midnight. */
  private scheduleRollover(): void {
    clearTimeout(this.rolloverTimer);
    const wait =
      86_400_000 - (((this.nowWall() % 86_400_000) + 86_400_000) % 86_400_000);
    this.rolloverTimer = setTimeout(() => {
      this.requestUpdate();
      this.scheduleRollover();
    }, wait + 50);
  }

  /** The time panel when its entry was imported, created on first use. */
  private timePanel(): WarDateTimePickerTimePanel | undefined {
    if (!this.timePanelPart && pickerParts.timePanel) {
      this.timePanelPart = pickerParts.timePanel(this.panelHost() as never);
      if (this.clockView) this.timePanelPart.setUnit(this.clockView);
    }
    if (this.timePanelPart && this.renderRoot instanceof ShadowRoot)
      adoptPartStyles(this.renderRoot, pickerParts.timePanelStyles);
    return this.timePanelPart;
  }

  /** What the time panel controller reads from and writes to this picker. */
  private panelHost() {
    const wallTime = (): TimeParts | undefined => {
      const sel = this.draft ?? this.selectedWall();
      if (sel === undefined) return undefined;
      const t = wallParts(sel);
      return { hour: t.hour, minute: t.minute, second: t.second };
    };
    return {
      get root() {
        return null;
      },
      hostElement: this as HTMLElement,
      parts: wallTime,
      hourCycle: () => (this.hourCycle === 'h12' ? 'h12' : 'h23'),
      withSeconds: () => this.withSeconds,
      steps: () => ({
        hour: Math.max(1, this.hourStep),
        minute: Math.max(1, this.stepMinutes ?? 1),
        second: Math.max(1, this.secondStep),
      }),
      locked: () => this.locked,
      periods: () =>
        dayPeriods(
          this.formatLocale,
          this.meridiemLabelsValid()
            ? (this.dayPeriodLabels ?? this.meridiemLabels)
            : undefined,
        ),
      blocked: (unit: 'hour' | 'minute' | 'second', value: number) =>
        this.timeBlocked(unit, value),
      pick: (part: 'hour' | 'minute' | 'second', value: number) => {
        this.pickTime(part, value);
      },
      pickParts: (parts: TimeParts) => {
        this.pickTime('hour', parts.hour, parts);
      },
      digits: (text: string) => this.digits(text),
      t: (key: string, fallback: string, values?: Record<string, string>) =>
        this.ui(key, fallback, values),
      emit: (name: string, detail: unknown) => {
        if (name === 'input-mode-change')
          this.clockInputMode = (
            detail as { inputMode: 'clock' | 'text' }
          ).inputMode;
        this.emit(name, detail);
      },
      update: () => {
        this.requestUpdate();
      },
      options: () => ({
        typeaheadTimeout: this.typeaheadTimeout,
        pageSize: this.pageSize,
        wrapNavigation: this.wrapNavigation,
        clockAutoAdvance: this.autoSwitchView ?? this.clockAutoAdvance,
        clockStep: this.clockStep,
        clockAccessibleMode: this.clockAccessibleMode ?? 'spinbutton',
        commitOn: this.pointerCommit ?? 'pointerup',
        pointerCancel: this.pointerCancel !== false,
        dialHitRadius: this.dialHitRadius ?? 7,
        showSteppers: !!this.showSteppers,
        showColumnHeaders: !!this.showColumnHeaders,
        columnLabels: this.columnLabels,
        showInputModeToggle: !!this.showInputModeToggle,
        inputMode: this.clockInputMode ?? 'clock',
        clockAriaLabel: this.clockAriaLabel,
        clockInnerRing: this.clockInnerRing,
        clockDrag: this.clockDrag,
        dragSnap: this.dragSnap,
        stepperRepeatDelay: this.stepperRepeatDelay,
        stepperRepeatRate: this.stepperRepeatRate,
        stepperWrap: this.stepperWrap,
        stepperCarry: this.stepperCarry,
      }),
    };
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.anchorWatch?.disconnect();
    this.timePanelPart?.dispose();
    if (this.relativeTimer !== undefined) clearInterval(this.relativeTimer);
    this.relativeTimer = undefined;
    this.linkedSource?.removeEventListener(
      'war-value-change',
      this.onLinkedChange,
    );
    this.linkedSource = undefined;
    this.timeCheck.cancel();
    globalThis.removeEventListener?.('war-range-shared', this.onShared);
    this.scrollCleanup?.();
    this.scrollCleanup = undefined;
    this.dirObserver?.disconnect();
    this.dirObserver = undefined;
    this.back.sync(false);
    clearTimeout(this.rolloverTimer);
    this.mediaQuery?.removeEventListener('change', this.onMedia);
    this.mediaQuery = undefined;
    this.mediaKey = '';
    this.panelObserver?.disconnect();
    this.panelObserver = undefined;
  }

  private checkConfiguration(): void {
    const views = resolveViews(this.mode, this.viewConfig());
    for (const warning of views.warnings)
      this.warnOnce(`view:${warning}`, `war-date-time-picker: ${warning}`);
    const analysis = analyzeFormat(this.effectiveFormat, this.mode);
    if (analysis.finer.length > 0 || analysis.coarser.length > 0) {
      const key = `format:${this.mode}:${this.effectiveFormat}`;
      if (!this.warned.has(key)) {
        this.emit('format-warning', {
          format: this.effectiveFormat,
          mode: this.mode,
          finer: analysis.finer,
          coarser: analysis.coarser,
        });
        this.warnOnce(
          key,
          `war-date-time-picker: format "${this.effectiveFormat}" does not match mode "${this.mode}" (finer: ${analysis.finer.join(', ') || 'none'}; missing: ${analysis.coarser.join(', ') || 'none'}).`,
        );
      }
    }
  }

  private viewConfig() {
    return {
      ...(this.startView === undefined ? {} : { startView: this.startView }),
      ...(this.minView === undefined ? {} : { minView: this.minView }),
      ...(this.maxView === undefined ? {} : { maxView: this.maxView }),
    };
  }

  protected override update(changed: PropertyValues<this>): void {
    if (changed.has('viewDate') && this.viewDate !== undefined) {
      const v = this.viewDate;
      const ms = v instanceof Date ? v.getTime() : v;
      if (Number.isFinite(ms) && this.model)
        this.cursor = startOfDay(this.model.toWall(ms));
    }
    super.update(changed);
  }

  /** Moves the panel one page in the current view. */
  navigate(
    direction: 'previous' | 'next',
    source: 'button' | 'keyboard' | 'swipe' | 'api' | 'drag' = 'button',
  ): void {
    const before = this.cursor;
    const sign = direction === 'next' ? 1 : -1;
    const paged =
      this.view === 'day' &&
      (this.numberOfMonths !== undefined || this.navigationStep !== undefined);
    if (paged)
      this.movePanels(
        sign,
        this.monthStep(
          this.navigationStep,
          this.pagedNavigation ? this.panelCount : 1,
        ),
      );
    else if (this.weekStrip && this.view === 'day')
      this.cursor = this.cursor + sign * 7 * 86_400_000;
    else this.shiftCursor(sign);
    if (this.view === 'day' && !paged && !this.weekStrip) {
      const month = periodBounds('month', this.cursor, this.periodOptions);
      // A month wholly outside min/max has nothing to pick.
      if (this.blocked(month.start, month.end)) this.cursor = before;
    }
    let redirect: string | undefined;
    if (
      !this.emit(
        'before-navigate',
        {
          direction,
          source,
          view: this.view,
          target: isoDay(this.cursor),
          redirectTo: (day: string) => {
            redirect = day;
          },
        },
        { cancelable: true },
      )
    ) {
      this.cursor = before;
      return;
    }
    const redirected = redirect === undefined ? undefined : dayWall(redirect);
    if (redirected !== undefined) this.cursor = this.clampWall(redirected);
    this.slideKey = `${direction}-${this.slideCount++ % 2}`;
    this.pendingFocus = false;
    this.emit('navigation', { view: this.view, direction });
    this.requestUpdate();
  }

  /** Date the panel is showing (the focused date). */
  get activeDate(): Date {
    return new Date(this.cursor);
  }

  private syncPopupOptions(): void {
    Object.assign(this.popupOptions, {
      mode: 'popover',
      placement: this.placement,
      offset: this.popupOffset ?? 4,
      crossOffset: this.crossOffset ?? 0,
      topLayer: !this.disablePortal,
      strategy: this.positionStrategy ?? 'fixed',
      autoReposition: this.repositionOnResize !== false,
      ...(this.layerZIndex === undefined ? {} : { zIndex: this.layerZIndex }),
      flip: this.popupCollision ? this.popupCollision === 'flip' : this.flip,
      fallbackPlacements: this.fallbackPlacements,
      flipStrategy: this.flipStrategy,
      shift: this.popupCollision ? this.popupCollision !== 'none' : this.shift,
      limitShift: this.limitShift,
      boundary: this.collisionBoundary,
      collisionPadding: this.collisionPadding,
      onPlacement: (placement: string) => {
        this.resolvedPlacement = placement;
        this.emit('placement-change', { placement });
      },
      arrow: () =>
        this.showArrow
          ? (this.renderRoot.querySelector<HTMLElement>('[part=arrow]') ??
            undefined)
          : undefined,
      anchor: () => this.anchorElement(),
      dismissPointer:
        !this.keepOnOutside &&
        !this.modalPopup &&
        !(this.backdrop && this.closeOnBackdropClick === false),
      dismissEscape: !this.keepOnEscape,
      dismissFocus: !!this.closeOnTabOut,
      ignore: this.outsideIgnore,
    });
  }

  private anchorElement(): HTMLElement | undefined {
    const target = this.positionTarget
      ? (this.ownerDocument.querySelector<HTMLElement>(this.positionTarget) ??
        undefined)
      : undefined;
    return (
      target ??
      this.renderRoot.querySelector<HTMLElement>('[part=base]') ??
      undefined
    );
  }

  private resizeCleanup: (() => void) | undefined;

  private syncPopupBox(): void {
    const box = this.renderRoot.querySelector<HTMLElement>('[part=popup]');
    if (box) {
      box.style.zIndex = this.zIndex === undefined ? '' : String(this.zIndex);
      box.style.maxHeight =
        this.maxPopupHeight === undefined ? '' : `${this.maxPopupHeight}px`;
      box.style.overflowY = this.maxPopupHeight === undefined ? '' : 'auto';
      box.style.setProperty('--_arrow-size', `${this.arrowSize ?? 8}px`);
    }
    const active =
      this.open && this.display === 'popup' && !!this.resizeBehavior;
    if (!active) {
      this.resizeCleanup?.();
      this.resizeCleanup = undefined;
      return;
    }
    if (this.resizeCleanup) return;
    const win = this.ownerDocument.defaultView;
    if (!win) return;
    const onResize = () => {
      if (this.resizeBehavior === 'close') this.hide();
      else this.reposition();
    };
    win.addEventListener('resize', onResize);
    this.resizeCleanup = () => win.removeEventListener('resize', onResize);
  }

  /** Recomputes the popup position, for layout changes the browser does not report. */
  reposition(): void {
    this.popup.update();
  }

  private scrollCleanup: (() => void) | undefined;

  private syncScrollPolicy(): void {
    const active = this.open && this.display === 'popup' && !!this.scrollPolicy;
    if (!active) {
      this.scrollCleanup?.();
      this.scrollCleanup = undefined;
      return;
    }
    if (this.scrollCleanup || this.scrollPolicy === 'reposition') return;
    const doc = this.ownerDocument;
    const inside = (e: Event) => e.composedPath().includes(this);
    if (this.scrollPolicy === 'close') {
      const close = (e: Event) => {
        if (!inside(e)) this.hide();
      };
      doc.addEventListener('scroll', close, true);
      this.scrollCleanup = () => {
        doc.removeEventListener('scroll', close, true);
      };
      return;
    }
    const block = (e: Event) => {
      if (!inside(e)) e.preventDefault();
    };
    const options = { passive: false, capture: true };
    doc.addEventListener('wheel', block, options);
    doc.addEventListener('touchmove', block, options);
    this.scrollCleanup = () => {
      doc.removeEventListener('wheel', block, options);
      doc.removeEventListener('touchmove', block, options);
    };
  }

  private wasOpen = false;
  private closeReason: string | undefined;

  private mountedOnce = false;
  private discardAsk = false;

  /** Moves focus to the day named by initialFocus once the panel shows. */
  private focusOnOpenTarget(): void {
    if (this.focusOnOpen === false || this.initialFocus === 'none') return;
    const mode = this.initialFocus;
    if (mode === undefined) return;
    void this.updateComplete.then(() => {
      const root = this.renderRoot;
      const day =
        mode === 'selection-start'
          ? (this.rangeValue?.start ?? isoDay(this.todayWall()))
          : mode === 'today'
            ? isoDay(this.todayWall())
            : undefined;
      const target =
        (day ? root.querySelector<HTMLElement>(`[data-day="${day}"]`) : null) ??
        root.querySelector<HTMLElement>(
          '[data-cell]:not([aria-disabled="true"])',
        );
      target?.focus();
    });
  }

  private reportOpen(): void {
    if (this.open === this.wasOpen) return;
    this.wasOpen = this.open;
    this.emit('open-change', { open: this.open });
    if (this.open) this.mountedOnce = true;
    if (this.open) this.focusOnOpenTarget();
    else this.discardAsk = false;
    if (this.open && this.modalPopup)
      this.renderRoot
        .querySelector<HTMLElement>('[data-cell][tabindex="0"]')
        ?.focus();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('presetStorage')) this.loadPresetState();
    if (changed.has('minRelative') || changed.has('maxRelative'))
      this.reevaluateBounds();
    if (changed.has('presetBreakpoint') && this.presetBreakpoint) {
      const query = globalThis.matchMedia?.(
        `(max-width: ${this.presetBreakpoint - 1}px)`,
      );
      this.narrowPresets = !!query?.matches;
      query?.addEventListener('change', (e) => {
        this.narrowPresets = e.matches;
        this.requestUpdate();
      });
    }
    if (
      changed.has('rangeGranularity') &&
      this.hasUpdated &&
      this.selection === 'range' &&
      this.rangeValue?.start
    ) {
      const snapped = snapRange(this.rangeValue, (d) => this.periodOfDay(d));
      if (!sameRangeValue(snapped, this.rangeValue)) this.applyRange(snapped);
    }
    if (changed.has('rangeValue') && this.selection === 'range') {
      if (this.internalRange) this.internalRange = false;
      else if (changed.get('rangeValue') !== undefined || this.hasUpdated) {
        const was = changed.get('rangeValue') === undefined;
        if (this.hasUpdated && was !== (this.rangeValue === undefined))
          this.warnOnce(
            'range-controlled',
            'WarDateTimePicker: rangeValue switched between controlled and uncontrolled.',
          );
      }
    }
    this.syncPanels();
    if (changed.has('mobileBreakpoint') || changed.has('mobileQuery'))
      if (this.isConnected) this.syncMedia();
    if (this.rangeValue === undefined && this.defaultRangeValue)
      this.rangeValue = { ...this.defaultRangeValue };
    if (changed.has('rangeValue' as never)) this.rangeProblem = undefined;
    if (this.selectedDates === undefined && this.defaultSelectedDates)
      this.selectedDates = cleanDays(this.defaultSelectedDates);
    const max = this.maxSelections;
    if (this.selectedDates && max !== undefined) {
      if (this.selectedDates.length > Math.max(max, 0)) {
        this.warnOnce(
          'maxSelections',
          'war-date-time-picker: more dates than maxSelections; the extra ones were dropped',
        );
        this.selectedDates = this.selectedDates.slice(0, Math.max(max, 0));
      }
    }
    if (changed.has('loadUnavailable' as never)) this.availability.clear();
    if (!this.model) {
      this.model = this.createModel();
      this.lastMode = this.mode;
      this.resetView();
      this.checkConfiguration();
      return;
    }
    const patch = this.config();
    delete patch.defaultValue;
    if (changed.has('value')) patch.value = this.value;
    // Removing a bound must reach the model too.
    for (const bound of ['min', 'max'] as const)
      if (changed.has(bound) && this[bound] === undefined)
        Object.assign(patch, { [bound]: undefined });
    this.model.update(patch);
    this.syncPopupOptions();
    if (this.mode !== this.lastMode) {
      const previous = this.lastMode as PickerMode;
      this.lastMode = this.mode;
      this.coerceToMode(previous);
    }
    if (
      changed.has('mode') ||
      changed.has('format') ||
      changed.has('locale') ||
      changed.has('startView') ||
      changed.has('minView') ||
      changed.has('maxView')
    ) {
      this.checkConfiguration();
      if (!changed.has('open')) this.resetView();
    }
    if (changed.has('open') && this.open) {
      this.draft = undefined;
      this.staged = undefined;
      this.customOpen = false;
      this.wheelOpen = false;
      this.tab = 'date';
      this.resetView();
    }
  }

  /** Re-expresses the current value in the new mode (a month value becomes its first day, and so on). */
  private coerceToMode(previous: PickerMode): void {
    const model = this.model;
    if (!model) return;
    const ms = model.displayMs;
    this.draft = undefined;
    if (ms === null) {
      this.emit('mode-change', {
        mode: this.mode,
        previousMode: previous,
        value: model.getValue(),
      });
      return;
    }
    if (this.coerceOnModeChange === 'clear') {
      model.clear();
      this.emit('mode-change', {
        mode: this.mode,
        previousMode: previous,
        value: model.getValue(),
      });
      return;
    }
    if (this.coerceOnModeChange === 'keep') {
      this.emit('mode-change', {
        mode: this.mode,
        previousMode: previous,
        value: model.getValue(),
      });
      return;
    }
    const wall = model.toWall(ms);
    const next = representative(
      this.mode,
      wall,
      this.periodValue,
      this.periodOptions,
    );
    if (next !== wall) {
      const p = wallParts(next);
      const target = model.completeParts(p);
      if (target !== undefined) model.input(target, { source: 'mode-change' });
    }
    this.emit('mode-change', {
      mode: this.mode,
      previousMode: previous,
      value: model.getValue(),
    });
  }

  private resetView(): void {
    const views = resolveViews(this.mode, this.viewConfig());
    this.view = views.startView;
    this.cursor = this.selectedWall() ?? this.nowWall();
    this.tab = 'date';
    this.cursor = this.clampWall(this.cursor);
  }

  private layoutQuery: MediaQueryList | undefined;
  private layoutQueryText = '';
  private readonly onLayoutChange = (): void => {
    this.applyLayout();
  };

  private applyLayout(): void {
    const narrow = !!this.layoutQuery?.matches;
    const sheet =
      this.popupLayout === 'sheet' ||
      ((this.popupLayout === 'auto' || this.popupLayout === undefined) &&
        narrow);
    const layout = sheet ? 'sheet' : 'anchored';
    if (this.dataset['layout'] !== layout) this.dataset['layout'] = layout;
  }

  /** Chooses the popup layout: a sheet under the breakpoint or when forced. */
  private syncLayout(): void {
    const text = `(max-width: ${this.responsiveBreakpoint ?? 480}px)`;
    if (text !== this.layoutQueryText) {
      this.layoutQuery?.removeEventListener('change', this.onLayoutChange);
      this.layoutQueryText = text;
      this.layoutQuery = globalThis.matchMedia?.(text);
      this.layoutQuery?.addEventListener('change', this.onLayoutChange);
    }
    this.applyLayout();
  }

  private anchorWatch: IntersectionObserver | undefined;

  private watchAnchor(): void {
    this.anchorWatch?.disconnect();
    this.anchorWatch = undefined;
    if (!this.open || this.whenAnchorHidden !== 'close') return;
    const anchor = this.anchorElement();
    if (!anchor || typeof IntersectionObserver === 'undefined') return;
    this.anchorWatch = new IntersectionObserver((entries) => {
      if (entries.some((e) => !e.isIntersecting)) {
        this.emit('anchor-hidden', {});
        this.hide({ reason: 'anchor-hidden' });
      }
    });
    this.anchorWatch.observe(anchor);
  }

  private readonly onPopupTrap = (event: KeyboardEvent): void => {
    if (!this.focusTrap || event.key !== 'Tab') return;
    const popup = event.currentTarget as HTMLElement;
    const items = [
      ...popup.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [tabindex="0"], [role=spinbutton]',
      ),
    ];
    const first = items[0];
    const last = items.at(-1);
    const active = (this.renderRoot as ShadowRoot).activeElement;
    if (event.shiftKey && (active === first || !popup.contains(active))) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  protected override updated(changed: PropertyValues<this>): void {
    this.loadMeta();
    if (changed.has('open') || changed.has('whenAnchorHidden'))
      this.watchAnchor();
    if (
      changed.has('editorMode') &&
      this.editorMode &&
      this.openOnEditStart !== false &&
      !this.open
    )
      this.show();
    if (
      changed.has('popupLayout') ||
      changed.has('responsiveBreakpoint') ||
      this.dataset['layout'] === undefined
    )
      this.syncLayout();
    if (changed.has('clockView') && this.clockView)
      this.timePanelPart?.setUnit(this.clockView);
    if (
      changed.has('displayTimeZone') &&
      changed.get('displayTimeZone') !== undefined
    )
      this.zones?.changed(changed.get('displayTimeZone'));
    this.asyncCheck.run(this.selectedDay(), this.asyncValidator);
    this.syncTimeSlots(changed);
    this.timeCheck.run(
      this.mode === 'date' ? null : this.timeCheckKey(),
      this.asyncTimeValidator,
      this.asyncDebounce,
    );
    if (this.timeCheck.pending) this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');
    this.syncLinked(changed);
    this.syncRelativeTimer(changed);
    this.toggleAttribute('data-validating', this.asyncCheck.pending);
    this.loadPack();
    this.readUrl();
    this.resolveRelative();
    this.syncMobile();
    this.syncTheme();
    this.centerWheel();
    this.loadMonth();
    this.syncForm();
    this.reportContext();
    this.syncPopupOptions();
    if (
      this.popup.isOpen &&
      [
        'placement',
        'flip',
        'fallbackPlacements',
        'flipStrategy',
        'shift',
        'limitShift',
        'collisionBoundary',
        'collisionPadding',
      ].some((name) => changed.has(name as never))
    )
      this.popup.update();
    this.syncOverlays();
    this.syncScrollPolicy();
    this.syncPopupBox();
    this.reportComparison();
    this.syncDirectionObserver();
    this.toggleAttribute('data-bidi-isolation', !!this.bidiIsolation);
    for (const [name, value] of [
      ['--war-dtp-focus-width', this.focusRingWidth],
      ['--war-dtp-focus-offset', this.focusRingOffset],
    ] as const)
      if (value === undefined) {
        // Only undo what the property set; a token the page set inline stays.
        if (this.focusRingApplied.delete(name)) this.style.removeProperty(name);
      } else {
        this.focusRingApplied.add(name);
        this.style.setProperty(name, `${value}px`);
      }
    this.reportOpen();
    if (this.pendingSegmentFocus) {
      this.pendingSegmentFocus = false;
      this.renderRoot
        .querySelector<HTMLElement>('[part~=segment][data-active]')
        ?.focus();
    }
    if (this.pendingFocus) {
      this.pendingFocus = false;
      this.renderRoot
        .querySelector<HTMLElement>('[data-cell][tabindex="0"]')
        ?.focus();
    }
  }

  private closeOverlays(): void {
    this.popup.close('api');
    this.sheet.close('api');
  }

  private syncOverlays(): void {
    // A selection that closes the panel must not drop focus on the document.
    if (
      !this.open &&
      (this.popup.isOpen || this.sheet.isOpen) &&
      this.shadowRoot?.activeElement?.closest('[part=popup], [part=sheet]')
    )
      if (!this.noReturnFocus) this.focusTrigger();
    const wantPopup =
      this.open &&
      this.display === 'popup' &&
      !this.native &&
      this.resolvedVariant === 'desktop';
    const wantSheet =
      this.open &&
      this.display === 'popup' &&
      !this.native &&
      this.resolvedVariant === 'mobile';
    if (wantPopup && !this.popup.isOpen) this.popup.open();
    if (!wantPopup && this.popup.isOpen) {
      this.popup.close(
        (this.closeReason as OverlayCloseReason | undefined) ?? 'api',
      );
      this.closeReason = undefined;
    }
    if (wantSheet && !this.sheet.isOpen) this.sheet.open();
    if (!wantSheet && this.sheet.isOpen) this.sheet.close('api');
  }

  /** Opens the calendar panel (popup display only). */
  show(): void {
    if (this.locked || this.display === 'inline') return;
    if (!this.open && !this.emit('before-open', {}, { cancelable: true }))
      return;
    this.open = true;
  }

  hide(options: { commit?: boolean; reason?: string } = {}): void {
    if (
      this.open &&
      !this.emit(
        'before-close',
        { reason: options.reason ?? 'api' },
        { cancelable: true },
      )
    )
      return;
    if (options.commit === false) this.model?.revert();
    this.closeReason = options.reason ?? 'api';
    this.settleIncompleteRange();
    this.open = false;
  }

  /** Closes the panel and tells listeners why. */
  close(reason = 'api'): void {
    this.hide({ reason });
  }

  /** Scrolls a time into view in the open time panel without choosing it. */
  scrollToTime(time: string): boolean {
    const [h, m] = time.split(':').map(Number);
    if (h === undefined || m === undefined || Number.isNaN(h + m)) return false;
    const pad = (n: number): string => String(n).padStart(2, '0');
    const target =
      this.renderRoot.querySelector<HTMLElement>(
        `[data-slot="${pad(h)}:${pad(m)}"]`,
      ) ??
      [
        ...this.renderRoot.querySelectorAll<HTMLElement>(
          '[aria-label=Hours] [role=option]',
        ),
      ].find((o) => o.textContent.trim() === pad(h));
    target?.scrollIntoView?.({ block: 'center' });
    return target !== undefined;
  }

  /** The time waiting for OK in confirm mode, as HH:mm:ss, or null. */
  getPendingValue(): string | null {
    if (this.draft === undefined) return null;
    return new Date(this.draft).toISOString().slice(11, 19);
  }

  private lastFullRange: WarDateTimePickerRange | undefined;

  /** Applies `incompleteOnClose` when the panel closes with only a start. */
  private settleIncompleteRange(): void {
    const r = this.rangeValue;
    if (this.selection !== 'range' || !this.incompleteOnClose || !r) return;
    if (r.start && r.end) this.lastFullRange = { ...r };
    if (!r.start || r.end) return;
    if (this.incompleteOnClose === 'single-day')
      this.applyRange({ start: r.start, end: r.start });
    else if (this.incompleteOnClose === 'revert')
      this.applyRange(this.lastFullRange ?? { start: null, end: null });
  }

  /** True while the panel is showing. */
  isOpen(): boolean {
    return this.open || this.display === 'inline';
  }

  /** The view the panel is on. */
  getView(): ViewName {
    return this.view;
  }

  /** Moves the panel to the month of a date; `clamp` keeps it inside min and max. */
  navigateTo(
    date: Date | number | string,
    options: { clamp?: boolean } = {},
  ): boolean {
    let ms = date instanceof Date ? date.getTime() : new Date(date).getTime();
    if (!Number.isFinite(ms) || !this.model) return false;
    if (options.clamp) {
      for (const [bound, pick] of [
        [this.min, Math.max],
        [this.max, Math.min],
      ] as const) {
        const b =
          bound === undefined ? NaN : new Date(bound as never).getTime();
        if (Number.isFinite(b)) ms = pick(ms, b);
      }
    }
    const target = startOfDay(this.model.toWall(ms));
    const proceed = this.emit(
      'before-navigate',
      {
        from: isoDay(this.cursor).slice(0, 7),
        to: isoDay(target).slice(0, 7),
      },
      { cancelable: true },
    );
    if (!proceed) return false;
    this.cursor = target;
    this.emit('navigation', {
      view: this.view,
      direction: 'api',
      month: isoDay(this.cursor).slice(0, 7),
    });
    return true;
  }

  /** Runs validation now and optionally shows the result as the user would see it. */
  validate(options: { reveal?: boolean } = {}): ValidationResult {
    this.syncForm();
    if (options.reveal) {
      this.isTouched = true;
      this.submitted = true;
      this.requestUpdate();
    }
    const model = this.model?.validity;
    const message = this.problem()?.message ?? this.validationMessage;
    return summarizeValidity(
      model
        ? {
            ...model,
            customError:
              this.customMessage !== '' && this.customMessage !== undefined,
          }
        : this.validity,
      message,
    );
  }

  /** Moves focus to a part of the picker. */
  focusPart(target: WarDateTimeFocusTarget = 'input'): boolean {
    const root = this.shadowRoot;
    const node =
      target === 'input'
        ? root?.querySelector<HTMLElement>('[part=input]')
        : target === 'today'
          ? root?.querySelector<HTMLElement>('[part=today]')
          : target === 'clear'
            ? root?.querySelector<HTMLElement>('[part=clear]')
            : root?.querySelector<HTMLElement>('[part=panel]');
    node?.focus();
    return node !== null && node !== undefined;
  }

  readonly hub = new EventHub();

  /** Subscribes to an event by its short name (`value-change`) or `'*'`. */
  subscribe(
    name: string,
    handler: WarDateTimeHandler,
    options?: WarDateTimeSubscribeOptions,
  ): () => void {
    return this.hub.on(name, handler, options);
  }

  unsubscribe(name: string, handler: WarDateTimeHandler): void {
    this.hub.off(name, handler);
  }

  subscribeOnce(name: string, handler: WarDateTimeHandler): () => void {
    return this.hub.once(name, handler);
  }

  private readonly stamper = createEventStamper();

  /** Feature names this build supports, for capability checks. */
  capabilities(): PickerCapabilities {
    return createCapabilities([
      'before-navigate',
      'stamp-events',
      'exclusive-end',
      'range',
      'time-zones',
    ]);
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (this.stampEvents && detail && typeof detail === 'object')
      detail = this.stamper(detail);
    const ok = super.emit(name, detail, options);
    const source = (detail as { source?: string } | undefined)?.source;
    this.hub.dispatch(
      name,
      detail,
      source === 'api' ? 'api' : 'user',
      (detail as { reason?: string } | undefined)?.reason,
    );
    return ok;
  }

  toggle(): void {
    if (this.open) this.hide();
    else this.show();
  }

  /** Switches the picker mode. Rejected (with a warning) when `allowedModes` excludes it. */
  setMode(mode: PickerMode): boolean {
    if (this.allowedModes && !this.allowedModes.includes(mode)) {
      this.warnOnce(
        `mode:${mode}`,
        `war-date-time-picker: mode "${mode}" is not in allowedModes (${this.allowedModes.join(', ')}).`,
      );
      return false;
    }
    if (mode === this.mode) return true;
    this.mode = mode;
    return true;
  }

  private get periodMode(): boolean {
    return !['date', 'time', 'datetime'].includes(this.mode);
  }

  private get periodOptions(): PeriodOptions {
    return {
      weekStartsOn: this.system().weekStartsOn,
      fiscalYearStartMonth: this.fiscalYearStartMonth,
    };
  }

  private system() {
    const custom: { weekStartsOn?: number; minimalDaysInFirstWeek?: number } =
      {};
    if (this.weekStartsOn !== undefined)
      custom.weekStartsOn = this.weekStartsOn;
    if (this.minimalDaysInFirstWeek !== undefined)
      custom.minimalDaysInFirstWeek = this.minimalDaysInFirstWeek;
    const first = this.resolvedFirstDay();
    if (first !== undefined) custom.weekStartsOn = first;
    const system = weekSystem(this.weekNumbering, custom);
    return this.firstDayOfWeekValid
      ? { ...system, weekStartsOn: this.firstDayOfWeek as number }
      : system;
  }

  private get firstDayOfWeekValid(): boolean {
    const v = this.firstDayOfWeek;
    if (v === undefined || v === null) return false;
    if (Number.isInteger(v) && v >= 0 && v <= 6) return true;
    this.warnOnce(
      'firstDayOfWeek',
      `war-date-time-picker: firstDayOfWeek must be an integer 0-6, got ${String(v)}; the locale default is used`,
    );
    return false;
  }

  /** Locale week data: provider, then Intl weekInfo, then a static table (0 = Sunday). */
  private localeWeek(): { firstDay: number; minimalDays: number } | undefined {
    const locale = this.formatLocale;
    if (!locale) return undefined;
    const provided = this.weekInfoProvider?.(locale);
    if (provided)
      return {
        firstDay: provided.firstDay % 7,
        minimalDays: provided.minimalDays ?? 1,
      };
    try {
      const l = new Intl.Locale(locale) as Intl.Locale & {
        getWeekInfo?: () => { firstDay: number; minimalDays: number };
        weekInfo?: { firstDay: number; minimalDays: number };
      };
      const info = l.getWeekInfo?.() ?? l.weekInfo;
      if (info)
        return { firstDay: info.firstDay % 7, minimalDays: info.minimalDays };
    } catch {
      // fall through to the static table
    }
    const region = locale.split('-')[1]?.toUpperCase();
    const saturday = [
      'AE',
      'AF',
      'BH',
      'DZ',
      'EG',
      'IQ',
      'IR',
      'JO',
      'KW',
      'LY',
      'OM',
      'QA',
      'SD',
      'SY',
    ];
    const sunday = [
      'US',
      'CA',
      'MX',
      'BR',
      'JP',
      'IL',
      'IN',
      'AU',
      'ZA',
      'KR',
      'PH',
      'TW',
    ];
    if (region && saturday.includes(region))
      return { firstDay: 6, minimalDays: 1 };
    if (region && sunday.includes(region))
      return { firstDay: 0, minimalDays: 1 };
    return undefined;
  }

  private resolvedFirstDay(): number | undefined {
    if (this.firstDayOfWeekValid) return this.firstDayOfWeek;
    if (this.weekStartsOn !== undefined) return this.weekStartsOn;
    return this.weekNumbering === 'custom'
      ? this.localeWeek()?.firstDay
      : undefined;
  }

  /** Wall time of the day that carries the today state. */
  private todayWall(): number {
    const t = this.today;
    if (t instanceof Date && !Number.isNaN(t.getTime()))
      return startOfDay(
        this.model ? this.model.toWall(t.getTime()) : t.getTime(),
      );
    if (typeof t === 'number' && Number.isFinite(t))
      return startOfDay(this.model ? this.model.toWall(t) : t);
    return startOfDay(this.nowWall());
  }

  /** Moves the panel to a month without changing the selection. */
  goToMonth(year: number, month: number): boolean {
    if (!Number.isInteger(year) || !Number.isInteger(month)) return false;
    if (month < 1 || month > 12) return false;
    const p = wallParts(this.cursor);
    this.cursor = addUnits(
      this.cursor,
      (year - p.year) * 12 + (month - p.month),
      'month',
    );
    this.pendingFocus = false;
    this.emit('view-change', {
      view: this.view,
      previousView: this.view,
      reason: 'goToMonth',
      year,
      month,
    });
    this.requestUpdate();
    return true;
  }

  /** Shows the month of today and focuses its cell; the selection is unchanged. */
  goToToday(): void {
    if (this.view !== 'day') this.changeView('day', 'goToToday');
    this.cursor = this.todayWall();
    this.pendingFocus = true;
    this.requestUpdate();
  }

  /** Date of the cell that holds the roving focus. */
  get focusedDate(): Date {
    return new Date(this.cursor);
  }

  private get formatOptions(): FormatOptions {
    const system = this.system();
    return {
      ...(this.locale === undefined ? {} : { locale: this.formatLocale }),
      fiscalYearStartMonth: this.fiscalYearStartMonth,
      weekStartsOn: system.weekStartsOn,
      minimalDaysInFirstWeek: system.minimalDaysInFirstWeek,
      twoDigitYear: this.twoDigitYearOptions,
      ...(this.meridiemLabelsValid()
        ? { meridiemLabels: this.dayPeriodLabels ?? this.meridiemLabels }
        : {}),
      ...(this.meridiemParseAliases
        ? { meridiemAliases: this.meridiemParseAliases }
        : {}),
    };
  }

  /** Identical AM and PM text would be ambiguous: warn and use the locale's. */
  private meridiemLabelsValid(): boolean {
    const labels = this.dayPeriodLabels ?? this.meridiemLabels;
    if (!labels) return false;
    if (labels.am.trim() === '' || labels.am === labels.pm) {
      this.warnOnce(
        'meridiem-labels',
        'WarDateTimePicker: meridiemLabels must have different, non-empty am and pm text; using the locale labels.',
      );
      return false;
    }
    return true;
  }

  private get twoDigitYearOptions(): TwoDigitYearOptions {
    return {
      strategy: this.twoDigitYear,
      pivot: this.twoDigitYearPivot,
      ...(this.yearWindow?.past === undefined
        ? {}
        : { past: this.yearWindow.past }),
      ...(this.yearWindow?.future === undefined
        ? {}
        : { future: this.yearWindow.future }),
    };
  }

  private get withSeconds(): boolean {
    return (
      this.showSeconds ||
      this.precision === 'second' ||
      this.precision === 'millisecond' ||
      !!this.showMilliseconds
    );
  }

  /** The pattern used to display and parse text: `format`, else a default for the mode. */
  get effectiveFormat(): string {
    const closed = closeQuotes(
      this.editFocused && this.editFormat
        ? this.editFormat
        : this.basePattern(),
    );
    if (closed.closed)
      this.warnOnce(
        'format-quote',
        'WarDateTimePicker: the format has an unterminated quote; it is closed at the end.',
      );
    let pattern = closed.pattern;
    if (this.separator !== undefined && this.separator !== '')
      pattern = withSeparator(
        pattern,
        this.separator === 'auto'
          ? localeSeparator(this.formatLocale)
          : this.separator,
      );
    if (this.meridiemPosition === 'before' || this.meridiemPosition === 'after')
      pattern = withMeridiemPosition(pattern, this.meridiemPosition);
    return pattern;
  }

  private basePattern(): string {
    if (this.format !== undefined && this.format !== '') return this.format;
    const hour12 = this.hourCycle === 'h12';
    if (this.formatLocale !== undefined)
      return defaultPattern(this.mode, {
        locale: this.formatLocale,
        ...(this.hourCycle === undefined ? {} : { hourCycle: this.hourCycle }),
        showSeconds: this.withSeconds,
      });
    const time = `${hour12 ? 'hh' : 'HH'}:mm${this.withSeconds ? ':ss' : ''}${
      this.precision === 'millisecond' || this.showMilliseconds ? '.SSS' : ''
    }${hour12 ? ' a' : ''}`;
    switch (this.mode) {
      case 'date':
        return 'yyyy-MM-dd';
      case 'time':
        return time;
      case 'datetime':
        return `yyyy-MM-dd ${time}`;
      case 'month':
        return 'yyyy-MM';
      case 'quarter':
        return "yyyy-'Q'{q}";
      case 'year':
        return 'yyyy';
      case 'decade':
        return "yyyy's'";
      case 'week':
        return "YYYY-'W'ww";
    }
  }

  private wallOfMs(ms: number): number {
    return this.model ? this.model.toWall(ms) : ms;
  }

  private formatMs(ms: number | null): string {
    if (ms === null || !this.model) return '';
    const wall = this.wallOfMs(ms);
    let text = this.formatStyle
      ? styledText(
          wall,
          this.formatStyle,
          this.formatLocale,
          this.mode === 'datetime',
        )
      : this.patternText(wall);
    if (this.zoneDisplay)
      text += ` ${zoneText(ms, this.zoneDisplay, this.timeZone, this.formatLocale)}`;
    const custom = this.formatter?.(new Date(wall), {
      locale: this.formatLocale,
      format: this.effectiveFormat,
      target: 'input',
      defaultFormat: () => text,
    });
    return this.formatValue?.(new Date(wall), custom ?? text) ?? custom ?? text;
  }

  private patternText(wall: number): string {
    return this.digits(
      formatTokens(
        this.mode === 'decade' ? periodBounds('decade', wall).start : wall,
        this.effectiveFormat,
        this.formatOptions,
      ),
    );
  }

  private nowWall(): number {
    const instant = this.now?.() ?? Date.now();
    if (this.todayTimeZone) {
      try {
        return instantToWall(instant, this.todayTimeZone);
      } catch {
        /* unknown zone: fall back to the display zone */
      }
    }
    return this.model ? this.model.toWall(instant) : instant;
  }

  private selectedWall(): number | undefined {
    const ms = this.model?.displayMs;
    return ms === null || ms === undefined ? undefined : this.wallOfMs(ms);
  }

  /** Selects the period (month, quarter, week, …) that contains an instant, as a click would. */
  selectPeriod(instant: Date | number): boolean {
    const model = this.api('selectPeriod');
    const ms = instant instanceof Date ? instant.getTime() : instant;
    const target = representative(
      this.mode,
      model.toWall(ms),
      this.periodValue,
      this.periodOptions,
    );
    const changed = this.applyWall(target, 'selection');
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  getEffectiveFormat(): string {
    return this.effectiveFormat;
  }

  getActiveVariant(): 'desktop' | 'mobile' {
    return this.resolvedVariant;
  }

  /** The resolved variant: `auto` follows the viewport query. */
  get resolvedVariant(): 'desktop' | 'mobile' {
    if (this.variant === 'auto') return this.mobile ? 'mobile' : 'desktop';
    return this.variant;
  }

  private get native(): boolean {
    if (
      this.nativeFallback === 'auto' &&
      this.coarse &&
      this.selection !== 'range' &&
      this.selection !== 'multiple' &&
      !this.disabledDates?.length &&
      !this.disabledWeekdays?.length &&
      !this.isDateDisabled &&
      !this.presets?.length &&
      ['date', 'time', 'datetime'].includes(this.mode)
    )
      return true;
    return (
      this.resolvedVariant === 'mobile' &&
      this.useNativeOnMobile &&
      !this.multiple &&
      (this.mode === 'date' || this.mode === 'time' || this.mode === 'datetime')
    );
  }

  private syncForm(): void {
    const internals = this.internals;
    const model = this.model;
    if (!internals || !model) return;
    const range =
      this.selection === 'range' ? (this.rangeValue ?? EMPTY_RANGE) : undefined;
    const days = this.multiple ? this.getSelectedDates() : undefined;
    const empty = days ? !days.length : range ? !range.start : model.isEmpty;
    if (this.off || this.name === '' || (empty && this.emptySubmit === 'omit'))
      internals.setFormValue(null);
    else if (range && (this.startName || this.endName)) {
      const data = new FormData();
      data.append(this.startName ?? `${this.name}-start`, range.start ?? '');
      data.append(this.endName ?? `${this.name}-end`, range.end ?? '');
      internals.setFormValue(data);
    } else if (this.relativeValue) internals.setFormValue(this.relativeValue);
    else if (this.serializeForm)
      internals.setFormValue(
        this.serializeForm(days ?? range ?? (empty ? null : model.value)),
      );
    else if (empty) internals.setFormValue('');
    else if (days) {
      const chosen = this.sortOnSubmit === false ? days : [...days].sort();
      const sent = this.multiplePeriods
        ? chosen.map((key) => this.periodText(key))
        : chosen;
      if (this.multiSerialization === 'joined')
        internals.setFormValue(sent.join(this.multiSeparator ?? ','));
      else {
        const data = new FormData();
        for (const day of sent) data.append(this.name, day);
        internals.setFormValue(data);
      }
    } else if (range)
      internals.setFormValue(`${range.start}/${range.end ?? ''}`);
    else {
      const ms = model.ms ?? 0;
      const value = model.value;
      const text =
        this.submitFormat === 'epoch'
          ? String(ms)
          : this.submitFormat === 'date'
            ? formatWall(
                model.plain
                  ? ms
                  : instantToWall(ms, resolveZone(this.timeZone)),
                'date',
              )
            : this.submitFormat === 'iso'
              ? new Date(ms).toISOString()
              : value instanceof Date
                ? value.toISOString()
                : String(value);
      internals.setFormValue(text);
    }
    const v =
      range || days
        ? {
            valueMissing: false,
            badInput: false,
            rangeUnderflow: false,
            rangeOverflow: false,
            valid: true,
          }
        : model.validity;
    const problem = this.problem();
    const anchor = this.input ?? undefined;
    if (v.valid && !problem) internals.setValidity({});
    else if (v.valid && problem)
      internals.setValidity(
        problem.reason === 'required'
          ? { valueMissing: true }
          : problem.reason === 'bad-input'
            ? { badInput: true }
            : { customError: true },
        problem.message,
        anchor,
      );
    else {
      const reason = v.valueMissing
        ? 'required'
        : v.badInput
          ? 'bad-input'
          : 'out-of-range';
      internals.setValidity(
        {
          valueMissing: v.valueMissing,
          badInput: v.badInput,
          rangeUnderflow: v.rangeUnderflow,
          rangeOverflow: v.rangeOverflow,
        },
        this.errorMessages?.[reason] ??
          (v.valueMissing
            ? 'Please fill in this field.'
            : v.badInput
              ? 'Enter a valid date.'
              : 'The value is out of range.'),
        anchor,
      );
    }
    this.reportValidation();
  }

  /** The text the field would show for a date (UTC fields are the wall time). */
  formatDate(date: Date): string {
    return this.formatMs(date.getTime());
  }

  /** Parses text the way the input does; null when it is not understood. */
  parseDate(text: string): Date | null {
    const parsed = this.parseText(text);
    return parsed !== 'empty' && 'wall' in parsed
      ? new Date(parsed.wall)
      : null;
  }

  private previewText(): string {
    const text = this.editing?.trim();
    if (!text) return '';
    const parsed = this.parseText(text);
    if (parsed === 'empty') return '';
    if ('reason' in parsed) return 'Not a date yet';
    const how = this.parsedWith;
    const long = styledText(
      parsed.wall,
      'full',
      this.formatLocale,
      this.mode === 'datetime',
    );
    const swap = /^(\d{1,2})[/.-](\d{1,2})[/.-]/.exec(text);
    const unclear =
      swap && Number(swap[1]) <= 12 && Number(swap[2]) <= 12
        ? `, day and month could be swapped (read as ${how})`
        : '';
    return `${long}${unclear}`;
  }

  /** The pattern that matched the last typed or pasted text (`hook`, `iso`, or a pattern). */
  parsedWith: string | undefined;

  private parseText(
    text: string,
  ): { wall: number } | { reason: InvalidReason } | 'empty' {
    const typed = this.zones?.convertTyped(text) ?? { text, shift: undefined };
    const parsed = this.parseTextBase(typed.text);
    if (typed.shift && parsed !== 'empty' && 'wall' in parsed)
      return { wall: typed.shift(parsed.wall) };
    return parsed;
  }

  private parseTextBase(
    text: string,
  ): { wall: number } | { reason: InvalidReason } | 'empty' {
    const first = this.parseTextCore(text);
    const others = (this.parseSeparators ?? []).filter((x) => x !== '');
    if (others.length === 0 || first === 'empty' || 'wall' in first)
      return first;
    const own =
      this.separator === undefined || this.separator === ''
        ? ':'
        : this.separator === 'auto'
          ? localeSeparator(this.formatLocale)
          : this.separator;
    const pattern = new RegExp(
      others
        .sort((x, y) => y.length - x.length)
        .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('|'),
      'g',
    );
    const swapped = text.replace(pattern, own);
    return swapped === text ? first : this.parseTextCore(swapped);
  }

  private parseTextCore(
    text: string,
  ): { wall: number } | { reason: InvalidReason } | 'empty' {
    const clean =
      this.sanitizeInput === false
        ? text
        : text.replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g, '');
    let trimmed = this.parseAnyDigits
      ? fromAnyDigits(clean.trim())
      : fromDigits(clean.trim(), this.numberingSystem);
    if (trimmed === '') return 'empty';
    if (this.ambiguityMode === 'reject') {
      const m = /^(\d{1,2})[/.-](\d{1,2})[/.-]\d{2,4}$/.exec(trimmed);
      if (m && Number(m[1]) <= 12 && Number(m[2]) <= 12 && m[1] !== m[2])
        return { reason: 'unparseable' };
    }
    this.parsedWith = undefined;
    if (this.shorthand || this.shorthands) {
      const wall = shorthandWall(trimmed, this.nowWall(), this.shorthands);
      if (wall !== undefined) {
        this.parsedWith = 'shorthand';
        return { wall: this.mode === 'date' ? startOfDay(wall) : wall };
      }
    }
    if (this.zoneDisplay)
      trimmed = trimmed.replace(/\s+([+-]\d\d:\d\d|[A-Z]{2,5}([+-]\d+)?)$/, '');
    if (this.parser) {
      const out = this.parser(trimmed, {
        locale: this.formatLocale,
        format: this.effectiveFormat,
        defaultParse: (value) => {
          const saved = this.parser;
          this.parser = undefined;
          try {
            const r = this.parseTextBase(value);
            return typeof r === 'object' && 'wall' in r
              ? new Date(this.model ? this.model.toInstant(r.wall) : r.wall)
              : null;
          } finally {
            this.parser = saved;
          }
        },
      });
      if (out !== undefined) {
        const ms = out instanceof Date ? out.getTime() : out;
        if (ms === null || !Number.isFinite(ms))
          return { reason: 'unparseable' };
        this.parsedWith = 'hook';
        return {
          wall: representative(
            this.mode,
            this.model ? this.model.toWall(ms) : ms,
            this.periodValue,
            this.periodOptions,
          ),
        };
      }
    }
    if (this.parse) {
      const out = this.parse(trimmed, {
        mode: this.mode,
        format: this.effectiveFormat,
        ...(this.locale === undefined ? {} : { locale: this.formatLocale }),
      });
      if (out !== undefined && out !== null) {
        const ms = out instanceof Date ? out.getTime() : out;
        if (Number.isFinite(ms)) {
          this.parsedWith = 'hook';
          const wall = this.model ? this.model.toWall(ms) : ms;
          return {
            wall: representative(
              this.mode,
              wall,
              this.periodValue,
              this.periodOptions,
            ),
          };
        }
      }
    }
    let parts: ParsedParts | undefined;
    for (const pattern of [
      this.effectiveFormat,
      ...(this.parseFormats ?? []),
      ...this.localePatterns(),
    ]) {
      parts = parseTokens(trimmed, pattern, this.formatOptions);
      if (parts !== undefined) {
        this.parsedWith = pattern;
        break;
      }
    }
    if (parts === undefined && !this.strictFormat) {
      parts = isoParts(trimmed);
      if (parts !== undefined) this.parsedWith = 'iso';
    }
    if (parts === undefined && this.lenient && this.mode === 'date') {
      parts = looseDate(trimmed, this.effectiveFormat, this.formatLocale);
      if (parts !== undefined) this.parsedWith = 'lenient';
    }
    if (parts === undefined && this.partialDateCompletion) {
      const reference = this.referenceDate;
      parts =
        this.mode === 'date'
          ? completeDate(
              trimmed,
              this.effectiveFormat,
              reference === undefined ? this.nowWall() : Number(reference),
            )
          : undefined;
      if (parts !== undefined) this.parsedWith = 'partial';
    }
    if (parts === undefined) return { reason: 'unparseable' };
    const wall = this.wallFromParts(parts);
    if (wall === 'bad') return { reason: 'unparseable' };
    return wall === undefined ? { reason: 'impossible-date' } : { wall };
  }

  /** With the default ISO format, the reader's own date order is accepted too. */
  private localePatterns(): string[] {
    if (
      this.mode !== 'date' ||
      this.strictFormat ||
      this.format ||
      this.formatLocale
    )
      return [];
    const short = defaultPattern('date', { locale: this.i18n.locale });
    return [short.replace(/y+/, 'yyyy')];
  }

  /** Wall time for parsed parts under the current mode; `bad` when needed parts are missing. */
  private wallFromParts(p: ParsedParts): number | undefined | 'bad' {
    const popts = this.periodOptions;
    switch (this.mode) {
      case 'date': {
        if (
          p.year === undefined ||
          p.month === undefined ||
          p.day === undefined
        )
          return 'bad';
        if (p.hour !== undefined) return 'bad';
        return partsToWall({ year: p.year, month: p.month, day: p.day });
      }
      case 'datetime': {
        if (
          p.year === undefined ||
          p.month === undefined ||
          p.day === undefined ||
          p.hour === undefined
        )
          return 'bad';
        return partsToWall({ ...p, minute: p.minute ?? 0 });
      }
      case 'time':
        if (p.hour === undefined || p.year !== undefined) return 'bad';
        return partsToWall({
          year: 1970,
          month: 1,
          day: 1,
          hour: p.hour,
          minute: p.minute ?? 0,
          second: p.second ?? 0,
          millisecond: p.millisecond ?? 0,
        });
      case 'month': {
        if (p.year === undefined || p.month === undefined) return 'bad';
        const wall = partsToWall({ year: p.year, month: p.month, day: 1 });
        return wall === undefined
          ? undefined
          : representative('month', wall, this.periodValue, popts);
      }
      case 'quarter': {
        if (p.year === undefined) return 'bad';
        let month = p.month;
        if (month === undefined && p.quarter !== undefined) {
          const m0 = this.fiscalYearStartMonth - 1 + (p.quarter - 1) * 3;
          month = (m0 % 12) + 1;
          const wall = partsToWall({
            year: p.year + Math.floor(m0 / 12),
            month,
            day: 1,
          });
          return wall === undefined
            ? undefined
            : representative('quarter', wall, this.periodValue, popts);
        }
        if (month === undefined) return 'bad';
        const wall = partsToWall({ year: p.year, month, day: 1 });
        return wall === undefined
          ? undefined
          : representative('quarter', wall, this.periodValue, popts);
      }
      case 'year':
      case 'decade': {
        if (p.year === undefined) return 'bad';
        const wall = partsToWall({ year: p.year, month: 1, day: 1 });
        return wall === undefined
          ? undefined
          : representative(this.mode, wall, this.periodValue, popts);
      }
      case 'week': {
        let wall: number | undefined;
        if (p.weekYear !== undefined && p.week !== undefined) {
          if (p.week < 1 || p.week > 53) return undefined;
          wall = weekStartOf(p.weekYear, p.week, this.system());
        } else if (
          p.year !== undefined &&
          p.month !== undefined &&
          p.day !== undefined
        )
          wall = partsToWall({ year: p.year, month: p.month, day: p.day });
        else return 'bad';
        return wall === undefined
          ? undefined
          : representative('week', wall, this.periodValue, popts);
      }
    }
  }

  /** Stores a wall time as the value, the way a selection or typed entry does. */
  private applyWall(
    wall: number,
    source: DateTimeChangeSource,
    text?: string,
  ): boolean {
    const model = this.api('input');
    if (this.clampDisabled) {
      const next = this.allowedWall(wall);
      if (next !== wall) this.emit('clamped', { from: wall, to: next });
      wall = next;
    }
    const p = wallParts(wall);
    if (this.mode === 'date')
      return model.selectDate(
        { year: p.year, month: p.month, day: p.day },
        source,
      );
    const ms =
      this.mode === 'time'
        ? model.completeParts({
            hour: p.hour,
            minute: p.minute,
            second: p.second,
            millisecond: p.millisecond,
          })
        : model.completeParts(p);
    if (ms === undefined) return false;
    return model.input(ms, text === undefined ? { source } : { source, text });
  }

  private triggers(): readonly string[] | undefined {
    return this.commitTriggers;
  }

  /** Applies typed or pasted text. Returns true when it became (or cleared) the value. */
  private applyText(
    text: string,
    source: DateTimeChangeSource,
    final: boolean,
  ): boolean {
    const model = this.api('input');
    const parsed = this.parseText(text);
    if (parsed === 'empty') {
      if (final || model.ms !== null) model.input(null, { source, text });
      return true;
    }
    if ('reason' in parsed) {
      if (final) {
        model.inputInvalid(text, parsed.reason);
        this.emit('parse-error', { text, reason: parsed.reason });
        this.say('error', { text });
      }
      return false;
    }
    this.applyWall(parsed.wall, source, text);
    if (this.parsedWith !== undefined)
      this.emit('parsed', { text, format: this.parsedWith });
    return true;
  }

  /** Inserts text the way a paste does; false when it was rejected. */
  pasteText(text: string): boolean {
    if (this.locked || !this.model || this.pasteMode === 'disabled') {
      this.emit('paste-rejected', { text, reason: 'disabled' });
      return false;
    }
    const parsed = this.parseText(text);
    if (parsed === 'empty' || 'reason' in parsed) {
      this.emit('paste-rejected', {
        text,
        reason: parsed === 'empty' ? 'empty' : parsed.reason,
      });
      this.say('error', { text });
      return false;
    }
    this.applyWall(parsed.wall, 'typing', text);
    this.model.commit();
    this.emit('paste', { text, format: this.parsedWith });
    this.editing = undefined;
    this.syncEditor();
    this.refresh();
    return true;
  }

  private readonly onPaste = (event: ClipboardEvent): void => {
    if (this.pasteMode === 'insert' && this.inputMode !== 'segments') return;
    event.preventDefault();
    const text = event.clipboardData?.getData('text') ?? '';
    if (this.pasteMode === 'insert') {
      for (const c of text) this.typeSegmentChar(c);
      return;
    }
    if (this.segmented && this.pasteFragment(text)) return;
    this.pasteText(text);
  };

  /** Spreads a partial paste such as 2025 or 03/2025 over the segments from the focused one. */
  private pasteFragment(text: string): boolean {
    const e = this.ensureEditor();
    if (!e || this.locked || !/^\d[\d\s/.\-]*$/.test(text.trim())) return false;
    const parsed = this.parseText(text);
    if (parsed !== 'empty' && !('reason' in parsed)) return false;
    const order = e.segments
      .map((s) => s.kind)
      .filter(
        (k): k is 'year' | 'month' | 'day' =>
          k === 'year' || k === 'month' || k === 'day',
      );
    const focused = e.segments[e.active]?.kind;
    const from = Math.max(
      0,
      order.indexOf(focused as 'year' | 'month' | 'day'),
    );
    const values = distributeFragment(text, order, from);
    const kinds = order.filter((k) => values[k] !== undefined);
    if (!kinds.length) return false;
    for (const kind of kinds) {
      e.focusKind(kind);
      const digits = String(values[kind]).padStart(
        kind === 'year' ? 4 : 2,
        '0',
      );
      for (const c of digits) this.typeSegmentChar(c);
    }
    this.emit('paste', { text, fragment: kinds });
    return true;
  }

  // ---- announcements ----------------------------------------------------------------------

  private say(
    kind: 'segment' | 'commit' | 'error' | 'cleared' | 'reverted',
    context: Record<string, string> = {},
  ): void {
    if (!this.announce) return;
    const defaults: Record<string, string> = {
      segment: this.announceVerbosity === 'full' ? '{name} {value}' : '{value}',
      commit:
        this.announceVerbosity === 'full' ? 'Value set to {text}' : '{text}',
      error: 'Invalid date: {text}',
      cleared: 'Value cleared',
      reverted: 'Edits reverted',
    };
    const template = this.announcementMessages?.[kind] ?? defaults[kind] ?? '';
    const wall = this.selectedWall();
    const parts = wall === undefined ? undefined : wallParts(wall);
    const periods = dayPeriods(
      this.formatLocale,
      this.meridiemLabelsValid()
        ? (this.dayPeriodLabels ?? this.meridiemLabels)
        : undefined,
    );
    const known: Record<string, string> = {
      time: context.text ?? '',
      ...(parts
        ? {
            hour: this.digits(String(parts.hour)),
            minute: this.digits(String(parts.minute).padStart(2, '0')),
            meridiem: parts.hour < 12 ? periods.am : periods.pm,
          }
        : {}),
      ...context,
    };
    const message = template.replace(
      /\{(\w+)\}/g,
      (_, key: string) => known[key] ?? '',
    );
    // A listener may cancel the event to keep the message out of the live region.
    if (!this.emit('announce', { kind, message }, { cancelable: true })) return;
    this.live = message;
  }

  // ---- segments -----------------------------------------------------------------------------

  private editor: SegmentEditor | undefined;
  private editorPattern = '';
  private segDirty = false;

  private get segmented(): boolean {
    return this.inputMode === 'segments' && !this.native;
  }

  private ensureEditor(): SegmentEditor | undefined {
    if (!this.segmented) return undefined;
    const options = {
      ...(this.locale === undefined ? {} : { locale: this.formatLocale }),
      autoAdvance: this.autoAdvance,
      ...(this.meridiemLabelsValid()
        ? { meridiemLabels: this.dayPeriodLabels ?? this.meridiemLabels }
        : {}),
      ...(this.meridiemParseAliases
        ? { meridiemAliases: this.meridiemParseAliases }
        : {}),
      segmentWrap: this.segmentWrap,
      minuteStep: this.stepMinutes ?? 1,
      secondStep: this.secondStep,
      ...(this.pageStep === undefined ? {} : { pageStep: this.pageStep }),
      expandYear: (yy: number) =>
        parseTokens(String(yy).padStart(2, '0'), 'yy', {
          twoDigitYear: this.twoDigitYearOptions,
        })?.year,
      bounds: this.wallBounds(),
      reference: () => this.selectedWall() ?? this.nowWall(),
    };
    if (!this.editor || this.editorPattern !== this.effectiveFormat) {
      this.editorPattern = this.effectiveFormat;
      this.editor = new SegmentEditor(this.effectiveFormat, options);
      this.segDirty = false;
      this.syncEditor();
    } else this.editor.configure(options);
    return this.editor;
  }

  private wallBounds(): { min?: number; max?: number } {
    const limits = this.model?.limits ?? {};
    return {
      ...(limits.min === undefined || !this.model
        ? {}
        : { min: this.model.toWall(limits.min) }),
      ...(limits.max === undefined || !this.model
        ? {}
        : { max: this.model.toWall(limits.max) }),
    };
  }

  /** Reloads the segments from the committed value (drops a partial entry). */
  private syncEditor(): void {
    if (!this.editor) return;
    const active = this.editor.active;
    this.editor.load(this.selectedWall() ?? null);
    this.editor.active = active;
    this.segDirty = false;
  }

  /** The current partial entry, e.g. `{ month: 3, day: 14, year: null }`. */
  get partialState(): Record<string, number | null> {
    return this.ensureEditor()?.partial() ?? {};
  }

  get isComplete(): boolean {
    return this.ensureEditor()?.complete ?? this.model?.ms !== null;
  }

  /** The kind of the focused segment, e.g. `month`. */
  get activeSegment(): string | undefined {
    const e = this.editor;
    return e?.activeSegment?.kind;
  }

  /** Focuses a segment by kind. */
  /** Moves the grid cursor and focus to a day (ISO string or Date). */
  focusDate(date: Date | number | string): boolean {
    const ms =
      typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? new Date(`${date}T00:00:00`).getTime()
        : date instanceof Date
          ? date.getTime()
          : new Date(date).getTime();
    if (!Number.isFinite(ms) || !this.model) return false;
    this.cursor = this.clampWall(startOfDay(this.model.toWall(ms)));
    this.pendingFocus = true;
    this.requestUpdate();
    return true;
  }

  /** The ISO day the grid cursor is on. */
  getFocusedDate(): string {
    return isoDay(this.cursor);
  }

  /** Runs a keyboard action by key name on the grid, as if the key were pressed. */
  executeKeyAction(
    key: string,
    modifiers: { shift?: boolean; ctrl?: boolean; alt?: boolean } = {},
  ): boolean {
    const cell = this.renderRoot.querySelector<HTMLElement>('[data-cell]');
    if (!cell) return false;
    const event = new KeyboardEvent('keydown', {
      key,
      shiftKey: !!modifiers.shift,
      ctrlKey: !!modifiers.ctrl,
      altKey: !!modifiers.alt,
      bubbles: true,
      cancelable: true,
      composed: true,
    });
    cell.dispatchEvent(event);
    return event.defaultPrevented;
  }

  focusSegment(kind: SegmentKind): boolean {
    const e = this.ensureEditor();
    if (!e || !e.focusKind(kind)) return false;
    this.segTick++;
    this.pendingSegmentFocus = true;
    return true;
  }

  private pendingSegmentFocus = false;

  /** Spoken form of a segment: `9 AM`, `30 minutes`, or `Empty`. */
  private spokenSegment(
    kind: SegmentKind | undefined,
    value: number | undefined,
    text: string,
    segments: readonly { kind?: SegmentKind | undefined }[],
    textAt: (index: number) => string,
  ): string {
    if (value === undefined && kind !== undefined)
      return this.ui('emptySegment', 'Empty');
    const fill = (key: string, fallback: string, n: string): string => {
      const template = this.ui(key, fallback, { n });
      return template.replace('{n}', n);
    };
    const amount = String(Number.parseInt(text, 10));
    if (kind === 'hour') {
      const at = segments.findIndex((x) => x.kind === 'period');
      return at >= 0
        ? `${amount} ${textAt(at)}`
        : fill('hoursSpoken', '{n} hours', amount);
    }
    if (kind === 'minute') return fill('minutesSpoken', '{n} minutes', amount);
    if (kind === 'second') return fill('secondsSpoken', '{n} seconds', amount);
    return text;
  }

  private segmentName(kind: SegmentKind | undefined): string {
    const names: Record<string, string> = {
      year: 'Year',
      month: 'Month',
      monthName: 'Month',
      day: 'Day',
      hour: 'Hour',
      minute: 'Minute',
      second: 'Second',
      millisecond: 'Millisecond',
      period: 'AM/PM',
      quarter: 'Quarter',
      week: 'Week',
      weekYear: 'Week year',
    };
    return kind ? (names[kind] ?? kind) : '';
  }

  /** After a segment edit: apply a complete entry, report a partial one. */
  private afterSegmentEdit(source: DateTimeChangeSource): void {
    const e = this.editor;
    const model = this.model;
    if (!e || !model) return;
    this.segDirty = true;
    const text = e.text();
    this.emit('input-change', { text });
    this.emit('partial-change', { partial: e.partial(), complete: e.complete });
    if (e.empty && model.ms !== null) {
      model.input(null, { source, text: '' });
    } else if (e.complete) {
      const wall = this.wallFromParts(e.parts());
      if (wall !== 'bad' && wall !== undefined) {
        this.applyWall(wall, source, text);
        const t = this.triggers();
        if (t === undefined || t.includes('complete')) model.commit();
      } else model.inputInvalid(text, 'impossible-date');
    }
    this.refresh();
    this.segTick++;
  }

  private typeSegmentChar(char: string): void {
    const e = this.ensureEditor();
    if (!e || this.locked || !this.inputEditable || !this.allowTyping) return;
    const before = e.active;
    const out = e.type(char);
    if (out.advanced || e.active !== before) this.pendingSegmentFocus = true;
    if (out.changed) {
      const kind = e.segments[before]?.kind;
      this.emit('segment-change', { segment: kind, partial: e.partial() });
      this.say('segment', {
        name: this.segmentName(kind),
        value: e.segmentText(before),
      });
      this.afterSegmentEdit('typing');
    } else this.segTick++;
  }

  private readonly selectSegmentText = (event: FocusEvent): void => {
    const node = event.currentTarget as HTMLElement;
    const range = node.ownerDocument.createRange();
    range.selectNodeContents(node);
    const selection = node.ownerDocument.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  private readonly onSegmentKey = (event: KeyboardEvent): void => {
    const e = this.ensureEditor();
    if (!e || this.off) return;
    const index = Number((event.currentTarget as HTMLElement).dataset['index']);
    if (!Number.isNaN(index) && e.active !== index) e.focus(index);
    const key = event.key;
    const stop = (): void => event.preventDefault();
    if (event.altKey && key === 'ArrowDown' && this.openOnKey) {
      stop();
      this.show();
      return;
    }
    if (key === 'Tab') {
      if (this.tabNavigatesSegments && e.move(event.shiftKey ? -1 : 1)) {
        stop();
        this.pendingSegmentFocus = true;
        this.segTick++;
      }
      return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const visual = this.segmentNavigation !== 'logical';
      const forward = visual
        ? (key === 'ArrowRight') !== this.rtlSign() < 0
        : key === 'ArrowRight';
      stop();
      if (e.move(forward ? 1 : -1)) this.pendingSegmentFocus = true;
      this.segTick++;
      return;
    }
    if (
      key === 'ArrowUp' ||
      key === 'ArrowDown' ||
      key === 'PageUp' ||
      key === 'PageDown'
    ) {
      stop();
      if (this.locked) return;
      const page = key.startsWith('Page');
      const up = key === 'ArrowUp' || key === 'PageUp';
      const kind = e.segments[e.active]?.kind;
      if (e.step(up ? 1 : -1, page)) {
        this.emit('segment-change', { segment: kind, partial: e.partial() });
        this.say('segment', {
          name: this.segmentName(kind),
          value: e.segmentText(e.active),
        });
        this.afterSegmentEdit('selection');
      } else this.segTick++;
      return;
    }
    if (key === 'Backspace' || key === 'Delete') {
      stop();
      if (this.locked) return;
      if (
        key === 'Backspace' &&
        event.ctrlKey &&
        this.clearAllShortcut === 'ctrl-backspace'
      ) {
        e.clearAll();
        this.pendingSegmentFocus = true;
        this.afterSegmentEdit('typing');
        return;
      }
      const kind = e.segments[e.active]?.kind;
      const result = e.backspace();
      if (result === 'cleared') {
        this.emit('segment-change', { segment: kind, partial: e.partial() });
        this.afterSegmentEdit('typing');
      } else if (result === 'moved') {
        this.pendingSegmentFocus = true;
        this.segTick++;
      }
      return;
    }
    if (key === 'Enter') {
      stop();
      this.commitSegments();
      return;
    }
    if (key === 'Escape') {
      if (this.escapeReverts && this.segDirty) {
        stop();
        this.revertEdits();
      }
      return;
    }
    if (key.length === 1 && !event.ctrlKey && !event.metaKey) {
      stop();
      if (/\d|\p{L}/u.test(key) || !this.separatorAdvances)
        this.typeSegmentChar(key);
      else if (this.separatorAdvances) this.typeSegmentChar(key);
    }
  };

  private commitSegments(): void {
    const model = this.model;
    const e = this.editor;
    if (!model || !e) return;
    const minute = e.partial()['minute'];
    if (
      this.snapTypedToStep === 'reject' &&
      this.minuteStep &&
      typeof minute === 'number' &&
      snapToStep(minute, this.minuteStep, 'reject') === undefined
    ) {
      this.emit('parse-error', { text: e.text(), reason: 'off-step' });
      this.say('error', { text: e.text() });
      this.refresh();
      return;
    }
    const t = this.triggers();
    if (t === undefined || t.includes('enter')) {
      if (model.commit())
        this.say('commit', { text: this.formatMs(model.displayMs) });
    }
    this.refresh();
  }

  private readonly onSegmentBlur = (event: FocusEvent): void => {
    const group = event.currentTarget as HTMLElement | null;
    const next = event.relatedTarget as Node | null;
    if (group && next && group.contains(next)) return;
    this.handleBlur();
  };

  private revertEdits(): void {
    const model = this.model;
    if (!model) return;
    model.revert();
    this.editing = undefined;
    this.syncEditor();
    this.emit('reverted', { value: model.getValue() });
    this.say('reverted');
    this.refresh();
  }

  private handleBlur(): void {
    const model = this.model;
    if (this.locked || !model) return;
    const t = this.triggers();
    const text = this.segmented ? this.editor?.text() : this.editing;
    if (
      this.segmented &&
      this.editor &&
      this.segDirty &&
      !this.editor.complete
    ) {
      if (this.editor.empty) {
        model.input(null, { source: 'typing', text: '' });
      } else if (this.allowPartialOnBlur) {
        this.refresh();
        return;
      } else this.invalidBlur(text ?? '');
    } else if (!this.segmented && text !== undefined) {
      const ok = this.applyText(text, 'typing', true);
      if (!ok) this.invalidBlur(text);
    }
    if (t === undefined || t.includes('blur')) {
      if (model.commit())
        this.say('commit', { text: this.formatMs(model.displayMs) });
    }
    this.editing = undefined;
    if (model.invalid === undefined || this.invalidOnBlur !== 'keep')
      this.syncEditor();
    this.refresh();
  }

  private invalidBlur(text: string): void {
    const model = this.model;
    if (!model) return;
    if (this.invalidOnBlur === 'revert') {
      model.revert();
      this.editing = undefined;
      this.emit('reverted', { value: model.getValue() });
    } else if (this.invalidOnBlur === 'clear') {
      model.clear();
      this.editing = undefined;
      this.say('cleared');
    } else if (this.segmented) {
      model.inputInvalid(text, 'unparseable');
      this.emit('parse-error', { text, reason: 'unparseable' });
      this.say('error', { text });
    }
  }

  private readonly onInput = (event: Event): void => {
    if (this.locked || !this.model || !this.inputEditable || !this.allowTyping)
      return;
    const field = event.target as HTMLInputElement;
    // Half-composed IME text is not a date yet.
    if ((event as InputEvent).isComposing) return;
    const deleting = (event as InputEvent).inputType?.startsWith('delete');
    if (this.mask && !deleting && this.selection !== 'range')
      field.value = maskDate(field.value, this.effectiveFormat);
    const text = field.value;
    this.editing = text;
    this.emit('input-change', { text });
    const ok = this.applyText(text, 'typing', false);
    const t = this.triggers();
    if (ok && t?.includes('complete') && this.parseText(text) !== 'empty')
      this.model.commit();
    this.refresh();
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    const model = this.model;
    if (this.off || !model) return;
    if (this.editorMode && this.open) {
      if (event.key === 'Tab' && this.commitOnTab !== false) this.onConfirm();
      else if (event.key === 'Enter') {
        event.preventDefault();
        this.onConfirm();
        return;
      } else if (event.key === 'Escape') {
        event.preventDefault();
        if (this.escapeAction === 'commit') this.onConfirm();
        else this.onCancel();
        return;
      }
    }
    if (
      this.selection === 'range' &&
      !this.locked &&
      (event.ctrlKey || event.metaKey)
    ) {
      const k = event.key.toLowerCase();
      const done =
        k === 'z'
          ? event.shiftKey
            ? this.redo()
            : this.undo()
          : k === 'y' && this.redo();
      if (done || k === 'z' || k === 'y') {
        event.preventDefault();
        return;
      }
    }
    const editable = !this.locked && this.inputEditable && this.allowTyping;
    const opens =
      !this.readonly &&
      this.display === 'popup' &&
      this.openOnKey &&
      (event.key === 'ArrowDown' && event.altKey
        ? true
        : !editable && (event.key === 'Enter' || event.key === ' '));
    if (opens) {
      event.preventDefault();
      this.pendingFocus = true;
      this.show();
      return;
    }
    if (this.locked || !editable || this.multiple) return;
    if (this.selection === 'range') {
      const pending = this.rangeValue?.start && !this.rangeValue.end;
      if (event.key === 'Escape' && pending) this.clearRange();
      if (event.key === 'Enter' && this.editing !== undefined)
        this.commitRangeText(this.editing);
      return;
    }
    if (event.key === 'Enter') {
      const text = this.editing;
      if (text !== undefined && !this.applyText(text, 'typing', true))
        this.invalidBlur(text);
      const t = this.triggers();
      if (t === undefined || t.includes('enter')) {
        if (model.commit())
          this.say('commit', { text: this.formatMs(model.displayMs) });
      }
      this.editing = undefined;
      this.refresh();
    } else if (event.key === 'Escape' && this.escapeReverts) {
      this.revertEdits();
    }
  };

  private readonly onBlur = (): void => {
    if (this.multiple) return;
    if (this.selection === 'range') {
      if (this.editing !== undefined) this.commitRangeText(this.editing);
      return;
    }
    this.handleBlur();
  };

  private readonly onLabelClick = (): void => {
    if (this.segmented)
      this.renderRoot.querySelector<HTMLElement>('[part=segment]')?.focus();
  };

  private readonly onInputFocus = (event: FocusEvent): void => {
    // Focus coming back from the panel or the buttons must not reopen it.
    const from = event.relatedTarget as Node | null;
    if (from && this.renderRoot.contains(from)) return;
    if (this.openOnFocus && !this.readonly && !this.off) this.show();
  };

  private readonly onInputClick = (): void => {
    if (
      (this.openOnInputClick || this.pickerOnly) &&
      !this.readonly &&
      !this.off
    )
      this.show();
  };

  private readonly onClear = (): void => {
    this.markDirty();
    if (this.selection === 'range') {
      this.editing = undefined;
      this.applyRange(EMPTY_RANGE);
    }
    if (this.multiple) this.writeDates([], 'api');
    this.clear();
    this.emit('cleared', {});
    this.say('cleared');
    if (this.segmented) {
      this.syncEditor();
      this.pendingSegmentFocus = true;
    } else this.input?.focus();
  };

  private readonly onNativeChange = (event: Event): void => {
    if (this.locked || !this.model) return;
    const raw = (event.target as HTMLInputElement).value.replace('T', ' ');
    if (raw === '') {
      this.model.input(null, { source: 'typing', text: '' });
    } else {
      const parts = isoParts(raw);
      const wall = parts === undefined ? 'bad' : this.wallFromParts(parts);
      if (wall === 'bad' || wall === undefined)
        this.model.inputInvalid(raw, 'unparseable');
      else this.applyWall(wall, 'typing', raw);
    }
    this.model.commit();
    this.refresh();
  };

  // ---- panel ------------------------------------------------------------------------------

  /** The view currently shown by the panel. */
  get currentView(): ViewName {
    return this.view;
  }

  /** Moves the panel to a view (clamped to minView..maxView). */
  setView(view: ViewName): boolean {
    const views = resolveViews(this.mode, this.viewConfig());
    const ladder = viewLadder(this.mode);
    if (
      !ladder.includes(view) ||
      ladder.indexOf(view) < ladder.indexOf(views.minView) ||
      ladder.indexOf(view) > ladder.indexOf(views.maxView)
    )
      return false;
    this.changeView(view, 'api');
    return true;
  }

  private changeView(view: ViewName, reason: string): void {
    if (view === this.view) return;
    const previous = this.view;
    this.view = view;
    this.emit('view-change', { view, previousView: previous, reason });
  }

  private unitMode(view: ViewName): PickerMode {
    return view === 'day' ? 'date' : view;
  }

  private sameUnit(view: ViewName, a: number, b: number): boolean {
    const unit =
      this.mode === 'week' && view === 'day' ? 'week' : this.unitMode(view);
    return (
      periodBounds(unit, a, this.periodOptions).start ===
      periodBounds(unit, b, this.periodOptions).start
    );
  }

  private blocked(start: number, end: number): boolean {
    const model = this.model;
    if (!model) return false;
    const { min, max } = model.limits;
    return (
      (min !== undefined && end < model.toWall(min)) ||
      (max !== undefined && start > model.toWall(max)) ||
      (end - start > DAY_MS && spanBlocked(start, end, this.rules()))
    );
  }

  /** The years shown by the year view: 12 cells padded around a decade, or `yearsPerPage` plain cells. */
  private yearPage(year: number): {
    start: number;
    count: number;
    padded: boolean;
    first: number;
    last: number;
  } {
    const n = Math.max(1, Math.floor(this.yearsPerPage));
    if (n === 12) {
      const d = Math.floor(year / 10) * 10;
      return { start: d - 1, count: 12, padded: true, first: d, last: d + 9 };
    }
    const start = Math.floor(year / n) * n;
    return {
      start,
      count: n,
      padded: false,
      first: start,
      last: start + n - 1,
    };
  }

  /** Keeps a date inside min and max, so the grid's tab stop is never disabled. */
  private clampWall(wall: number): number {
    const model = this.model;
    if (!model) return wall;
    const { min, max } = model.limits;
    if (min !== undefined && wall < startOfDay(model.toWall(min)))
      return startOfDay(model.toWall(min));
    if (max !== undefined && wall > startOfDay(model.toWall(max)))
      return startOfDay(model.toWall(max));
    return wall;
  }

  private shiftCursor(amount: number): void {
    const unit = this.view === 'day' ? 'month' : 'year';
    const years =
      this.view === 'year'
        ? this.yearPage(wallParts(this.cursor).year).last -
          this.yearPage(wallParts(this.cursor).year).first +
          1
        : this.view === 'decade'
          ? 100
          : 1;
    this.cursor = addUnits(
      this.cursor,
      this.view === 'day' ? amount : amount * years,
      unit,
    );
    if (this.view === 'day') {
      const month = periodBounds('month', this.cursor, this.periodOptions);
      if (!this.blocked(month.start, month.end))
        this.cursor = this.clampWall(this.cursor);
    }
  }

  private readonly onGridKey = (event: KeyboardEvent): void => {
    if (
      event.key === 'Escape' &&
      this.escapeBehavior === 'layered' &&
      this.selection === 'range' &&
      this.rangeValue?.start &&
      !this.rangeValue.end
    ) {
      event.preventDefault();
      event.stopPropagation();
      this.clearRange();
      this.emit('range-cancel', {});
      return;
    }
    const view = this.view;
    const move = (n: number, unit: 'day' | 'month' | 'year'): void => {
      event.preventDefault();
      this.cursor = this.clampWall(addUnits(this.cursor, n, unit));
      this.pendingFocus = true;
      if (this.showKeyboardPreview !== false)
        this.previewRange(this.view, this.cursor);
      this.emit('focused-date-change', { date: isoDay(this.cursor) });
    };
    const step: Record<
      ViewName,
      [
        number,
        'day' | 'month' | 'year',
        number,
        'day' | 'month' | 'year',
        number,
        'month' | 'year',
      ]
    > = {
      day: [1, 'day', 7, 'day', 1, 'month'],
      month: [1, 'month', 3, 'month', 1, 'year'],
      quarter: [3, 'month', 6, 'month', 1, 'year'],
      year: [1, 'year', 4, 'year', 10, 'year'],
      decade: [10, 'year', 40, 'year', 100, 'year'],
    };
    const [h, hu, v, vu, page, pu] = step[view];
    if (
      this.selection === 'range' &&
      view === 'day' &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
    ) {
      const here = this.periodOfDay(isoDay(this.cursor));
      if (here) {
        const forward = (event.key === 'ArrowRight') === this.rtlSign() > 0;
        const next = this.periodOfDay(
          forward ? addIsoDays(here.end, 1) : addIsoDays(here.start, -1),
        );
        if (next) {
          event.preventDefault();
          this.cursor = this.clampWall(dayWall(next.start) ?? this.cursor);
          this.pendingFocus = true;
          return;
        }
      }
    }
    if (
      this.skipDisabledOnArrow &&
      view === 'day' &&
      !event.shiftKey &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
    ) {
      const dir = (event.key === 'ArrowRight' ? 1 : -1) * this.rtlSign();
      let wall = this.cursor;
      for (let i = 0; i < 366; i++) {
        wall = addUnits(wall, dir, 'day');
        if (!dayProblem(wall, this.rules())) {
          event.preventDefault();
          this.cursor = this.clampWall(wall);
          this.pendingFocus = true;
          return;
        }
      }
    }
    if (this.shiftExtend && this.selection === 'range' && view === 'day') {
      const delta = (
        { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<
          string,
          number
        >
      )[event.key];
      if (!event.shiftKey || delta === undefined) this.shiftAnchor = undefined;
      else if (!this.locked) {
        event.preventDefault();
        const sign = ['ArrowLeft', 'ArrowRight'].includes(event.key)
          ? this.rtlSign()
          : 1;
        if (
          !this.shiftAnchor &&
          this.shiftExtendMode === 'active-endpoint' &&
          this.rangeValue?.start &&
          this.rangeValue.end
        ) {
          const at = isoDay(this.cursor);
          const other =
            at === this.rangeValue.start
              ? this.rangeValue.end
              : at === this.rangeValue.end
                ? this.rangeValue.start
                : undefined;
          if (other) this.shiftAnchor = dayWall(other) ?? undefined;
        }
        this.shiftAnchor ??= this.cursor;
        this.cursor = this.clampWall(
          addUnits(this.cursor, delta * sign, 'day'),
        );
        this.pendingFocus = true;
        const range = rangeFromWalls(this.shiftAnchor, this.cursor);
        if (!rangeViolation(range, this.rangeRules())) this.applyRange(range);
        else this.requestUpdate();
        return;
      }
    }
    const command = commandFor(event, this.keyBindings);
    if (this.modifierKey(command, event)) return;
    if (!command) {
      if (
        this.typeToJump &&
        view === 'day' &&
        /^[\p{L}\d]$/u.test(event.key) &&
        !event.ctrlKey &&
        !event.metaKey
      ) {
        event.preventDefault();
        this.jumpTo(event.key);
      }
      return;
    }
    if (
      !this.emit(
        'keyboard-command',
        { command, date: isoDay(this.cursor), view },
        { cancelable: true },
      )
    ) {
      event.preventDefault();
      return;
    }
    switch (command) {
      case 'previousDay':
        move(this.rtlSign() * -h, hu);
        break;
      case 'nextDay':
        move(this.rtlSign() * h, hu);
        break;
      case 'previousWeek':
        move(-v, vu);
        break;
      case 'nextWeek':
        move(v, vu);
        break;
      case 'previousMonth':
        move(-page, pu);
        break;
      case 'nextMonth':
        move(page, pu);
        break;
      case 'previousYear':
        move(view === 'day' ? -1 : -page, view === 'day' ? 'year' : pu);
        break;
      case 'nextYear':
        move(view === 'day' ? 1 : page, view === 'day' ? 'year' : pu);
        break;
      case 'weekStart':
      case 'weekEnd':
      case 'monthStart':
      case 'monthEnd': {
        if (view !== 'day') return;
        event.preventDefault();
        const bounds = periodBounds(
          command.startsWith('week') ? 'week' : 'month',
          this.cursor,
          this.periodOptions,
        );
        this.cursor = this.clampWall(
          command.endsWith('Start')
            ? bounds.start
            : command === 'weekEnd'
              ? bounds.start + 6 * DAY_MS
              : startOfDay(bounds.end),
        );
        this.pendingFocus = true;
        break;
      }
      case 'select': {
        const cell = (
          event.composedPath()[0] as HTMLElement
        ).closest<HTMLElement>('[data-cell]');
        if (!cell) return;
        event.preventDefault();
        cell.click();
        return;
      }
      case 'today':
        event.preventDefault();
        this.chooseToday();
        this.pendingFocus = true;
        break;
      case 'clear':
        event.preventDefault();
        this.clearFromPanel();
        break;
    }
    if (command !== 'clear' && this.announce)
      this.live = formatTokens(
        this.cursor,
        view === 'day' ? 'EEEE, MMMM d, yyyy' : 'MMMM yyyy',
        this.formatOptions,
      );
  };

  protected override get direction(): 'ltr' | 'rtl' {
    if (this.directionSource === 'locale') {
      const lang = (this.formatLocale ?? 'en').split('-')[0]!.toLowerCase();
      return ['ar', 'he', 'fa', 'ur', 'ps', 'yi', 'dv'].includes(lang)
        ? 'rtl'
        : 'ltr';
    }
    const attr = this.closest('[dir]')?.getAttribute('dir');
    return attr === 'rtl' || attr === 'ltr' ? attr : super.direction;
  }

  /** The direction the picker lays out in right now. */
  getResolvedDirection(): 'ltr' | 'rtl' {
    return this.direction;
  }

  /** The direction the picker resolved from the document, an ancestor or the locale. */
  getComputedDirection(): 'ltr' | 'rtl' {
    return this.direction;
  }

  /** The placement the popup settled on after flipping, or the requested one while closed. */
  getResolvedPlacement(): string {
    return this.resolvedPlacement ?? this.placement ?? 'bottom-start';
  }

  private resolvedPlacement: string | undefined;

  private dirObserver: MutationObserver | undefined;
  private lastDirection: string | undefined;

  private syncDirectionObserver(): void {
    if (!this.observeDirection) {
      this.dirObserver?.disconnect();
      this.dirObserver = undefined;
      return;
    }
    if (this.dirObserver) return;
    this.lastDirection = this.direction;
    this.dirObserver = new MutationObserver(() => {
      const now = this.direction;
      if (now === this.lastDirection) return;
      this.lastDirection = now;
      this.emit('direction-change', { direction: now });
      this.requestUpdate();
    });
    const doc = this.ownerDocument.documentElement;
    this.dirObserver.observe(doc, {
      attributes: true,
      attributeFilter: ['dir'],
    });
    this.dirObserver.observe(this, {
      attributes: true,
      attributeFilter: ['dir'],
    });
  }

  private rtlSign(): number {
    return this.direction === 'rtl' ? -1 : 1;
  }

  private cellSelected(view: ViewName, wall: number): boolean {
    if (view === 'day' && this.selection === 'range') {
      const { start, end } = this.rangeValue ?? EMPTY_RANGE;
      return isoDay(wall) === start || isoDay(wall) === end;
    }
    if (
      this.multiplePeriods &&
      view === (this.mode === 'week' ? 'day' : this.mode)
    )
      return !!this.selectedDates?.includes(this.periodKey(wall));
    if (view === 'day' && this.multiple)
      return !!this.selectedDates?.includes(isoDay(wall));
    const sel = this.draft ?? this.selectedWall();
    return sel !== undefined && this.sameUnit(view, sel, wall);
  }

  private pickCell(view: ViewName, wall: number, event?: MouseEvent): void {
    if (view === 'day' && !this.locked) this.relativeValue = undefined;
    const views = resolveViews(this.mode, this.viewConfig());
    const ladder = viewLadder(this.mode);
    const before = this.cursor;
    this.cursor = wall;
    if (view === 'day' && views.minView === 'day') {
      const a = wallParts(before);
      const b = wallParts(wall);
      if (a.year !== b.year || a.month !== b.month) {
        if (this.navigateOnAdjacentSelect) {
          queueMicrotask(() => {
            this.pendingFocus = true;
            this.emit('view-change', {
              view: 'day',
              previousView: 'day',
              reason: 'adjacent-select',
              year: b.year,
              month: b.month,
            });
          });
        } else this.cursor = before;
      }
    }
    if (view !== views.minView) {
      const finer = ladder[ladder.indexOf(view) - 1];
      if (finer) {
        this.changeView(finer, 'drill-down');
        this.emit('drill-down', {
          from: view,
          to: finer,
          date: new Date(wall),
        });
      }
      return;
    }
    if (this.locked) return;
    if (view === 'day' && dayProblem(wall, this.rules())) return;
    if (view === 'day' && this.pickGesture(wall, event)) return;
    const source = event && event.detail > 0 ? 'pointer' : 'keyboard';
    if (this.multiplePeriods) {
      const key = this.periodKey(wall);
      if (this.modifierSelection && event?.shiftKey && this.anchorDay)
        this.pickDates(this.periodSpan(this.anchorDay, key), source, false);
      else {
        this.pickDates([key], source, true);
        this.anchorDay = key;
      }
      return;
    }
    if (view === 'day' && this.selection === 'range') {
      this.pickRangeDay(wall, source);
      return;
    }
    const current = this.draft ?? this.selectedWall();
    if (
      this.allowDeselect &&
      current !== undefined &&
      this.sameUnit(view, current, wall)
    ) {
      const checked = this.vetted(null, source);
      if (!checked) return;
      this.draft = undefined;
      this.markDirty();
      this.api('clear').input(null, { source: 'selection' });
      this.editing = undefined;
      this.refresh();
      return;
    }
    const checked = this.vetted(isoDay(wall), source);
    if (!checked) return;
    if (checked.value !== isoDay(wall)) {
      const replaced =
        typeof checked.value === 'string' ? dayWall(checked.value) : undefined;
      if (replaced === undefined) return;
      wall = replaced;
    }
    const popts = this.periodOptions;
    const unit = this.mode === 'datetime' ? 'datetime' : this.mode;
    if (this.mode === 'date' || this.mode === 'datetime') {
      const p = wallParts(wall);
      if (this.commitMode === 'confirm') {
        const base = this.draft ?? this.selectedWall();
        const t = base === undefined ? undefined : wallParts(base);
        this.draft = partsToWall({
          year: p.year,
          month: p.month,
          day: p.day,
          hour: t?.hour ?? 0,
          minute: t?.minute ?? 0,
          second: t?.second ?? 0,
          millisecond: t?.millisecond ?? 0,
        });
      } else {
        this.api('select').selectDate(
          { year: p.year, month: p.month, day: p.day },
          'selection',
        );
        this.editing = undefined;
        this.refresh();
      }
      if (this.mode === 'datetime') {
        if (this.datetimeLayout === 'tabs' && this.autoAdvanceToTime)
          this.tab = 'time';
        return;
      }
    } else {
      const anchor =
        (unit === 'month'
          ? this.monthValueAnchor
          : unit === 'year'
            ? this.yearValueAnchor
            : unit === 'decade'
              ? this.decadeValueAnchor
              : undefined) ?? this.periodValue;
      const target = representative(unit, wall, anchor, popts);
      if (this.commitMode === 'confirm') this.draft = target;
      else {
        this.applyWall(target, 'selection');
        this.editing = undefined;
        this.refresh();
      }
    }
    if (this.commitMode === 'immediate' && this.closeOnSelect) this.hide();
  }

  private pickTime(
    part: 'hour' | 'minute' | 'second' | 'millisecond',
    value: number,
    all?: TimeParts,
  ): void {
    if (this.locked) return;
    const model = this.api('time');
    const base = this.draft ?? this.selectedWall();
    const t = wallParts(base ?? this.nowWall());
    const next = {
      hour: base === undefined ? 0 : t.hour,
      minute: base === undefined ? 0 : t.minute,
      second: base === undefined ? 0 : t.second,
      millisecond:
        base === undefined || !this.showMilliseconds ? 0 : t.millisecond,
      [part]: value,
      ...(all ?? {}),
    };
    if (this.commitMode === 'confirm') {
      const day = startOfDay(base ?? this.nowWall());
      this.draft =
        day +
        ((next.hour * 60 + next.minute) * 60 + next.second) * 1000 +
        next.millisecond;
      return;
    }
    const ms = model.completeParts(next);
    if (ms !== undefined) model.input(ms, { source: 'selection' });
    this.editing = undefined;
    this.refresh();
  }

  private readonly onConfirm = (): void => {
    if (this.editorMode)
      this.emit('editor-commit', { value: this.getPendingValue() });
    this.emit('accept', { value: this.getPendingValue() });
    this.closeReason = 'accept';
    if (this.draft !== undefined) this.applyWall(this.draft, 'selection');
    this.draft = undefined;
    this.editing = undefined;
    this.refresh();
    this.hide({ reason: 'accept' });
  };

  private readonly onCancel = (): void => {
    if (this.editorMode)
      this.emit('editor-cancel', { value: this.getPendingValue() });
    this.emit('cancel', { value: this.getPendingValue() });
    this.closeReason = 'cancel';
    this.draft = undefined;
    this.hide({ reason: 'cancel' });
  };

  /** Describes the range that clicking this day would complete. */
  private previewLengthText(iso: string): string {
    const start = this.rangeValue?.start;
    if (this.selection !== 'range' || !start || this.rangeValue?.end) return '';
    const days = Math.abs(Date.parse(iso) - Date.parse(start)) / 86400000;
    return (this.previewDescriptionTemplate ?? '').replace('{n}', String(days));
  }

  private headerText(month: number): string {
    const pattern =
      this.view === 'day'
        ? this.headerFormats?.day
        : this.view === 'month'
          ? this.headerFormats?.month
          : undefined;
    if (pattern) return formatTokens(month, pattern, this.formatOptions);
    if (month === this.cursor) return this.periodTitle();
    return formatTokens(month, 'MMMM yyyy', this.formatOptions);
  }

  private periodTitle(): string {
    const f = this.formatOptions;
    const p = wallParts(this.cursor);
    switch (this.view) {
      case 'day':
        return formatTokens(this.cursor, 'MMMM yyyy', f);
      case 'quarter':
        if (this.fiscalYearStartMonth > 1) {
          const start =
            p.month >= this.fiscalYearStartMonth ? p.year : p.year - 1;
          return `FY${this.fiscalYearLabel === 'end-year' ? start + 1 : start}`;
        }
        return String(p.year);
      case 'month':
        return String(p.year);
      case 'year': {
        const page = this.yearPage(p.year);
        return `${page.first} – ${page.last}`;
      }
      case 'decade': {
        const c = Math.floor(p.year / 100) * 100;
        return `${c} – ${c + 99}`;
      }
    }
  }

  private cells(): { wall: number; label: string; outside?: boolean }[] {
    const p = wallParts(this.cursor);
    const make = (year: number, month: number) =>
      partsToWall({ year, month, day: 1 }) ?? 0;
    switch (this.view) {
      case 'month':
        return monthNames(this.formatLocale, this.monthFormat).map(
          (label, i) => ({
            wall: make(p.year, i + 1),
            label,
          }),
        );
      case 'quarter': {
        const fs = this.fiscalYearStartMonth;
        const startYear = p.month >= fs ? p.year : p.year - 1;
        return [0, 1, 2, 3].map((i) => {
          const m0 = fs - 1 + i * 3;
          return {
            wall: make(startYear + Math.floor(m0 / 12), (m0 % 12) + 1),
            label:
              this.quarterLabelFormatter?.(
                i + 1,
                make(startYear + Math.floor(m0 / 12), (m0 % 12) + 1),
              ) ?? `Q${i + 1}`,
          };
        });
      }
      case 'year': {
        const page = this.yearPage(p.year);
        return Array.from({ length: page.count }, (_, i) => ({
          wall: make(page.start + i, 1),
          label: String(page.start + i),
          outside: page.padded && (i === 0 || i === page.count - 1),
        }));
      }
      case 'decade': {
        const c = Math.floor(p.year / 100) * 100;
        return Array.from({ length: 12 }, (_, i) => ({
          wall: make(c - 10 + i * 10, 1),
          label:
            this.decadeLabelFormatter?.(c - 10 + i * 10) ??
            `${c - 10 + i * 10}s`,
          outside: i === 0 || i === 11,
        }));
      }
      default:
        return [];
    }
  }

  private previewRange(view: ViewName, wall: number): void {
    const range = this.rangeValue;
    if (view !== 'day' || this.selection !== 'range') return;
    if (!range?.start || range.end) return;
    this.hoverWall = wall;
    this.requestUpdate();
  }

  private cell(view: ViewName, wall: number, label: string, outside = false) {
    const popts = this.periodOptions;
    const unit =
      this.mode === 'week' && view === 'day' ? 'week' : this.unitMode(view);
    const bounds = periodBounds(
      view === 'day' ? 'date' : this.unitMode(view),
      wall,
      popts,
    );
    void unit;
    const selected = this.cellSelected(view, wall);
    const today =
      view === 'day'
        ? startOfDay(wall) === this.todayWall()
        : this.sameUnit(view, wall, this.nowWall());
    const focusable = this.sameUnit(view, wall, this.cursor);
    const disabled =
      this.locked ||
      this.blocked(bounds.start, bounds.end) ||
      (view === 'day' && outside && !this.selectAdjacentDays);
    const dayLabel =
      view === 'day'
        ? formatTokens(wall, 'EEEE, MMMM d, yyyy', this.formatOptions)
        : label;
    const todayName = this.todayLabel ?? this.i18n.message('dtpToday');
    const found = view === 'day' ? dayProblem(wall, this.rules()) : undefined;
    const reason = found && {
      code: found.code,
      message: this.errorMessages?.[found.code] ?? found.message,
    };
    const ranged =
      view === 'day' && this.selection === 'range'
        ? this.rangePosition(wall)
        : undefined;
    const dayIso = view === 'day' ? isoDay(wall) : undefined;
    const meta = dayIso && this.annotated ? this.getDayMeta(dayIso) : undefined;
    const heat =
      meta?.value !== undefined && this.heatmap
        ? heatLevel(
            meta.value,
            this.heatRange().min,
            this.heatRange().max,
            this.heatmap,
          )
        : undefined;
    const markers =
      view === 'day' &&
      this.selection === 'range' &&
      (this.compareEnabled || this.ranges?.length)
        ? this.compareMarks(isoDay(wall))
        : undefined;
    const rangeName =
      ranged?.part === 'start'
        ? (this.startLabel ?? 'range start')
        : ranged?.part === 'end'
          ? (this.endLabel ?? 'range end')
          : ranged?.part === 'middle'
            ? (this.inRangeLabel ?? 'in range')
            : '';
    const full =
      view === 'day' &&
      this.multiple &&
      !selected &&
      this.maxSelectionsBehavior !== 'replace-oldest' &&
      this.maxSelections !== undefined &&
      (this.selectedDates?.length ?? 0) >= this.maxSelections;
    const name = [
      dayLabel,
      this.annotationAnnouncement
        ? annotationText(meta, this.dayCategories)
        : '',
      full ? `Maximum of ${this.maxSelections} dates reached` : '',
      today ? todayName : '',
      rangeName,
      reason?.message ?? '',
    ]
      .filter(Boolean)
      .join(', ');
    const custom = view === 'day' ? this.dayStyle?.(new Date(wall)) : undefined;
    const weekend =
      view === 'day' &&
      this.highlightWeekends &&
      this.weekendDays().includes(new Date(wall).getUTCDay());
    const marks =
      view === 'day'
        ? cellMarks(isoDay(wall), {
            badges: this.dayBadges,
            badgeMax: this.badgeMax,
            hideZeroBadges: this.hideZeroBadges,
            indicators: this.dayIndicators,
            categories: this.indicatorCategories,
            maxIndicators: this.maxIndicators,
            position: this.indicatorPosition,
          })
        : undefined;
    const context: WarDateTimePickerCellContext | undefined =
      view === 'day' && (this.renderDayCell || this.getCellDescription)
        ? {
            date: new Date(wall),
            iso: isoDay(wall),
            label: this.digits(label),
            isToday: today,
            isSelected: selected,
            isDisabled: disabled || !!reason,
            isAdjacent: outside,
          }
        : undefined;
    const described = [
      context ? (this.getCellDescription?.(context) ?? '') : '',
      dayIso ? (this.dayDescriptionFormatter?.(dayIso) ?? '') : '',
      dayIso && this.previewDescriptionTemplate
        ? this.previewLengthText(dayIso)
        : '',
      ...(marks?.words ?? []),
    ]
      .filter(Boolean)
      .join(', ');
    return html`<button
      aria-description=${ifDefined(described || undefined)}
      part=${[
        'day',
        custom?.part,
        ...(view === 'day' && this.comparisonPart(wall)
          ? [`day-comparison-${this.comparisonPart(wall)}`]
          : []),
        ...(view === 'day' && this.comparisonPart(wall) && ranged?.part
          ? ['day-overlap']
          : []),
      ]
        .filter(Boolean)
        .join(' ')}
      style=${ifDefined(custom?.style)}
      ?data-weekend=${weekend}
      ?data-badged=${view === 'day' && !!this.dayBadges?.length}
      @pointerdown=${(e: PointerEvent) => {
        this.dragStart(view, wall, e);
      }}
      type="button"
      role="gridcell"
      data-cell
      class="cell"
      ?data-outside=${outside}
      ?data-selected=${selected}
      ?data-today=${today && this.showTodayIndicator}
      ?data-outside-month=${view === 'day' && outside}
      aria-selected=${selected || ranged?.part ? 'true' : 'false'}
      aria-current=${ifDefined(today ? 'date' : undefined)}
      aria-label=${name}
      aria-disabled=${ifDefined(reason || full ? 'true' : undefined)}
      ?data-limit=${full}
      title=${ifDefined(reason?.message)}
      data-day=${ifDefined(view === 'day' ? isoDay(wall) : undefined)}
      data-reason=${ifDefined(reason?.code)}
      data-range=${ifDefined(ranged?.part)}
      data-compare=${ifDefined(markers?.compare)}
      data-heat=${ifDefined(heat)}
      data-category=${ifDefined(meta?.category)}
      ?data-holiday=${!!meta?.holiday}
      data-holiday-display=${ifDefined(meta?.holiday ? (this.holidayDisplay ?? 'dot') : undefined)}
      data-annotation=${ifDefined(meta ? (this.annotationPlacement ?? 'below') : undefined)}
      @pointerenter=${() => this.showTip(dayIso)}
      @pointerleave=${() => this.showTip(undefined)}
      @blur=${() => this.showTip(undefined)}
      aria-describedby=${ifDefined(dayIso && this.tipDay === dayIso ? `tip-${dayIso}` : undefined)}
      ?data-extra=${markers?.extra}
      ?data-overlap=${markers?.overlap}
      ?data-pattern=${this.rangePatterns}
      data-comparison=${ifDefined(view === 'day' ? this.comparisonPart(wall) : undefined)}
      ?data-preview=${ranged?.preview}
      @focus=${() => {
        this.previewRange(view, wall);
        this.showReason(reason?.message);
        this.showTip(dayIso);
      }}
      tabindex=${focusable ? '0' : '-1'}
      ?disabled=${disabled}
      @mouseenter=${(event: MouseEvent) => {
        this.previewRange(view, wall);
        this.showReason(reason?.message);
        if (view === 'day')
          this.emit('day-hover', { date: new Date(wall), wall, event });
      }}
      @click=${(event: MouseEvent) => {
        if (view === 'day')
          this.emit('day-click', { date: new Date(wall), wall, event });
        else
          this.emit(`${view}-cell-click`, {
            date: new Date(wall),
            wall,
            event,
          });
        this.pickCell(view, wall, event);
      }}
    >
      ${this.cellBody(label, context, view === 'day' ? isoDay(wall) : undefined)}${marks?.content}${dayIso ? this.annotations(dayIso, meta) : nothing}${
        view === 'day' && this.secondaryCalendar
          ? html`<span class="second" aria-hidden="true"
              >${otherCalendarDay(wall, this.secondaryCalendar, this.textLocale)}</span
            >`
          : nothing
      }
    </button>`;
  }

  private cellBody(
    label: string,
    context: WarDateTimePickerCellContext | undefined,
    iso: string | undefined,
  ): unknown {
    const text = this.digits(label);
    if (context && this.renderDayCell) {
      try {
        return this.renderDayCell(context);
      } catch (error) {
        this.warnOnce(
          'renderDayCell',
          `war-date-time-picker: renderDayCell threw: ${String(error)}`,
        );
        return text;
      }
    }
    // A light-DOM child with slot="day-yyyy-MM-dd" replaces that day's number.
    return iso && this.querySelector(`:scope > [slot="day-${iso}"]`)
      ? html`<slot name=${`day-${iso}`}>${text}</slot>`
      : text;
  }

  /** Redraws the cells after data used by `renderDayCell` changed. */
  refreshCells(): void {
    this.requestUpdate();
  }

  private showReason(message: string | undefined): void {
    const node = this.renderRoot.querySelector('[part=reason]');
    if (node) node.textContent = message ?? '';
  }

  private weekendDays(): number[] {
    const locale = new Intl.Locale(this.formatLocale ?? this.i18n.locale);
    const info = locale as unknown as {
      getWeekInfo?: () => { weekend?: number[] };
      weekInfo?: { weekend?: number[] };
    };
    const days = info.getWeekInfo?.().weekend ?? info.weekInfo?.weekend;
    return (days ?? [6, 7]).map((d) => d % 7);
  }

  /** Week-number system for the number column, independent of the grid start. */
  private numberSystem() {
    const grid = this.system();
    if (this.weekNumberMode === 'iso') return weekSystem('iso');
    if (this.weekNumberMode === 'locale')
      return {
        weekStartsOn: grid.weekStartsOn,
        minimalDaysInFirstWeek:
          this.minimalDaysInFirstWeek ?? this.localeWeek()?.minimalDays ?? 1,
      };
    return grid;
  }

  private weekLabel(week: { wall: number }[]): {
    text: string;
    week: number;
    weekYear: number;
  } {
    const system = this.numberSystem();
    const grid = this.system();
    let anchor = week[0]?.wall ?? 0;
    if (this.weekNumberMode === 'iso') {
      if (grid.weekStartsOn !== 1)
        this.warnOnce(
          'isoWeekStart',
          'war-date-time-picker: ISO week numbers use the Thursday of each row when the week does not start on Monday',
        );
      anchor = week[(4 - grid.weekStartsOn + 7) % 7]?.wall ?? anchor;
    }
    const n = weekNumber(anchor, system);
    const custom = this.weekNumberFn?.(week.map((c) => new Date(c.wall)));
    return { text: String(custom ?? n.week), ...n };
  }

  private onWeekNumber(
    week: { wall: number }[],
    n: { week: number; weekYear: number },
  ) {
    const dates: Date[] = [];
    const disabledDates: Date[] = [];
    for (const c of week) {
      const bounds = periodBounds('date', c.wall, this.periodOptions);
      (this.blocked(bounds.start, bounds.end) ||
      dayProblem(c.wall, this.rules())
        ? disabledDates
        : dates
      ).push(new Date(c.wall));
    }
    this.emit('week-number-click', {
      weekNumber: n.week,
      weekYear: n.weekYear,
      dates,
      disabledDates,
    });
    if (this.selectWeekOnWeekNumberClick && this.mode === 'week' && week[0])
      this.pickCell('day', week[0].wall);
  }

  private leftMonth: number | undefined;

  private get panelCount(): number {
    const [wanted, most] =
      this.numberOfMonths === undefined
        ? [this.rangeMonths, 3]
        : [this.numberOfMonths, 4];
    return Math.min(Math.max(Math.trunc(wanted || 1), 1), most);
  }

  /** Starting a range in the right pane moves that month to the first pane when opted in. */
  private shiftPanesForPick(
    wall: number,
    current: WarDateTimePickerRange,
  ): void {
    if (
      this.shiftOnSelect !== 'start-to-first-pane' ||
      this.view !== 'day' ||
      this.panelCount < 2 ||
      (current.start && !current.end)
    )
      return;
    const left = wallParts(this.firstMonth());
    const clicked = wallParts(wall);
    const offset = (clicked.year - left.year) * 12 + clicked.month - left.month;
    const panes = shiftPanesOnSelect(
      { left: 0, right: 1 },
      offset >= 1 ? 'right' : 'left',
      'start-to-first-pane',
    );
    const next = clampPanes(panes, 'right', false);
    if (next.left === 0) return;
    this.leftMonth = Date.UTC(clicked.year, clicked.month - 1, 1);
  }

  private monthStep(value: number | undefined, fallback: number): number {
    if (value === undefined) return fallback;
    if (Number.isInteger(value) && value > 0) return value;
    this.warnOnce(
      'navigationStep',
      'war-date-time-picker: navigation steps must be positive integers',
    );
    return fallback;
  }

  /** Moves every panel; a step past min or max stops at the last page with a day. */
  private movePanels(sign: 1 | -1, months: number): void {
    const count = this.view === 'day' ? this.panelCount : 1;
    const first = wallParts(this.firstMonth());
    for (let step = months; step > 0; step--) {
      const left = Date.UTC(first.year, first.month - 1 + sign * step, 1);
      const open = Array.from({ length: count }, (_, i) => {
        const p = wallParts(left);
        return Date.UTC(p.year, p.month - 1 + i, 1);
      }).filter((month) => {
        const p = wallParts(month);
        return !this.monthBlocked(p.year, p.month);
      });
      if (!open.length) continue;
      const moved = addUnits(this.cursor, sign * step, 'month');
      const p = wallParts(moved);
      this.leftMonth = left;
      this.cursor = this.clampWall(
        this.monthBlocked(p.year, p.month) ? (open[0] as number) : moved,
      );
      return;
    }
  }

  private syncPanels(): void {
    const target = this.parentElement;
    const wanted =
      this.responsiveBreakpoint !== undefined &&
      this.panelCount > 1 &&
      !!target &&
      typeof ResizeObserver !== 'undefined';
    if (!wanted) {
      this.panelObserver?.disconnect();
      this.panelObserver = undefined;
      return;
    }
    if (this.panelObserver) return;
    this.panelObserver = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      // 16px of hysteresis keeps a resize at the edge from flickering.
      const limit = (this.responsiveBreakpoint ?? 0) + (this.narrow ? 16 : 0);
      if (width < limit === this.narrow) return;
      this.narrow = !this.narrow;
      this.requestUpdate();
    });
    this.panelObserver.observe(target);
  }

  /** First month on screen; it only moves when the cursor leaves the visible months. */
  private firstMonth(): number {
    const count = this.panelCount;
    const p = wallParts(this.cursor);
    const month = Date.UTC(p.year, p.month - 1, 1);
    if (count === 1 || this.view !== 'day') return this.cursor;
    const left = this.leftMonth;
    const from = left === undefined ? undefined : wallParts(left);
    const gap = from ? (p.year - from.year) * 12 + p.month - from.month : -1;
    if (gap < 0 || gap >= count)
      this.leftMonth =
        gap >= count ? Date.UTC(p.year, p.month - count, 1) : month;
    return this.leftMonth as number;
  }

  private scrollPx = 0;
  private scrollViewport = 0;
  private monthPx = 288;
  private scrollTopMonth = 0;
  private scrollExtra = 0;
  private scrollBase: number | undefined;

  private get scrollTotal(): number {
    const wanted = Math.trunc(this.scrollMonths || 12);
    return Math.min(Math.max(wanted, 1), 1200) + this.scrollExtra;
  }

  private readonly onMonthsScroll = (event: Event): void => {
    const el = event.currentTarget as HTMLElement;
    this.scrollPx = el.scrollTop;
    this.scrollViewport = el.clientHeight;
    const first = el.querySelector<HTMLElement>('.month');
    if (first && first.offsetHeight > 0) this.monthPx = first.offsetHeight;
    const heights = Array.from(
      { length: this.scrollTotal },
      () => this.monthPx,
    );
    const top = topMonthAt(this.scrollPx, heights);
    if (top !== this.scrollTopMonth) {
      this.scrollTopMonth = top;
      const p = wallParts(this.scrollBase ?? this.cursor);
      this.emit('visible-month-change', {
        index: top,
        month: isoDay(Date.UTC(p.year, p.month - 1 + top, 1)),
      });
    }
    const visible = Math.ceil(this.scrollViewport / this.monthPx) || 1;
    if (
      this.infiniteScroll &&
      top + visible + 2 >= this.scrollTotal &&
      this.scrollTotal < 1200
    )
      this.scrollExtra += 12;
    this.requestUpdate();
  };

  /** Scrolls the continuous list to a month, by index or an ISO day. */
  scrollToMonth(target: number | string): boolean {
    const el = this.renderRoot.querySelector<HTMLElement>(
      '.months[data-scroll]',
    );
    if (!el || !this.scrollMode) return false;
    let index = target;
    if (typeof target === 'string') {
      const base_ = this.scrollBase ?? this.cursor;
      const base = wallParts(base_);
      const want = wallParts(dayWall(target) ?? base_);
      index = (want.year - base.year) * 12 + want.month - base.month;
    }
    index = Math.min(Math.max(index as number, 0), this.scrollTotal - 1);
    const heights = Array.from(
      { length: this.scrollTotal },
      () => this.monthPx,
    );
    el.scrollTo?.({
      top: offsetOfMonth(index, heights),
      behavior: this.scrollBehavior ?? 'auto',
    });
    return true;
  }

  private renderScrollMonths() {
    const base = (this.scrollBase ??= this.cursor);
    const p = wallParts(base);
    const total = this.scrollTotal;
    const visible = Math.ceil(this.scrollViewport / this.monthPx) || 1;
    const win = this.virtualize
      ? virtualWindow(
          this.scrollTopMonth,
          visible,
          Math.max(0, this.overscanMonths ?? 1),
          total,
        )
      : { start: 0, end: total, count: total };
    return html`<div
      class="months"
      part="months"
      role="group"
      data-scroll
      data-sticky=${ifDefined(this.stickyMonthHeaders ? '' : undefined)}
      data-orientation="vertical"
      @scroll=${this.onMonthsScroll}
    >
      ${Array.from({ length: total }, (_, i) => {
        const month = Date.UTC(p.year, p.month - 1 + i, 1);
        const live = i >= win.start && i < win.end;
        return html`<div
          class="month"
          part="month"
          data-index=${i}
          data-rendered=${live}
        >
          <div class="month-title">${this.headerText(month)}</div>
          ${live ? this.renderDays(month, true) : nothing}
        </div>`;
      })}
    </div>`;
  }

  private renderMonths() {
    if (this.scrollMode && this.view === 'day')
      return this.renderScrollMonths();
    this.scrollBase = undefined;
    const count = this.panelCount;
    if (count === 1) return this.renderDays(this.cursor, false);
    const left = this.firstMonth();
    const p = wallParts(left);
    const orientation = this.panelOrientation;
    const vertical =
      orientation === 'vertical' ||
      (orientation !== 'horizontal' && this.narrow);
    return html`<div
      class="months"
      part="months"
      role="group"
      aria-label=${`${this.headerText(left)} – ${this.headerText(Date.UTC(p.year, p.month - 2 + count, 1))}`}
      data-orientation=${vertical ? 'vertical' : (orientation ?? 'auto')}
      style=${ifDefined(this.panelGap === undefined ? undefined : `gap: ${this.panelGap}px`)}
    >
      ${Array.from({ length: count }, (_, i) => {
        const month = Date.UTC(p.year, p.month - 1 + i, 1);
        const first = i === 0 ? left : month;
        return html`<div class="month" part="month">
          <div class="month-title">${this.headerText(first)}</div>
          ${this.renderDays(first, true)}
        </div>`;
      })}
    </div>`;
  }

  /** Holiday name for an ISO day, from `holidays` or `holidayProvider`. */
  private holidayFor(day: string): string | undefined {
    const year = Number(day.slice(0, 4));
    let table = this.holidays;
    if (!table && this.holidayProvider) {
      let cached = this.holidayCache.get(year);
      if (!cached) {
        cached = this.holidayProvider(year);
        this.holidayCache.set(year, cached);
      }
      table = cached;
    }
    return table?.[day];
  }

  /** Metadata for a day: static map, loaded data, resolver (memoised by dayRenderKey), then holidays. */
  getDayMeta(day: string): WarDayMeta | undefined {
    let meta: WarDayMeta | undefined = {
      ...this.dayMeta?.[day],
      ...this.loadedMeta.get(day),
    };
    if (this.dayMetaResolver) {
      const key = this.dayRenderKey?.(day);
      const hit = key === undefined ? undefined : this.resolved.get(day);
      if (hit && hit.key === key) meta = { ...meta, ...hit.meta };
      else {
        const fresh = this.dayMetaResolver(day);
        if (key !== undefined) this.resolved.set(day, { key, meta: fresh });
        meta = { ...meta, ...fresh };
      }
    }
    const holiday = this.holidayFor(day);
    if (holiday) meta.holiday = meta.holiday ?? holiday;
    return Object.keys(meta).length ? meta : undefined;
  }

  /** True when any annotation feature is configured, so cells need metadata. */
  private get annotated(): boolean {
    return !!(
      this.dayMeta ||
      this.dayMetaResolver ||
      this.holidays ||
      this.holidayProvider ||
      this.dayMetaLoader
    );
  }

  private heatRange(): { min: number; max: number } {
    const values = [
      ...Object.values(this.dayMeta ?? {}),
      ...this.loadedMeta.values(),
    ]
      .map((m) => m.value)
      .filter((v): v is number => typeof v === 'number');
    return { min: Math.min(...values, 0), max: Math.max(...values, 1) };
  }

  /** Forgets loaded and memoised metadata so the visible month is requested again. */
  invalidateMeta(): void {
    this.loadedMeta.clear();
    this.metaMonths.clear();
    this.resolved.clear();
    this.holidayCache.clear();
    this.requestUpdate();
  }

  private loadMeta(): void {
    const load = this.dayMetaLoader;
    if (!load || this.view !== 'day') return;
    const { year, month } = wallParts(this.cursor);
    const key = `${year}-${month}`;
    if (this.metaMonths.has(key)) return;
    this.metaMonths.add(key);
    this.metaAbort?.abort();
    const abort = (this.metaAbort = new AbortController());
    const pad = (n: number) => String(n).padStart(2, '0');
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    this.metaPending = true;
    this.requestUpdate();
    void Promise.resolve()
      .then(() =>
        load(
          {
            from: `${year}-${pad(month)}-01`,
            to: `${year}-${pad(month)}-${pad(last)}`,
          },
          abort.signal,
        ),
      )
      .then((data) => {
        if (abort.signal.aborted) return;
        for (const [d, m] of Object.entries(data)) this.loadedMeta.set(d, m);
      })
      .catch((error: unknown) => {
        this.metaMonths.delete(key);
        this.emit('meta-error', { year, month, error });
      })
      .finally(() => {
        if (abort.signal.aborted) return;
        this.metaPending = false;
        this.emit('meta-loaded', { year, month });
        this.requestUpdate();
      });
  }

  private showTip(day: string | undefined): void {
    clearTimeout(this.tipTimer);
    this.tipAbort?.abort();
    if (!this.dayTooltip || !day) {
      if (this.tipDay) {
        this.tipDay = undefined;
        this.requestUpdate();
      }
      return;
    }
    this.tipTimer = setTimeout(() => {
      this.tipDay = day;
      this.requestUpdate();
      const load = this.tooltipLoader;
      if (!load || this.tipText.has(day)) return;
      const abort = (this.tipAbort = new AbortController());
      void load(day, abort.signal)
        .then((text) => {
          if (abort.signal.aborted) return;
          this.tipText.set(day, text);
          this.requestUpdate();
        })
        .catch(() => undefined);
    }, this.tooltipDelay ?? 300);
  }

  /** Annotation markup appended inside a day cell. */
  private annotations(day: string, meta: WarDayMeta | undefined) {
    if (!meta && this.tipDay !== day) return nothing;
    const dots = meta?.dots ?? [];
    const tip =
      this.tipDay === day
        ? this.tooltipTemplate
          ? this.tooltipTemplate(day, meta, this.tipText.get(day))
          : (this.tipText.get(day) ??
            meta?.tooltip ??
            (this.tooltipLoader ? '…' : ''))
        : nothing;
    return html`${
      dots.length
        ? html`<span part="day-dots" aria-hidden="true"
            >${dots.map((d) => html`<i part="day-dot" data-dot=${d}></i>`)}</span
          >`
        : nothing
    }${
      meta?.badge !== undefined
        ? html`<sup part="day-badge" aria-hidden="true">${meta.badge}</sup>`
        : nothing
    }${
      meta?.price
        ? html`<small part="day-price" aria-hidden="true">${meta.price}</small>`
        : nothing
    }${
      tip !== nothing && tip !== ''
        ? html`<span part="day-tooltip" role="tooltip" id=${`tip-${day}`}
            >${tip}</span
          >`
        : nothing
    }`;
  }

  private renderLegend() {
    const cats = this.dayCategories;
    const heat = this.heatmap?.legend;
    if (!this.showLegend || (!cats && !heat)) return nothing;
    return html`<ul
      part="legend"
      data-position=${this.legendPosition ?? 'bottom'}
      aria-label="Legend"
    >
      ${Object.entries(cats ?? {}).map(
        ([id, c]) =>
          html`<li part="legend-item">
            <i part="legend-swatch" data-category=${id}></i> ${c.label}
          </li>`,
      )}
      ${heat ? html`<li part="legend-heat">${Array.from({ length: this.heatmap?.steps ?? 5 }, (_, i) => html`<i part="legend-swatch" data-heat=${i}></i>`)}</li>` : nothing}
    </ul>`;
  }

  private renderDays(month: number, multiple: boolean) {
    const { year, month: m } = wallParts(month);
    const label = this.headerText(month);
    return html`${
      this.monthCaptionTemplate
        ? html`<div part="month-caption">
            ${this.monthCaptionTemplate({ year, month: m, label })}
          </div>`
        : nothing
    }${this.renderDaysGrid(month, multiple)}${
      this.monthFooterTemplate
        ? html`<div part="month-footer">
            ${this.monthFooterTemplate({ year, month: m })}
          </div>`
        : nothing
    }`;
  }

  private renderDaysGrid(month: number, multiple: boolean) {
    const p = wallParts(month);
    const system = this.system();
    const grid = monthGrid(p.year, p.month, {
      weekStartsOn: system.weekStartsOn,
      fixedWeeks: this.fixedWeeks,
    });
    if (this.weekStrip && !multiple) {
      const at = startOfDay(this.cursor);
      const row = grid.findIndex((w) => w.some((c) => c.wall === at));
      if (row >= 0) grid.splice(0, grid.length, grid[row]!);
    }
    const width = ['narrow', 'short', 'long'].includes(this.weekdayFormat)
      ? this.weekdayFormat
      : 'short';
    const names = weekdayNames(this.formatLocale, width);
    const full = weekdayNames(this.formatLocale, 'long');
    const order = Array.from({ length: 7 }, (_, i) => {
      const d = (system.weekStartsOn + i) % 7;
      return {
        label: this.weekdayFormatter?.(d, this.formatLocale) ?? names[d] ?? '',
        full: full[d] ?? '',
      };
    });
    const interactive = this.selectWeekOnWeekNumberClick;
    const weekHeader =
      this.weekNumberHeaderLabel ?? this.i18n.message('dtpWeekShort');
    return html`<div
      role="grid"
      aria-label=${this.headerText(month)}
      aria-multiselectable=${ifDefined(this.multiple ? 'true' : undefined)}
      aria-keyshortcuts=${ifDefined(this.multiple && this.modifierSelection ? 'Shift+ArrowLeft Shift+ArrowRight Shift+ArrowUp Shift+ArrowDown Control+Space' : undefined)}
      @keydown=${this.onGridKey}
    >
      <div
        role="row"
        class="row head"
        ?data-hidden-header=${!this.showWeekdayHeader}
      >
        ${
          this.showWeekNumbers
            ? html`<span role="columnheader" class="week-number"
                >${weekHeader}</span
              >`
            : nothing
        }
        ${order.map(
          (n, i) =>
            html`<span role="columnheader" abbr=${n.full} aria-label=${n.full}
              ><span aria-hidden="true"
                >${
                  this.weekdayHeaderTemplate
                    ? this.weekdayHeaderTemplate({
                        weekday: (system.weekStartsOn + i) % 7,
                        label: n.label,
                      })
                    : n.label
                }</span
              ></span
            >`,
        )}
      </div>
      ${grid.map((week) => {
        const n = this.showWeekNumbers ? this.weekLabel(week) : undefined;
        return html`<div role="row" class="row">
          ${
            n
              ? interactive
                ? html`<button
                    type="button"
                    class="week-number"
                    data-week-number
                    aria-label=${this.i18n.message('dtpWeek', { value: n.text })}
                    @click=${() => {
                      this.onWeekNumber(week, n);
                    }}
                  >
                    ${n.text}
                  </button>`
                : html`<span
                    class="week-number"
                    data-week-number
                    aria-label=${this.i18n.message('dtpWeek', { value: n.text })}
                    >${n.text}</span
                  >`
              : nothing
          }
          ${week.map((c) =>
            c.outside && (multiple || !this.showAdjacentDays)
              ? html`<span
                  role="gridcell"
                  class="cell placeholder"
                  aria-hidden="true"
                ></span>`
              : this.cell('day', c.wall, String(c.day), c.outside),
          )}
        </div>`;
      })}
    </div>`;
  }

  private renderCells() {
    const items = this.cells();
    return html`<div
      role="grid"
      aria-label=${this.periodTitle()}
      aria-multiselectable=${ifDefined(this.multiplePeriods ? 'true' : undefined)}
      class="cells"
      @keydown=${this.onGridKey}
    >
      ${items.map((c) => this.cell(this.view, c.wall, c.label, c.outside))}
    </div>`;
  }

  private monthBlocked(year: number, month: number): boolean {
    const wall = partsToWall({ year, month, day: 1 }) ?? 0;
    const bounds = periodBounds('month', wall, this.periodOptions);
    return this.blocked(bounds.start, bounds.end);
  }

  /** Shows the month, or the nearest allowed one of that year. */
  private jumpToMonth(year: number, month: number): void {
    for (let off = 0; off < 12; off++)
      for (const m of [month - off, month + off])
        if (m >= 1 && m <= 12 && !this.monthBlocked(year, m)) {
          this.leftMonth = undefined;
          this.goToMonth(year, m);
          return;
        }
  }

  private renderDropdowns() {
    const shown = wallParts(this.firstMonth());
    const bounds = this.wallBounds();
    const yearOf = (wall: number | undefined) =>
      wall === undefined ? undefined : wallParts(wall).year;
    const listed = dropdownYears(
      this.yearRange,
      wallParts(this.todayWall()).year,
      yearOf(bounds.min),
      yearOf(bounds.max),
      this.yearOrder,
    );
    if (!listed.length)
      this.warnOnce(
        'yearRange',
        'war-date-time-picker: yearRange and min/max leave no year to list',
      );
    // The year on screen stays listed even when the range does not reach it.
    const years = listed.includes(shown.year)
      ? listed
      : [...listed, shown.year].sort((a, b) =>
          this.yearOrder === 'desc' ? b - a : a - b,
        );
    return html`${
      this.monthDropdown
        ? html`<select
            part="month-select"
            aria-label=${this.text('month')}
            @change=${(event: Event) => {
              const month = Number((event.target as HTMLSelectElement).value);
              this.jumpToMonth(shown.year, month);
            }}
          >
            ${monthNames(this.formatLocale, 'long').map(
              (name, i) =>
                html`<option
                  value=${i + 1}
                  ?disabled=${this.monthBlocked(shown.year, i + 1)}
                  .selected=${live(i + 1 === shown.month)}
                >
                  ${name}
                </option>`,
            )}
          </select>`
        : html`<span part="month-label"
            >${monthNames(this.formatLocale, 'long')[shown.month - 1]}</span
          >`
    }
    ${
      this.yearDropdown
        ? html`<select
            part="year-select"
            aria-label=${this.text('year')}
            ?disabled=${!listed.length}
            @change=${(event: Event) => {
              const year = Number((event.target as HTMLSelectElement).value);
              this.jumpToMonth(year, shown.month);
            }}
          >
            ${years.map(
              (year) =>
                html`<option
                  value=${year}
                  .selected=${live(year === shown.year)}
                >
                  ${this.digits(String(year))}
                </option>`,
            )}
          </select>`
        : html`<span part="year-label"
            >${this.digits(String(shown.year))}</span
          >`
    }`;
  }

  private renderFastJump(sign: 1 | -1) {
    if (!this.showFastJump || this.view !== 'day') return nothing;
    const step = this.monthStep(this.fastJumpStep, 12);
    const way = sign < 0 ? 'Previous' : 'Next';
    return html`<button
      type="button"
      part=${sign < 0 ? 'previous-fast' : 'next-fast'}
      aria-label=${step === 12 ? `${way} year` : `${way} ${step} months`}
      @click=${() => {
        this.movePanels(sign, step);
        this.emit('navigation', {
          view: this.view,
          direction: sign < 0 ? 'previous' : 'next',
        });
        this.requestUpdate();
      }}
    >
      ${sign < 0 ? '«' : '»'}
    </button>`;
  }

  /** State and actions for content in the header, navigation and footer slots. */
  getCalendarContext(): WarDateTimePickerCalendarContext {
    const first = wallParts(this.firstMonth());
    const open = (offset: number) => {
      const p = wallParts(Date.UTC(first.year, first.month - 1 + offset, 1));
      return !this.monthBlocked(p.year, p.month);
    };
    return {
      viewDate: isoDay(Date.UTC(first.year, first.month - 1, 1)),
      view: this.view,
      value: this.getValue(),
      canPrevious: open(-1),
      canNext: open(this.panelCount),
      previous: () => {
        this.navigate('previous');
      },
      next: () => {
        this.navigate('next');
      },
      goTo: (year, month) => this.goToMonth(year, month),
      setValue: (day) => {
        const wall = dayWall(day);
        if (wall === undefined || this.locked) return false;
        if (this.blocked(wall, wall + DAY_MS - 1)) return false;
        if (dayProblem(wall, this.rules())) return false;
        const p = wallParts(wall);
        this.selectDate({ year: p.year, month: p.month, day: p.day });
        this.cursor = wall;
        return true;
      },
      clear: () => {
        this.clearFromPanel();
      },
      close: () => {
        this.hide();
      },
    };
  }

  private contextKey = '';

  /** Tells slotted content that its context changed. */
  private reportContext(): void {
    if (
      !this.querySelector(
        ':scope > [slot="header"], :scope > [slot="navigation"], :scope > [slot="footer"]',
      )
    )
      return;
    const context = this.getCalendarContext();
    const { viewDate, view, value, canPrevious, canNext } = context;
    const key = [viewDate, view, String(value), canPrevious, canNext].join();
    if (key === this.contextKey) return;
    this.contextKey = key;
    this.emit('calendar-update', context);
  }

  private renderCalendar() {
    const views = resolveViews(this.mode, this.viewConfig());
    const ladder = viewLadder(this.mode);
    const canUp = ladder.indexOf(this.view) < ladder.indexOf(views.maxView);
    const labels: Record<ViewName, string> = {
      day: 'month',
      month: 'year',
      quarter: 'year',
      year: 'decade',
      decade: 'century',
    };
    return html`<div
      class="calendar"
      part="calendar"
      data-nav=${ifDefined(this.navigationAnimation ? this.navigationAnimation : undefined)}
      data-slide=${ifDefined(this.navigationAnimation ? this.slideKey : undefined)}
    >
      <slot name="header"></slot>
      <slot name="navigation"
        ><div class="header">
          ${this.renderFastJump(-1)}
          <button
            type="button"
            part="previous"
            data-mirror=${ifDefined(this.iconMirror?.previous)}
            @pointerenter=${() => {
              this.autoNavigate('previous', true);
            }}
            @pointerleave=${() => {
              this.autoNavigate('previous', false);
            }}
            aria-label=${this.prevLabel ?? this.ariaLabels?.previous ?? this.ui('previous', `Previous ${labels[this.view]}`, { unit: this.text(labels[this.view]) })}
            @click=${() => {
              this.navigate('previous');
            }}
          >
            ‹
          </button>
          ${
            this.view === 'day' && (this.monthDropdown || this.yearDropdown)
              ? html`<div class="dropdowns" part="dropdowns">
                  ${this.renderDropdowns()}
                </div>`
              : html`<button
                  type="button"
                  part="title"
                  class="title"
                  aria-live="polite"
                  ?disabled=${!canUp && !this.headerWheel}
                  @click=${() => {
                    if (this.headerWheel) {
                      this.wheelOpen = !this.wheelOpen;
                      return;
                    }
                    const up = ladder[ladder.indexOf(this.view) + 1];
                    this.emit('header-title-click', { view: this.view });
                    if (up && canUp) this.changeView(up, 'drill-up');
                  }}
                >
                  ${this.digits(this.headerText(this.firstMonth()))}
                </button>`
          }
          <button
            type="button"
            part="next"
            data-mirror=${ifDefined(this.iconMirror?.next)}
            @pointerenter=${() => {
              this.autoNavigate('next', true);
            }}
            @pointerleave=${() => {
              this.autoNavigate('next', false);
            }}
            aria-label=${this.nextLabel ?? this.ariaLabels?.next ?? this.ui('next', `Next ${labels[this.view]}`, { unit: this.text(labels[this.view]) })}
            @click=${() => {
              this.navigate('next');
            }}
          >
            ›
          </button>
          ${this.renderFastJump(1)}
        </div></slot
      >
      ${
        this.pickerStyle === 'wheel' || this.wheelOpen
          ? this.renderWheel()
          : this.view === 'day'
            ? this.renderMonths()
            : this.renderCells()
      }
    </div>`;
  }

  private column(
    label: string,
    items: { label: string; value: number; selected: boolean }[],
    pick: (value: number) => void,
    unit?: WarDateTimePickerTimeUnit,
  ) {
    const mode = this.disabledOptionMode ?? 'disable';
    const blocked = (value: number): boolean =>
      this.locked || this.timeBlocked(unit, value);
    const shown =
      mode === 'hide'
        ? items.filter((item) => !this.timeBlocked(unit, item.value))
        : items;
    if (mode === 'hide' && shown.length === 0)
      return html`<div
        role="listbox"
        class="column"
        aria-label=${label}
        data-empty
      >
        <span part="empty" role="status"
          >${this.emptyListMessage ?? this.ui('noOptions', 'No times available')}</span
        >
      </div>`;
    return html`<div role="listbox" class="column" aria-label=${label}>
      ${shown.map(
        (item) =>
          html`<button
            type="button"
            role="option"
            aria-selected=${item.selected ? 'true' : 'false'}
            ?data-selected=${item.selected}
            ?disabled=${blocked(item.value)}
            @click=${() => {
              pick(item.value);
            }}
          >
            ${item.label}${
              mode === 'disable-with-reason' &&
              this.timeBlocked(unit, item.value)
                ? html` <small part="option-reason"
                    >${this.blockedReason(unit, item.value)}</small
                  >`
                : nothing
            }
          </button>`,
      )}
    </div>`;
  }

  /** Why a time option cannot be chosen, for `disable-with-reason`. */
  private blockedReason(
    unit: WarDateTimePickerTimeUnit | undefined,
    value: number,
  ): string {
    if (!unit) return '';
    const base = this.draft ?? this.selectedWall() ?? this.todayWall();
    const at = new Date(base);
    const h12 = this.hourCycle === 'h12';
    if (unit === 'hour')
      at.setUTCHours(
        h12 ? (value % 12) + (at.getUTCHours() >= 12 ? 12 : 0) : value,
      );
    else if (unit === 'minute') at.setUTCMinutes(value);
    else at.setUTCSeconds(value);
    const rules = this.constraints();
    const probe =
      unit === 'hour'
        ? at.getTime() - (at.getTime() % 3_600_000)
        : at.getTime();
    return timeProblem(probe, rules)?.message ?? '';
  }

  private timeBlocked(
    unit: WarDateTimePickerTimeUnit | undefined,
    value: number,
  ): boolean {
    if (!unit) return false;
    const base = this.draft ?? this.selectedWall() ?? this.todayWall();
    const at = new Date(base);
    const h12 = this.hourCycle === 'h12';
    if (unit === 'hour')
      at.setUTCHours(
        h12 ? (value % 12) + (at.getUTCHours() >= 12 ? 12 : 0) : value,
      );
    else if (unit === 'minute') at.setUTCMinutes(value);
    else at.setUTCSeconds(value);
    return timeOptionBlocked(at.getTime(), unit, this.constraints());
  }

  private timeCheckKey(): string | null {
    const value = this.timeValue();
    return value === null
      ? null
      : `${value.time}:${String(value.second).padStart(2, '0')}`;
  }

  private linkedSource: WarDateTimePicker | undefined;
  private lastDuration: number | undefined;
  private readonly onLinkedChange = (): void => {
    const start = this.linkedStart()?.getTimeMinutes();
    const end = this.getTimeMinutes();
    const window = this.linkedWindow();
    if (
      this.autoAdjustEnd &&
      window &&
      start !== undefined &&
      end !== undefined
    ) {
      const wall = this.selectedWall();
      if (wall !== undefined && timeProblem(wall, this.constraints())) {
        const span =
          this.lastDuration ?? durationAsMinutes(this.minDuration) ?? 0;
        const target = start + span;
        const day = startOfDay(wall);
        const next = day + (((target % 1440) + 1440) % 1440) * 60_000;
        this.applyWall(next, 'api');
        this.refresh();
      }
    } else if (start !== undefined && end !== undefined)
      this.lastDuration = (((end - start) % 1440) + 1440) % 1440;
    this.requestUpdate();
  };
  private readonly onSelfChange = (): void => {
    const start = this.linkedStart()?.getTimeMinutes();
    const end = this.getTimeMinutes();
    if (start !== undefined && end !== undefined)
      this.lastDuration = (((end - start) % 1440) + 1440) % 1440;
  };

  /** Listens to the linked start picker. */
  private syncLinked(changed: PropertyValues<this>): void {
    const source = this.linkedStart();
    if (source === this.linkedSource && !changed.has('linkedTo')) return;
    this.linkedSource?.removeEventListener(
      'war-value-change',
      this.onLinkedChange,
    );
    this.removeEventListener('war-value-change', this.onSelfChange);
    this.linkedSource = source;
    if (!source) return;
    source.addEventListener('war-value-change', this.onLinkedChange);
    this.addEventListener('war-value-change', this.onSelfChange);
    this.onSelfChange();
  }

  private relativeTimer: ReturnType<typeof setInterval> | undefined;
  private wasViolating = false;

  /** Re-evaluates `now`-relative bounds on an interval and reports an elapsed value. */
  private syncRelativeTimer(changed: PropertyValues<this>): void {
    if (
      !changed.has('relativeRefreshInterval') &&
      !changed.has('minTime') &&
      !changed.has('maxTime') &&
      this.relativeTimer !== undefined
    )
      return;
    if (this.relativeTimer !== undefined) clearInterval(this.relativeTimer);
    this.relativeTimer = undefined;
    const relative = [this.minTime, this.maxTime].some((t) =>
      /^now/i.test(t ?? ''),
    );
    const every = this.relativeRefreshInterval;
    if (!relative || !every || every <= 0) return;
    this.relativeTimer = setInterval(() => {
      this.refreshRelative();
    }, every);
  }

  /** Evaluates relative constraints now (also called on open and focus). */
  refreshRelative(): void {
    const wall = this.selectedWall();
    const problem =
      wall === undefined ? undefined : timeProblem(wall, this.constraints());
    if (problem && !this.wasViolating)
      this.emit('constraint-violation', {
        cause: 'time-elapsed',
        code: problem.code,
        value: this.getValue(),
      });
    this.wasViolating = !!problem;
    this.requestUpdate();
  }

  private activeSlot(): string | null | undefined {
    try {
      return this.shadowRoot?.activeElement?.getAttribute('data-slot');
    } catch {
      return undefined;
    }
  }

  private renderAsyncStatus() {
    const check = this.timeCheck;
    if (check.pending)
      return html`<span part="pending" role="status" aria-live="polite"
        >${this.ui('checking', 'Checking this time…')}</span
      >`;
    if (check.failed && check.message && this.asyncFailure === 'allow')
      return html`<div part="async-note" role="status">
        ${check.message}
        <button
          type="button"
          part="retry"
          @click=${() => {
            this.retryValidation();
          }}
        >
          ${this.ui('retry', 'Retry')}
        </button>
      </div>`;
    return nothing;
  }

  /** Centres the selected slot when the list opens and warns about controls inside custom slots. */
  private syncTimeSlots(changed: PropertyValues<this>): void {
    if (this.timeView !== 'list') return;
    if (changed.has('open') || changed.has('timeView') || !this.hasUpdated)
      this.renderRoot
        .querySelector<HTMLElement>('[data-slot][data-selected]')
        ?.scrollIntoView?.({ block: 'center' });
    if (
      this.renderSlot &&
      this.renderRoot.querySelector(
        '[data-slot] :is(button, a, input, select, textarea, [tabindex])',
      )
    )
      this.warnOnce(
        'slot-interactive',
        'WarDateTimePicker: renderSlot content must not contain interactive elements; the slot itself is the option.',
      );
  }

  /** Column label through the `formatter` hook (`target: column`), else the plain number. */
  private columnText(
    unit: 'hour' | 'minute',
    value: number,
    fallback: string,
  ): string {
    const h12 = this.hourCycle === 'h12' && unit === 'hour';
    const at =
      unit === 'hour'
        ? Date.UTC(1970, 0, 1, h12 && value === 12 ? 0 : value)
        : Date.UTC(1970, 0, 1, 0, value);
    return (
      this.formatter?.(new Date(at), {
        locale: this.formatLocale,
        format: this.effectiveFormat,
        target: 'column',
        defaultFormat: () => fallback,
      }) ?? fallback
    );
  }

  private effectiveTimeViews(): WarDateTimePickerTimeView[] {
    const known = ['columns', 'list', 'clock', 'stepper'];
    const given = this.timeViews;
    if (given === undefined) return [];
    const valid = given.filter((v) => known.includes(v));
    if (valid.length === 0) {
      this.warnOnce(
        'time-views',
        'WarDateTimePicker: timeViews is empty or has no known view; using ["columns"].',
      );
      return ['columns'];
    }
    return valid;
  }

  /** Switches the time panel view; a controlled picker only reports it. */
  setTimeView(view: WarDateTimePickerTimeView): void {
    const views = this.effectiveTimeViews();
    if (views.length > 0 && !views.includes(view)) return;
    const previousView = this.timeView;
    if (view === previousView) return;
    this.emit('time-view-change', { view, previousView });
    if (this.timeViewControlled) return;
    this.timeView = view;
    void this.updateComplete.then(() => {
      this.renderRoot
        .querySelector<HTMLElement>(
          '[part=time] [aria-selected=true], [part=clock-hour], [part=stepper-input]',
        )
        ?.focus();
    });
  }

  private renderTime() {
    const views = this.effectiveTimeViews();
    const shown =
      views.length > 0 && !views.includes(this.timeView)
        ? (views[0] as WarDateTimePickerTimeView)
        : this.timeView;
    const toggle =
      views.length > 1 && this.showViewToggle
        ? html`<div
            class="view-toggle"
            part="view-toggle"
            role="group"
            aria-label=${this.ui('timeView', 'Time view')}
          >
            ${views.map(
              (v) =>
                html`<button
                  type="button"
                  part="view-button"
                  data-view=${v}
                  aria-pressed=${v === shown ? 'true' : 'false'}
                  @click=${() => {
                    this.setTimeView(v);
                  }}
                >
                  ${v}
                </button>`,
            )}
          </div>`
        : nothing;
    return html`${toggle}${this.renderTimeView(shown)}`;
  }

  private renderTimeView(view: WarDateTimePickerTimeView) {
    const sel = this.draft ?? this.selectedWall();
    const t = sel === undefined ? undefined : wallParts(sel);
    const h12 = this.hourCycle === 'h12';
    const step = Math.max(1, this.stepMinutes ?? 1);
    const pad = (n: number): string => String(n).padStart(2, '0');
    const hours = h12
      ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => ({
          label: pad(h),
          value: h,
          selected:
            t !== undefined && (t.hour % 12 === 0 ? 12 : t.hour % 12) === h,
        }))
      : Array.from(
          { length: Math.ceil(24 / Math.max(1, this.hourStep)) },
          (_, i) => ({
            label: pad(i * Math.max(1, this.hourStep)),
            value: i * Math.max(1, this.hourStep),
            selected: t?.hour === i * Math.max(1, this.hourStep),
          }),
        );
    const rules = this.constraints();
    if (
      !h12 &&
      rules.allowOvernight &&
      this.overnightListOrder === 'from-min' &&
      rules.minTime &&
      rules.maxTime &&
      rules.minTime > rules.maxTime
    ) {
      const from = hours.findIndex(
        (h) => h.value >= Math.floor((minutesOfText(rules.minTime) ?? 0) / 60),
      );
      if (from > 0) hours.push(...hours.splice(0, from));
    }
    const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => ({
      label: pad(i * step),
      value: i * step,
      selected: t?.minute === i * step,
    }));
    if (this.formatter) {
      for (const item of hours)
        item.label = this.columnText('hour', item.value, item.label);
      for (const item of minutes)
        item.label = this.columnText('minute', item.value, item.label);
    }
    const sstep = Math.max(1, this.secondStep);
    const seconds = Array.from({ length: Math.ceil(60 / sstep) }, (_, i) => ({
      label: pad(i * sstep),
      value: i * sstep,
      selected: t?.second === i * sstep,
    }));
    const mstep = Math.max(1, this.millisecondStep);
    const millis = Array.from({ length: Math.ceil(1000 / mstep) }, (_, i) => ({
      label: String(i * mstep).padStart(3, '0'),
      value: i * mstep,
      selected: t?.millisecond === i * mstep,
    }));
    const pm = t !== undefined && t.hour >= 12;
    const periods = dayPeriods(
      this.formatLocale,
      this.meridiemLabelsValid()
        ? (this.dayPeriodLabels ?? this.meridiemLabels)
        : undefined,
    );
    if (view === 'list') return this.renderSlots(t);
    const panel = this.timePanel();
    if (view === 'clock' && panel) return panel.clock();
    if (view === 'stepper' && panel) return panel.stepper();
    return html`<div
      class="time"
      part="time"
      role="group"
      aria-label=${this.ui('time', 'Time')}
      @keydown=${panel?.onColumnKey}
    >
      ${this.column(
        this.ui('hours', 'Hours'),
        hours,
        (v) => {
          const hour = h12 ? (v % 12) + (pm ? 12 : 0) : v;
          this.pickTime('hour', hour);
        },
        'hour',
      )}
      ${this.column(
        this.ui('minutes', 'Minutes'),
        minutes,
        (v) => {
          this.pickTime('minute', v);
        },
        'minute',
      )}
      ${
        this.withSeconds
          ? this.column(
              this.ui('seconds', 'Seconds'),
              seconds,
              (v) => {
                this.pickTime('second', v);
              },
              'second',
            )
          : nothing
      }
      ${
        this.showMilliseconds
          ? this.column('Milliseconds', millis, (v) => {
              this.pickTime('millisecond', v);
            })
          : nothing
      }
      ${
        h12
          ? this.column(
              this.ui('period', 'Period'),
              [
                {
                  label: periods.am,
                  value: 0,
                  selected: t !== undefined && !pm,
                },
                { label: periods.pm, value: 1, selected: pm },
              ],
              (v) => {
                const hour = (t?.hour ?? 0) % 12;
                this.pickTime('hour', hour + (v === 1 ? 12 : 0));
              },
            )
          : nothing
      }
    </div>`;
  }

  private isCurrentSlot(text: string): boolean {
    const now = wallParts(this.nowWall());
    const step = Math.max(1, this.listInterval);
    const minutes = Number(text.slice(0, 2)) * 60 + Number(text.slice(3, 5));
    const current = now.hour * 60 + now.minute;
    return Math.floor(current / step) * step === minutes;
  }

  private slotBlocked(hour: number, minute: number): boolean {
    const base = this.draft ?? this.selectedWall() ?? this.todayWall();
    const at = startOfDay(base) + (hour * 60 + minute) * 60_000;
    const rules = this.constraints();
    return (
      timeOptionBlocked(at, 'hour', rules) ||
      timeOptionBlocked(at, 'minute', rules)
    );
  }

  private pickSlot(hour: number, minute: number): void {
    this.pickTime('hour', hour);
    this.pickTime('minute', minute);
  }

  /** Time as one list of slots (`time-view="list"`), optionally with durations. */
  private renderSlots(t: ReturnType<typeof wallParts> | undefined) {
    const slots = timeSlots(this.listInterval, this.listStart, this.listEnd);
    const from = minutesOf(this.durationFrom);
    const pad = (n: number): string => String(n).padStart(2, '0');
    return html`<div
      class="time"
      part="time"
      role="group"
      aria-label=${this.ui('time', 'Time')}
    >
      <div
        role="listbox"
        class="column slots"
        part="time-list"
        aria-multiselectable=${ifDefined(this.timeMultiple ? 'true' : undefined)}
        aria-label=${this.ui('timeSlots', 'Time slots')}
      >
        ${slots.map((slot) => {
          const text = `${pad(slot.hour)}:${pad(slot.minute)}`;
          const selected = this.timeMultiple
            ? !!this.timeSelections?.includes(text)
            : t?.hour === slot.hour && t.minute === slot.minute;
          const disabled =
            this.locked || this.slotBlocked(slot.hour, slot.minute);
          const context: WarDateTimePickerSlotContext = {
            time: text,
            hour: slot.hour,
            minute: slot.minute,
            selected,
            disabled,
            active: this.activeSlot() === text,
            meta: this.slotMeta?.[text],
          };
          const custom = this.renderSlot?.(context);
          return html`<button
            type="button"
            role="option"
            data-slot=${text}
            data-range=${ifDefined(this.slotRange?.(text))}
            ?data-current=${!!this.showCurrentTimeMarker && this.isCurrentSlot(text)}
            class=${this.slotClassName?.(context) ?? ''}
            aria-label=${ifDefined(this.getOptionLabel?.(context))}
            aria-selected=${selected ? 'true' : 'false'}
            ?data-selected=${selected}
            ?disabled=${disabled}
            @click=${() => {
              if (this.timeMultiple) this.emit('time-toggle', { time: text });
              else this.pickSlot(slot.hour, slot.minute);
            }}
            @pointerenter=${() => {
              this.emit('slot-hover', { time: text });
            }}
            @focus=${() => {
              this.emit('slot-hover', { time: text });
            }}
          >
            ${
              custom !== undefined
                ? custom
                : html`${text}${
                    from === undefined
                      ? nothing
                      : html` <span part="slot-duration"
                          >(${durationLabel(slot.minutes - from, this.formatLocale)})</span
                        >`
                  }`
            }
          </button>`;
        })}
      </div>
    </div>`;
  }

  /** Picks the current time, snapped to the steps when `nowRounding` is `step`. */
  private removeChip(day: string): void {
    if (this.locked) return;
    const current = cleanDays(this.selectedDates);
    if (current.length <= (this.minSelections ?? 0)) return;
    const checked = this.vetted(
      current.filter((d) => d !== day),
      'pointer',
      'multiple',
    );
    if (checked)
      this.writeDates(cleanDays(checked.value as string[]), 'pointer');
  }

  /** Removable chips for a multiple selection, with a "+N more" summary past `chipLimit`. */
  private renderChips() {
    if (!this.showChips || !this.multiple) return nothing;
    const days = this.getSelectedDates();
    if (!days.length) return nothing;
    const limit = this.chipLimit ?? days.length;
    const shown = days.slice(0, Math.max(0, limit));
    const hidden = days.length - shown.length;
    return html`<ul part="chips" aria-label="Selected dates">
      ${shown.map(
        (day) =>
          html`<li part="chip" data-day=${day}>
            <span part="chip-label"
              >${this.chipText ? this.chipText(day) : this.formatDay(day)}</span
            >
            <button
              type="button"
              part="chip-remove"
              aria-label=${`Remove ${this.formatDay(day)}`}
              ?disabled=${this.locked}
              @click=${() => {
                this.removeChip(day);
              }}
            >
              ×
            </button>
          </li>`,
      )}
      ${
        hidden > 0
          ? html`<li
              part="chips-more"
              title=${days
                .slice(shown.length)
                .map((d) => this.formatDay(d))
                .join(', ')}
            >
              +${hidden} more
            </li>`
          : nothing
      }
    </ul>`;
  }

  /** The time Now would pick, or undefined when it is blocked and has no fallback. */
  private nowTarget(): number | undefined {
    const instant = this.now?.() ?? Date.now();
    let wall = this.nowTimeZone
      ? instantToWall(instant, resolveZone(this.nowTimeZone))
      : this.nowWall();
    if (this.nowRounding === 'step')
      wall = snapWall(
        wall,
        {
          minute: this.stepMinutes ?? 1,
          second: this.withSeconds ? this.secondStep : undefined,
        },
        this.stepRounding,
      );
    const blocked = (w: number): boolean => {
      const t = wallParts(w);
      return this.slotBlocked(t.hour, t.minute);
    };
    if (!blocked(wall)) return wall;
    if (this.nowFallback !== 'nearest') return undefined;
    const size = Math.max(1, this.stepMinutes ?? 1) * 60_000;
    const day = startOfDay(wall);
    for (let i = 1; i <= (24 * 60 * 60_000) / size; i++)
      for (const dir of [-1, 1]) {
        const w = wall + dir * i * size;
        if (w >= day && w < day + DAY_MS && !blocked(w)) return w;
      }
    return undefined;
  }

  private chooseNow(): void {
    if (this.locked) return;
    const wall = this.nowTarget();
    if (wall === undefined) return;
    this.emit('now', { wall });
    if (this.commitMode === 'confirm') {
      this.draft = wall;
      return;
    }
    this.applyWall(wall, 'selection');
    this.editing = undefined;
    this.refresh();
  }

  private renderSwitcher() {
    const modes = this.allowedModes;
    if (!modes || modes.length < 2 || this.showModeSwitcher === false)
      return nothing;
    return html`<div
      class="modes"
      part="mode-switcher"
      role="group"
      aria-label="Picker mode"
    >
      ${modes.map(
        (m) =>
          html`<button
            type="button"
            aria-pressed=${m === this.mode ? 'true' : 'false'}
            @click=${() => {
              this.setMode(m);
            }}
          >
            ${m}
          </button>`,
      )}
    </div>`;
  }

  private renderPanel() {
    const hasDate = this.mode !== 'time';
    const hasTime = this.mode === 'time' || this.mode === 'datetime';
    const layout = this.datetimeLayout;
    const both = hasDate && hasTime;
    return html`<div
      class="panel"
      part="panel"
      data-mode=${this.mode}
      data-layout=${both ? layout : 'single'}
      data-variant=${this.resolvedVariant}
      dir=${ifDefined(this.translated && this.i18n.direction === 'rtl' ? 'rtl' : undefined)}
      @pointerdown=${this.onPanelDown}
      @pointerup=${(event: PointerEvent) => {
        this.onPanelUp(event);
        this.dragEnd(event);
      }}
    >
      ${
        this.swipeDismiss && this.resolvedVariant === 'mobile'
          ? html`<button
              type="button"
              part="grabber"
              aria-label=${this.ui('cancel', 'Close')}
              @click=${() => {
                this.hide();
              }}
            >
              ―
            </button>`
          : nothing
      }
      ${this.renderSwitcher()}
      ${
        both && layout === 'tabs'
          ? html`<div role="tablist" class="tabs" aria-label="Date or time">
              ${(['date', 'time'] as const).map(
                (name) =>
                  html`<button
                    type="button"
                    role="tab"
                    aria-selected=${this.tab === name ? 'true' : 'false'}
                    @click=${() => {
                      this.tab = name;
                    }}
                  >
                    ${name}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${this.renderAvailability()}
      ${this.withPresets(
        html`<div class="body" data-time-position=${this.timePanelPosition}>
          ${
            hasTime &&
            this.timePanelPosition === 'start' &&
            (!both || layout !== 'tabs' || this.tab === 'time')
              ? this.renderTime()
              : nothing
          }
          ${
            hasDate && (!both || layout !== 'tabs' || this.tab === 'date')
              ? this.renderCalendar()
              : nothing
          }
          ${
            hasTime &&
            this.timePanelPosition !== 'start' &&
            (!both || layout !== 'tabs' || this.tab === 'time')
              ? this.renderTime()
              : nothing
          }
        </div>`,
      )}
      ${this.renderRangeExtras()} ${this.renderRangeTime()}
      ${this.renderCompare()} ${this.renderLegend()}
      ${(() => {
        const error =
          this.selection === 'range' ? this.getRangeError() : undefined;
        return error
          ? html`<div part="range-error" role="alert">${error}</div>`
          : nothing;
      })()}
      ${this.footerTemplate ? html`<div part="footer-template">${this.footerTemplate()}</div>` : nothing}
      ${
        this.showDisabledReason
          ? html`<div part="reason" role="status"></div>`
          : nothing
      }
      ${this.renderActions()}
      <slot name="footer"></slot>
      ${
        this.commitMode === 'confirm'
          ? html`<div class="footer" part="footer">
              <button type="button" part="cancel" @click=${this.onCancel}>
                ${this.ui('cancel', 'Cancel')}
              </button>
              <button type="button" part="confirm" @click=${this.onConfirm}>
                ${this.ui('ok', 'OK')}
              </button>
            </div>`
          : nothing
      }
    </div>`;
  }

  private nativeType(): string {
    return this.mode === 'time'
      ? 'time'
      : this.mode === 'date'
        ? 'date'
        : 'datetime-local';
  }

  private nativeValue(ms: number | null): string {
    if (ms === null || !this.model) return '';
    const pattern =
      this.mode === 'time'
        ? 'HH:mm'
        : this.mode === 'date'
          ? 'yyyy-MM-dd'
          : "yyyy-MM-dd'T'HH:mm";
    return formatTokens(this.model.toWall(ms), pattern);
  }

  private autoPlaceholder(): string {
    const year = this.textLocale.startsWith('es') ? 'a' : undefined;
    const pattern =
      year && this.translated
        ? this.effectiveFormat.replace(/y/g, year)
        : this.effectiveFormat;
    return pattern.replace(/'([^']*)'/g, '$1').replace(/\{q\}/g, 'q');
  }

  private hintText(): string {
    const format = this.autoPlaceholder().toUpperCase();
    return (
      this.formatHint ?? this.ui('format', `Format: ${format}`, { format })
    );
  }

  private renderSegments(invalid: boolean, describedBy: string | undefined) {
    const e = this.ensureEditor();
    if (!e) return nothing;
    const editable = !this.locked && this.inputEditable && this.allowTyping;
    const activeIndex = e.editable().includes(e.active)
      ? e.active
      : (e.editable()[0] ?? 0);
    return html`<div
      part="input segments"
      role="group"
      dir=${ifDefined(this.segmentDirection === 'ltr' || this.segmentDirection === 'rtl' ? this.segmentDirection : undefined)}
      aria-label=${ifDefined(this.accessibleName())}
      aria-describedby=${ifDefined(describedBy)}
      aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
      data-segment-count=${e.editable().length}
      @paste=${this.onPaste}
      @focusout=${this.onSegmentBlur}
      @click=${this.onInputClick}
    >
      ${e.segments.map((s, i) => {
        if (s.literal)
          return html`<span part="separator" aria-hidden="true"
            >${s.token}</span
          >`;
        const value = s.kind ? e.values[s.kind] : undefined;
        const text = e.segmentText(i);
        const active = i === activeIndex;
        const tabbable = this.tabNavigatesSegments || active;
        const month = s.kind === 'month' || s.kind === 'monthName';
        const aria = this.spokenSegment(s.kind, value, text, e.segments, (k) =>
          e.segmentText(k),
        );
        return html`<span
          part="segment"
          data-select-on-focus=${ifDefined(this.selectOnFocus ? 'true' : undefined)}
          role="spinbutton"
          data-index=${i}
          data-kind=${ifDefined(s.kind)}
          ?data-active=${active}
          ?data-empty=${value === undefined}
          tabindex=${tabbable && !this.off ? '0' : '-1'}
          aria-label=${this.segmentName(s.kind)}
          aria-valuemin=${s.min}
          aria-valuemax=${s.max}
          aria-valuenow=${ifDefined(value)}
          aria-valuetext=${aria}
          aria-readonly=${ifDefined(editable ? undefined : 'true')}
          aria-disabled=${ifDefined(this.off ? 'true' : undefined)}
          @keydown=${this.onSegmentKey}
          @focus=${(focusEvent: FocusEvent) => {
            if (this.selectOnFocus) this.selectSegmentText(focusEvent);
            if (e.active !== i) {
              e.focus(i);
              this.segTick++;
            }
          }}
          @mousedown=${() => {
            e.focus(i);
          }}
          >${month && s.kind === 'month' ? text : text}</span
        >`;
      })}
    </div>`;
  }

  override render() {
    const model = this.model;
    const validity = model?.validity;
    const problem = this.problem();
    const ranged = this.selection === 'range';
    const invalid =
      this.invalid ||
      (this.showsProblem &&
        (problem !== undefined ||
          (this.submitted && validity?.valueMissing === true) ||
          (!ranged &&
            (validity?.badInput === true ||
              validity?.rangeUnderflow === true ||
              validity?.rangeOverflow === true))));
    const popup = this.display === 'popup';
    const panelId = `${this.id || this.uid}-panel`;
    const desktop = this.resolvedVariant === 'desktop';
    const text =
      this.editing ??
      (this.multiple
        ? this.getSelectedDates()
            .map((d) =>
              this.multiplePeriods ? this.periodText(d) : this.formatDay(d),
            )
            .join(', ')
        : ranged
          ? this.rangeText()
          : (model?.invalid?.text ?? this.formatMs(model?.displayMs ?? null)));
    const hintId = `${this.id || this.uid}-hint`;
    const errorId = `${this.id || this.uid}-error`;
    const message =
      this.errorMessage ??
      problem?.message ??
      (this.errorMessages ? this.validationMessage : undefined);
    const showError = invalid && !!message;
    const descriptionId = `${this.id || this.uid}-description`;
    const selected = model?.displayMs ?? null;
    const triggerName =
      this.triggerAriaLabel ??
      this.ariaLabels?.trigger ??
      this.ui('open', 'Open calendar');
    const describedBy =
      [
        this.description ? descriptionId : '',
        this.showFormatHint ? hintId : '',
        showError ? errorId : '',
      ]
        .filter((s) => s !== '')
        .join(' ') || undefined;
    const inputId = `${this.id || this.uid}-input`;
    const labelText = this.label
      ? html`<label
          part="label"
          dir=${ifDefined(this.textDir === 'auto' ? 'auto' : undefined)}
          for=${inputId}
          @click=${this.onLabelClick}
          >${this.label}</label
        >`
      : nothing;
    const field =
      ranged && this.rangeInputs
        ? this.renderRangeInputs()
        : this.segmented
          ? this.renderSegments(invalid, describedBy)
          : this.native
            ? html`<input
                part="input"
                id=${inputId}
                type=${this.nativeType()}
                aria-label=${ifDefined(this.accessibleName())}
                aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
                .value=${this.nativeValue(model?.displayMs ?? null)}
                ?disabled=${this.off}
                ?readonly=${this.readonly}
                @change=${this.onNativeChange}
              />`
            : html`<input
                part="input"
                id=${inputId}
                type="text"
                aria-label=${ifDefined(this.accessibleName())}
                aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
                aria-required=${ifDefined(this.required ? 'true' : undefined)}
                aria-haspopup=${ifDefined(popup ? 'dialog' : undefined)}
                autocomplete=${this.autocomplete}
                dir=${ifDefined(this.inputDir)}
                inputmode=${ifDefined(this.pickerOnly ? 'none' : this.inputModeHint)}
                enterkeyhint=${ifDefined(this.enterKeyHint || undefined)}
                aria-describedby=${ifDefined(describedBy)}
                placeholder=${this.placeholder === 'auto' ? this.autoPlaceholder() : this.placeholder}
                .value=${text}
                ?disabled=${this.off}
                ?readonly=${this.multiple || this.readonly || !this.allowTyping || !this.inputEditable || !!this.pickerOnly}
                @input=${this.onInput}
                @compositionend=${this.onInput}
                @focus=${this.onInputFocus}
                @keydown=${this.onKeydown}
                @blur=${this.onBlur}
                @paste=${this.onPaste}
                @click=${this.onInputClick}
              />`;
    const hint = this.showFormatHint
      ? html`<div part="hint" id=${hintId} data-position=${this.hintPosition}>
          ${this.hintText()}
        </div>`
      : nothing;
    const error = showError
      ? html`<div part="error" id=${errorId} role="alert">${message}</div>`
      : nothing;
    const live =
      this.announce || this.rangeAnnouncements
        ? html`<div
            part="live"
            role="status"
            aria-live=${this.liveRegionPoliteness}
            aria-atomic="true"
          >
            ${this.live}
          </div>`
        : nothing;
    const input = html`${labelText}
      <div part="base" ?data-invalid=${invalid}>
        ${field}
        ${
          this.clearable &&
          model &&
          !this.locked &&
          (this.clearButtonVisibility === 'always' ||
            (this.multiple
              ? !!this.selectedDates?.length
              : ranged
                ? !!this.rangeValue?.start
                : !model.isEmpty))
            ? html`<button
                part="clear"
                type="button"
                data-visibility=${this.clearButtonVisibility}
                aria-label=${this.clearButtonLabel ?? this.ariaLabels?.clear ?? this.ui('clear', 'Clear')}
                @click=${this.onClear}
              >
                ${this.icons?.clear ?? '×'}
              </button>`
            : nothing
        }
        ${
          popup && !this.native && this.showTriggerIcon !== false
            ? html`<button
                part="trigger"
                type="button"
                aria-label=${selected === null ? triggerName : `${triggerName}, ${this.formatMs(selected)}`}
                aria-haspopup="dialog"
                aria-expanded=${this.open ? 'true' : 'false'}
                aria-controls=${panelId}
                ?disabled=${this.off || this.readonly}
                @click=${() => {
                  this.pendingFocus = !this.open;
                  this.toggle();
                }}
              >
                ${this.icons?.trigger ?? '▾'}
              </button>`
            : nothing
        }
        ${this.hintPosition === 'inline-suffix' ? hint : nothing}
      </div>
      ${
        this.description
          ? html`<div
              part="description"
              dir=${ifDefined(this.textDir === 'auto' ? 'auto' : undefined)}
              id=${descriptionId}
            >
              ${this.description}
            </div>`
          : nothing
      }
      ${this.hintPosition === 'below' ? hint : nothing}
      ${
        this.relativeLabel
          ? html`<div part="relative">${this.relativeText()}</div>`
          : nothing
      }
      ${
        this.localizedUi &&
        ranged &&
        this.rangeValue?.start &&
        this.rangeValue.end
          ? html`<div part="range-count" role="status">
              ${this.text('selectedDays', { count: rangeLength(this.rangeValue.start, this.rangeValue.end, this.rangeUnit ?? 'days') })}
            </div>`
          : nothing
      }
      ${
        this.parsePreview
          ? html`<div part="parse-preview" role="status">
              ${this.previewText()}
            </div>`
          : nothing
      }
      ${this.renderFeature('zones')} ${this.renderComparison()} ${error}
      ${this.renderAsyncStatus()} ${live}`;
    if (!popup)
      return html`<div
        part="inline"
        role="group"
        aria-label=${ifDefined(this.accessibleName())}
      >
        ${this.showInput ? input : nothing} ${this.renderChips()}
        ${this.renderPanel()}
      </div>`;
    return html`${input}
      <div
        part="popup"
        data-animation=${ifDefined(this.popupAnimation)}
        data-modal=${ifDefined(this.modalPopup ? 'true' : undefined)}
        data-backdrop=${ifDefined(this.backdrop ? 'true' : undefined)}
        aria-modal=${ifDefined(this.modalPopup ? 'true' : undefined)}
        id=${panelId}
        @keydown=${this.onPopupTrap}
        role=${this.popupType === 'listbox' ? 'listbox' : 'dialog'}
        aria-label=${ifDefined(this.dialogLabel ? undefined : this.label || this.ui('choose', 'Choose date'))}
        aria-labelledby=${ifDefined(this.dialogLabel ? `${panelId}-title` : undefined)}
        hidden
      >
        ${this.dialogLabel ? html`<h2 id="${panelId}-title" part="dialog-title" class="sr-only">${this.dialogLabel}</h2>` : nothing}
        ${
          this.popupMounted() && desktop && !this.native
            ? this.renderPanel()
            : nothing
        }
        ${this.showArrow ? html`<span part="arrow" aria-hidden="true"></span>` : nothing}
        ${
          this.discardAsk
            ? html`<div part="discard" role="alertdialog">
                <span
                  >${this.ui('discardPrompt', 'Discard your changes?')}</span
                >
                <button
                  type="button"
                  part="discard-confirm"
                  @click=${this.discardConfirm}
                >
                  ${this.ui('discard', 'Discard')}
                </button>
                <button
                  type="button"
                  part="discard-cancel"
                  @click=${this.discardCancel}
                >
                  ${this.ui('keepEditing', 'Keep editing')}
                </button>
              </div>`
            : nothing
        }
      </div>
      <dialog
        part="sheet"
        data-presentation=${this.mobilePresentation}
        aria-label=${this.label || this.ui('choose', 'Choose date')}
        hidden
      >
        ${this.open && !desktop && !this.native ? this.renderPanel() : nothing}
      </dialog>`;
  }
}

defineWarElement('date-time-picker', WarDateTimePicker);
