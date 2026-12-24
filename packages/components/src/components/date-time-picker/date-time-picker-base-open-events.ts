import { type PropertyValues } from 'lit';
import { handleWillUpdate, handleLayoutChange, handleUpdated } from './date-time-picker-lifecycle.js';
import { getDateTimePickerHost } from './date-time-picker-host.js';
import { handlePopupTrap, handleShow, handleHide, close, isOpen } from './date-time-picker-popup.js';
import { handleScrollToTime } from './date-time-picker-time-panel.js';
import { getPendingValue } from './date-time-picker-value.js';
import { type WarDateTimePickerRange } from './range-selection.js';
import { type ViewName, type PickerMode } from '@warlockcode/warui-core/datetime/period';
import { getView, toggle, setMode, handleSelectPeriod } from './date-time-picker-periods.js';
import { handleSelection, type WarDateTimePickerSelectable, type WarDateTimePickerSelectOptions } from './date-time-picker-selection-api.js';
import { handleNavigateTo, handleGoToMonth, handleGoToToday, getFocusedDate } from './date-time-picker-month-navigation.js';
import { type ValidationResult, type WarDateTimeFocusTarget, EventHub, type WarDateTimeHandler, type WarDateTimeSubscribeOptions } from './api.js';
import { handleValidate } from './date-time-picker-validation.js';
import { focusPart, getPartialState, isComplete, getActiveSegment } from './date-time-picker-segments.js';
import { handleSubscribe, handleUnsubscribe, handleSubscribeOnce, handleCapabilities } from './date-time-picker-api-events.js';
import { createEventStamper, type PickerCapabilities } from './range-more.js';
import { getWithSeconds, getEffectiveFormat, getEffectiveFormatValue, formatDate } from './date-time-picker-formatting.js';
import { getActiveVariant, getResolvedVariant } from './date-time-picker-theme.js';
import { parseDate } from './date-time-picker-text-parsing.js';
import { type DateTimeChangeSource } from '@warlockcode/warui-core/datetime/model';
import { applyWall } from './date-time-picker-wall-time.js';
import { handlePasteText, handlePaste } from './date-time-picker-paste.js';
import { handleSay } from './date-time-picker-segment-speech.js';
import { SegmentEditor } from '@warlockcode/warui-core/datetime/segments';
import { DateTimePickerRangePopupBase } from './date-time-picker-base-range-popup.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

/** Open and close, event hub, navigation and effective formats of the date-time picker. */
export class DateTimePickerOpenEventsBase extends DateTimePickerRangePopupBase {
  protected closeReason: string | undefined;

  protected mountedOnce = false;

  protected discardAsk = false;

  protected override willUpdate(changed: PropertyValues<WarDateTimePicker>): void { handleWillUpdate(getDateTimePickerHost(this), changed); }

  protected layoutQuery: MediaQueryList | undefined;

  protected layoutQueryText = '';

  protected readonly onLayoutChange = (): void => handleLayoutChange(getDateTimePickerHost(this));

  protected anchorWatch: IntersectionObserver | undefined;

  protected readonly onPopupTrap = (event: KeyboardEvent): void => handlePopupTrap(getDateTimePickerHost(this), event);

  protected override updated(changed: PropertyValues<WarDateTimePicker>): void { handleUpdated(getDateTimePickerHost(this), changed); }

  /** Opens the calendar panel (popup display only). */
  show(): void { handleShow(getDateTimePickerHost(this)); }

  hide(options: { commit?: boolean; reason?: string } = {}): void { handleHide(getDateTimePickerHost(this), options); }

  /** Closes the panel and tells listeners why. */
  close(reason = 'api'): void { close(getDateTimePickerHost(this), reason); }

  /** Scrolls a time into view in the open time panel without choosing it. */
  scrollToTime(time: string): boolean { return handleScrollToTime(getDateTimePickerHost(this), time); }

  /** The time waiting for OK in confirm mode, as HH:mm:ss, or null. */
  getPendingValue(): string | null { return getPendingValue(getDateTimePickerHost(this)); }

  protected lastFullRange: WarDateTimePickerRange | undefined;

  /** True while the panel is showing. */
  isOpen(): boolean { return isOpen(getDateTimePickerHost(this)); }

  /** The view the panel is on. */
  getView(): ViewName { return getView(getDateTimePickerHost(this)); }

  /** Moves the panel to the month of a date; `clamp` keeps it inside min and max. */
  navigateTo(date: Date | number | string, options: { clamp?: boolean } = {},): boolean { return handleNavigateTo(getDateTimePickerHost(this), date, options); }

  /** Runs validation now and optionally shows the result as the user would see it. */
  validate(options: { reveal?: boolean } = {}): ValidationResult { return handleValidate(getDateTimePickerHost(this), options); }

  /** Moves focus to a part of the picker. */
  focusPart(target: WarDateTimeFocusTarget = 'input'): boolean { return focusPart(getDateTimePickerHost(this), target); }

  readonly hub = new EventHub();

  /** Subscribes to an event by its short name (`value-change`) or `'*'`. */
  subscribe(name: string, handler: WarDateTimeHandler, options?: WarDateTimeSubscribeOptions,): () => void { return handleSubscribe(getDateTimePickerHost(this), name, handler, options); }

  unsubscribe(name: string, handler: WarDateTimeHandler): void { handleUnsubscribe(getDateTimePickerHost(this), name, handler); }

  subscribeOnce(name: string, handler: WarDateTimeHandler): () => void { return handleSubscribeOnce(getDateTimePickerHost(this), name, handler); }

  protected readonly stamper = createEventStamper();

  /** Feature names this build supports, for capability checks. */
  capabilities(): PickerCapabilities { return handleCapabilities(); }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (getDateTimePickerHost(this).stampEvents && detail && typeof detail === 'object')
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

  /** Opens or closes the popup; with a value, selects or deselects it. */
  toggle(value?: WarDateTimePickerSelectable, options?: WarDateTimePickerSelectOptions): boolean | void {
    // A click handler passes its event: that is no value.
    if (value === undefined || (value as unknown) instanceof Event) return toggle(getDateTimePickerHost(this));
    return handleSelection(getDateTimePickerHost(this), 'toggle', value, options);
  }

  /** Switches the picker mode. Rejected (with a warning) when `allowedModes` excludes it. */
  setMode(mode: PickerMode): boolean { return setMode(getDateTimePickerHost(this), mode); }

  /** Moves the panel to a month without changing the selection. */
  goToMonth(year: number, month: number): boolean { return handleGoToMonth(getDateTimePickerHost(this), year, month); }

  /** Shows the month of today and focuses its cell; the selection is unchanged. */
  goToToday(): void { handleGoToToday(getDateTimePickerHost(this)); }

  /** Date of the cell that holds the roving focus. */
  get focusedDate(): Date { return getFocusedDate(getDateTimePickerHost(this)); }

  protected get withSeconds(): boolean { return getWithSeconds(getDateTimePickerHost(this)); }

  /** The pattern used to display and parse text: `format`, else a default for the mode. */
  get effectiveFormat(): string { return getEffectiveFormat(getDateTimePickerHost(this)); }

  /** Selects the period (month, quarter, week, …) that contains an instant, as a click would. */
  selectPeriod(instant: Date | number): boolean { return handleSelectPeriod(getDateTimePickerHost(this), instant); }

  getEffectiveFormat(): string { return getEffectiveFormatValue(getDateTimePickerHost(this)); }

  getActiveVariant(): 'desktop' | 'mobile' { return getActiveVariant(getDateTimePickerHost(this)); }

  /** The resolved variant: `auto` follows the viewport query. */
  get resolvedVariant(): 'desktop' | 'mobile' { return getResolvedVariant(getDateTimePickerHost(this)); }

  /** The text the field would show for a date (UTC fields are the wall time). */
  formatDate(date: Date): string { return formatDate(getDateTimePickerHost(this), date); }

  /** Parses text the way the input does; null when it is not understood. */
  parseDate(text: string): Date | null { return parseDate(getDateTimePickerHost(this), text); }

  /** The pattern that matched the last typed or pasted text (`hook`, `iso`, or a pattern). */
  parsedWith: string | undefined;

  /** Stores a wall time as the value, the way a selection or typed entry does. */
  protected applyWall(wall: number, source: DateTimeChangeSource, text?: string,): boolean { return applyWall(getDateTimePickerHost(this), wall, source, text); }

  /** Inserts text the way a paste does; false when it was rejected. */
  pasteText(text: string): boolean { return handlePasteText(getDateTimePickerHost(this), text); }

  protected readonly onPaste = (event: ClipboardEvent): void => handlePaste(getDateTimePickerHost(this), event);

  protected say(kind: 'segment' | 'commit' | 'error' | 'cleared' | 'reverted', context: Record<string, string> = {},): void { handleSay(getDateTimePickerHost(this), kind, context); }

  protected editor: SegmentEditor | undefined;

  protected editorPattern = '';

  protected segDirty = false;

  /** The current partial entry, e.g. `{ month: 3, day: 14, year: null }`. */
  get partialState(): Record<string, number | null> { return getPartialState(getDateTimePickerHost(this)); }

  get isComplete(): boolean { return isComplete(getDateTimePickerHost(this)); }

  /** The kind of the focused segment, e.g. `month`. */
  get activeSegment(): string | undefined { return getActiveSegment(getDateTimePickerHost(this)); }
}
