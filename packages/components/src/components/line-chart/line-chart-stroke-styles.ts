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
`;
