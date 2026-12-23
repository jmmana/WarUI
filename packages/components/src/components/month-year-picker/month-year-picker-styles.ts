import { css } from 'lit';
import { gridStyles } from './month-year-picker-styles-grid.js';
import { panelStyles } from './month-year-picker-styles-panel.js';
import { controlsStyles } from './month-year-picker-styles-controls.js';
import { multiStyles } from './month-year-picker-styles-multi.js';

/** Styles of the month-year picker, composed from its purpose files. */
export const monthYearPickerStyles = css`
  ${gridStyles}
  ${panelStyles}
  ${controlsStyles}
  ${multiStyles}
`;
