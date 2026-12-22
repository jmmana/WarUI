import { css } from 'lit';
import { checkboxGroupOptionStyles } from './checkbox-group-option-styles.js';
import { checkboxGroupMessageStyles } from './checkbox-group-message-styles.js';
import { checkboxGroupThemeStyles } from './checkbox-group-theme-styles.js';
import { requiredLegendStyles } from '../../base/required-mark-styles.js';

export const checkboxGroupStyles = css`${checkboxGroupOptionStyles}${checkboxGroupMessageStyles}${checkboxGroupThemeStyles}${requiredLegendStyles}`;
