/** Loading (loaded when `loading` is set): a placeholder with a spoken status. */
import { css, html, type TemplateResult } from 'lit';
import { lookupMessage } from '../../../base/messages.js';
import { getStatLocale } from '../stat-format.js';

export const styles = css`
  [part='loading'] {
    position: relative;
    block-size: 2.8125rem;
  }
  .bar {
    display: block;
    block-size: 100%;
    inline-size: 60%;
    border-radius: 0.25rem;
    background: var(--war-color-border, currentColor);
    animation: war-stat-pulse 1.5s ease-in-out infinite;
  }
  .status-text {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @keyframes war-stat-pulse {
    50% {
      opacity: 0.4;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .bar {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    .bar {
      border: 1px solid CanvasText;
    }
  }
`;

/** Renders the placeholder that stands for the value. */
export function render(host: HTMLElement): TemplateResult {
  return html`<div part="loading" role="status">
    <span class="bar" aria-hidden="true"></span>
    <span class="status-text"
      >${lookupMessage('statLoading', getStatLocale(host))}</span
    >
  </div>`;
}
