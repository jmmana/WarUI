import type * as Display from './features/display.js';
import { html, nothing } from 'lit';
import type { WarAlert } from './war-alert.js';
import type { AlertHost } from './alert-host.js';
import './alert-theming.js';

/** Executes renderBody for WarAlert. @exception default-path */
export function renderBody(host: AlertHost) {
  const list = Array.isArray(host.messages) ? host.messages : [];
  if (!host.virtualizeMessages || list.length <= 20)
    return host.renderMessages();
  return (
    host.feature<typeof Display>('display')?.renderWindow(host as unknown as WarAlert, list) ??
    host.renderMessages()
  );
}

/** Executes renderMessages for WarAlert. @exception default-path */
export function renderMessages(host: AlertHost) {
  const list = Array.isArray(host.messages) ? host.messages : [];
  return list.length
    ? html`<ul part="messages">
        ${list.map((text) => html`<li>${text}</li>`)}
      </ul>`
    : nothing;
}

/** Executes renderSecondary for WarAlert. @exception default-path */
export function renderSecondary(host: AlertHost) {
  const hidden = host.priority !== 'all' && !host.detailsOpen;
  return html`<span
      part="secondary"
      data-priority=${host.priority}
      ?data-collapsed=${hidden}
      ><slot name="secondary"></slot></span
    >${
      host.priority !== 'all'
        ? html`<button
            type="button"
            part="details"
            aria-expanded=${String(host.detailsOpen)}
            @click=${() => {
              host.detailsOpen = !host.detailsOpen;
            }}
          >
            ${host.detailsOpen ? host.lessLabel() : host.moreLabel()}
          </button>`
        : nothing
    }`;
}
