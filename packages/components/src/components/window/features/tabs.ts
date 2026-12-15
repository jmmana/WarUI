/**
 * Window tab-group tablist bar and detach button.
 * Roadmap IDs: WIND-A05-F06.
 */
import { css, html, nothing } from 'lit';
import type { WarWindow } from '../war-window.js';
import type { WindowInternals } from './internals.js';

const internal = (host: WarWindow) => host as unknown as WindowInternals;

export const styles = css`
  .tabs {
    display: flex;
    gap: 2px;
    padding: 2px 8px 0;
    overflow: auto;
  }
  .tabs button {
    flex: none;
    padding-inline: 8px;
    white-space: nowrap;
  }
  .tabs button[aria-selected='true'] {
    border-block-end: 2px solid var(--war-color-focus-ring);
    font-weight: 600;
  }
`;

export function render(host: WarWindow) {
  const self = internal(host);
  const members = self.groupMembers();
  if (members.length < 2) return nothing;
  return html`<div
    class="tabs"
    role="tablist"
    aria-label=${self.text('windowTabs')}
  >
    ${members.map(
      (member) =>
        html`<button
          type="button"
          role="tab"
          aria-selected=${member === host ? 'true' : 'false'}
          @click=${() => member.select()}
          @dblclick=${() => member.detach()}
        >
          ${member.heading || member.id}
        </button>`,
    )}
    ${self.button('detach', self.text('windowDetach'), '↗', () =>
      host.detach(),
    )}
  </div>`;
}
