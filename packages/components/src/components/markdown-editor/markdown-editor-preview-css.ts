/** The preview's look as a style sheet of its own, for pages that do not load the editor. */
import { themes } from '@warlockcode/warui-themes';
import { mdBlockStyles } from './md-styles-blocks.js';
import { mdPaneStyles } from './md-styles-panes.js';
import {
  getCodeThemeRules,
  getPreviewThemeRules,
} from './md-styles-preview-themes.js';
import { mdTokenDeclarations } from './md-styles-theming.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

/** Rules for an element of class `preview` around the HTML of `getHtml()`. */
export function getPreviewCSS(editor: WarMarkdownEditor): string {
  const theme = editor.theme;
  const palette =
    theme && theme !== 'auto'
      ? Object.entries(themes[theme])
          .map(([key, value]) => `--war-color-${key}: ${value};`)
          .join('')
      : '';
  return `.preview { ${palette} ${mdTokenDeclarations} --_pad: 0.75rem; color: var(--_text); background: var(--_surface); }
${`${mdPaneStyles.cssText}\n${mdBlockStyles.cssText}`.replace(/:host\b/g, '.preview')}${getPreviewThemeRules('.preview', editor.previewTheme ?? 'default')}${getCodeThemeRules('.preview', editor.codeTheme ?? 'auto')}
`;
}
