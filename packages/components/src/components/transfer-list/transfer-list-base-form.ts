import { isValid, getValidity, getErrors, getValidationMessage, getWillValidate, getValidationState, setCustomValidity } from './transfer-list-validation-state.js';
import { getTransferListHost } from './transfer-list-host.js';
import { getFormEntries, getDirty, getTouched, getPristine, getSubmitted, handleMarkAsTouched, handleMarkAsPristine, handleMarkSubmitted, handleFormResetCallback, handleFormDisabledCallback } from './transfer-list-form.js';
import { type TransferValidity } from './transfer-list-data-types.js';
import { handleCheckValidity, handleReportValidity, handleValidate, syncRefresh } from './transfer-list-validation-run.js';
import { canUndo, canRedo, handleUndo, handleRedo, handleBeginTransaction, handleCommitTransaction, handleTransaction, getHistory, handleClearHistory } from './transfer-list-history.js';
import { handleSaveState, handleClearState, handleRestoreState, getState, setState } from './transfer-list-persistence.js';
import { type TransferApi, type TransferTestIdPart } from './transfer-list-api-types.js';
import { getApi, getTestId } from './transfer-list-plugins.js';
import { type TransferKey } from './transfer-model.js';
import { TransferListMovementBase } from './transfer-list-base-movement.js';

/** Form state, validation, history, persistence and plugins of the transfer list. */
export class TransferListFormBase extends TransferListMovementBase {
  /** True while the target counts are within the minimum and maximum. */
  get isValid(): boolean { return isValid(getTransferListHost(this)); }

  /** The `[name, value]` pairs the element submits with its form. */
  getFormEntries(): Array<[string, string]> { return getFormEntries(getTransferListHost(this)); }

  /** Constraint flags, like `ElementInternals.validity`. */
  get validity(): TransferValidity { return getValidity(getTransferListHost(this)); }

  /** Angular-style error map, or null when valid. */
  getErrors(): Record<string, unknown> | null { return getErrors(getTransferListHost(this)); }

  get validationMessage(): string { return getValidationMessage(getTransferListHost(this)); }

  get willValidate(): boolean { return getWillValidate(getTransferListHost(this)); }

  get validationState(): 'valid' | 'invalid' | 'pending' { return getValidationState(getTransferListHost(this)); }

  setCustomValidity(message: string): void { setCustomValidity(getTransferListHost(this), message); }

  checkValidity(): boolean { return handleCheckValidity(getTransferListHost(this)); }

  reportValidity(): boolean { return handleReportValidity(getTransferListHost(this)); }

  /** Runs every validator now and resolves with the validity. */
  async validate(): Promise<boolean> { return handleValidate(getTransferListHost(this)); }

  get dirty(): boolean { return getDirty(getTransferListHost(this)); }

  get touched(): boolean { return getTouched(getTransferListHost(this)); }

  get pristine(): boolean { return getPristine(getTransferListHost(this)); }

  get submitted(): boolean { return getSubmitted(getTransferListHost(this)); }

  markAsTouched(): void { handleMarkAsTouched(getTransferListHost(this)); }

  markAsPristine(): void { handleMarkAsPristine(getTransferListHost(this)); }

  /** Marks the form as submitted: shows errors and honours clearOnSubmit. */
  markSubmitted(): void { handleMarkSubmitted(getTransferListHost(this)); }

  get canUndo(): boolean { return canUndo(getTransferListHost(this)); }

  get canRedo(): boolean { return canRedo(getTransferListHost(this)); }

  undo(): boolean { return handleUndo(getTransferListHost(this)); }

  redo(): boolean { return handleRedo(getTransferListHost(this)); }

  beginTransaction(): void { handleBeginTransaction(getTransferListHost(this)); }

  commitTransaction(label = 'transaction'): void { handleCommitTransaction(getTransferListHost(this), label); }

  /** Runs `fn` as one undo step. */
  transaction(fn: () => void, label = 'transaction'): void { handleTransaction(getTransferListHost(this), fn, label); }

  getHistory(): { past: Array<{ label: string; time: number }>; future: Array<{ label: string; time: number }>; } & Record<string, unknown> { return getHistory(getTransferListHost(this)); }

  clearHistory(): void { handleClearHistory(getTransferListHost(this)); }

  /** Writes the persisted state to the storage adapter. */
  async saveState(): Promise<boolean> { return handleSaveState(getTransferListHost(this)); }

  async clearState(): Promise<void> { return handleClearState(getTransferListHost(this)); }

  /** Reads the persisted state and applies it; resolves false when none applies. */
  async restoreState(): Promise<boolean> { return handleRestoreState(getTransferListHost(this)); }

  /** Reloads derived state after the data changed outside the element. */
  async refresh(o: { preserveSelection?: boolean; preserveScroll?: boolean; reload?: boolean; } = {},): Promise<void> { return syncRefresh(getTransferListHost(this), o); }

  /** A JSON-safe snapshot of the value, selection, filters and scroll. */
  getState(): Record<string, unknown> { return getState(getTransferListHost(this)); }

  /** Applies part of a snapshot in one render and one state event. */
  setState(partial: Record<string, unknown>, o: { silent?: boolean; merge?: boolean } = {},): void { setState(getTransferListHost(this), partial, o); }

  /** The imperative handle: one stable object per element. */
  getApi(): TransferApi { return getApi(getTransferListHost(this)); }

  /** The stable data-testid of one part (or of one item when a key is given). */
  getTestId(part: TransferTestIdPart | 'item', key?: TransferKey, side = 'source',): string { return getTestId(getTransferListHost(this), part, key, side); }

  formResetCallback(): void { handleFormResetCallback(getTransferListHost(this)); }

  formDisabledCallback(disabled: boolean): void { handleFormDisabledCallback(getTransferListHost(this), disabled); }
}
