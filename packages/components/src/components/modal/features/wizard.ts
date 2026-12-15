/**
 * Modal multi-step wizard progression and step validation.
 * Roadmap IDs: MODA-A03-F06.
 */
import { html, nothing } from 'lit';
import type { WarModal } from '../war-modal.js';
import type { ModalInternals } from './internals.js';

const internal = (host: WarModal) => host as unknown as ModalInternals;

export function next(host: WarModal): boolean {
  const self = internal(host);
  const fields = host.querySelectorAll<HTMLInputElement>(
    `:scope > [slot="step-${host.step}"] :is(input, select, textarea)`,
  );
  for (const field of fields) if (!field.reportValidity()) return false;
  if (host.step >= host.steps.length - 1) {
    self.activate('finish');
    return true;
  }
  host.step++;
  self.errors = [];
  self.say(
    self.text('step', { step: host.step + 1, total: host.steps.length }),
  );
  return true;
}

export function back(host: WarModal): void {
  if (host.step > 0) host.step--;
}

export function render(host: WarModal, where: 'body' | 'footer') {
  const self = internal(host);
  if (!host.steps.length) return nothing;
  if (where === 'body') {
    return html`<ol part="steps">
        ${host.steps.map(
          (label, index) =>
            html`<li aria-current=${index === host.step ? 'step' : nothing}>
              ${label}
            </li>`,
        )}
      </ol>
      <slot name="step-${host.step}"></slot>`;
  }
  return html`<button
      type="button"
      ?disabled=${host.step === 0}
      @click=${() => back(host)}
    >
      ${self.text('back')}
    </button>
    <button
      type="button"
      data-variant="primary"
      data-step-next
      ?disabled=${host.busy}
      @click=${() => next(host)}
    >
      ${self.text(host.step >= host.steps.length - 1 ? 'finish' : 'next')}
    </button>`;
}
