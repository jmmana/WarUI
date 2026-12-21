import { css } from 'lit';
import { forcedColors, reducedMotion } from '../../base/styles.js';
import { transferStylesLayout } from './transfer-styles-layout.js';
import { transferStylesControls } from './transfer-styles-controls.js';
import { transferStylesItems } from './transfer-styles-items.js';
import { transferStylesVariants } from './transfer-styles-variants.js';
import { transferStylesContrast } from './transfer-styles-contrast.js';

/** Layout the component cannot work without; no colour, radius, shadow or type. */
export const transferStructuralStyles = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none;
  }
  .root {
    display: flex;
    align-items: stretch;
  }
  .pane {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
  }
  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    overflow: auto;
  }
  .item {
    display: flex;
    align-items: center;
  }
  .group-body,
  .group-body > ul {
    display: contents;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .sr-only,
  .live {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
`;

export const transferThemeStyles = [
  css`${transferStylesLayout}${transferStylesControls}${transferStylesItems}${transferStylesVariants}`,
  reducedMotion,
  forcedColors,
  transferStylesContrast,
];

export const transferListStyles = [
  transferStructuralStyles,
  ...transferThemeStyles,
];
