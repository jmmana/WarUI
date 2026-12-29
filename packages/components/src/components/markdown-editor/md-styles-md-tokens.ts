import { unsafeCSS } from 'lit';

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
