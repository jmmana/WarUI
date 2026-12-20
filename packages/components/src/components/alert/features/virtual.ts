/** Windowed rendering of long message lists: ALER-A11-F08. */
import { html } from 'lit';
import type { AlertHost } from '../alert-host.js';
import type { WarAlert } from '../war-alert.js';

/** Renders only the visible slice of a long message list. */
export function renderWindow(alert: WarAlert, list: string[]) {
  const host = alert as unknown as AlertHost;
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
