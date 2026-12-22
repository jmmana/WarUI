import { transferSignature } from './transfer-state.js';
import { syncEntries } from './transfer-entries.js';
import { emitTransferEvent } from './transfer-events.js';
import { applyReset } from './transfer-move-actions.js';
import { getValidationSnapshot, getFormEntries, getValidationErrors } from './transfer-validation.js';
import { computeSyncValidation, computeAsyncValidation, emitValidation, syncShownErrors } from './transfer-validation-run.js';
import { emitState } from './transfer-form-state.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Handles form reset callback. */
export function formResetCallback(host: WarTransferListHost): void {
    applyReset(host);
  }

/** Handles form disabled callback. */
export function formDisabledCallback(host: WarTransferListHost, disabled: boolean): void {
    host.disabled = disabled;
  }

/** Syncs validation. */
export function syncValidation(host: WarTransferListHost): void {
    syncEntries(host);
    if (host.base === undefined) host.base = getValidationSnapshot(host);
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
    if (internals?.setFormValue && host.name) {
      const data = new FormData();
      for (const [k, v] of getFormEntries(host)) data.append(k, v);
      setInternalsFormValue(internals, data);
    }
    const v = host.validity;
    if (internals?.setValidity) {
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
    }
    if (v.valid !== host.isCountValid) {
      host.isCountValid = v.valid;
      emitTransferEvent(host, 'validitychange', 'onValidityChange', { valid: v.valid }, [
        v.valid,
      ]);
    }
    if (host.vState === '') {
      host.vState = `${host.validationState}|${getValidationErrors(host)
        .map((e) => e.message)
        .join('|')}`;
    } else emitValidation(host);
    emitState(host);
  }
