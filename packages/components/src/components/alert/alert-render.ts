import { html, nothing } from 'lit';
import type { AlertHost } from './alert-host.js';
import type { WarAlert } from './war-alert.js';
import { moreLabel, lessLabel } from './alert-theming.js';

/** Executes renderBody for WarAlert. */
export function renderBody(host: AlertHost) {
  const list = Array.isArray(host.messages) ? host.messages : [];
  if (!host.virtualizeMessages || list.length <= 20)
    return host.renderMessages();
  const size = 10 + Math.max(0, host.overscan) * 2;
  const start = Math.min(
    Math.max(0, host.firstMessage - host.overscan),
    Math.max(0, list.length - size),
  );
  return html`<div
    part="virtual"
    tabindex="0"
    @scroll=${(event: Event) => {
      host.firstMessage = Math.floor(
        (event.currentTarget as HTMLElement).scrollTop / 24,
      );
    }}
  >
    <ul
      part="messages"
      style=${`padding-block:${start * 24}px ${Math.max(0, list.length - start - size) * 24}px;margin:0`}
    >
      ${list
        .slice(start, start + size)
        .map(
          (text, index) =>
            html`<li
              style="block-size:24px"
              aria-setsize=${list.length}
              aria-posinset=${start + index + 1}
            >
              ${text}
            </li>`,
        )}
    </ul>
  </div>`;
}

/** Executes renderMessages for WarAlert. */
export function renderMessages(host: AlertHost) {
  const list = Array.isArray(host.messages) ? host.messages : [];
  return list.length
    ? html`<ul part="messages">
        ${list.map((text) => html`<li>${text}</li>`)}
      </ul>`
    : nothing;
}

/** Executes renderSecondary for WarAlert. */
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
