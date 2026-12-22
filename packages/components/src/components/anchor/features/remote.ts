/** `loading` and `error`: the states of `loadItems`. */
import { html } from 'lit';
import type { AnchorHost } from '../anchor-host.js';

/** The error with its retry button, or the loading note. */
export function render(host: AnchorHost): unknown {
  return host.error
    ? html`<div part="error" role="alert">
        ${host.error}
        <button type="button" @click=${() => void host.retry()}>
          ${host.getText('retry')}
        </button>
      </div>`
    : html`<div part="loading" role="status">${host.getText('loading')}</div>`;
}
