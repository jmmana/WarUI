import { css } from 'lit';

export const chartStyles = css`
  :host {
    display: block;
    min-inline-size: 0;
    inline-size: 100%;
    background: var(--war-chart-background, transparent);
    padding: var(--war-chart-padding, 0);
    border: var(--war-chart-border, 0);
    border-radius: var(--war-chart-radius, 0);
    font-size: var(--war-chart-font-size, inherit);
    font-variant-numeric: tabular-nums;
  }
  :host([theme]:not([theme='auto'])) {
    background: var(--war-chart-background, var(--war-color-surface));
    color: var(--war-color-on-surface);
  }
  :host([density='compact']) {
    --war-chart-gap: 0.25rem;
    --war-chart-font-size: 0.8rem;
  }
  :host([density='comfortable']) {
    --war-chart-gap: 1rem;
  }
  .head,
  .caption {
    margin: 0;
  }
  .title {
    margin: 0;
    font-size: var(--war-chart-title-size, 1.05em);
    font-weight: var(--war-chart-title-weight, 600);
  }
  .subtitle,
  .caption {
    font-size: 0.85em;
  }
  .body {
    display: flex;
    flex-direction: column;
    gap: var(--war-chart-gap, 0.5rem);
  }
  .body.top {
    flex-direction: column-reverse;
  }
  .body.start,
  .body.end {
    flex-direction: row;
    align-items: center;
  }
  .body.start {
    flex-direction: row-reverse;
  }
  .plot {
    position: relative;
    flex: 1;
    min-inline-size: 0;
  }
  svg {
    display: block;
    overflow: visible;
    max-inline-size: 100%;
    margin-inline: auto;
    fill: var(--war-color-on-surface);
    font-size: var(--war-chart-label-size, 0.75rem);
    touch-action: var(--war-chart-touch-action, manipulation);
    user-select: none;
  }
  svg text {
    unicode-bidi: plaintext;
    line-height: var(--war-chart-line-height, normal);
  }
  :host([writing-mode='vertical-rl']) svg text,
  :host([writing-mode='vertical-rl']) .legend {
    writing-mode: vertical-rl;
  }
  :host([writing-mode='vertical-lr']) svg text,
  :host([writing-mode='vertical-lr']) .legend {
    writing-mode: vertical-lr;
  }
  :host([writing-mode]) svg text {
    text-orientation: mixed;
    overflow: visible;
  }
  .legend {
    line-height: var(--war-chart-line-height, normal);
  }
  dt.strong {
    font-weight: 600;
  }
  :host([zoomed]) svg {
    overflow: hidden;
  }
  .feature {
    margin: 0.25rem 0 0;
    font-size: 0.8em;
  }
  .mark {
    cursor: pointer;
    outline: none;
    transition:
      opacity 0.2s,
      transform 0.2s;
    transform-box: view-box;
  }
  .mark .shape {
    stroke: var(--war-chart-stroke, var(--war-color-surface));
    stroke-width: var(--war-chart-stroke-width, 1px);
  }
  .mark.dim {
    opacity: var(--war-chart-dim-opacity, 0.4);
  }
  .mark.active .shape,
  .mark.selected .shape {
    filter: var(--war-chart-active-filter, brightness(1.12));
  }
  .mark.selected .shape {
    stroke: var(--war-color-on-surface);
    stroke-width: 2px;
  }
  .mark:focus-visible .shape {
    stroke: var(--war-focus-ring-color, var(--war-color-focus-ring));
    stroke-width: 3px;
  }
  .entering .mark {
    animation: war-chart-in var(--war-chart-duration, 400ms) ease-out both;
    animation-delay: calc(var(--index, 0) * var(--war-chart-stagger, 0ms));
  }
  @keyframes war-chart-in {
    from {
      opacity: 0;
      scale: 0.96;
    }
  }
  .grid-line {
    fill: none;
    stroke: var(--war-chart-grid-color, var(--war-color-border));
  }
  .legend ul {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.25rem 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .legend.vertical ul {
    flex-direction: column;
  }
  .legend.scroll {
    overflow: auto;
    max-block-size: var(--war-chart-legend-height, 8rem);
  }
  .legend button,
  .legend li {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }
  button,
  input {
    font: inherit;
    color: inherit;
  }
  button {
    background: none;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    cursor: pointer;
    min-block-size: var(--war-chart-target-size, 1.75rem);
  }
  .legend button {
    border-color: transparent;
  }
  .legend .off {
    opacity: 0.55;
    text-decoration: line-through;
  }
  .legend .active button {
    border-color: var(--war-color-border);
  }
  .swatch {
    display: inline-block;
    flex: none;
    inline-size: 0.75em;
    block-size: 0.75em;
    border-radius: 2px;
  }
  .swatch.circle {
    border-radius: 50%;
  }
  .tooltip {
    position: absolute;
    z-index: 1;
    inset: auto;
    padding: 0.35rem 0.6rem;
    background: var(--war-chart-tooltip-background, var(--war-color-surface));
    color: var(--war-color-on-surface);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    box-shadow: var(--war-chart-tooltip-shadow, var(--war-shadow-md, none));
    white-space: nowrap;
    translate: -50% calc(-100% - 8px);
    pointer-events: none;
  }
  .tooltip.pinned {
    pointer-events: auto;
    user-select: text;
  }
  .state {
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 0.5rem;
    text-align: center;
  }
  .spinner {
    inline-size: 2rem;
    block-size: 2rem;
    border: 3px solid var(--war-color-border);
    border-block-start-color: var(--war-color-primary);
    border-radius: 50%;
    animation: war-chart-spin 1s linear infinite;
  }
  @keyframes war-chart-spin {
    to {
      rotate: 1turn;
    }
  }
  table {
    inline-size: 100%;
    border-collapse: collapse;
    font-size: 0.85em;
  }
  th,
  td {
    border-block-end: 1px solid var(--war-color-border);
    padding: 0.2rem 0.5rem;
    text-align: end;
  }
  th:first-child {
    text-align: start;
  }
  tr.selected {
    background: var(--war-color-surface-variant, transparent);
    font-weight: 700;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .crumbs,
  .player {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .player input {
    flex: 1;
  }
  @media (prefers-reduced-motion: reduce) {
    .entering .mark,
    .mark,
    .spinner {
      animation: none;
      transition: none;
    }
  }
  @media (forced-colors: active) {
    .mark .shape {
      stroke: CanvasText;
    }
    .mark.selected .shape,
    .mark:focus-visible .shape {
      stroke: Highlight;
      stroke-width: 4px;
    }
    .swatch {
      forced-color-adjust: none;
    }
  }
`;
