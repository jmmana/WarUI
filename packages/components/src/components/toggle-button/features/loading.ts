/** The spinner shown while the button is busy. */
import { css, html, nothing } from 'lit';
import type { WarToggleButton } from '../war-toggle-button.js';

export const styles = css`
  [part='spinner'] {
    flex: none;
    inline-size: 1em;
    block-size: 1em;
    border: 2px solid currentColor;
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: war-tb-spin 0.8s linear infinite;
    display: inline-flex;
    align-items: center;
    align-self: center;
  }
  @keyframes war-tb-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part='spinner'] {
      animation: none;
    }
  }
`;

export function render(host: WarToggleButton) {
  return host.loading
    ? html`<span part="spinner" aria-hidden="true"></span>`
    : nothing;
}
