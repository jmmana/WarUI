import { css } from 'lit';
import { comboChipStyles } from './combo-chip-styles.js';
import { comboFieldStyles } from './combo-field-styles.js';
import { comboListboxStyles } from './combo-listbox-styles.js';
import { comboSheetStyles } from './combo-sheet-styles.js';
import { comboVariantStyles } from './combo-variant-styles.js';

export const comboBoxStyles = css`
  ${comboFieldStyles}
  ${comboChipStyles}
  ${comboListboxStyles}
  ${comboVariantStyles}
  ${comboSheetStyles}
`;
