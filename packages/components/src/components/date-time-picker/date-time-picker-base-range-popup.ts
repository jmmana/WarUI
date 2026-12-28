import { featureModule } from '../../base/features.js';
import { handlePatternClose } from './date-time-picker-keyboard-pattern.js';
import { handleClearRanges } from './date-time-picker-multi-range.js';
import { getDateTimePickerHost } from './date-time-picker-host.js';
import { getComparisonSummary, getComparisonRangeValue } from './date-time-picker-comparison.js';
import { applyCombined, handleCancelCombined } from './date-time-picker-combined-value.js';
import { setActiveEdge, handleClearRange } from './date-time-picker-range-values.js';
import { getRangeDateTimes, setRangeTimeValue, getRangeInstants } from './date-time-picker-range-time.js';
import { getInput } from './date-time-picker-text-input.js';
import { getOff, getLocked } from './date-time-picker-form-state.js';
import type { OverlayOptions, OverlayController } from '../../controllers/overlay/overlay-controller.js';
import { type PickerMode, startOfDay } from '@warlockcode/warui-core/datetime/period';
import { handleMedia, handleOverlayClose, handleDiscardConfirm, handleDiscardCancel, syncMedia } from './date-time-picker-popup.js';
import { pickerParts, adoptPartStyles, type WarDateTimePickerTimePanel } from './plugins.js';
import { handleScheduleRollover } from './date-time-picker-lifecycle.js';
import { isoDay } from './day-rules.js';
import { formatTodayWall } from './date-time-picker-formatting.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { getPanelModule, syncPanelPreload } from './date-time-picker-panel-loader.js';
import { type PropertyValues } from 'lit';
import { handleNavigate, getActiveDate } from './date-time-picker-month-navigation.js';
import { handleReposition } from './date-time-picker-popup-position.js';
import { DateTimePickerValidationFormBase } from './date-time-picker-base-validation-form.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

/** Range edits, popup and media state and the connected lifecycle of the date-time picker. */
export class DateTimePickerRangePopupBase extends DateTimePickerValidationFormBase {
  clearRanges(): void { handleClearRanges(getDateTimePickerHost(this)); }

  /** One line describing the primary range and its comparison. */
  getComparisonSummary(): string | undefined { return getComparisonSummary(getDateTimePickerHost(this)); }

  /** Confirms the pending combined edits (combinedApply). */
  applyCombined(): void { applyCombined(getDateTimePickerHost(this)); }

  /** Discards combined edits made since they began (combinedApply). */
  cancelCombined(): void { handleCancelCombined(getDateTimePickerHost(this)); }

  /** Chooses which end of a range the next click edits. */
  setActiveEdge(edge: 'start' | 'end' | undefined): void { setActiveEdge(getDateTimePickerHost(this), edge); }

  clearRange(): void { handleClearRange(getDateTimePickerHost(this)); }

  /** The two ends with their times, honouring all-day and the end boundary. */
  getRangeDateTimes(): { start: string | null; end: string | null } { return getRangeDateTimes(getDateTimePickerHost(this)); }

  protected readonly rangeClock: { start?: string; end?: string } = {};

  /** Sets the start or end time; false when a time rule refuses it. */
  setRangeTimeValue(edge: 'start' | 'end', value: string): boolean { return setRangeTimeValue(getDateTimePickerHost(this), edge, value); }

  /** The two ends as UTC instants in `timeZone`; null for a skipped (gap) time when gaps are rejected. */
  getRangeInstants(): { start: number | null; end: number | null } { return getRangeInstants(getDateTimePickerHost(this)); }

  /** The range being compared against, or undefined when comparison is off. */
  get comparisonRange(): { start: string; end: string } | undefined { return getComparisonRangeValue(getDateTimePickerHost(this)); }

  protected lastComparison: string | undefined;

  protected get input(): HTMLInputElement | null { return getInput(getDateTimePickerHost(this)); }

  protected get off(): boolean { return getOff(getDateTimePickerHost(this)); }

  protected get locked(): boolean { return getLocked(getDateTimePickerHost(this)); }

  protected readonly popupOptions: OverlayOptions = {
    mode: 'popover',
    panel: () =>
      this.renderRoot.querySelector<HTMLElement>('[part=popup]') ?? undefined,
    anchor: () =>
      this.renderRoot.querySelector<HTMLElement>('[part=base]') ?? undefined,
    placement: 'bottom-start',
  };

  /** Created by the `panel` feature, with the panel code. */
  declare protected popup: OverlayController | undefined;

  declare protected sheet: OverlayController | undefined;

  protected mediaQuery: MediaQueryList | undefined;

  protected mediaKey = '';

  protected lastMode: PickerMode | undefined;

  protected warned = new Set<string>();

  protected pendingFocus = false;

  protected readonly onMedia = (): void => handleMedia(getDateTimePickerHost(this));

  protected readonly onOverlayClose = (event: Event): void => handleOverlayClose(getDateTimePickerHost(this), event);

  protected readonly discardConfirm = (): void => handleDiscardConfirm(getDateTimePickerHost(this));

  protected readonly discardCancel = (): void => handleDiscardCancel(getDateTimePickerHost(this));

  /** `keyboardPattern="apg"`: Escape from anywhere in the picker closes it. */
  private readonly handleEscapeKey = (event: KeyboardEvent): void => {
    handlePatternClose(getDateTimePickerHost(this), event);
  };

  override connectedCallback(): void {
    super.connectedCallback();
    syncPanelPreload(getDateTimePickerHost(this));
    if (this.renderRoot instanceof ShadowRoot)
      for (const sheet of pickerParts.styles ?? [])
        adoptPartStyles(this.renderRoot, sheet);
    globalThis.addEventListener?.('war-range-shared', getDateTimePickerHost(this).handleShared);
    this.addEventListener('focusout', getDateTimePickerHost(this).handleFocusOut);
    this.addEventListener('focusin', getDateTimePickerHost(this).handleFocusIn);
    this.addEventListener('keydown', this.handleEscapeKey);
    this.addEventListener('invalid', getDateTimePickerHost(this).handleHostInvalid);
    syncMedia(getDateTimePickerHost(this));
    getDateTimePickerHost(this).coarse = window.matchMedia?.('(pointer: coarse)').matches === true;
    this.toggleAttribute('data-pointer', getDateTimePickerHost(this).coarse);
    if (getDateTimePickerHost(this).coarse) this.setAttribute('data-pointer', 'coarse');
    handleScheduleRollover(getDateTimePickerHost(this));
    const serverToday = this.getAttribute('data-ssr-today');
    if (serverToday !== null)
      void this.updateComplete.then(() => {
        const clientToday = isoDay(formatTodayWall(getDateTimePickerHost(this)));
        getDateTimePickerHost(this).emit('hydrate-reconcile', {
          serverToday,
          clientToday,
          reconciled: serverToday !== clientToday,
        });
        this.requestUpdate();
      });
  }

  protected readonly i18n = new LocalizeController(this);

  protected rolloverTimer: ReturnType<typeof setTimeout> | undefined;

  /** The time panel when its entry was imported, created on first use. */
  protected timePanel(): WarDateTimePickerTimePanel | undefined { return getPanelModule(getDateTimePickerHost(this))?.handleTimePanel(getDateTimePickerHost(this)); }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    getDateTimePickerHost(this).anchorWatch?.disconnect();
    featureModule<typeof import('./features/modal-popup.js')>(this, 'modal')?.handleModalRelease(getDateTimePickerHost(this));
    getDateTimePickerHost(this).timePanelPart?.dispose();
    if (getDateTimePickerHost(this).relativeTimer !== undefined) clearInterval(getDateTimePickerHost(this).relativeTimer);
    getDateTimePickerHost(this).relativeTimer = undefined;
    getDateTimePickerHost(this).linkedSource?.removeEventListener(
      'war-value-change',
      getDateTimePickerHost(this).onLinkedChange,
    );
    getDateTimePickerHost(this).linkedSource = undefined;
    getDateTimePickerHost(this).timeCheck.cancel();
    globalThis.removeEventListener?.('war-range-shared', getDateTimePickerHost(this).handleShared);
    this.scrollCleanup?.();
    this.scrollCleanup = undefined;
    getDateTimePickerHost(this).dirObserver?.disconnect();
    getDateTimePickerHost(this).dirObserver = undefined;
    getDateTimePickerHost(this).back.sync(false);
    clearTimeout(this.rolloverTimer);
    this.mediaQuery?.removeEventListener('change', this.onMedia);
    this.mediaQuery = undefined;
    this.mediaKey = '';
    getDateTimePickerHost(this).panelObserver?.disconnect();
    getDateTimePickerHost(this).panelObserver = undefined;
  }

  protected override update(changed: PropertyValues<WarDateTimePicker>): void {
    const host = getDateTimePickerHost(this);
    const v = host.viewDate;
    if (changed.has('viewDate') && v !== undefined) {
      const ms = v instanceof Date ? v.getTime() : v;
      if (Number.isFinite(ms) && host.model)
        host.cursor = startOfDay(host.model.toWall(ms));
    }
    super.update(changed);
  }

  /** Moves the panel one page in the current view. */
  navigate(direction: 'previous' | 'next', source: 'button' | 'keyboard' | 'swipe' | 'api' | 'drag' = 'button',): void { handleNavigate(getDateTimePickerHost(this), direction, source); }

  /** Date the panel is showing (the focused date). */
  get activeDate(): Date { return getActiveDate(getDateTimePickerHost(this)); }

  protected resizeCleanup: (() => void) | undefined;

  /** Recomputes the popup position, for layout changes the browser does not report. */
  reposition(): void { handleReposition(getDateTimePickerHost(this)); }

  protected scrollCleanup: (() => void) | undefined;

  protected wasOpen = false;
}
