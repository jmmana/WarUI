import { html, nothing } from 'lit';
import type { FabHost } from './fab-host.js';

/** Executes renderConfirm for WarFab. */
export function renderConfirm(host: FabHost) {
  const asked = host.work.confirming;
  if (!asked) return nothing;
  return html`<div
    part="confirm"
    role="alertdialog"
    aria-label=${asked.message}
    @keydown=${(event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      handleConfirmAnswer(host, false);
    }}
  >
    <p>${asked.message}</p>
    <button type="button" data-yes @click=${() => handleConfirmAnswer(host, true)}>
      ${host.resolveText('confirm')}
    </button>
    <button type="button" data-no @click=${() => handleConfirmAnswer(host, false)}>
      ${host.resolveText('cancel')}
    </button>
  </div>`;
}

/** Executes answerConfirm for WarFab. */
export function handleConfirmAnswer(host: FabHost, yes: boolean): void {
  host.work.answer(yes);
  host.focus();
}

/** Executes renderUndo for WarFab. */
export function renderUndo(host: FabHost) {
  return host.work.undoable
    ? html`<button
        part="undo"
        type="button"
        @click=${() => {
          host.work.undo();
          host.focus();
        }}
      >
        ${host.resolveText('undo')}
      </button>`
    : nothing;
}

/** Executes renderAlternative for WarFab. */
export function renderAlternative(host: FabHost) {
  if (host.textAlternative === 'visible')
    return html`<span part="text-alternative">${host.describe()}</span>`;
  return host.textAlternative === 'hidden'
    ? html`<span part="text-alternative" class="sr-only"
        >${host.describe()}</span
      >`
    : nothing;
}
