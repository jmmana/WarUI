/** Menu, themes, density and print styles of `war-bar-chart`. */
import { css } from 'lit';

export const menuStyles = css`
  .badge {
    font-size: 0.65rem;
    border-radius: 8px;
    padding: 0 4px;
    background: var(--war-color-danger);
    color: var(--war-color-surface);
  }
  .separator {
    align-self: stretch;
    border-inline-start: 1px solid var(--war-color-border);
  }
  .war-menu {
    position: absolute;
    z-index: 10;
    min-width: 11rem;
    margin: 0;
    padding: 4px;
    border: 1px solid var(--war-color-border);
    border-radius: 6px;
    background: var(
      --war-barchart-toolbar-background,
      var(--war-color-surface)
    );
    color: var(--war-barchart-toolbar-color, var(--war-color-on-surface));
    box-shadow: 0 4px 16px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
  }
  .war-menu strong {
    display: block;
    padding: 4px 8px;
  }
  .war-menu button {
    display: grid;
    grid-template-columns: 1.25rem 1fr auto;
    width: 100%;
    gap: 6px;
    padding: 6px 8px;
    border: 0;
    font: inherit;
    text-align: start;
    background: none;
    color: inherit;
  }
  .war-menu button:hover:not(:disabled),
  .war-menu button:focus-visible {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .war-menu button:disabled {
    opacity: 0.4;
  }
  .submenu {
    padding-inline-start: 1.25rem;
  }
  .war-menu.help {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 4px 8px;
    top: 8px;
    right: 8px;
    padding: 8px;
  }
  .help dd {
    margin: 0;
  }
  @media (forced-colors: active) {
    .tool,
    .war-menu {
      border: 1px solid ButtonText;
    }
    .tool[aria-pressed='true'],
    .war-menu button:focus-visible {
      background: Highlight;
      color: HighlightText;
    }
  }
  /* Public tokens, applied only where they are set. */
  :host {
    font-family: var(--war-barchart-font-family, inherit);
    transition:
      background-color var(--war-barchart-theme-transition-duration, 0ms),
      color var(--war-barchart-theme-transition-duration, 0ms);
  }
  :host([data-themed]) {
    background: var(--war-barchart-background, var(--war-color-surface));
    color: var(--war-color-on-surface);
  }
  .bar {
    stroke: var(--war-barchart-bar-stroke, none);
    stroke-width: var(--war-barchart-bar-stroke-width, 1px);
    transition-duration: var(--war-barchart-transition-duration);
    transition-timing-function: var(--war-barchart-transition-easing);
  }
  .bar.selected {
    stroke: var(
      --war-barchart-bar-selected-stroke,
      var(--war-color-on-surface)
    );
    stroke-width: 2px;
  }
  .bar.hovering {
    fill-opacity: var(--war-barchart-bar-hover-opacity, 1);
  }
  .bar:focus-visible {
    stroke: var(--war-barchart-focus-ring-color, var(--war-color-on-surface));
    stroke-width: var(--war-barchart-focus-ring-width, 2px);
  }
  .category-tick,
  .value-tick {
    font-size: var(
      --war-barchart-tick-font-size,
      var(--war-barchart-axis-label-size, inherit)
    );
  }
  .axis-title {
    font-weight: var(--war-barchart-axis-title-font-weight, 600);
  }
  .value-label {
    font-size: var(--war-barchart-data-label-font-size, inherit);
  }
  .legend {
    font-size: var(--war-barchart-legend-font-size, inherit);
  }
  svg {
    background: var(--war-barchart-plot-background, none);
  }
  .grid-line {
    stroke: var(--war-barchart-grid-color, var(--war-color-border-subtle));
    stroke-width: var(--war-barchart-grid-width, 1px);
    stroke-dasharray: var(--war-barchart-grid-dash, none);
  }
  .axis {
    stroke: var(
      --war-barchart-axis-color,
      var(--war-barchart-axis-line-color, var(--war-color-border))
    );
  }
  .axis.baseline {
    stroke: var(
      --war-barchart-baseline-color,
      var(--war-barchart-axis-color, var(--war-color-border))
    );
  }
  :host([data-war-theme='high-contrast']) .bar {
    stroke: var(--war-color-on-surface);
    stroke-width: var(--war-barchart-bar-outline-width, 2px);
  }
  :host([data-war-theme='high-contrast']) .grid-line {
    stroke: var(--war-color-on-surface);
  }
  :host([unstyled]) .bar {
    fill: currentColor !important;
    stroke: none;
  }
  :host([unstyled]) .grid-line {
    display: none;
  }
  :host([data-density='compact']) {
    font-size: 0.65rem;
  }
  :host([data-density='touch']) {
    font-size: 0.85rem;
  }
  :host([data-density='touch']) button {
    min-height: 44px;
    min-width: 44px;
  }
  :host([data-sheet]) .tooltip {
    position: static;
    transform: none;
    width: auto;
    max-width: none;
    margin-block-start: 4px;
  }
  .layout-debug {
    border: 1px dashed var(--war-color-danger);
    padding: 4px;
    white-space: pre-wrap;
  }
  .key-help {
    top: 8px;
    left: 8px;
    padding: 8px;
  }
  .key-help th {
    text-align: start;
    padding-inline-end: 8px;
  }
  @media (forced-colors: active) {
    text {
      fill: CanvasText;
    }
    .bar:focus-visible {
      stroke: Highlight;
      stroke-width: 3px;
    }
    .bar.selected {
      stroke: SelectedItem;
      stroke-width: 3px;
    }
  }
  @media print {
    .war-toolbar,
    .war-menu,
    .tools,
    .tooltip,
    .table-toggle {
      display: none !important;
    }
    :host {
      break-inside: avoid;
    }
    svg {
      max-width: 100%;
      height: auto;
    }
  }
  .overlays {
    pointer-events: none;
  }
  .overlay-line {
    fill: none;
    stroke-width: 2;
  }
  .overlay-marker {
    stroke-width: 3;
  }
  .sparkline {
    display: inline-block;
    vertical-align: middle;
  }
  .bar.spark {
    fill: var(--war-barchart-bar-fill, var(--war-color-primary));
  }
  .bar.spark.max,
  .bar.spark.last {
    fill: var(--war-color-success);
  }
  .bar.spark.min,
  .bar.spark.negative {
    fill: var(--war-color-danger);
  }
  .bar.spark.first,
  .bar.spark.draw {
    fill: var(--war-color-warning);
  }
  .spark-band {
    fill: var(--war-color-border-subtle);
  }
  :host([data-sparkline]) {
    display: inline-block;
  }
`;
