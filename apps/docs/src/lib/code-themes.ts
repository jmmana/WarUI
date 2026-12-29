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

/** Both themes are built from one template: the same rules, other colours. */
export const CODE_THEMES = {
  light: dropPaintedTokens(light),
  dark: dropPaintedTokens(dark),
};

const KEYWORDS = [
  'keyword',
  'storage',
  'keyword.operator.new',
  'keyword.operator.expression',
];

/** The colour that stands for rule `at` while the code is read. */
const createMarker = (at: number): string =>
  `#${at.toString(16).padStart(6, '0')}`;

const rules = CODE_THEMES.light.tokenColors ?? [];

/**
 * The theme the code is read with, once for both schemes: every rule paints a
 * marker, and keywords are bold, which high contrast shows (A04-F04).
 */
export const INDEX_THEME: ThemeRegistration = {
  name: 'docs-index',
  type: 'light',
  colors: {
    'editor.foreground': createMarker(0),
    'editor.background': '#ffffff',
  },
  tokenColors: [
    ...rules.map((rule, at) => ({
      scope: rule.scope,
      settings: rule.settings.foreground
        ? { foreground: createMarker(at + 1) }
        : {},
    })),
    { scope: KEYWORDS, settings: { fontStyle: 'bold' } },
    { scope: ['keyword.operator'], settings: { fontStyle: '' } },
  ],
};

/** The light and dark colour behind each marker. */
export const MARKER_COLORS: ReadonlyMap<string, readonly [string, string]> =
  new Map(
    [undefined, ...rules].map((rule, at) => [
      createMarker(at),
      (['light', 'dark'] as const).map((name) => {
        const theme = CODE_THEMES[name];
        const own = at ? theme.tokenColors?.[at - 1] : undefined;
        return (
          (rule && own?.settings.foreground) ||
          theme.colors!['editor.foreground']!
        );
      }) as [string, string],
    ]),
  );
