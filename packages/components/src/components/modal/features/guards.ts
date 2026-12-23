/**
 * Modal dismissal guards, unsaved-change prompts, type-to-confirm and do-not-show-again.
 * Roadmap IDs: MODA-A03-F03, MODA-A03-F05, MODA-A05-F05, MODA-A05-F11.
 */
import { html, nothing } from 'lit';
import type { WarModal, WarModalReason } from '../war-modal.js';
import type { ModalInternals } from './internals.js';

const internal = (host: WarModal) => host as unknown as ModalInternals;

export async function confirmDismiss(
  host: WarModal,
  reason: WarModalReason,
  returnValue: string,
): Promise<void> {
  if (await host.guard!(reason))
    internal(host).finishDismiss(reason, returnValue);
}

export async function runConfirm(host: WarModal, value: string): Promise<void> {
  const self = internal(host);
  self.failure = undefined;
  host.busy = true;
  let keep = false;
  try {
    const outcome = host.onConfirm!(value, host);
    keep =
      (outcome instanceof Promise ? ((await outcome) as unknown) : outcome) ===
      false;
  } catch (error) {
    self.fail(error);
    keep = true;
  }
  host.busy = false;
  // The work is done, so unsaved-change guards no longer apply.
  if (!keep) self.finishDismiss('action', value);
}

/** Renders the unsaved-change discard prompt when active. */
function renderDiscardPrompt(self: ModalInternals) {
  return self.discarding
    ? html`<span part="discard" role="alert">
        ${self.text('discard')}
        <button
          type="button"
          @click=${() => {
            self.discarding = false;
            self.requestUpdate();
          }}
        >
          ${self.text('keep')}
        </button>
        <button
          type="button"
          data-variant="danger"
          @click=${() => self.finishDismiss('close-button', '')}
        >
          ${self.text('discardConfirm')}
        </button>
      </span>`
    : nothing;
}

/** Renders guard prompts inside the modal footer. */
export function render(host: WarModal) {
  const self = internal(host);
  return html`${renderDiscardPrompt(self)}${
    host.dangerLevel === 'type'
      ? html`<label part="confirm-text"
          >${self.text('typeToConfirm', { text: host.confirmText })}
          <input
            autocomplete="off"
            .value=${self.typed}
            @input=${(event: Event) => {
              self.typed = (event.target as HTMLInputElement).value;
              self.requestUpdate();
            }}
        /></label>`
      : nothing
  }${
    host.dontShowAgain
      ? html`<label part="remember"
          ><input
            type="checkbox"
            .checked=${self.never}
            @change=${(event: Event) => {
              self.never = (event.target as HTMLInputElement).checked;
            }}
          />
          ${self.text('dontShow')}</label
        >`
      : nothing
  }`;
}
