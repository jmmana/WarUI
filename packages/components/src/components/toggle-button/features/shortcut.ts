/** The visible keyboard shortcut hint. */
import { css, html, nothing } from 'lit';
import type { WarToggleButton } from '../war-toggle-button.js';

export const styles = css`
  [part='shortcut'] {
    flex: none;
    opacity: 0.7;
    font-size: 0.8em;
    font-family: var(--war-font-family-mono, monospace);
    display: inline-flex;
    align-items: center;
    align-self: center;
  }
`;

export function render(host: WarToggleButton) {
  return host.shortcut
    ? html`<span part="shortcut" aria-hidden="true">${host.shortcut}</span>`
    : nothing;
}
