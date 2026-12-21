import { syncEntries } from './transfer-entries.js';
import { emitTransferEvent } from './transfer-events.js';
import { getValidationSnapshot } from './transfer-validation.js';
import { syncShownErrors } from './transfer-validation-run.js';
import { clearState } from './transfer-persist.js';
import type { WarTransferListHost } from './transfer-host.js';

export function markAsTouched(host: WarTransferListHost): void {
    host.touchedInternal = true;
    host.requestUpdate();
  }

export function markAsPristine(host: WarTransferListHost): void {
    syncEntries(host);
    host.base = getValidationSnapshot(host);
    host.touchedInternal = false;
    host.submittedInternal = false;
    host.requestUpdate();
  }

/** Marks the form as submitted: shows errors and honours clearOnSubmit. */
export function markSubmitted(host: WarTransferListHost): void {
    host.submittedInternal = true;
    syncShownErrors(host, 'submit');
    host.requestUpdate();
    if (host.clearOnSubmit) void clearState(host);
  }

export function emitState(host: WarTransferListHost): void {
    const s = {
      dirty: host.dirty,
      touched: host.touchedInternal,
      pristine: !host.dirty,
      submitted: host.submittedInternal,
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
