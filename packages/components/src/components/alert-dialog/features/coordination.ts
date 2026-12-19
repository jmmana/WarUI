/**
 * AlertDialog unload guard, cross-tab BroadcastChannel sync and multi-step navigation.
 * Roadmap IDs: ALERT-A08-F09, ALERT-A09-F08, ALERT-A09-F10.
 */
import { html, nothing } from 'lit';
import type { WarAlertDialogLabels } from '../alert-dialog-i18n.js';
import type { WarAlertDialog } from '../war-alert-dialog.js';
import type { AlertDialogInternals } from './internals.js';

const internal = (host: WarAlertDialog) =>
  host as unknown as AlertDialogInternals;

/** Applies attach. */
export function applyAttach(host: WarAlertDialog): void {
  const self = internal(host);
  if (host.guardUnload)
    host.ownerDocument.defaultView?.addEventListener(
      'beforeunload',
      self.handleUnload,
    );
  if (host.crossTabKey && typeof BroadcastChannel === 'function') {
    self.channel = new BroadcastChannel(`war-alert:${host.crossTabKey}`);
    self.channel.onmessage = () => self.handleValue('remote');
  }
}

export function render(host: WarAlertDialog, text: WarAlertDialogLabels) {
  if (host.step <= 0) return nothing;
  return html`<button
    type="button"
    part="back"
    @click=${() => {
      host.step--;
    }}
  >
    ${text.back}
  </button>`;
}

// public name kept (rule 4)
export { applyAttach as attach };
