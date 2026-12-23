import { css } from 'lit';

/**
 * Default stroke of the series lines, and the controls of the stroke options.
 * A style rule beats an SVG attribute, so each default only applies without one.
 */
export const lineStrokeStyles = css`
  .line {
    fill: none;
  }
  .line:not([stroke-width]) {
    stroke-width: 2;
  }
  .line:not([stroke-linejoin]) {
    stroke-linejoin: round;
  }
  .line:not([stroke-linecap]) {
    stroke-linecap: butt;
  }
  .swatch.swatch-marker {
    width: 24px;
    height: 12px;
    border-radius: 0;
  }
  :host([data-server-drawn]) .line.draw {
    animation: none;
    stroke-dasharray: none;
    stroke-dashoffset: 0;
  }
  .axis-stripe:not([fill]) {
    fill: var(--war-linechart-grid, var(--war-color-border-subtle));
    opacity: 0.35;
  }
  .minor-grid {
    stroke: var(--war-linechart-grid, var(--war-color-border-subtle));
    stroke-dasharray: 2 4;
    opacity: 0.6;
  }
  .tick-mark:not([stroke]),
  .minor-tick:not([stroke]) {
    stroke: var(
      --war-axis-tick-color,
      var(--war-linechart-axis-line, var(--war-color-border))
    );
  }
  .tick-mark:not([stroke-width]),
  .minor-tick:not([stroke-width]) {
    stroke-width: var(--war-axis-tick-width, 1px);
  }
  .axis-error {
    color: var(--war-color-danger);
    font-size: 12px;
  }
  .minor-label {
    font-size: 10px;
    opacity: 0.8;
    fill: var(--war-linechart-axis-label, var(--war-color-on-surface));
  }
  .emphasis-label {
    font-size: 11px;
    fill: var(--war-linechart-axis-label, var(--war-color-on-surface));
  }
  .axis-title {
    unicode-bidi: plaintext;
  }
  .axis-subtitle {
    font-weight: 400;
    opacity: 0.8;
  }
  @media (forced-colors: active) {
    .tick-mark,
    .minor-tick,
    .zero-line,
    .emphasis-line {
      stroke: CanvasText;
    }
    .axis-stripe,
    .clamped-mark {
      fill: CanvasText;
    }
    .axis-stripe {
      fill-opacity: 0.15;
    }
    .axis text[style] {
      fill: CanvasText !important;
    }
  }
  .zero-line,
  .emphasis-line {
    stroke: var(--war-linechart-axis-label, var(--war-color-on-surface));
    stroke-width: 1.5;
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
  .legend-band {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
`;
