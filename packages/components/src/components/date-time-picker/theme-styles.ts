import { css } from 'lit';
import { themeBaseStyles } from './theme-styles-base.js';
import { themePresetStyles } from './theme-styles-presets.js';
import { themeMobileStyles } from './theme-styles-mobile.js';
import { themeContrastStyles } from './theme-styles-contrast.js';

/** Styles of the picker, composed from its purpose files. */
export const themeStyles = css`
  ${themeBaseStyles}
  ${themePresetStyles}
  ${themeMobileStyles}
  ${themeContrastStyles}
`;
