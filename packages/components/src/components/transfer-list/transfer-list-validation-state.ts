import type { TransferValidity } from './transfer-list-data-types.js';
import { syncForm } from './transfer-list-form.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleFmt } from './transfer-list-labels.js';
import { handleCount, handleEnsure, handleSnap } from './transfer-list-model.js';
import { handleRunAsync, handleRunSync, syncRefreshShown } from './transfer-list-validation-run.js';
import { transferSignature } from './transfer-state.js';

/** Computes isValid for WarTransferList. */
export function isValid(host: TransferListHost): boolean {
  return host.validity.valid;
}

/** Computes minN for WarTransferList. */
export function getMinN(host: TransferListHost): number | undefined {
  return host.minItems ?? host.minTargetItems;
}

/** Computes maxN for WarTransferList. */
export function getMaxN(host: TransferListHost): number | undefined {
  return host.maxItems ?? host.maxTargetItems;
}

/** Computes validity for WarTransferList. */
export function getValidity(host: TransferListHost): TransferValidity {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const n = handleCount(host);
  const min = getMinN(host);
  const max = getMaxN(host);
  const valueMissing = host.required && n === 0;
  const rangeUnderflow = min !== undefined && n < min;
  const rangeOverflow = max !== undefined && n > max;
  const customError = internals.custom !== '';
  const validatorError = internals.vErr.length + internals.aErr.length > 0;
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

/** Executes errors for WarTransferList. */
export function handleErrors(host: TransferListHost): Array<{ type: string; message: string }> {
  const internals = getTransferListInternals(host);
  const v = host.validity;
  const out: Array<{ type: string; message: string }> = [];
  if (v.valueMissing)
    out.push({ type: 'required', message: handleFmt(host, 'requiredError') });
  if (v.rangeUnderflow)
    out.push({ type: 'minItems', message: handleFmt(host, 'minItemsError') });
  if (v.rangeOverflow)
    out.push({ type: 'maxItems', message: handleFmt(host, 'maxItemsError') });
  if (v.customError) out.push({ type: 'custom', message: internals.custom });
  out.push(...internals.vErr, ...internals.aErr);
  return out;
}

/** Executes getErrors for WarTransferList. */
export function getErrors(host: TransferListHost): Record<string, unknown> | null {
  const internals = getTransferListInternals(host);
  const v = host.validity;
  if (v.valid) return null;
  const n = handleCount(host);
  const out: Record<string, unknown> = {};
  if (v.valueMissing) out['required'] = true;
  if (v.rangeUnderflow) out['minItems'] = { required: getMinN(host), actual: n };
  if (v.rangeOverflow) out['maxItems'] = { required: getMaxN(host), actual: n };
  if (v.customError) out['custom'] = internals.custom;
  for (const e of [...internals.vErr, ...internals.aErr]) out[e.type] = e.message;
  return out;
}

/** Computes validationMessage for WarTransferList. */
export function getValidationMessage(host: TransferListHost): string {
  return handleErrors(host)[0]?.message ?? '';
}

/** Computes willValidate for WarTransferList. */
export function getWillValidate(host: TransferListHost): boolean {
  return !host.disabled && !host.readOnly;
}

/** Computes validationState for WarTransferList. */
export function getValidationState(host: TransferListHost): 'valid' | 'invalid' | 'pending' {
  const internals = getTransferListInternals(host);
  if (internals.aPending) return 'pending';
  return host.validity.valid ? 'valid' : 'invalid';
}

/** Executes setCustomValidity for WarTransferList. */
export function setCustomValidity(host: TransferListHost, message: string): void {
  const internals = getTransferListInternals(host);
  internals.custom = message;
  internals.shown = handleErrors(host);
  syncForm(host);
  host.requestUpdate();
}

/** Executes revalidate for WarTransferList. */
export function handleRevalidate(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  if (internals.base === undefined) internals.base = handleSnap(host);
  const sig = transferSignature(handleSnap(host));
  if (sig === internals.vSig) return;
  internals.vSig = sig;
  handleRunSync(host);
  void handleRunAsync(host, false);
  syncRefreshShown(host, 'change');
}

/** Executes visibleErrors for WarTransferList. */
export function handleVisibleErrors(host: TransferListHost): Array<{ type: string; message: string }> {
  const internals = getTransferListInternals(host);
  if (!host.showErrors || !internals.shown?.length) return [];
  const when = host.showErrorsWhen;
  const ok =
    when === 'always' ||
    (when === 'dirty' && host.dirty) ||
    (when === 'submitted' && internals.submitted) ||
    (when === 'touched' && (internals.touched || internals.submitted));
  return ok ? internals.shown : [];
}
