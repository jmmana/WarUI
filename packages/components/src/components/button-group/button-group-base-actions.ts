import { handleClear, syncForm, formResetCallback, formDisabledCallback, formStateRestoreCallback } from './button-group-form-lifecycle.js';
import { getDetailOf, focusButton, getButtonAt, formatBadge } from './button-group-button-lookup.js';
import { getButtonGroupHost } from './button-group-host.js';
import type { WarButtonGroupAction } from './button-group-types.js';
import { formatButtonContent, applyRestoreButtonText, computeDescribeButton, syncContent } from './button-group-button-content.js';
import { pressedValues, setLoading, scheduleTip, hideTip, onInteraction, onCapture, ask, closeConfirm, cancelConfirm, onAccept, onConfirmKey } from './button-group-tip-confirm.js';
import { toggleOwn, runHandler, offerUndo, startUndo, expireUndo, onUndo, onUndoKey, startRepeat, hasUserButtons, patternMessages } from './button-group-undo-repeat.js';
import { syncManagedOptions, applyRestorePersisted, applySavePersisted, syncRangeValidity, emitRangeChange, applyGoToPage, applySplitRemember, applyChooseSplitItem } from './button-group-options-range.js';
import type { WarButtonGroupSplitItem } from './button-group-toolbar.js';
import { ButtonGroupSelectionBase } from './button-group-base-selection.js';

/** Holds the form callbacks, button content, tooltip, confirm, undo, repeat, option sync, range and split handling of the button group. */
export class ButtonGroupActionsBase extends ButtonGroupSelectionBase {
  protected readonly onClear = (): void => handleClear(getButtonGroupHost(this));

  protected syncForm(): void {
    syncForm(getButtonGroupHost(this));
  }

  formResetCallback(): void {
    formResetCallback(getButtonGroupHost(this));
  }

  formDisabledCallback(disabled: boolean): void {
    formDisabledCallback(getButtonGroupHost(this), disabled);
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    formStateRestoreCallback(getButtonGroupHost(this), state);
  }

  protected detailOf(button: HTMLElement): WarButtonGroupAction {
    return getDetailOf(getButtonGroupHost(this), button);
  }

  protected focusButton(button: HTMLElement): void {
    focusButton(getButtonGroupHost(this), button);
  }

  protected buttonAt(event: Event): HTMLElement | undefined {
    return getButtonAt(getButtonGroupHost(this), event);
  }

  protected formatBadge(button: HTMLElement): string | undefined {
    return formatBadge(getButtonGroupHost(this), button);
  }

  protected formatButtonContent(
    button: HTMLElement,
    unitDisplay: 'short' | 'long' | 'narrow' = 'short',
  ): string | undefined {
    return formatButtonContent(getButtonGroupHost(this), button, unitDisplay);
  }

  protected restoreButtonText(button: HTMLElement): void {
    applyRestoreButtonText(getButtonGroupHost(this), button);
  }

  protected describeButton(button: HTMLElement): string | undefined {
    return computeDescribeButton(getButtonGroupHost(this), button);
  }

  /** Badge, formatted values, hidden "opens in a new tab" hint, display transforms and accessible-name check of a button. */
  protected syncContent(button: HTMLElement): void {
    syncContent(getButtonGroupHost(this), button);
  }

  /** Values of the standalone toggle buttons that are pressed (`action` mode). */
  get pressedValues(): readonly unknown[] {
    return pressedValues(getButtonGroupHost(this));
  }

  /** Marks a button as loading (or not) by element or index. Returns false for an unknown button. */
  setLoading(target: HTMLElement | number, loading = true): boolean {
    return setLoading(getButtonGroupHost(this), target, loading);
  }

  protected scheduleTip(button: HTMLElement, delay: number): void {
    scheduleTip(getButtonGroupHost(this), button, delay);
  }

  protected hideTip(): void {
    hideTip(getButtonGroupHost(this));
  }

  protected readonly onInteraction = (event: Event): void =>
    onInteraction(getButtonGroupHost(this), event);

  protected readonly onCapture = (event: MouseEvent): void =>
    onCapture(getButtonGroupHost(this), event);

  protected ask(button: HTMLElement): void {
    ask(getButtonGroupHost(this), button);
  }

  protected closeConfirm(): HTMLElement | undefined {
    return closeConfirm(getButtonGroupHost(this));
  }

  protected cancelConfirm(restoreFocus = true): void {
    cancelConfirm(getButtonGroupHost(this), restoreFocus);
  }

  protected readonly onAccept = (): void => onAccept(getButtonGroupHost(this));

  protected readonly onConfirmKey = (event: KeyboardEvent): void =>
    onConfirmKey(getButtonGroupHost(this), event);

  protected toggleOwn(
    button: HTMLElement,
    index: number,
    value: unknown,
  ): void {
    toggleOwn(getButtonGroupHost(this), button, index, value);
  }

  protected runHandler(
    button: HTMLElement,
    index: number,
    value: unknown,
  ): void {
    runHandler(getButtonGroupHost(this), button, index, value);
  }

  protected offerUndo(button: HTMLElement): void {
    offerUndo(getButtonGroupHost(this), button);
  }

  protected startUndo(): void {
    startUndo(getButtonGroupHost(this));
  }

  protected expireUndo(reason: 'timeout' | 'replaced' | 'dismissed'): void {
    expireUndo(getButtonGroupHost(this), reason);
  }

  protected readonly onUndo = (): void => onUndo(getButtonGroupHost(this));

  protected readonly onUndoKey = (event: KeyboardEvent): void =>
    onUndoKey(getButtonGroupHost(this), event);

  protected startRepeat(button: HTMLElement): void {
    startRepeat(getButtonGroupHost(this), button);
  }

  protected hasUserButtons(): boolean {
    return hasUserButtons(getButtonGroupHost(this));
  }

  protected patternMessages() {
    return patternMessages(getButtonGroupHost(this));
  }

  protected syncManagedOptions(): void {
    syncManagedOptions(getButtonGroupHost(this));
  }

  protected restorePersisted(): void {
    applyRestorePersisted(getButtonGroupHost(this));
  }

  protected savePersisted(): void {
    applySavePersisted(getButtonGroupHost(this));
  }

  protected syncRangeValidity(): void {
    syncRangeValidity(getButtonGroupHost(this));
  }

  protected emitRangeChange(activeValue: unknown): void {
    emitRangeChange(getButtonGroupHost(this), activeValue);
  }

  protected goToPage(
    nextRaw: number,
    source: 'pointer' | 'keyboard' | 'api',
  ): boolean {
    return applyGoToPage(getButtonGroupHost(this), nextRaw, source);
  }

  protected applySplitRemember(
    item: WarButtonGroupSplitItem,
    persist: boolean,
  ): void {
    applySplitRemember(getButtonGroupHost(this), item, persist);
  }

  protected chooseSplitItem(item: WarButtonGroupSplitItem): void {
    applyChooseSplitItem(getButtonGroupHost(this), item);
  }
}
