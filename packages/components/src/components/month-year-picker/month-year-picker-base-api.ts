import { asText, getMode, setMode, getValue, getPeriodRange, clear } from './month-year-picker-value-api.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type {
  WarMonthYearPickerMode,
  WarMonthYearPickerValue,
  WarMonthYearPickerPeriodRange,
  WarMonthYearPickerValueInput,
  WarMonthYearPickerView,
} from './month-year-picker-model.js';
import { selectPeriod, stepPeriod, show, hide } from './month-year-picker-value-api.js';
import { _todayDate, _isReducedMotion, _announceView, getView } from './month-year-picker-view-api.js';
import { setView, drillUp, drillDown } from './month-year-picker-view-api.js';
import { _resolvedDir, _isYearFullyDisabled, _findNextEnabledYear, _scheduleNavAnnouncement } from './month-year-picker-nav-announce.js';
import { getVisibleRange, navigate } from './month-year-picker-navigate.js';
import type {
  WarMonthYearPickerVisibleRange,
  WarMonthYearPickerNavKind,
  WarMonthYearPickerNavDirection,
} from './month-year-picker-nav.js';
import { goTo, goToToday, scrollToValue, _handleGridWheel, _handleGridTouchStart, _handleGridTouchEnd, navigateTo } from './month-year-picker-paging.js';
import { focusCell } from './month-year-picker-paging.js';
import { validity } from './month-year-picker-validity.js';
import type { WarMonthYearPickerMultiValidity } from './month-year-picker-multi.js';
import { MonthYearPickerConstraintsBase } from './month-year-picker-base-constraints.js';

/** Holds the public mode, value, view, navigation and validity API of the month-year picker. */
export abstract class MonthYearPickerApiBase extends MonthYearPickerConstraintsBase {
  /** Text alternative for assistive technologies. */
  override asText(): string[] {
    return asText(getMonthYearPickerHost(this));
  }

  /** Returns the active selection mode synchronously. */
  getMode(): WarMonthYearPickerMode {
    return getMode(getMonthYearPickerHost(this));
  }

  /** Switches the active mode programmatically. Returns false if rejected or vetoed. */
  setMode(nextMode: WarMonthYearPickerMode): boolean {
    return setMode(getMonthYearPickerHost(this), nextMode);
  }

  /** Returns the current canonical value or null. */
  getValue(): WarMonthYearPickerValue | null {
    return getValue(getMonthYearPickerHost(this));
  }

  /** Returns the ISO period range for the current/last value, or null in month-only mode. */
  getPeriodRange(): WarMonthYearPickerPeriodRange | null {
    return getPeriodRange(getMonthYearPickerHost(this));
  }

  /** Clears the current selection without changing the mode. */
  clear(): void {
    clear(getMonthYearPickerHost(this));
  }

  /** Selects a period programmatically. Returns false if invalid, incompatible, or disabled. */
  selectPeriod(input: WarMonthYearPickerValueInput): boolean {
    return selectPeriod(getMonthYearPickerHost(this), input);
  }

  /** Steps the current selection by delta periods in the active mode. */
  stepPeriod(delta: number): boolean {
    return stepPeriod(getMonthYearPickerHost(this), delta);
  }

  /** Opens the picker popup. */
  show(): void {
    show(getMonthYearPickerHost(this));
  }

  /** Closes the picker popup. */
  hide(reason = 'api'): void {
    hide(getMonthYearPickerHost(this), reason);
  }

  protected _todayDate(): Date {
    return _todayDate(getMonthYearPickerHost(this));
  }

  protected _isReducedMotion(): boolean {
    return _isReducedMotion(getMonthYearPickerHost(this));
  }

  protected _announceView(view: WarMonthYearPickerView): void {
    _announceView(getMonthYearPickerHost(this), view);
  }

  /** Returns the currently displayed panel view. */
  getView(): WarMonthYearPickerView {
    return getView(getMonthYearPickerHost(this));
  }

  /** Programmatically changes the view. Returns a promise resolving after any transition. */
  setView(
    nextView: WarMonthYearPickerView,
    reason: 'drill-up' | 'drill-down' | 'api' | 'reopen' | 'prop' = 'api',
  ): Promise<boolean> {
    return setView(getMonthYearPickerHost(this), nextView, reason);
  }

  /** Drills up one view level toward topmostView. Resolves false if already at topmostView. */
  drillUp(): Promise<boolean> {
    return drillUp(getMonthYearPickerHost(this));
  }

  /** Drills down one view level toward deepestView. Resolves false if already at deepestView. */
  drillDown(targetYear?: number): Promise<boolean> {
    return drillDown(getMonthYearPickerHost(this), targetYear);
  }

  protected _resolvedDir(): 'ltr' | 'rtl' {
    return _resolvedDir(getMonthYearPickerHost(this));
  }

  protected _isYearFullyDisabled(year: number): boolean {
    return _isYearFullyDisabled(getMonthYearPickerHost(this), year);
  }

  protected _findNextEnabledYear(
    fromYear: number,
    sign: 1 | -1,
    stepYears: number,
  ): number | null {
    return _findNextEnabledYear(
      getMonthYearPickerHost(this),
      fromYear,
      sign,
      stepYears,
    );
  }

  protected _scheduleNavAnnouncement(text: string): void {
    _scheduleNavAnnouncement(getMonthYearPickerHost(this), text);
  }

  /** Returns the inclusive start and end year/month of the currently visible page. */
  getVisibleRange(): WarMonthYearPickerVisibleRange {
    return getVisibleRange(getMonthYearPickerHost(this));
  }

  /** Pages the current view forward or backward by its view-aware step or fast-jump step. */
  navigate(
    stepOrDirection: number | 'prev' | 'next',
    kind: WarMonthYearPickerNavKind = 'step',
    panelIndex?: number,
  ): {
    view: WarMonthYearPickerView;
    direction: WarMonthYearPickerNavDirection;
    periodStart: number;
    periodEnd: number;
    canceled?: boolean;
  } {
    return navigate(
      getMonthYearPickerHost(this),
      stepOrDirection,
      kind,
      panelIndex,
    );
  }

  /** Navigates directly to a target date, clamping to bounds and throwing a typed error on invalid input. */
  goTo(target: Date | string | { year: number; month?: number }): {
    year: number;
    month: number;
    clamped: boolean;
  } {
    return goTo(getMonthYearPickerHost(this), target);
  }

  /** Navigates to the page containing today (and optionally selects today when todayButtonMode='select'). */
  goToToday(): boolean {
    return goToToday(getMonthYearPickerHost(this));
  }

  /** Re-centers the active view or scroll list on the currently selected value (or initialViewDate/today). */
  scrollToValue(): void {
    scrollToValue(getMonthYearPickerHost(this));
  }

  protected _handleGridWheel(event: WheelEvent): void {
    _handleGridWheel(getMonthYearPickerHost(this), event);
  }

  protected _handleGridTouchStart(event: TouchEvent): void {
    _handleGridTouchStart(getMonthYearPickerHost(this), event);
  }

  protected _handleGridTouchEnd(event: TouchEvent): void {
    _handleGridTouchEnd(getMonthYearPickerHost(this), event);
  }

  /** Navigates the active period to target year/month, clamping to minPeriod/maxPeriod if set. */
  navigateTo(target: {
    year: number;
    month?: number;
  }): Promise<{ year: number; month?: number; clamped: boolean }> {
    return navigateTo(getMonthYearPickerHost(this), target);
  }

  /** Focuses a cell by index in the current grid and emits war-focus-change. */
  focusCell(index: number): void {
    focusCell(getMonthYearPickerHost(this), index);
  }

  /** Validity state for form integration (A03-F23). */
  get validity(): WarMonthYearPickerMultiValidity {
    return validity(getMonthYearPickerHost(this));
  }
}
