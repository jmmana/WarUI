import { css } from 'lit';
import { mdPanelStyles } from './md-styles-panels.js';
import { mdPaneStyles } from './md-styles-panes.js';

/** Everything the preview, rich and split views add. */
export const mdRenderedStyles = css`${mdPaneStyles}${mdPanelStyles}`;
