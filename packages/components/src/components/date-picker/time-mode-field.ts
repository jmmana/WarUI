import { WarCalendarField } from '../../date-fields/calendar-field.js';

/** The settings of the time modes of war-date-picker. */
export abstract class WarTimeModeField extends WarCalendarField {
  static override properties = {
    ...WarCalendarField.properties,
    mode: { type: String, reflect: true },
    hourCycle: { type: String, attribute: 'hour-cycle' },
    hourStep: { type: Number, attribute: 'hour-step' },
    minuteStep: { type: Number, attribute: 'minute-step' },
    secondStep: { type: Number, attribute: 'second-step' },
    showSeconds: { type: Boolean, attribute: 'show-seconds' },
    timePresentation: { attribute: 'time-presentation' },
    clockAutoAdvance: { attribute: false },
    clockInnerRing: { attribute: false },
    showMilliseconds: { type: Boolean, attribute: 'show-milliseconds' },
    millisecondStep: { type: Number, attribute: 'millisecond-step' },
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
    selectionMode: { attribute: 'selection-mode' },
    rangeStart: { attribute: 'range-start' },
    rangeEnd: { attribute: 'range-end' },
    defaultStartTime: { attribute: 'default-start-time' },
    defaultEndTime: { attribute: 'default-end-time' },
    minDuration: { type: Number, attribute: 'min-duration' },
    maxDuration: { type: Number, attribute: 'max-duration' },
    allowOvernight: { type: Boolean, attribute: 'allow-overnight' },
    contiguousOnly: { type: Boolean, attribute: 'contiguous-only' },
    rangeConflict: { attribute: 'range-conflict' },
    activeEndpoint: { attribute: 'active-endpoint' },
    timePanelPosition: { attribute: 'time-panel-position' },
    parseTime: { attribute: false },
    segmentEditing: { type: Boolean, attribute: 'segment-editing' },
    editable: { attribute: false },
    typeAheadTimeout: { type: Number, attribute: 'type-ahead-timeout' },
    stepStrict: { attribute: 'step-strict' },
    stepRounding: { attribute: 'step-rounding' },
    showMinutes: { attribute: false },
    minDateTime: { attribute: 'min-date-time' },
    maxDateTime: { attribute: 'max-date-time' },
    timeFormat: { attribute: 'time-format' },
    commitMode: { attribute: 'commit-mode' },
    outsideClick: { attribute: 'outside-click' },
    applyLabel: { attribute: 'apply-label' },
    cancelLabel: { attribute: 'cancel-label' },
    numberingSystem: { attribute: 'numbering-system' },
    timeZone: { attribute: 'time-zone' },
    dstGapPolicy: { attribute: 'dst-gap-policy' },
    dstOverlapPolicy: { attribute: 'dst-overlap-policy' },
    columnLabels: { attribute: false },
    wheelLoop: { type: Boolean, attribute: 'wheel-loop' },
    wheelVisibleItems: { type: Number, attribute: 'wheel-visible-items' },
    wheelCommit: { attribute: 'wheel-commit' },
    columnHeight: { type: Number, attribute: 'column-height' },
    scrollBehavior: { attribute: 'scroll-behavior' },
  };

  /** What is picked. */
  declare mode: 'date' | 'time' | 'datetime';
  /** How hours are written; by default the locale's 12 or 24 hour clock. */
  declare hourCycle: 'h11' | 'h12' | 'h23' | 'h24' | undefined;
  declare hourStep: number;
  declare minuteStep: number;
  declare secondStep: number;
  declare showSeconds: boolean;
  /** Lists (default), a clock face, or wheels that commit the entry in their middle. */
  declare timePresentation: 'list' | 'clock' | 'wheel' | undefined;
  /** `false` keeps the clock on the hours after one is picked. */
  declare clockAutoAdvance: boolean | undefined;
  /** `false` leaves out the ring of 12 to 23 on a 24-hour clock. */
  declare clockInnerRing: boolean | undefined;
  /** Adds milliseconds, and seconds with them: `HH:mm:ss.SSS`. */
  declare showMilliseconds: boolean | undefined;
  /** A divisor of 1000; 1 by default. */
  declare millisecondStep: number | undefined;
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
  /** With a time mode, `range` picks a start and an end: `value` is `start/end`. */
  declare selectionMode: 'single' | 'range' | undefined;
  /** The two ends of a range, each as a value of its own. */
  declare rangeStart: string | undefined;
  declare rangeEnd: string | undefined;
  /** The time a day picked for the start or the end takes. */
  declare defaultStartTime: string | undefined;
  declare defaultEndTime: string | undefined;
  /** Limits of the length of a range, in minutes. */
  declare minDuration: number | undefined;
  declare maxDuration: number | undefined;
  /** An end earlier than the start is on the next day. */
  declare allowOvernight: boolean | undefined;
  /** A range cannot go across a disabled day or time. */
  declare contiguousOnly: boolean | undefined;
  /** What a start past the end does: move the end (default), clear it or swap. */
  declare rangeConflict: 'shift' | 'clear' | 'swap' | undefined;
  /** The end of the range the popup edits. */
  declare activeEndpoint: 'start' | 'end' | undefined;
  /** Replaces the reading of typed times; returns `HH:mm[:ss]` or undefined. */
  declare parseTime: ((text: string) => string | undefined) | null;
  /** ArrowUp and ArrowDown in the input change the part under the caret. */
  declare segmentEditing: boolean;
  /** `false` stops typing; the popup still works. */
  declare editable: boolean;
  declare typeAheadTimeout: number;

  /** What to do with a time off the step: keep it, round it or refuse it. */
  declare stepStrict: 'off' | 'round' | 'reject' | undefined;
  /** Where `stepStrict="round"` moves the time. */
  declare stepRounding: 'nearest' | 'floor' | 'ceil' | undefined;
  /** `false` offers hours only, unless seconds are shown. */
  declare showMinutes: boolean;
  /** Earliest moment, `YYYY-MM-DDTHH:mm`; it limits the times of its own day only. */
  declare minDateTime: string | undefined;
  /** Latest moment, `YYYY-MM-DDTHH:mm`. */
  declare maxDateTime: string | undefined;
  /** How the time is written, in date-fns style tokens such as `HH.mm` or `h:mm a`. */
  declare timeFormat: string | undefined;
  /** `confirm` keeps the choice as a draft until Apply. */
  declare commitMode: 'immediate' | 'confirm' | undefined;
  /** What a click outside does with a draft; by default it cancels. */
  declare outsideClick: 'cancel' | 'apply' | undefined;
  declare applyLabel: string | undefined;
  declare cancelLabel: string | undefined;
  /** Digits of the time: `latn`, `arab`, `native`…; by default the locale's. */
  declare numberingSystem: string | undefined;
  /** IANA zone whose clock "now" and moments with an offset are read in. */
  declare timeZone: string | undefined;
  /** A time `timeZone` skips: moved on (default) or back, or not offered. */
  declare dstGapPolicy: 'forward' | 'backward' | 'disable' | undefined;
  /** Which of a repeated time is meant; `ask` shows both offsets. */
  declare dstOverlapPolicy: 'earlier' | 'later' | 'ask' | undefined;
  /** Names of the columns instead of the locale's, as in war-date-time-picker. */
  declare columnLabels:
    | Partial<
        Record<'hour' | 'minute' | 'second' | 'millisecond' | 'period', string>
      >
    | undefined;
  /** The time columns go round with no end. */
  declare wheelLoop: boolean | undefined;
  /** Entries a wheel shows: 3, 5 (default) or 7. */
  declare wheelVisibleItems: number | undefined;
  /** A wheel commits when it comes to rest (default) or when the finger or button lets go. */
  declare wheelCommit: 'settle' | 'release' | undefined;
  /** Height of the time columns in pixels; never less than three entries. */
  declare columnHeight: number | undefined;
  declare scrollBehavior: 'smooth' | 'instant' | undefined;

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
    this.showMinutes = true;
  }
}
