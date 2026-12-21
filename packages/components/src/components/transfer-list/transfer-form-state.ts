import { syncEntries } from './transfer-entries.js';
import { emitTransferEvent } from './transfer-events.js';
import { getValidationSnapshot } from './transfer-validation.js';
import { syncShownErrors } from './transfer-validation-run.js';
import { applyClearState } from './transfer-persist.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Handles mark as touched. */
export function applyMarkTouched(host: WarTransferListHost): void {
    host.isTouchedInternal = true;
    host.requestUpdate();
  }

/** Handles mark as pristine. */
export function applyMarkPristine(host: WarTransferListHost): void {
    syncEntries(host);
    host.base = getValidationSnapshot(host);
    host.isTouchedInternal = false;
    host.isSubmittedInternal = false;
    host.requestUpdate();
  }

/** Marks the form as submitted: shows errors and honours clearOnSubmit. */
export function applyMarkSubmitted(host: WarTransferListHost): void {
    host.isSubmittedInternal = true;
    syncShownErrors(host, 'submit');
    host.requestUpdate();
    if (host.clearOnSubmit) void applyClearState(host);
  }

/** Emits state. */
export function emitState(host: WarTransferListHost): void {
    const s = {
      dirty: host.dirty,
      touched: host.isTouchedInternal,
      pristine: !host.dirty,
      submitted: host.isSubmittedInternal,
      valid: host.validity.valid,
    };
    const sig = JSON.stringify(s);
    if (sig === host.stateSig) return;
    const first = host.stateSig === '';
    host.stateSig = sig;
    host.toggleAttribute('data-dirty', s.dirty);
    host.toggleAttribute('data-touched', s.touched);
    host.toggleAttribute('data-invalid', !s.valid);
    if (!first) emitTransferEvent(host, 'statechange', 'onStateChange', s);
  }
