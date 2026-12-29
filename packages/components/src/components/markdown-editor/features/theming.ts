/** Themes, framing and tokens: loaded right after the first picture of every editor. */
import { css } from 'lit';
import {
  mdPaletteRules,
  mdTokenRules,
  mdVariantRules,
} from '../md-styles-theming.js';

export const styles = css`
  ${mdTokenRules}${mdPaletteRules}${mdVariantRules}
`;

export { createController } from '../markdown-editor-theming.js';
