import { limits, buttonValue, isLink, selectables, buttonValues, indexOfValue, current, ordered, selectedValues } from './button-group-value-queries.js';
import { getButtonGroupHost } from './button-group-host.js';
import { fromProps, defaultList, clearVisible, isBlocked, unmanage, isMixedValue, applyMixedBase, syncSelection, setCheck, placeIndicator } from './button-group-mixed-selection.js';
import { buttons } from './button-group-layout-state.js';
import { say, refuse, setSelection, request, toggle, onClick } from './button-group-selection-actions.js';
import { clear, selectAll, invert, reset } from './button-group-selection-bulk.js';
import { text } from './button-group-slot-content.js';
import type { LimitKind } from './group-selection.js';
import type { WarButtonGroupChangeSource } from './button-group-types.js';
import { select, focus, selectedRange } from './button-group-selection-bulk.js';
import { getOptionData, clearPersisted } from './button-group-form-lifecycle.js';
import type { WarButtonGroupDateRange } from './button-group-toolbar.js';
import { ButtonGroupLayoutMenuBase } from './button-group-base-layout-menu.js';

/** Holds the value limits, selection, mixed state and clear, select and reset handling of the button group. */
export class ButtonGroupSelectionBase extends ButtonGroupLayoutMenuBase {
  protected limits() {
    return limits(getButtonGroupHost(this));
  }

  /** The value of a button: its `value` property (any type) or, when empty, its label. */
  protected buttonValue(button: HTMLElement): unknown {
    return buttonValue(getButtonGroupHost(this), button);
  }

  protected isLink(button: HTMLElement): boolean {
    return isLink(getButtonGroupHost(this), button);
  }

  /** Buttons that take part in the selection (links only navigate). */
  protected selectables(): HTMLElement[] {
    return selectables(getButtonGroupHost(this));
  }

  protected buttonValues(): unknown[] {
    return buttonValues(getButtonGroupHost(this));
  }

  protected indexOfValue(value: unknown): number {
    return indexOfValue(getButtonGroupHost(this), value);
  }

  /** Selected values that exist on a button, in button order. */
  protected current(): unknown[] {
    return current(getButtonGroupHost(this));
  }

  protected ordered(list: readonly unknown[]): unknown[] {
    return ordered(getButtonGroupHost(this), list);
  }

  /** Values currently selected, in button order (empty in `action` mode). */
  get selectedValues(): readonly unknown[] {
    return selectedValues(getButtonGroupHost(this));
  }

  protected fromProps(): unknown[] {
    return fromProps(getButtonGroupHost(this));
  }

  protected defaultList(): unknown[] {
    return defaultList(getButtonGroupHost(this));
  }

  protected get clearVisible(): boolean {
    return clearVisible(getButtonGroupHost(this));
  }

  protected isBlocked(button: HTMLElement): boolean {
    return isBlocked(getButtonGroupHost(this), button);
  }

  protected unmanage(button: HTMLElement): void {
    unmanage(getButtonGroupHost(this), button);
  }

  protected isMixedValue(button: HTMLElement, value: unknown): boolean {
    return isMixedValue(getButtonGroupHost(this), button, value);
  }

  protected applyMixedBase(button: HTMLElement, mixed: boolean): void {
    applyMixedBase(getButtonGroupHost(this), button, mixed);
  }

  /** Mirrors the selection on the buttons: `pressed`, mixed state, a marker and the optional check. */
  protected syncSelection(buttons: HTMLElement[]): void {
    syncSelection(getButtonGroupHost(this), buttons);
  }

  protected setCheck(button: HTMLElement, on: boolean): void {
    setCheck(getButtonGroupHost(this), button, on);
  }

  /** Positions the sliding indicator under the selected button. */
  protected placeIndicator(): void {
    placeIndicator(getButtonGroupHost(this));
  }

  protected say(text: string): void {
    say(getButtonGroupHost(this), text);
  }

  protected refuse(kind: LimitKind, value: unknown): void {
    refuse(getButtonGroupHost(this), kind, value);
  }

  /** Writes the selection and mirrors it on `value` and `values`. */
  protected setSelection(next: unknown[]): void {
    setSelection(getButtonGroupHost(this), next);
  }

  /** Asks to change the selection; the host may cancel, or own the state when `controlled`. */
  protected request(
    list: unknown[],
    source: WarButtonGroupChangeSource,
    interactionSource: 'pointer' | 'keyboard' | 'api' = 'pointer',
  ): boolean {
    return request(getButtonGroupHost(this), list, source, interactionSource);
  }

  protected toggle(value: unknown): boolean {
    return toggle(getButtonGroupHost(this), value);
  }

  protected readonly onClick = (event: MouseEvent): void =>
    onClick(getButtonGroupHost(this), event);

  /** Clears the selection. Returns false when nothing changed or `min`/`required` forbids it. */
  clear(): boolean {
    return clear(getButtonGroupHost(this));
  }

  /** Selects every enabled button, up to `max`. `multiple` mode only. */
  selectAll(): boolean {
    return selectAll(getButtonGroupHost(this));
  }

  /** Inverts the selection of every enabled button. Refused when the result breaks `min` or `max`. */
  invert(): boolean {
    return invert(getButtonGroupHost(this));
  }

  /** Restores the default selection (`default-value(s)`, else the initial one) and clears any persisted choice. */
  reset(): boolean {
    return reset(getButtonGroupHost(this));
  }

  /**
   * Imperatively selects a value (or array of values in `multiple` mode).
   * Safe before mount, with removed nodes, and across rapid synchronous calls.
   * Emits `war-change-request` (cancelable), then `war-change`, then `war-button-group-interaction`.
   */
  select(target: unknown): boolean {
    return select(getButtonGroupHost(this), target);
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
    return selectedRange(getButtonGroupHost(this));
  }

  /** Returns the original option payload attached to a button or value. */
  getOptionData(target?: unknown): unknown {
    return getOptionData(getButtonGroupHost(this), target);
  }

  /** Clears the persisted storage entry for `persistKey`, if any. */
  clearPersisted(): boolean {
    return clearPersisted(getButtonGroupHost(this));
  }
}
