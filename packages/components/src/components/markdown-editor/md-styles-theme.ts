import { css } from 'lit';
import { mdBlockStyles } from './md-styles-blocks.js';
import { mdLayoutStyles } from './md-styles-layout.js';
import { mdSyntaxStyles } from './md-styles-syntax.js';

/** Every themed rule of the editor, for an export that carries its own style sheet. */
export const mdThemeStyles = css`${mdLayoutStyles}${mdSyntaxStyles}${mdBlockStyles}`;
