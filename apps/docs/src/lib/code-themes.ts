/** The colour schemes of the code viewer (DOCS-A04-F04). */
import dark from 'shiki/themes/github-dark-high-contrast.mjs';
import light from 'shiki/themes/github-light-high-contrast.mjs';
import type { ThemeRegistration } from 'shiki';

/**
 * A theme without the rules that paint their own background: the highlighter
 * draws no token background, so their colour would sit on the code background.
 */
export function dropPaintedTokens(theme: ThemeRegistration): ThemeRegistration {
  return {
    ...theme,
    tokenColors: theme.tokenColors?.filter((rule) => !rule.settings.background),
  };
}

const KEYWORDS = [
  'keyword',
  'storage',
  'keyword.operator.new',
  'keyword.operator.expression',
];

/** High contrast: one colour, and bold is the only mark of a keyword. */
const mono: ThemeRegistration = {
  name: 'docs-mono',
  type: 'light',
  colors: {
    'editor.foreground': '#000000',
    'editor.background': '#ffffff',
  },
  tokenColors: [
    { scope: KEYWORDS, settings: { fontStyle: 'bold' } },
    { scope: ['keyword.operator'], settings: { fontStyle: '' } },
  ],
};

export const CODE_THEMES = {
  light: dropPaintedTokens(light),
  dark: dropPaintedTokens(dark),
  mono,
};
