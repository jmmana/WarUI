import { nothing } from 'lit';
import { focusDate, getFocusedDateValue } from './date-time-picker-month-navigation.js';
import { getDateTimePickerHost } from './date-time-picker-host.js';
import { handleExecuteKeyAction, handleSelectSegmentText, handleSegmentKey, handleSegmentBlur } from './date-time-picker-segment-editing.js';
import { type SegmentKind } from '@warlockcode/warui-core/datetime/segments';
import { focusSegment } from './date-time-picker-segments.js';
import { handleInput, handleKeydown, handleBlurValue, handleLabelClick, handleInputFocus, handleInputClick, handleClearValue } from './date-time-picker-text-input.js';
import { handleNativeChange } from './date-time-picker-native-input.js';
import { type ViewName } from '@warlockcode/warui-core/datetime/period';
import { getCurrentView, setCurrentView, setView } from './date-time-picker-periods.js';
import { handleBlocked } from './date-time-picker-time-limits.js';
import { getFormatLocale } from './date-time-picker-locale.js';
import { getResolvedDirection, getComputedDirection, getResolvedPlacement } from './date-time-picker-popup-position.js';
import { type TimeParts, type WarDateTimePickerTimeView } from './time-panel.js';
import { handlePickTime, setTimeView } from './date-time-picker-time-panel.js';
import { handleConfirm, handleCancel } from './date-time-picker-popup.js';
import { getPanelModule } from './date-time-picker-panel-loader.js';
import { handleMonthsScroll, handleScrollToMonth } from './date-time-picker-month-panels.js';
import { type WarDayMeta } from './range-annotations.js';
import { getDayMeta, handleInvalidateMeta } from './date-time-picker-day-meta.js';
import { type WarDateTimePickerCalendarContext } from './calendar-context.js';
import { getCalendarContext } from './date-time-picker-availability.js';
import { type WarDateTimePickerTimeUnit } from './constraints.js';
import { handleLinkedChange, handleSelfChange } from './date-time-picker-linked-ranges.js';
import { syncRefreshRelative } from './date-time-picker-relative-dates.js';
import { render } from './date-time-picker-render.js';
import { DateTimePickerOpenEventsBase } from './date-time-picker-base-open-events.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

/**
 * Segments, input handlers, direction and cell picks of the date-time picker.
 *
 * @fires {CustomEvent<{view: string, previousView: string, from: string, to: string, activeDate: Date, reason: string}>} war-current-view-change - A view was asked for.
 * @fires {CustomEvent<{activeDate: Date}>} war-active-date-change - The active day moved.
 */
export class DateTimePickerInputFocusBase extends DateTimePickerOpenEventsBase {
  /** The view `currentView` was set to; unset while the picker owns it. */
  declare protected controlledView?: ViewName | undefined;

  /** Moves the grid cursor and focus to a day (ISO string or Date). */
  focusDate(date: Date | number | string): boolean { return focusDate(getDateTimePickerHost(this), date); }

  /** The ISO day the grid cursor is on. */
  getFocusedDate(): string { return getFocusedDateValue(getDateTimePickerHost(this)); }

  /** Runs a keyboard action by key name on the grid, as if the key were pressed. */
  executeKeyAction(key: string, modifiers: { shift?: boolean; ctrl?: boolean; alt?: boolean } = {},): boolean { return handleExecuteKeyAction(getDateTimePickerHost(this), key, modifiers); }

  focusSegment(kind: SegmentKind): boolean { return focusSegment(getDateTimePickerHost(this), kind); }

  protected pendingSegmentFocus = false;

  protected readonly selectSegmentText = (event: FocusEvent): void => handleSelectSegmentText(getDateTimePickerHost(this), event);

  protected readonly onSegmentKey = (event: KeyboardEvent): void => handleSegmentKey(getDateTimePickerHost(this), event);

  protected readonly onSegmentBlur = (event: FocusEvent): void => handleSegmentBlur(getDateTimePickerHost(this), event);

  protected readonly onInput = (event: Event): void => handleInput(getDateTimePickerHost(this), event);

  protected readonly onKeydown = (event: KeyboardEvent): void => handleKeydown(getDateTimePickerHost(this), event);

  protected readonly onBlur = (): void => handleBlurValue(getDateTimePickerHost(this));

  protected readonly onLabelClick = (): void => handleLabelClick(getDateTimePickerHost(this));

  protected readonly onInputFocus = (event: FocusEvent): void => handleInputFocus(getDateTimePickerHost(this), event);

  protected readonly onInputClick = (): void => handleInputClick(getDateTimePickerHost(this));

  protected readonly onClear = (): void => handleClearValue(getDateTimePickerHost(this));

  protected readonly onNativeChange = (event: Event): void => handleNativeChange(getDateTimePickerHost(this), event);

  /**
   * The view currently shown by the panel. Setting it controls the view: a title
   * click, a drill or a key then only raises `current-view-change`, and the
   * panel moves when this is set again. `undefined` gives the view back.
   */
  get currentView(): 'day' | 'month' | 'quarter' | 'year' | 'decade' { return getCurrentView(getDateTimePickerHost(this)); }
  set currentView(view: 'day' | 'month' | 'quarter' | 'year' | 'decade' | undefined) { setCurrentView(getDateTimePickerHost(this), view); }

  /** Moves the panel to a view (clamped to minView..maxView). */
  setView(view: ViewName): boolean { return setView(getDateTimePickerHost(this), view); }

  protected blocked(start: number, end: number): boolean { return handleBlocked(getDateTimePickerHost(this), start, end); }

  protected readonly onGridKey = (event: KeyboardEvent): void => getPanelModule(getDateTimePickerHost(this))?.handleGridKey(getDateTimePickerHost(this), event);

  protected override get direction(): 'ltr' | 'rtl' {
    if (getDateTimePickerHost(this).directionSource === 'locale') {
      const lang = (getFormatLocale(getDateTimePickerHost(this)) ?? 'en').split('-')[0]!.toLowerCase();
      return ['ar', 'he', 'fa', 'ur', 'ps', 'yi', 'dv'].includes(lang)
        ? 'rtl'
        : 'ltr';
    }
    const attr = this.closest('[dir]')?.getAttribute('dir');
    return attr === 'rtl' || attr === 'ltr' ? attr : super.direction;
  }

  /** The direction the picker lays out in right now. */
  getResolvedDirection(): 'ltr' | 'rtl' { return getResolvedDirection(getDateTimePickerHost(this)); }

  /** The direction the picker resolved from the document, an ancestor or the locale. */
  getComputedDirection(): 'ltr' | 'rtl' { return getComputedDirection(getDateTimePickerHost(this)); }

  /** The placement the popup settled on after flipping, or the requested one while closed. */
  getResolvedPlacement(): string { return getResolvedPlacement(getDateTimePickerHost(this)); }

  protected resolvedPlacement: string | undefined;

  protected dirObserver: MutationObserver | undefined;

  protected lastDirection: string | undefined;

  protected pickCell(view: ViewName, wall: number, event?: MouseEvent): void { getPanelModule(getDateTimePickerHost(this))?.handlePickCell(getDateTimePickerHost(this), view, wall, event); }

  protected pickTime(part: 'hour' | 'minute' | 'second' | 'millisecond', value: number, all?: TimeParts,): void { handlePickTime(getDateTimePickerHost(this), part, value, all); }

  protected readonly onConfirm = (): void => handleConfirm(getDateTimePickerHost(this));

  protected readonly onCancel = (): void => handleCancel(getDateTimePickerHost(this));

  protected cell(view: ViewName, wall: number, label: string, outside = false) { return getPanelModule(getDateTimePickerHost(this))?.handleCell(getDateTimePickerHost(this), view, wall, label, outside) ?? nothing; }

  /** Redraws the cells after data used by `renderDayCell` changed. */
  refreshCells(): void { this.requestUpdate(); }

  protected leftMonth: number | undefined;

  protected scrollPx = 0;

  protected scrollViewport = 0;

  protected monthPx = 288;

  protected scrollTopMonth = 0;

  protected scrollExtra = 0;

  protected scrollBase: number | undefined;

  protected readonly onMonthsScroll = (event: Event): void => handleMonthsScroll(getDateTimePickerHost(this), event);

  /** Scrolls the continuous list to a month, by index or an ISO day. */
  scrollToMonth(target: number | string, options?: { focus?: boolean }): boolean { return handleScrollToMonth(getDateTimePickerHost(this), target, options); }

  /** Metadata for a day: static map, loaded data, resolver (memoised by dayRenderKey), then holidays. */
  getDayMeta(day: string): WarDayMeta | undefined { return getDayMeta(getDateTimePickerHost(this), day); }

  /** Forgets loaded and memoised metadata so the visible month is requested again. */
  invalidateMeta(): void { handleInvalidateMeta(getDateTimePickerHost(this)); }

  /** State and actions for content in the header, navigation and footer slots. */
  getCalendarContext(): WarDateTimePickerCalendarContext { return getCalendarContext(getDateTimePickerHost(this)); }

  protected contextKey = '';

  protected column(label: string, items: { label: string; value: number; selected: boolean }[], pick: (value: number) => void, unit?: WarDateTimePickerTimeUnit,) { return getPanelModule(getDateTimePickerHost(this))?.handleColumn(getDateTimePickerHost(this), label, items, pick, unit) ?? nothing; }

  protected linkedSource: WarDateTimePicker | undefined;

  protected lastDuration: number | undefined;

  protected readonly onLinkedChange = (): void => handleLinkedChange(getDateTimePickerHost(this));

  protected readonly onSelfChange = (): void => handleSelfChange(getDateTimePickerHost(this));

  protected relativeTimer: ReturnType<typeof setInterval> | undefined;

  protected wasViolating = false;

  /** Evaluates relative constraints now (also called on open and focus). */
  refreshRelative(): void { syncRefreshRelative(getDateTimePickerHost(this)); }

  /** Switches the time panel view; a controlled picker only reports it. */
  setTimeView(view: WarDateTimePickerTimeView): void { setTimeView(getDateTimePickerHost(this), view); }

  /** Removable chips for a multiple selection, with a "+N more" summary past `chipLimit`. */
  protected renderChips() { return getPanelModule(getDateTimePickerHost(this))?.renderChips(getDateTimePickerHost(this)) ?? nothing; }

  override render() { return render(getDateTimePickerHost(this)); }
}
