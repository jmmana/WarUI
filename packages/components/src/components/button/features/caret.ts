/** Disclosure caret (`caret`): a chevron that turns while `expanded`. */
import { css, html, nothing } from 'lit';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='caret'] {
      flex: none;
      pointer-events: none;
      inline-size: 0.75em;
      block-size: 0.75em;
      transition: transform 150ms;
    }
    [part='base'][aria-expanded='true'] [part='caret'] {
      transform: rotate(180deg);
    }
    @media (prefers-reduced-motion: reduce) {
      [part='caret'] {
        transition: none;
      }
    }
  }
`;

/** Renders the caret in its replaceable slot. */
export function render(host: WarButton): unknown {
  if (!host.caret) return nothing;
  return html`<slot name="caret"
    ><svg
      part="caret"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m6 9 6 6 6-6" /></svg
  ></slot>`;
}
