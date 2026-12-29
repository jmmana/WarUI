import { codeThemes, themes } from '@warlockcode/warui-themes';
import { unsafeCSS } from 'lit';
import {
  getCodeThemeRules,
  getPreviewThemeRules,
  mdPreviewThemeNames,
} from './md-styles-preview-themes.js';

/**
 * The `--war-md-*` tokens. Declared on the base, so a token set on the editor or
 * above it wins over the component tokens and the global WarUI ones.
 */
const TOKENS: ReadonlyArray<readonly [string, string, string]> = [
  [
    'surface',
    'bg',
    'var(--war-markdown-editor-surface, var(--war-color-surface, var(--_theme-surface, Canvas)))',
  ],
  [
    'text',
    'color',
    'var(--war-markdown-editor-text, var(--war-color-on-surface, var(--_theme-on-surface, CanvasText)))',
  ],
  [
    'muted',
    'muted',
    'var(--war-markdown-editor-muted, var(--war-color-on-surface-muted, GrayText))',
  ],
  [
    'border',
    'border-color',
    'var(--war-markdown-editor-border, var(--war-color-border, var(--_theme-border, ButtonBorder)))',
  ],
  [
    'accent',
    'accent',
    'var(--war-markdown-editor-accent, var(--war-color-primary, var(--_theme-primary, Highlight)))',
  ],
  [
    'on-accent',
    'on-accent',
    'var(--war-markdown-editor-on-accent, var(--war-color-on-primary, var(--_theme-on-primary, HighlightText)))',
  ],
  [
    'radius',
    'radius',
    'var(--war-markdown-editor-radius, var(--war-radius-md, 0.375rem))',
  ],
  [
    'code-font',
    'font-mono',
    'var(--war-markdown-editor-code-font, var(--war-font-family-mono, ui-monospace, monospace))',
  ],
  [
    'token-heading',
    'syntax-heading',
    'var(--war-markdown-editor-token-heading, var(--_accent))',
  ],
  [
    'token-code',
    'syntax-code',
    'var(--war-markdown-editor-token-code, var(--_muted))',
  ],
  [
    'token-link',
    'syntax-link',
    'var(--war-markdown-editor-token-link, var(--_accent))',
  ],
  ['token-quote', 'syntax-quote', 'var(--_muted)'],
];

export const mdTokenDeclarations = TOKENS.map(
  ([own, name, fallback]) => `--_${own}: var(--war-md-${name}, ${fallback});`,
).join('');

export const mdTokenRules = unsafeCSS(`
  .base { ${mdTokenDeclarations} font-family: var(--war-md-font-sans, inherit); }
  .base .source, .base .hl {
    font-size: var(--war-md-font-size, var(--war-markdown-editor-font-size, 0.875rem));
  }
  .base .preview, .base .rich { font-size: var(--war-md-preview-font-size, inherit); }
  .base [part~='toolbar'] { background: var(--war-md-toolbar-bg, transparent); }
  .base[data-selection] textarea.source::selection { background: var(--war-md-selection-bg); }
  .base[data-highlight] textarea.source::selection { background: var(--war-md-selection-bg, var(--_accent)); }
  .base .t-quote { color: var(--_token-quote); }
`);

const KEYS = [
  'surface',
  'on-surface',
  'primary',
  'on-primary',
  'border',
] as const;

const getPaletteVars = (theme: keyof typeof themes, prefix: string): string =>
  KEYS.map(
    (key) =>
      `--${prefix}-${key}: ${(themes[theme] as Record<string, string>)[key]};`,
  ).join('');

/**
 * `theme` overrides the page's tokens; a theme found around the editor (`auto`)
 * only fills in what the page leaves unset.
 */
export const mdPaletteRules = unsafeCSS(
  (['light', 'dark', 'high-contrast'] as const)
    .map((theme) => {
      const scheme = theme === 'light' ? 'light' : 'dark';
      return `
  .base[data-theme='${theme}'] { ${getPaletteVars(theme, '_theme')} color-scheme: ${scheme}; }
  :host([theme='${theme}']) .base { ${getPaletteVars(theme, 'war-color')}
    --war-color-surface-raised: initial; --war-color-on-surface-muted: initial; }`;
    })
    .join('') +
    `
  .base[data-theme='high-contrast'] { border-width: 2px; }`,
);

/** The four frames of `variant`. Focus stays outlined in all of them. */
export const mdVariantRules = unsafeCSS(`
  .base:focus-within { outline: 2px solid var(--_accent); outline-offset: -1px; }
  :host([variant='bordered']) .base { border-radius: 0; }
  :host([variant='borderless']) .base { border-color: transparent; border-radius: 0; background: transparent; }
  :host([variant='elevated']) .base {
    border-color: transparent;
    box-shadow: var(--war-shadow-md, 0 0.25rem 0.75rem color-mix(in srgb, CanvasText 18%, transparent));
  }
`);

const PANES = ':is(.preview, .rich)';

/** `previewTheme` and `codeTheme`, keyed on the attributes of the editor. */
export const mdProseRules = unsafeCSS(
  [
    ...mdPreviewThemeNames.map((name) =>
      getPreviewThemeRules(`:host([preview-theme='${name}']) ${PANES}`, name),
    ),
    ...Object.keys(codeThemes).map((name) =>
      getCodeThemeRules(`:host([code-theme='${name}']) ${PANES}`, name),
    ),
  ].join(''),
);

/** `density="compact"`: less room around text and controls; fingers keep 44px. */
export const mdDensityRules = unsafeCSS(`
  .base[data-density='compact'] { --_pad: 0.375rem 0.5rem; }
  .base[data-density='compact'] .modes { padding: 0.125rem; gap: 0.125rem; }
  .base[data-density='compact'] .mode { padding: 0.0625rem 0.375rem; }
  .base[data-density='compact'] [part~='toolbar'] { padding-block: 0.125rem; gap: 0.125rem; }
  .base[data-density='compact'] [part~='toolbar-button'] { min-block-size: 1.5rem; padding-block: 0; }
  .base[data-density='compact'] .status { padding: 0 0.5rem; }
  @media (pointer: coarse) {
    .base[data-density='compact'] .mode, .base[data-density='compact'] [part~='toolbar-button'] { min-inline-size: 44px; min-block-size: 44px; }
  }
`);
