import { type ViewName } from '@warlockcode/warui-core/datetime/period';
import { type WarDateTimePickerDisabledTime, type WarDateTimePickerTimeUnit } from './constraints.js';
import { type WarDateTimePickerShorthands, type WarDateTimePickerFormatStyle, type WarDateTimePickerHeaderFormats } from './text-formats.js';
import { type WarDateTimePickerValueMode, type WarDateTimePickerZoneFallback, type WarDateTimePickerZoneProvider } from './zones.js';
import { type WarDateTimePickerOffsetLabelFormat, type WarDateTimePickerZoneMessageKey } from './date-time-picker-time-zones.js';
import { type PropertyDeclarations } from 'lit';
import type { WarDateTimePickerAnnouncement, WarDateTimePickerAnnouncementType, WarDateTimePickerAnnouncer } from './announcement.js';
import { DateTimePickerInputPropertiesBase } from './date-time-picker-base-input-properties.js';

/** Declares the announcement and input-mode toggle properties of the date-time picker. */
export class DateTimePickerAnnouncePropertiesBase extends DateTimePickerInputPropertiesBase {
  static override properties: PropertyDeclarations = {
    ariaLabels: { attribute: false },
    fiscalYearLabel: { attribute: 'fiscal-year-label' },
    announce: { type: Boolean },
    announcementMessages: { attribute: false },
    liveRegionPoliteness: { attribute: 'live-region-politeness' },
    announceVerbosity: { attribute: 'announce-verbosity' },
    live: { state: true },
    onAnnounce: { attribute: false },
    announcer: { attribute: false },
    suppressAnnouncements: { type: Boolean, attribute: 'suppress-announcements' },
    speaks: { state: true },
    announceViewChanges: {
      attribute: 'announce-view-changes',
      converter: (value: string | null) => value !== 'false',
    },
    announcementDebounceMs: { type: Number, attribute: 'announcement-debounce-ms' },
    navTargetLabels: { type: Boolean, attribute: 'nav-target-labels' },
    segTick: { state: true },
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
    keyboardPattern: { attribute: 'keyboard-pattern' },
    disabledFocusPolicy: { attribute: 'disabled-focus-policy' },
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
  };

  /** The `aria-*` attributes name and describe the field, so a change draws again. */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'aria-label', 'aria-labelledby', 'aria-describedby'];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name.startsWith('aria-') && old !== value) this.requestUpdate();
  }

  declare announce: boolean;

  /** Sees every live announcement first: a string replaces it, `null` drops it. Not asynchronous. */
  declare onAnnounce: ((announcement: WarDateTimePickerAnnouncement) => string | null | undefined) | undefined;

  /** Takes the announcements instead of the picker's own live region. */
  declare announcer: WarDateTimePickerAnnouncer | undefined;

  /** Drops every live announcement, errors among them. */
  declare suppressAnnouncements: boolean | undefined;

  /** `false` keeps a new month or year from being announced; the heading still changes. */
  declare announceViewChanges: boolean | undefined;

  /** Announces a new month or year through the live region, once it has been still this long. */
  declare announcementDebounceMs: number | undefined;

  /** Adds the month a header button leads to: "Previous month, May 2024". Day view only. */
  declare navTargetLabels: boolean | undefined;

  declare protected liveKind: WarDateTimePickerAnnouncementType | undefined;

  declare protected speaks: boolean | undefined;

  declare announcementMessages:
    | Partial<
        Record<'segment' | 'commit' | 'error' | 'cleared' | 'reverted', string>
      >
    | undefined;

  declare liveRegionPoliteness: 'polite' | 'assertive';

  declare announceVerbosity: 'minimal' | 'full';

  declare protected live: string;

  declare protected segTick: number;

  declare fiscalYearLabel: 'start-year' | 'end-year';

  declare ariaLabels:
    | Partial<Record<'previous' | 'next' | 'trigger' | 'clear', string>>
    | undefined;

  declare protected view: ViewName;

  declare protected cursor: number;

  declare minTime: string | undefined;

  declare maxTime: string | undefined;

  declare minDateTime: string | undefined;

  declare maxDateTime: string | undefined;

  declare disabledTimes: WarDateTimePickerDisabledTime[] | undefined;

  /**
   * Says which hours, minutes and seconds are off. It must be a pure function: each value is
   * asked once per render and the answer is kept until the next one.
   */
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

  declare parsePreview: boolean | undefined;

  declare popupOffset: number | undefined;

  declare keepOnOutside: boolean | undefined;

  declare keepOnEscape: boolean | undefined;
  /**
   * `apg`: Escape stays in the picker when it closes, steps down a view or drops
   * a half range, Ctrl+ArrowUp steps up, `today` only moves the focus and day
   * moves are not announced. Unset keeps the keys as they were.
   */
  declare keyboardPattern: 'apg' | undefined;
  /** Whether the keys skip disabled days or rest on them; unset keeps `skipDisabledOnArrow`. */
  declare disabledFocusPolicy: 'skip' | 'focusable' | undefined;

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

  constructor() {
    super();
    this.clockAccessibleMode = 'spinbutton';
    this.fiscalYearLabel = 'start-year';
    this.announce = false;
    this.liveRegionPoliteness = 'polite';
    this.announceVerbosity = 'full';
    this.live = '';
    this.segTick = 0;
    this.view = 'day';
    this.cursor = 0;
  }
}
