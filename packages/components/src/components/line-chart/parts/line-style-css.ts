import { html } from 'lit';

/** Rules of dash flow, threshold lines and band keys; they arrive with the `style` part. */
export const lineStyleRules = html`<style>
  .line.flow {
    animation: war-linechart-flow 1s linear infinite;
  }
  @keyframes war-linechart-flow {
    to {
      stroke-dashoffset: var(--war-linechart-flow, -20);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .line.flow {
      animation: none;
    }
  }
  .threshold-line {
    stroke-dasharray: 4 4;
  }
  :host([data-flow-paused]) .line.flow {
    animation-play-state: paused;
  }
  .flow-toggle {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    padding-block: 2px;
    padding-inline: 8px;
    cursor: pointer;
  }
  .swatch.swatch-scale {
    width: 48px;
    border-radius: 0;
    forced-color-adjust: none;
  }
  .legend-band,
  .legend-scale {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
</style>`;
