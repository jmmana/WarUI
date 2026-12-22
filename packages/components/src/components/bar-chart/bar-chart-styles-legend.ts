/** Overlays, legend and key styles of `war-bar-chart`. */
import { css } from 'lit';

export const legendStyles = css`
  .bar.pending {
    opacity: 0.5;
    stroke: var(--war-color-primary);
    stroke-dasharray: 4 2;
  }
  .validation {
    color: var(--war-color-danger);
  }
  .period {
    fill: var(--war-color-on-surface);
    font-size: 24px;
    font-weight: 700;
    opacity: 0.45;
    pointer-events: none;
  }
  :host([data-stale]) svg {
    opacity: 0.45;
  }
  .stale-badge {
    color: var(--war-color-danger);
    font-weight: 600;
  }
  .paint {
    display: block;
  }
  .perf-overlay {
    display: block;
    font-family: monospace;
  }
  .virtual-scroll {
    width: 100%;
  }
  .threshold-line {
    stroke: var(--war-color-on-surface);
    stroke-dasharray: 6 3;
    pointer-events: none;
  }
  .scale-key i {
    display: block;
    block-size: 0.5rem;
  }
  .scale-key span {
    display: flex;
    justify-content: space-between;
  }
  .class-key {
    justify-content: center;
    margin-top: 0.25rem;
  }
  :host([no-animation]) .bar {
    animation: none;
    transition: none;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([data-motion-always])) .bar {
      animation: none;
      transition: none;
    }
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.25rem 1rem;
    margin-top: 0.5rem;
  }
  .legend.start {
    justify-content: flex-start;
  }
  .legend.end {
    justify-content: flex-end;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li,
  button {
    display: flex;
    align-items: center;
    gap: 0.375rem;
  }
  button {
    min-block-size: 1.5rem;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  li.off {
    opacity: 0.5;
    text-decoration: line-through;
  }
  .legend-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  :host([data-legend]) {
    display: flex;
    flex-direction: column;
  }
  :host([data-legend='top']) .legend {
    order: -1;
    margin: 0 0 0.5rem;
  }
  :host([data-legend='left']),
  :host([data-legend='right']) {
    flex-direction: row;
    align-items: center;
  }
  :host([data-legend='left']) .legend,
  :host([data-legend='right']) .legend {
    flex-direction: column;
    align-items: flex-start;
    inline-size: 140px;
  }
  :host([data-legend='left']) ul,
  :host([data-legend='right']) ul {
    flex-direction: column;
  }
  :host([data-legend='left']) .legend {
    order: -1;
  }
  .swatch.circle {
    border-radius: 50%;
  }
  .swatch.line {
    block-size: 0.2rem;
  }
  .crosshair {
    stroke: var(--war-color-on-surface);
    stroke-dasharray: 4 3;
    pointer-events: none;
  }
  .bar.hovering {
    fill: var(--war-bar-hover-fill) !important;
    stroke: var(--war-bar-hover-stroke);
    stroke-width: 2;
  }
  .band-highlight {
    fill: var(--war-highlight-fill, var(--war-color-border-subtle));
    opacity: 0.5;
  }
  .axis-pointer rect {
    fill: var(--war-color-on-surface);
  }
  .axis-pointer text {
    fill: var(--war-color-surface);
  }
  .hit-column {
    fill: transparent;
    cursor: pointer;
  }
  .tooltip.placed,
  .tooltip.placed.below {
    transform: none;
  }
  .tooltip.fade {
    animation: war-tip-in 150ms ease-out;
  }
  @keyframes war-tip-in {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .tooltip.fade {
      animation: none;
    }
  }
  .tooltip.pinned {
    pointer-events: auto;
    padding-inline-end: 1.75rem;
  }
  .tooltip-close {
    position: absolute;
    inset-block-start: 0.125rem;
    inset-inline-end: 0.125rem;
  }
  @media (forced-colors: active) {
    .tooltip {
      border: 1px solid CanvasText;
    }
    li.off {
      color: GrayText;
    }
  }
  .legend.vertical,
  .legend.vertical ul {
    flex-direction: column;
    align-items: flex-start;
  }
  .legend ul {
    column-gap: var(--war-barchart-legend-gap, 0.75rem);
    row-gap: var(--war-barchart-legend-row-gap, 0.25rem);
  }
  .legend ul.columns {
    display: grid;
    grid-template-columns: repeat(var(--war-barchart-legend-columns), auto);
  }
  .legend.scroll {
    flex-wrap: nowrap;
    overflow: auto;
  }
  .legend.scroll ul {
    flex-wrap: nowrap;
  }
  .legend.floating {
    position: absolute;
    z-index: 1;
    margin: 0;
    padding: 0.25rem 0.5rem;
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-border);
    border-radius: 4px;
  }
  .floating.top-start {
    inset-block-start: 1rem;
    inset-inline-start: 3rem;
  }
  .floating.top-end {
    inset-block-start: 1rem;
    inset-inline-end: 1rem;
  }
  .floating.bottom-start {
    inset-block-end: 2.5rem;
    inset-inline-start: 3rem;
  }
  .floating.bottom-end {
    inset-block-end: 2.5rem;
    inset-inline-end: 1rem;
  }
`;
