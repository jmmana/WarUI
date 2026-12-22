import { transferSignature } from './transfer-state.js';
import { syncEntries } from './transfer-entries.js';
import { emitTransferEvent } from './transfer-events.js';
import { getValidationSnapshot, getFormEntries, getValidationErrors } from './transfer-validation.js';
import { computeSyncValidation, computeAsyncValidation, emitValidation, syncShownErrors } from './transfer-validation-run.js';
import { emitState } from './transfer-form-state.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Syncs validation. */
export function syncValidation(host: WarTransferListHost): void {
    syncEntries(host);
    host.base ??= getValidationSnapshot(host);
    const sig = transferSignature(getValidationSnapshot(host));
    if (sig === host.vSig) return;
    host.vSig = sig;
    computeSyncValidation(host);
    void computeAsyncValidation(host, false);
    syncShownErrors(host, 'change');
  }

/** Syncs form value. */
export function syncFormValue(host: WarTransferListHost): void {
    const internals = host.internals;
    syncEntries(host);
    if (host.name && internals?.setFormValue) {
      const data = new FormData();
      getFormEntries(host).forEach((e) => data.append(...e));
      setInternalsFormValue(internals, data);
    }
    const v = host.validity;
    if (v.valid) setInternalsValidity(internals, {});
    else
      setInternalsValidity(
        internals,
        {
          valueMissing: v.valueMissing,
          rangeUnderflow: v.rangeUnderflow,
          rangeOverflow: v.rangeOverflow,
          customError: v.customError || v.validatorError,
        },
        host.validationMessage || 'Invalid',
      );
    if (host.isCountValid !== v.valid) {
      host.isCountValid = v.valid;
      emitTransferEvent(host, 'validitychange', 'onValidityChange', { valid: v.valid }, [
        v.valid,
      ]);
    }
    if (!host.vState) {
      host.vState = `${host.validationState}|${getValidationErrors(host)
        .map((e) => e.message)
        .join('|')}`;
    } else emitValidation(host);
    emitState(host);
  }
