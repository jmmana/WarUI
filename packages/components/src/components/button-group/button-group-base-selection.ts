import { getCurrent, selectedValues } from './button-group-value-queries.js';
import { getButtonGroupHost } from './button-group-host.js';
import { applyRequest, toggle, handleClick } from './button-group-selection-actions.js';
import { applyClear, applySelectAll, applyInvert, applyReset } from './button-group-selection-bulk.js';
import type { WarButtonGroupChangeSource } from './button-group-types.js';
import { applySelect, focus, getSelectedRange } from './button-group-selection-bulk.js';
import { getOptionData, applyClearPersisted } from './button-group-form-lifecycle.js';
import type { WarButtonGroupDateRange } from './button-group-toolbar.js';
import { ButtonGroupLayoutMenuBase } from './button-group-base-layout-menu.js';

/** Holds the value limits, selection, mixed state and clear, select and reset handling of the button group. */
export class ButtonGroupSelectionBase extends ButtonGroupLayoutMenuBase {

  /** Selected values that exist on a button, in button order. */
  protected current(): unknown[] {
    return getCurrent(getButtonGroupHost(this));
  }

  /** Values currently selected, in button order (empty in `action` mode). */
  get selectedValues(): readonly unknown[] {
    return selectedValues(getButtonGroupHost(this));
  }

  /** Asks to change the selection; the host may cancel, or own the state when `controlled`. */
  protected request(
    list: unknown[],
    source: WarButtonGroupChangeSource,
    interactionSource: 'pointer' | 'keyboard' | 'api' = 'pointer',
  ): boolean {
    return applyRequest(getButtonGroupHost(this), list, source, interactionSource);
  }

  protected toggle(value: unknown): boolean {
    return toggle(getButtonGroupHost(this), value);
  }

  protected readonly onClick = (event: MouseEvent): void =>
    handleClick(getButtonGroupHost(this), event);

  /** Clears the selection. Returns false when nothing changed or `min`/`required` forbids it. */
  clear(): boolean {
    return applyClear(getButtonGroupHost(this));
  }

  /** Selects every enabled button, up to `max`. `multiple` mode only. */
  selectAll(): boolean {
    return applySelectAll(getButtonGroupHost(this));
  }

  /** Inverts the selection of every enabled button. Refused when the result breaks `min` or `max`. */
  invert(): boolean {
    return applyInvert(getButtonGroupHost(this));
  }

  /** Restores the default selection (`default-value(s)`, else the initial one) and clears any persisted choice. */
  reset(): boolean {
    return applyReset(getButtonGroupHost(this));
  }

  /**
   * Imperatively selects a value (or array of values in `multiple` mode).
   * Safe before mount, with removed nodes, and across rapid synchronous calls.
   * Emits `war-change-request` (cancelable), then `war-change`, then `war-button-group-interaction`.
   */
  select(target: unknown): boolean {
    return applySelect(getButtonGroupHost(this), target);
  }

  /**
   * Imperatively moves focus into the group (or to a specific button by `index` or `value`).
   * Safe before mount and when target nodes have been removed.
   */
  override focus(
    options?: FocusOptions & { index?: number; value?: unknown },
  ): void {
    focus(getButtonGroupHost(this), options);
  }

  /** Returns the resolved date range for `pattern="range"` (or `null` outside range pattern). */
  get selectedRange(): WarButtonGroupDateRange | null {
    return getSelectedRange(getButtonGroupHost(this));
  }

  /** Returns the original option payload attached to a button or value. */
  getOptionData(target?: unknown): unknown {
    return getOptionData(getButtonGroupHost(this), target);
  }

  /** Clears the persisted storage entry for `persistKey`, if any. */
  clearPersisted(): boolean {
    return applyClearPersisted(getButtonGroupHost(this));
  }
}
