import { css } from 'lit';
import { WarElement } from '../../base/war-element.js';

import { numericLayoutStyles } from './numeric-styles-layout.js';
import { numericControlStyles } from './numeric-styles-controls.js';
import { requiredLabelStyles } from '../../base/required-mark-styles.js';

/** Styles of WarNumericTextBox. */
export const numericStyles = [
  WarElement.styles,
  css`${numericLayoutStyles}${numericControlStyles}`,
  requiredLabelStyles,
];
