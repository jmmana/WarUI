/** Pause, resume, cancel and retry buttons: PROG-A07-F07. */
import { html, nothing } from 'lit';
import type { WarProgressBar } from '../war-progress-bar.js';
import type { ProgressInternals } from './internals.js';

type Action = 'pause' | 'resume' | 'cancel' | 'retry';

function act(host: WarProgressBar, action: Action): void {
  const h = host as unknown as ProgressInternals;
  const event = new CustomEvent('war-action', {
    detail: { action },
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  if (!host.dispatchEvent(event)) return;
  host.onUsage?.('war-action', { action });
  if (action === 'retry') h.reset();
  else host[action]();
}

export function render(host: WarProgressBar) {
  if (!host.controls) return nothing;
  const h = host as unknown as ProgressInternals;
  const actions =
    host.status === 'active'
      ? h.state === 'complete'
        ? []
        : (['pause', 'cancel'] as const)
      : host.status === 'paused'
        ? (['resume', 'cancel'] as const)
        : host.status === 'success'
          ? []
          : (['retry'] as const);
  return html`<div class="actions" part="actions">
    ${actions.map(
      (action) =>
        html`<button
          type="button"
          data-action=${action}
          ?disabled=${host.disabled}
          @click=${() => act(host, action)}
        >
          ${h.text(`progressBar${action[0]?.toUpperCase()}${action.slice(1)}`)}
        </button>`,
    )}
  </div>`;
}
