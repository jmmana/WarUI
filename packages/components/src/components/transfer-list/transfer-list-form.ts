import { handleFire, handleNotifyState } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getIds, getMulti, handleBuckets, handleC, handleEnsure, handleOut, handleSnap, parse } from './transfer-list-model.js';
import { handleErrors } from './transfer-list-validation-state.js';
import { handleNotifyValidation, syncRefreshShown } from './transfer-list-validation-run.js';
import { transferSerialize, transferSignature } from './transfer-state.js';

/** Executes syncForm for WarTransferList. */
export function syncForm(host: TransferListHost): void {
  const privState = getTransferListInternals(host);
  const internals = host.internals;
  handleEnsure(host);
  if (internals?.setFormValue && host.name) {
    const data = new FormData();
    for (const [k, v] of host.getFormEntries()) data.append(k, v);
    internals.setFormValue(data);
  }
  const v = host.validity;
  if (internals?.setValidity) {
    if (v.valid) internals.setValidity({});
    else
      internals.setValidity(
        {
          valueMissing: v.valueMissing,
          rangeUnderflow: v.rangeUnderflow,
          rangeOverflow: v.rangeOverflow,
          customError: v.customError || v.validatorError,
        },
        host.validationMessage || 'Invalid',
      );
  }
  if (v.valid !== privState.valid) {
    privState.valid = v.valid;
    handleFire(host, 'validitychange', 'onValidityChange', { valid: v.valid }, [
      v.valid,
    ]);
  }
  if (privState.vState === '') {
    privState.vState = `${host.validationState}|${handleErrors(host)
      .map((e) => e.message)
      .join('|')}`;
  } else handleNotifyValidation(host);
  handleNotifyState(host);
}

/** Executes getFormEntries for WarTransferList. */
export function getFormEntries(host: TransferListHost): Array<[string, string]> {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const name = host.name;
  if (!name) return [];
  const b = handleBuckets(host);
  const out: Array<[string, string]> = [];
  for (const id of getIds(host)) {
    const n = getMulti(host) ? `${name}[${id}]` : name;
    const keys = (b[id] ?? []).map((k) => {
      if (!host.valueKey) return k;
      const item = internals.byCanon.get(handleC(host, k))?.item;
      return item && typeof item === 'object'
        ? (item as Record<string, unknown>)[host.valueKey]
        : k;
    });
    if (host.serializer)
      out.push(...host.serializer(keys, { name: n, list: id }));
    else
      out.push(
        ...transferSerialize(n, keys, host.serializeMode, host.delimiter),
      );
  }
  return out;
}

/** Executes formResetCallback for WarTransferList. */
export function handleFormResetCallback(host: TransferListHost): void {
  host.reset();
}

/** Executes formDisabledCallback for WarTransferList. */
export function handleFormDisabledCallback(host: TransferListHost, disabled: boolean): void {
  host.disabled = disabled;
}

/** Executes markAsPristine for WarTransferList. */
export function handleMarkAsPristine(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  internals.base = handleSnap(host);
  internals.touched = false;
  internals.submitted = false;
  host.requestUpdate();
}

/** Executes markSubmitted for WarTransferList. */
export function handleMarkSubmitted(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  internals.submitted = true;
  syncRefreshShown(host, 'submit');
  host.requestUpdate();
  if (host.clearOnSubmit) void host.clearState();
}

/** Handles onSubmit callback for WarTransferList. */
export function handleSubmit(host: TransferListHost): void {
  host.markSubmitted();
}

/** Computes dirty for WarTransferList. */
export function getDirty(host: TransferListHost): boolean {
  const internals = getTransferListInternals(host);
  const base =
    host.initialValue !== undefined
      ? parse(host, host.initialValue)
      : internals.base;
  if (!base) return false;
  if (host.dirtyCompare)
    return host.dirtyCompare(host.getValue(), handleOut(host, base));
  return (
    transferSignature(handleSnap(host)) !== transferSignature(handleSnap(host, base))
  );
}

/** Computes touched for WarTransferList. */
export function getTouched(host: TransferListHost): boolean {
  const internals = getTransferListInternals(host);
  return internals.touched;
}

/** Computes pristine for WarTransferList. */
export function getPristine(host: TransferListHost): boolean {
  return !host.dirty;
}

/** Computes submitted for WarTransferList. */
export function getSubmitted(host: TransferListHost): boolean {
  const internals = getTransferListInternals(host);
  return internals.submitted;
}

/** Executes markAsTouched for WarTransferList. */
export function handleMarkAsTouched(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  internals.touched = true;
  host.requestUpdate();
}
