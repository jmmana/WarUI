/** Themes, framing and tokens: loaded right after the first picture of every editor. */
import { css } from 'lit';
import { mdPaletteRules, mdTokenRules } from '../md-styles-theming.js';

export const styles = css`
  ${mdTokenRules}${mdPaletteRules}
`;

export { createController } from '../markdown-editor-theming.js';
