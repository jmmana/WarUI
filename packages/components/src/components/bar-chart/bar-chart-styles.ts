/** Styles of `war-bar-chart`. */
import { css } from 'lit';

export const barChartStyles = css`
  :host {
    display: block;
    position: relative;
    min-width: 0;
    font-size: 0.75rem;
  }
  :host([hidden]) {
    display: none;
  }
  svg {
    display: block;
    overflow: visible;
    direction: ltr;
  }
  text {
    fill: var(--war-color-on-surface);
  }
  .grid-line {
    stroke: var(--war-color-border-subtle);
  }
  .axis {
    stroke: var(--war-barchart-axis-line-color, var(--war-color-border));
  }
  .value-tick,
  .category-tick {
    fill: var(--war-barchart-axis-label-color, var(--war-color-on-surface));
    font-size: var(--war-barchart-axis-label-size, inherit);
  }
  .axis-title {
    fill: var(--war-barchart-axis-title-color, var(--war-color-on-surface));
    font-weight: 600;
  }
  .bar {
    transform-box: view-box;
    transition: opacity 150ms;
    animation: war-bar-in 300ms ease-out;
  }
  .bar:focus-visible {
    outline: none;
    stroke: var(--war-color-focus-ring);
    stroke-width: 3;
  }
  .bar.dim {
    opacity: 0.55;
  }
  .inside {
    fill: var(--war-color-surface);
  }
  @keyframes war-bar-in {
    from {
      opacity: 0;
    }
  }
  :host([no-animation]) .bar {
    animation: none;
    transition: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .bar {
      animation: none;
      transition: none;
    }
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.25rem 1rem;
    margin: 0.5rem 0 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    align-items: center;
    gap: 0.375rem;
  }
  .swatch {
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border-radius: 2px;
    forced-color-adjust: none;
  }
  .tooltip {
    position: absolute;
    z-index: 1;
    pointer-events: none;
    white-space: nowrap;
    padding: 0.375rem 0.5rem;
    border: 1px solid var(--war-color-border);
    border-radius: 0.375rem;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    transform: translate(-50%, calc(-100% - 0.5rem));
  }
  .tooltip.below {
    transform: translate(-50%, 0.5rem);
  }
  .tooltip div {
    display: flex;
    align-items: center;
    gap: 0.375rem;
  }
  table {
    width: 100%;
    margin-top: 0.5rem;
    border-collapse: collapse;
    text-align: end;
  }
  th,
  td {
    padding: 0.25rem 0.5rem;
    border-bottom: 1px solid var(--war-color-border-subtle);
  }
  th:first-child {
    text-align: start;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (forced-colors: active) {
    .bar {
      stroke: CanvasText;
    }
  }
`;
