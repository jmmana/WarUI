import { handleClear, formResetCallback, formDisabledCallback, formStateRestoreCallback } from './button-group-form-lifecycle.js';
import { getButtonGroupHost } from './button-group-host.js';
import { formatButtonContent } from './button-group-button-content.js';
import { getPressedValues, setLoading, handleInteraction, handleCapture, getAsk, handleCancelConfirm, handleAccept, onConfirmKey } from './button-group-tip-confirm.js';
import { handleUndo, handleUndoKey } from './button-group-undo-repeat.js';
import { ButtonGroupSelectionBase } from './button-group-base-selection.js';

/** Holds the form callbacks, button content, tooltip, confirm, undo, repeat, option sync, range and split handling of the button group. */
export class ButtonGroupActionsBase extends ButtonGroupSelectionBase {
  protected readonly onClear = (): void => handleClear(getButtonGroupHost(this));

  formResetCallback(): void {
    formResetCallback(getButtonGroupHost(this));
  }

  formDisabledCallback(disabled: boolean): void {
    formDisabledCallback(getButtonGroupHost(this), disabled);
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    formStateRestoreCallback(getButtonGroupHost(this), state);
  }

  protected formatButtonContent(
    button: HTMLElement,
    unitDisplay: 'short' | 'long' | 'narrow' = 'short',
  ): string | undefined {
    return formatButtonContent(getButtonGroupHost(this), button, unitDisplay);
  }

  /** Values of the standalone toggle buttons that are pressed (`action` mode). */
  get pressedValues(): readonly unknown[] {
    return getPressedValues(getButtonGroupHost(this));
  }

  /** Marks a button as loading (or not) by element or index. Returns false for an unknown button. */
  setLoading(target: HTMLElement | number, loading = true): boolean {
    return setLoading(getButtonGroupHost(this), target, loading);
  }

  protected readonly onInteraction = (event: Event): void =>
    handleInteraction(getButtonGroupHost(this), event);

  protected readonly onCapture = (event: MouseEvent): void =>
    handleCapture(getButtonGroupHost(this), event);

  protected ask(button: HTMLElement): void {
    getAsk(getButtonGroupHost(this), button);
  }

  protected cancelConfirm(restoreFocus = true): void {
    handleCancelConfirm(getButtonGroupHost(this), restoreFocus);
  }

  protected readonly onAccept = (): void => handleAccept(getButtonGroupHost(this));

  protected readonly onConfirmKey = (event: KeyboardEvent): void =>
    onConfirmKey(getButtonGroupHost(this), event);

  protected readonly onUndo = (): void => handleUndo(getButtonGroupHost(this));

  protected readonly onUndoKey = (event: KeyboardEvent): void =>
    handleUndoKey(getButtonGroupHost(this), event);
}
