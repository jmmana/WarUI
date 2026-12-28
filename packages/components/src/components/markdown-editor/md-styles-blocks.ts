import { css } from 'lit';
import { mdCoreStyles } from './md-styles-core.js';
import { mdHelpStyles } from './md-styles-help.js';
import { mdPanelStyles } from './md-styles-panels.js';

/** Admonition, table, raw island, divider and status styles of the markdown editor. */
export const mdBlockStyles = css`${mdPanelStyles}${mdCoreStyles}${mdHelpStyles}`;
