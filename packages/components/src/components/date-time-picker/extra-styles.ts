import { css } from 'lit';
import { extraCellStyles } from './extra-styles-cells.js';
import { extraActionStyles } from './extra-styles-actions.js';

/** Styles of the picker, composed from its purpose files. */
export const extraStyles = css`
  ${extraCellStyles}
  ${extraActionStyles}
`;
