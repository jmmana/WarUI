import { css } from 'lit';

/** The box is sized by the `svg`, so it keeps its space while a glyph loads. */
export const iconStyles = css`
  :host {
    display: inline-flex;
    flex: none;
    vertical-align: middle;
    line-height: 0;
    color: inherit;
  }
  :host([hidden]) {
    display: none;
  }
  svg {
    inline-size: var(--war-icon-size, 1.5rem);
    block-size: var(--war-icon-size, 1.5rem);
    fill: none;
    stroke: currentColor;
    stroke-width: var(--war-icon-stroke-width, 1.75);
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  :host(:dir(rtl)) .directional {
    transform: scaleX(-1);
  }
`;
