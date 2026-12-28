import { css } from 'lit';
import { mdPaneStyles } from './md-styles-panes.js';
import { mdTokenStyles } from './md-styles-tokens.js';

/** Placeholder, syntax token and rich preview styles of the markdown editor. */
export const mdSyntaxStyles = css`${mdTokenStyles}${mdPaneStyles}`;
