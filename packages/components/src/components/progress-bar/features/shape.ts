/** Ring, half gauge and block shapes: PROG-A04-F02, PROG-A04-F03, PROG-A04-F06. */
import { css, html, svg } from 'lit';
import type { WarProgressBar } from '../war-progress-bar.js';
import type { ProgressInternals } from './internals.js';

export const styles = css`
  .cells {
    display: flex;
    gap: var(--war-space-xs);
    background: none;
  }
  .cell {
    flex: 1;
    min-inline-size: 0;
    background: var(--war-progress-bar-track, var(--war-color-border-subtle));
    border-radius: var(--war-radius-sm);
  }
  .cell[data-filled] {
    background: var(--war-progress-bar-fill, var(--war-color-primary));
  }
  svg {
    display: block;
    inline-size: var(--war-progress-bar-circle-size, 6rem);
    max-inline-size: 100%;
    fill: none;
    stroke-linecap: round;
  }
  .arc-track {
    stroke: var(--war-progress-bar-track, var(--war-color-border-subtle));
  }
  .arc {
    stroke: var(--war-progress-bar-fill, var(--war-color-primary));
    transition: stroke-dasharray var(--war-progress-bar-duration, 180ms);
  }
  svg[data-indeterminate] {
    animation: spin 1.4s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }
  @media (forced-colors: active) {
    .cell {
      border: 1px solid CanvasText;
    }
    .cell[data-filled] {
      background: Highlight;
      forced-color-adjust: none;
    }
    .arc {
      stroke: Highlight;
    }
  }
`;

export function arc(host: WarProgressBar) {
  const h = host as unknown as ProgressInternals;
  const semi = host.shape === 'semicircle';
  const length = semi ? Math.PI * 42 : 2 * Math.PI * 42;
  const filled = length * (host.indeterminate ? 0.25 : h.range.ratio);
  const path = semi
    ? 'M 8 50 A 42 42 0 0 1 92 50'
    : 'M 50 8 A 42 42 0 1 1 49.99 8';
  return html`<svg
    viewBox=${semi ? '0 0 100 56' : '0 0 100 100'}
    aria-hidden="true"
    ?data-indeterminate=${host.indeterminate && !semi}
  >
    ${svg`<path class="arc-track" d=${path} stroke-width="8"></path>
    <path class="arc" part="fill" d=${path} stroke-width="8"
      stroke-dasharray=${`${filled} ${length}`}></path>`}
  </svg>`;
}

export function cells(host: WarProgressBar) {
  const { ratio } = (host as unknown as ProgressInternals).range;
  const count = Math.min(200, Math.max(1, Math.trunc(host.blocks) || 10));
  return Array.from(
    { length: count },
    (_, index) =>
      html`<span
        class="cell"
        ?data-filled=${!host.indeterminate && (index + 1) / count <= ratio}
      ></span>`,
  );
}
