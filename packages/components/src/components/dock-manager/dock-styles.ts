import { css } from 'lit';
import { dockLayoutStyles } from './dock-layout-styles.js';
import { dockTabStyles } from './dock-tab-styles.js';
import { dockControlStyles } from './dock-control-styles.js';
import { dockOverlayStyles } from './dock-overlay-styles.js';

export const dockStyles = css`
  ${dockLayoutStyles}${dockTabStyles}${dockControlStyles}${dockOverlayStyles}
`;
