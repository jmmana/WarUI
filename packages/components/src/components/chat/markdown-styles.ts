import { css } from 'lit';
import { markdownTextStyles } from './markdown-text-styles.js';
import { markdownCodeTableStyles } from './markdown-code-table-styles.js';
import { markdownCitationStyles } from './markdown-citation-styles.js';

/** Styles of the markdown view: text, code and tables, citations. */
export const markdownStyles = css`${markdownTextStyles}${markdownCodeTableStyles}${markdownCitationStyles}`;
