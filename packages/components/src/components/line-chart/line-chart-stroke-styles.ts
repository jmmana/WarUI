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
  .zero-line,
  .tick-mark,
  .minor-tick {
    stroke: var(--war-linechart-axis-line, var(--war-color-border));
  }
  .zero-line {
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
