import { getKeyBindingIssues, type WarDateTimePickerKeyBindingIssue } from './keymap-validate.js';
import type { WarDateTimePickerKeyBindings } from './keymap.js';
import { setDisabledState, getTouched, getDirty, handleFormStateRestoreCallback } from './date-time-picker-form-state.js';
import { getDateTimePickerHost } from './date-time-picker-host.js';
import { AsyncCheck } from './validation.js';
import { setCustomValidity, getValidationMessage, getWillValidate, handleCheckValidity, handleReportValidity, handleHostInvalid } from './date-time-picker-validation.js';
import { handleReloadAvailability, getDisabledReason } from './date-time-picker-availability.js';
import { getKeyConflicts } from './date-time-picker-api-events.js';
import { getShortcuts, type WarDateTimePickerShortcut } from './date-time-picker-shortcuts.js';
import { getTimeMinutes } from './date-time-picker-time-limits.js';
import { type ConstraintSet } from './constraints.js';
import { handleConstraints, getConstraintConflicts } from './date-time-picker-constraints.js';
import { handleFocusIn, handleFocusOut } from './date-time-picker-text-input.js';
import { type WarDateTimePickerRange, EMPTY_RANGE } from './range-selection.js';
import { applyRange, setRange, getRangePeriods, getRangeOutput, setRangeOutput } from './date-time-picker-range-values.js';
import { type WarDateTimePickerSelectionSource, type WarDateTimePickerSelection } from './multi-selection.js';
import { getPanelModule } from './date-time-picker-panel-loader.js';
import { getSelectedDates, getSelectedValues, setSelectedDates, getSelectionMode } from './date-time-picker-multi-select.js';
import { handleVetted } from './date-time-picker-day-selection.js';
import { type WarDateTimePickerPeriod } from './range-granularity.js';
import { handleUndo, handleRedo } from './date-time-picker-range-history.js';
import { handleReevaluateBounds, getSpanLength, getRangeError } from './date-time-picker-range-validation.js';
import { getComparisonRange, setComparison } from './date-time-picker-comparison.js';
import { type WarDateTimePickerCompareMode, type WarDateTimePickerNamedRange } from './range-compare.js';
import { getCombinedValue, formatSerializeCombined, parseCombinedValue, handleShared } from './date-time-picker-combined-value.js';
import { handleAddRange, handleRemoveRange, updateRange, handleMoveRange } from './date-time-picker-multi-range.js';
import { DateTimePickerStatePresetsBase } from './date-time-picker-base-state-presets.js';

/** Validation, form participation, shortcuts and focus-in handling of the date-time picker. */
export class DateTimePickerValidationFormBase extends DateTimePickerStatePresetsBase {
  /** Form-adapter contract: disables or enables the picker from the outside. */
  setDisabledState(disabled: boolean): void { setDisabledState(getDateTimePickerHost(this), disabled); }

  protected readonly asyncCheck = new AsyncCheck(() => {
    this.requestUpdate();
  });

  protected customMessage = '';

  protected rangeProblem: string | undefined;

  protected typedRangeBad = false;

  protected hoverWall: number | undefined;

  protected validationKey = '';

  protected jumpBuffer = '';

  /** Why the next `open-change` happens, when a key caused it. */
  protected openCause: 'keyboard' | 'escape' | undefined;

  protected jumpTimer: ReturnType<typeof setTimeout> | undefined;

  protected submitted = false;

  protected isTouched = false;

  protected isDirty = false;

  protected formDisabled = false;

  /** True once focus has left the control. */
  get touched(): boolean { return getTouched(getDateTimePickerHost(this)); }

  /** True once the user changed the value since the last reset. */
  get dirty(): boolean { return getDirty(getDateTimePickerHost(this)); }

  setCustomValidity(message: string): void { setCustomValidity(getDateTimePickerHost(this), message); }

  get validationMessage(): string { return getValidationMessage(getDateTimePickerHost(this)); }

  get willValidate(): boolean { return getWillValidate(getDateTimePickerHost(this)); }

  checkValidity(): boolean { return handleCheckValidity(getDateTimePickerHost(this)); }

  reportValidity(): boolean { return handleReportValidity(getDateTimePickerHost(this)); }

  formStateRestoreCallback(state: unknown): void { handleFormStateRestoreCallback(getDateTimePickerHost(this), state); }

  /** Forgets loaded availability so the visible month is requested again. */
  reloadAvailability(): void { handleReloadAvailability(getDateTimePickerHost(this)); }

  /** Every grid command with the chords that run it. */
  getShortcuts(options?: { symbols?: boolean }): WarDateTimePickerShortcut[] { return getShortcuts(getDateTimePickerHost(this), options); }

  /** The problems of `keyBindings`, or of the bindings given. */
  validateKeyBindings(bindings?: WarDateTimePickerKeyBindings): WarDateTimePickerKeyBindingIssue[] {
    const host = getDateTimePickerHost(this);
    return getKeyBindingIssues(bindings ?? host.keyBindings, host.platform);
  }

  /** Chords bound to more than one command. */
  getKeyConflicts(): { chord: string; commands: string[] }[] { return getKeyConflicts(getDateTimePickerHost(this)); }

  /** Why a `yyyy-mm-dd` day cannot be chosen, or undefined. */
  getDisabledReason(day: string): string | undefined { return getDisabledReason(getDateTimePickerHost(this), day); }

  /** Minutes of the day of the chosen time, or undefined. */
  getTimeMinutes(): number | undefined { return getTimeMinutes(getDateTimePickerHost(this)); }

  /** Constraints with the preset, relative bounds, link and lists folded in. */
  protected getConstraints(): ConstraintSet { return handleConstraints(getDateTimePickerHost(this)); }

  /** Settings that contradict each other, so nothing could be picked. */
  getConstraintConflicts(): string[] { return getConstraintConflicts(getDateTimePickerHost(this)); }

  protected readonly handleFocusIn = (): void => handleFocusIn(getDateTimePickerHost(this));

  protected readonly handleFocusOut = (event: FocusEvent): void => handleFocusOut(getDateTimePickerHost(this), event);

  protected readonly handleHostInvalid = (): void => handleHostInvalid(getDateTimePickerHost(this));

  /** Stores a range chosen by the user and announces it. */
  protected applyRange(range: WarDateTimePickerRange, history = true): void { applyRange(getDateTimePickerHost(this), range, history); }

  protected handlePickRangeDay(wall: number, source: WarDateTimePickerSelectionSource = 'api',): void { getPanelModule(getDateTimePickerHost(this))?.handlePickRangeDay(getDateTimePickerHost(this), wall, source); }

  /** The chosen days, sorted unless `selectionOrder` is `pick-order`. */
  getSelectedDates(): string[] { return getSelectedDates(getDateTimePickerHost(this)); }

  /** The chosen days in the configured value type (ISO strings by default). */
  getSelectedValues(): (string | number | Date)[] { return getSelectedValues(getDateTimePickerHost(this)); }

  setSelectedDates(days: readonly string[]): boolean { return setSelectedDates(getDateTimePickerHost(this), days); }

  /** Runs `war-before-selection-change`; undefined means vetoed. */
  protected handleVetted(value: unknown, source: WarDateTimePickerSelectionSource, mode: WarDateTimePickerSelection = getSelectionMode(getDateTimePickerHost(this)) ?? 'single',): { value: unknown } | undefined { return handleVetted(getDateTimePickerHost(this), value, source, mode); }

  /** Sets both ends as a user would; false when a range rule refuses it. */
  setRange(start: string, end: string | null = null): boolean { return setRange(getDateTimePickerHost(this), start, end); }

  /** The periods a range covers, with labels. */
  getRangePeriods(): WarDateTimePickerPeriod[] { return getRangePeriods(getDateTimePickerHost(this)); }

  /** The range in the shape, end boundary and date type the consumer configured. */
  getRangeOutput(): unknown { return getRangeOutput(getDateTimePickerHost(this)); }

  /** Sets the range from a value in the configured shape; false when it cannot be read. */
  setRangeOutput(raw: unknown): boolean { return setRangeOutput(getDateTimePickerHost(this), raw); }

  /** Steps back through range edits; false when there is nothing to undo. */
  undo(): boolean { return handleUndo(getDateTimePickerHost(this)); }

  /** Re-applies an undone range edit. */
  redo(): boolean { return handleRedo(getDateTimePickerHost(this)); }

  /** Recomputes `minRelative`/`maxRelative` against today (call after midnight or a clock change). */
  reevaluateBounds(): void { handleReevaluateBounds(getDateTimePickerHost(this)); }

  /** Days in a range, leaving out disabled days when spanExcludesDisabled. */
  getSpanLength(range = getDateTimePickerHost(this).rangeValue ?? EMPTY_RANGE): number { return getSpanLength(getDateTimePickerHost(this), range); }

  /** The error text for the current range problem, once validateOn allows showing it. */
  getRangeError(): string | undefined { return getRangeError(getDateTimePickerHost(this)); }

  /** The comparison range for the current primary range, or undefined. */
  getComparisonRange(): { start: string; end: string } | undefined { return getComparisonRange(getDateTimePickerHost(this)); }

  /** One object holding the primary range, comparison, mode and extra ranges. */
  getCombinedValue(): { primary: WarDateTimePickerRange | undefined; comparison: { start: string; end: string } | undefined; mode: WarDateTimePickerCompareMode | undefined; ranges: WarDateTimePickerNamedRange[]; } { return getCombinedValue(getDateTimePickerHost(this)); }

  /** The combined value as JSON text. */
  serializeCombined(): string { return formatSerializeCombined(getDateTimePickerHost(this)); }

  /** Restores a combined value from JSON text; false when it cannot be read. */
  parseCombinedValue(text: string): boolean { return parseCombinedValue(getDateTimePickerHost(this), text); }

  protected readonly handleShared = (event: Event): void => handleShared(getDateTimePickerHost(this), event);

  /** Switches the comparison on or off, or picks its mode (and custom range). */
  setComparison(value: WarDateTimePickerCompareMode | { start: string; end: string } | null,): void { setComparison(getDateTimePickerHost(this), value); }

  /** Adds a range to the list; false when the limit or overlap policy refuses it. */
  addRange(range: WarDateTimePickerNamedRange): boolean { return handleAddRange(getDateTimePickerHost(this), range); }

  removeRange(index: number): boolean { return handleRemoveRange(getDateTimePickerHost(this), index); }

  updateRange(index: number, patch: Partial<WarDateTimePickerNamedRange>,): boolean { return updateRange(getDateTimePickerHost(this), index, patch); }

  /** Moves a range within the list (reordering labels). */
  moveRange(from: number, to: number): boolean { return handleMoveRange(getDateTimePickerHost(this), from, to); }
}
