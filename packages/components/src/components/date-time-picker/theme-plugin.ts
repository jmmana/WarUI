import { pickerParts } from './plugins.js';
import { extraStyles } from './extra-styles.js';
import { themeStyles } from './theme-styles.js';
import { decorate, onAccent, THEME_TOKENS } from './theme.js';

/** Installs theme tokens, accent contrast, part decoration and the theme and extra cell styles. */
export function registerWarDateTimePickerTheme(): void {
  pickerParts.styles = [extraStyles, themeStyles];
  pickerParts.theme = { tokens: THEME_TOKENS, onAccent, decorate };
}

registerWarDateTimePickerTheme();
