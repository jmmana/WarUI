import { css } from 'lit';
import { checkboxLayoutStyles } from './checkbox-layout-styles.js';
import { checkboxControlStyles } from './checkbox-control-styles.js';
import { checkboxStateStyles } from './checkbox-state-styles.js';

/** Styles of the checkbox: layout, control and states. */
export const checkboxStyles = css`${checkboxLayoutStyles}${checkboxControlStyles}${checkboxStateStyles}`;
