import { type WarDateTimePickerRange } from './range-selection.js';
import { getState, handleWriteValue } from './date-time-picker-value.js';
import { getDateTimePickerHost } from './date-time-picker-host.js';
import { getRange, getBookingRange } from './date-time-picker-range-values.js';
import { focus } from './date-time-picker-text-input.js';
import { handleFormResetCallback, handleFormDisabledCallback, getPristine, getEffectiveDisabled, handleMarkPristine, handleMarkUntouched, syncRegisterOnChange, syncRegisterOnTouched } from './date-time-picker-form-state.js';
import { type WarDateTimePickerMessages } from './strings.js';
import { BackButton } from './gestures.js';
import { handleText, handleUi, handleDigits } from './date-time-picker-locale.js';
import { type WarDateTimePickerPreset } from './presets.js';
import { handlePresetList, togglePinnedPreset, handleValidatePreset, handlePresetRange, getActivePreset, applyPreset, handlePresetKey, renderPresets, handlePanelDown, handlePanelUp } from './date-time-picker-presets.js';
import { handlePinRelative } from './date-time-picker-relative-dates.js';
import { type ViewName } from '@warlockcode/warui-core/datetime/period';
import { getPanelModule } from './date-time-picker-panel-loader.js';
import { getSelectionState } from './date-time-picker-day-selection.js';
import { formatExportTheme, handleImportTheme, getHeadless, getThemeTokens } from './date-time-picker-theme.js';
import { AvailabilityStore } from './availability.js';
import { TimeAsyncCheck, type WarDateTimePickerTimeError } from './time-rules.js';
import { getValidationPending, handleRetryValidation, getErrors, getErrorMessages, setServerErrors } from './date-time-picker-validation.js';
import { DateTimePickerPresetsZonesBase } from './date-time-picker-base-presets-zones.js';

/** Readings, preset lists, drag handling and theme export of the date-time picker. */
export class DateTimePickerStatePresetsBase extends DateTimePickerPresetsZonesBase {
  /** Snapshot of the picker for code that cannot subscribe to events. */
  getState(): { value: WarDateTimePickerRange | null; isOpen: boolean; visibleMonth: string; activeView: string; } { return getState(getDateTimePickerHost(this)); }

  /** The current range, or null while nothing is selected. */
  getRange(): WarDateTimePickerRange | null { return getRange(getDateTimePickerHost(this)); }

  /** The range as submitted: with `exclusiveEnd` the end is the day after the last night. */
  getBookingRange(): WarDateTimePickerRange | null { return getBookingRange(getDateTimePickerHost(this)); }

  override focus(options?: FocusOptions): void { focus(getDateTimePickerHost(this), options); }

  formResetCallback(): void { handleFormResetCallback(getDateTimePickerHost(this)); }

  formDisabledCallback(disabled: boolean): void { handleFormDisabledCallback(getDateTimePickerHost(this), disabled); }

  protected anchorDay: string | undefined;

  protected readonly packs = new Map<string, WarDateTimePickerMessages>();

  protected readonly missingReported = new Set<string>();

  protected packRequested = new Set<string>();

  protected readonly back = new BackButton(() => {
    getDateTimePickerHost(this).hide();
  });

  protected pointerStart: { x: number; y: number } | undefined;

  protected dragFrom: number | undefined;

  protected sheets: CSSStyleSheet[] | undefined;

  protected desktopValues: Record<string, unknown> | undefined;

  protected isUrlRead = false;

  /** Interface text for a key, following the fallback chain. */
  text(key: string, values: Record<string, string | number> = {}): string { return handleText(getDateTimePickerHost(this), key, values); }

  /** English `fallback` unless translation was asked for. */
  protected getUi(key: string, fallback: string, values: Record<string, string | number> = {},): string { return handleUi(getDateTimePickerHost(this), key, fallback, values); }

  protected getDigits(text: string): string { return handleDigits(getDateTimePickerHost(this), text); }

  protected getPresetList(): WarDateTimePickerPreset[] { return handlePresetList(getDateTimePickerHost(this)); }

  /** Pins or unpins a preset (kept first); persisted under presetStorage when set. */
  togglePinnedPreset(id: string): void { togglePinnedPreset(getDateTimePickerHost(this), id); }

  /** The reason a preset's range breaks a rule, or undefined when it can be applied. */
  validatePreset(id: string): string | undefined { return handleValidatePreset(getDateTimePickerHost(this), id); }

  protected getPresetRange(id: string) { return handlePresetRange(getDateTimePickerHost(this), id); }

  /** The preset whose range equals the current value. */
  getActivePreset(): string | undefined { return getActivePreset(getDateTimePickerHost(this)); }

  /** Applies a preset by id or expression; `war-before-preset` can cancel it. */
  applyPreset(id: string): boolean { return applyPreset(getDateTimePickerHost(this), id); }

  /** Turns the rolling expression into fixed dates. */
  pinRelative(): void { handlePinRelative(getDateTimePickerHost(this)); }

  protected readonly handlePresetKey = (event: KeyboardEvent): void => handlePresetKey(getDateTimePickerHost(this), event);

  protected renderPresets() { return renderPresets(getDateTimePickerHost(this)); }

  protected readonly handlePanelDown = (event: PointerEvent): void => handlePanelDown(getDateTimePickerHost(this), event);

  protected readonly handlePanelUp = (event: PointerEvent): void => handlePanelUp(getDateTimePickerHost(this), event);

  protected handleDragStart(view: ViewName, wall: number, event?: PointerEvent): void { getPanelModule(getDateTimePickerHost(this))?.handleDragStart(getDateTimePickerHost(this), view, wall, event); }

  /** The selection phase: idle, start-pending, dragging, edge-dragging or complete. */
  getSelectionState(): { phase: 'idle' | 'start-pending' | 'dragging' | 'edge-dragging' | 'complete'; activeEdge: 'start' | 'end' | undefined; } { return getSelectionState(getDateTimePickerHost(this)); }

  /** Serializes the theme tokens as JSON a theme builder can store. */
  exportTheme(): string { return formatExportTheme(getDateTimePickerHost(this)); }

  /** Applies tokens from `exportTheme()`; unknown names are ignored. Returns the names applied. */
  importTheme(json: string): string[] { return handleImportTheme(getDateTimePickerHost(this), json); }

  /** State and attribute bags for building a custom UI on top of the picker. */
  getHeadless(): { open: boolean; value: unknown; input: Record<string, string>; trigger: Record<string, string>; popup: Record<string, string>; } { return getHeadless(getDateTimePickerHost(this)); }

  /** The theme custom properties and their current values on this instance. */
  getThemeTokens(): Record<string, string> { return getThemeTokens(getDateTimePickerHost(this)); }

  protected readonly availability = new AvailabilityStore(() => {
    this.requestUpdate();
  });

  protected readonly timeCheck = new TimeAsyncCheck(() => {
    getDateTimePickerHost(this).pendingTick++;
    getDateTimePickerHost(this).emit('validation-pending', { pending: this.timeCheck.pending });
  });

  /** True while an `asyncTimeValidator` check of the chosen time is running. */
  get validationPending(): boolean { return getValidationPending(getDateTimePickerHost(this)); }

  /** Checks the chosen time again after a failed async check. */
  retryValidation(): void { handleRetryValidation(getDateTimePickerHost(this)); }

  protected errorCache: { key: string; list: WarDateTimePickerTimeError[] } = {
    key: '',
    list: [],
  };

  /** Every current error: the built-in one, else the custom ones, then errors set by the server. */
  getErrors(): WarDateTimePickerTimeError[] { return getErrors(getDateTimePickerHost(this)); }

  /** The messages for the current errors, after `mapErrors`. */
  getErrorMessages(): string[] { return getErrorMessages(getDateTimePickerHost(this)); }

  protected serverErrors: string[] = [];

  /** Shows errors from the server; they clear on the next value change or with an empty list. */
  setServerErrors(messages: string[]): void { setServerErrors(getDateTimePickerHost(this), messages); }

  /** False once the user changed the value; `markPristine()` starts over. */
  get pristine(): boolean { return getPristine(getDateTimePickerHost(this)); }

  /** True while the picker is disabled itself or by a fieldset or form. */
  get effectiveDisabled(): boolean { return getEffectiveDisabled(getDateTimePickerHost(this)); }

  markPristine(): void { handleMarkPristine(getDateTimePickerHost(this)); }

  markUntouched(): void { handleMarkUntouched(getDateTimePickerHost(this)); }

  protected changeCallback: ((value: unknown) => void) | undefined;

  protected touchedCallback: (() => void) | undefined;

  /** Form-adapter contract: writes a value from the outside without reporting it back. */
  writeValue(value: string | null): void { handleWriteValue(getDateTimePickerHost(this), value); }

  protected silent = false;

  /** Form-adapter contract: calls `fn` with every user-driven value change. */
  registerOnChange(fn: (value: unknown) => void): void { syncRegisterOnChange(getDateTimePickerHost(this), fn); }

  /** Form-adapter contract: calls `fn` the first time focus leaves the picker. */
  registerOnTouched(fn: () => void): void { syncRegisterOnTouched(getDateTimePickerHost(this), fn); }
}
