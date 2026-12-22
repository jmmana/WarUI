import { transferSignature } from './transfer-state.js';
import { type TransferTrigger, type TransferResult, type TransferValidity } from './transfer-types.js';
import { type Move } from './transfer-data-types.js';
import { getWarTransferListHost } from './transfer-host.js';
import { parseBuckets, formatBuckets, getValue } from './transfer-value.js';
import { syncEntries } from './transfer-entries.js';
import { applyMoveSelected, applyMoveAll, applyCancelTransfer, applyMoveFiltered, applyMoveToTarget, applyMoveToSource, applyReset } from './transfer-move-actions.js';
import { getValidationSnapshot, getSideCount, getFormEntries, getValidationErrors, getErrors, setCustomValidity, applyReportValidity, applyValidate } from './transfer-validation.js';
import { applyMarkTouched, applyMarkPristine, applyMarkSubmitted } from './transfer-form-state.js';
import { TransferListDataMethods } from './transfer-list-data-methods.js';

/** Public validation, form-state, history and state-persistence methods. */
export class TransferListFormMethods extends TransferListDataMethods {
  /** Moves the checked items of the origin list. */
  moveSelected(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    return applyMoveSelected(getWarTransferListHost(this), move, trigger);
  }
  /** Moves every item that is neither disabled nor locked. */
  moveAll(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    return applyMoveAll(getWarTransferListHost(this), move, trigger);
  }
  /** Stops a chunked move after the chunk in flight. */
  cancelTransfer(): void {
    return applyCancelTransfer(getWarTransferListHost(this));
  }
  /** Moves the items that match the origin list's filter. */
  moveFiltered(
    move: Move,
    trigger: TransferTrigger = 'api',
  ): Promise<TransferResult> {
    return applyMoveFiltered(getWarTransferListHost(this), move, trigger);
  }
  moveToTarget(): Promise<TransferResult> {
    return applyMoveToTarget(getWarTransferListHost(this));
  }
  moveToSource(): Promise<TransferResult> {
    return applyMoveToSource(getWarTransferListHost(this));
  }
  /** Restores the default value and clears the checked keys. */
  reset(): void {
    return applyReset(getWarTransferListHost(this));
  }
  /** True while the target counts are within the minimum and maximum. */
  get isValid(): boolean {
    return this.validity.valid;
  }

  /** The `[name, value]` pairs the element submits with its form. */
  getFormEntries(): Array<[string, string]> {
    return getFormEntries(getWarTransferListHost(this));
  }

  /** Constraint flags, like `ElementInternals.validity`. */
  get validity(): TransferValidity {
    syncEntries(getWarTransferListHost(this));
    const n = getSideCount(getWarTransferListHost(this));
    const min = this.minN;
    const max = this.maxN;
    const valueMissing = this.required && n === 0;
    const rangeUnderflow = min !== undefined && n < min;
    const rangeOverflow = max !== undefined && n > max;
    const customError = this.custom !== '';
    const validatorError = this.vErr.length + this.aErr.length > 0;
    return {
      valueMissing,
      rangeUnderflow,
      rangeOverflow,
      customError,
      validatorError,
      valid:
        !valueMissing &&
        !rangeUnderflow &&
        !rangeOverflow &&
        !customError &&
        !validatorError,
    };
  }
  /** Angular-style error map, or null when valid. */
  getErrors(): Record<string, unknown> | null {
    return getErrors(getWarTransferListHost(this));
  }
  get validationMessage(): string {
    return getValidationErrors(getWarTransferListHost(this))[0]?.message ?? '';
  }
  get willValidate(): boolean {
    return !this.disabled && !this.readOnly;
  }
  get validationState(): 'valid' | 'invalid' | 'pending' {
    if (this.isAsyncPending) return 'pending';
    return this.validity.valid ? 'valid' : 'invalid';
  }
  setCustomValidity(message: string): void {
    return setCustomValidity(getWarTransferListHost(this), message);
  }
  checkValidity(): boolean {
    const ok = this.validity.valid;
    if (!ok) this.dispatchEvent(new Event('invalid', { cancelable: true }));
    return ok;
  }
  reportValidity(): boolean {
    return applyReportValidity(getWarTransferListHost(this));
  }
  /** Runs every validator now and resolves with the validity. */
  async validate(): Promise<boolean> {
    return applyValidate(getWarTransferListHost(this));
  }

  get dirty(): boolean {
    const base =
      this.initialValue !== undefined
        ? parseBuckets(getWarTransferListHost(this), this.initialValue)
        : this.base;
    if (!base) return false;
    if (this.dirtyCompare)
      return this.dirtyCompare(getValue(getWarTransferListHost(this)), formatBuckets(getWarTransferListHost(this), base));
    return (
      transferSignature(getValidationSnapshot(getWarTransferListHost(this))) !== transferSignature(getValidationSnapshot(getWarTransferListHost(this), base))
    );
  }
  get touched(): boolean {
    return this.isTouchedInternal;
  }
  get pristine(): boolean {
    return !this.dirty;
  }
  get submitted(): boolean {
    return this.isSubmittedInternal;
  }
  markAsTouched(): void {
    return applyMarkTouched(getWarTransferListHost(this));
  }
  markAsPristine(): void {
    return applyMarkPristine(getWarTransferListHost(this));
  }
  /** Marks the form as submitted: shows errors and honours clearOnSubmit. */
  markSubmitted(): void {
    return applyMarkSubmitted(getWarTransferListHost(this));
  }

  // ---- history ---------------------------------------------------------------

  get canUndo(): boolean {
    return this.hist.canUndo;
  }
}
