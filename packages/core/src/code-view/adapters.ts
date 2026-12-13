/**
 * Mapping tables for external highlighters and themes (CODEV-A02-F08, A13-F07, A26-F09, A26-F11).
 * Pure data and functions: nothing is imported, fetched or inserted as HTML.
 */
import { isTokenCategory, type TokenCategory } from './tokens.js';

const textMateRules: readonly (readonly [RegExp, TokenCategory])[] = [
  [/^comment/, 'comment'],
  [/^string/, 'string'],
  [/^constant\.numeric/, 'number'],
  [/^constant\.(language|character|other)/, 'constant'],
  [/^keyword\.operator/, 'operator'],
  [/^keyword\.control/, 'keyword-control'],
  [/^keyword\.other\.(DML|dml)/, 'keyword-dml'],
  [/^keyword\.other\.(DDL|ddl|create|alter|drop)/, 'keyword-ddl'],
  [/^support\.function\.aggregate/, 'function-aggregate'],
  [/^(support\.function|entity\.name\.function)/, 'function'],
  [/^(support\.type|storage\.type|entity\.name\.type)/, 'type'],
  [/^(keyword|storage)/, 'keyword'],
  [/^variable\.parameter/, 'parameter'],
  [/^variable/, 'variable'],
  [/^constant/, 'constant'],
  [/^punctuation/, 'punctuation'],
  [/^invalid/, 'error'],
];

/** Maps a TextMate or Shiki scope to a WarCodeView category; anything else is `text` (plain). */
export function mapTextMateScope(scope: string): TokenCategory {
  const s = String(scope ?? '').trim();
  for (const [re, cat] of textMateRules) if (re.test(s)) return cat;
  return 'text';
}

const prismTypes: Readonly<Record<string, TokenCategory>> = {
  comment: 'comment',
  prolog: 'comment',
  string: 'string',
  'template-string': 'string',
  number: 'number',
  boolean: 'constant',
  constant: 'constant',
  keyword: 'keyword',
  operator: 'operator',
  punctuation: 'punctuation',
  function: 'function',
  'class-name': 'type',
  builtin: 'function',
  variable: 'variable',
  parameter: 'parameter',
  important: 'keyword-control',
};

/** Maps a Prism token type to a category; unknown types are `text`. */
export function mapPrismType(type: string): TokenCategory {
  return prismTypes[String(type ?? '')] ?? 'text';
}

/** Option equivalents for migrations from other highlighters (CODEV-A26-F11). */
export const migrationEquivalents: Readonly<
  Record<
    'highlight.js' | 'prism' | 'react-syntax-highlighter',
    {
      equivalents: Readonly<Record<string, string>>;
      noEquivalent: readonly string[];
    }
  >
> = {
  'highlight.js': {
    equivalents: {
      'hljs.highlight(code, {language})': '<war-code-view language="sql" code>',
      'hljs.registerLanguage': 'registerLanguage',
      'theme CSS file':
        '--war-code-view-token-* tokens or registerWarCodeViewTheme',
      ignoreIllegals: 'built-in checks stay separate from highlighting',
    },
    noEquivalent: ['HTML output string', 'languages other than SQL in v1'],
  },
  prism: {
    equivalents: {
      'Prism.highlight(code, grammar)': 'highlighter property returning tokens',
      'line-numbers plugin': 'line-numbers attribute',
      'line-highlight plugin': 'highlight-lines attribute',
      'copy-to-clipboard plugin': 'copy button and copy() method',
    },
    noEquivalent: ['token HTML strings', 'Prism hooks'],
  },
  'react-syntax-highlighter': {
    equivalents: {
      language: 'language',
      showLineNumbers: 'lineNumbers',
      wrapLines: 'wrap',
      startingLineNumber: 'startLine',
      style: 'theme and CSS tokens',
    },
    noEquivalent: [
      'renderer prop returning React nodes',
      'inline style objects',
    ],
  },
};

// ------------------------------------------------------------------ theme import (A13-F07)

export interface ImportedTheme {
  /** Category to colour, for the colours that could be mapped. */
  colors: Partial<Record<TokenCategory, string>>;
  background?: string;
  foreground?: string;
}

export interface ThemeImportReport {
  theme: ImportedTheme;
  /** Scopes that did not map to a category. */
  unmapped: string[];
  /** Contrast ratio of each mapped colour against the background, when both are hex colours. */
  contrast: Partial<Record<TokenCategory, number>>;
  /** Categories below 4.5:1. */
  lowContrast: TokenCategory[];
}

const hex = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i;

function luminance(color: string): number | null {
  const m = hex.exec(color);
  if (!m) return null;
  const n = parseInt(m[1]!, 16);
  const lin = (c: number): number => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * lin((n >> 16) & 255) +
    0.7152 * lin((n >> 8) & 255) +
    0.0722 * lin(n & 255)
  );
}

/** Contrast ratio of two hex colours, or null when either is not `#rrggbb`. */
export function contrastRatio(a: string, b: string): number | null {
  const x = luminance(a);
  const y = luminance(b);
  if (x === null || y === null) return null;
  const [hi, lo] = x > y ? [x, y] : [y, x];
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

/**
 * Converts a parsed VS Code or Shiki theme object (`tokenColors` or `settings`, plus `colors`) into a
 * category-to-colour map with a contrast report. Meant for build time on a local file; it never fetches.
 */
export function convertTextMateTheme(input: unknown): ThemeImportReport {
  const theme: ImportedTheme = { colors: {} };
  const unmapped: string[] = [];
  const obj = (input && typeof input === 'object' ? input : {}) as {
    tokenColors?: unknown;
    settings?: unknown;
    colors?: Record<string, unknown>;
  };
  const rules = (
    Array.isArray(obj.tokenColors)
      ? obj.tokenColors
      : Array.isArray(obj.settings)
        ? obj.settings
        : []
  ) as { scope?: string | string[]; settings?: { foreground?: string } }[];
  const bg = obj.colors?.['editor.background'];
  const fg = obj.colors?.['editor.foreground'];
  if (typeof bg === 'string') theme.background = bg;
  if (typeof fg === 'string') theme.foreground = fg;
  for (const rule of rules) {
    const color = rule?.settings?.foreground;
    if (typeof color !== 'string') continue;
    const scopes = Array.isArray(rule.scope)
      ? rule.scope
      : typeof rule.scope === 'string'
        ? rule.scope.split(',')
        : [];
    for (const raw of scopes) {
      const cat = mapTextMateScope(raw);
      if (cat === 'text' || !isTokenCategory(cat)) unmapped.push(raw.trim());
      else theme.colors[cat] = color;
    }
  }
  const contrast: ThemeImportReport['contrast'] = {};
  const lowContrast: TokenCategory[] = [];
  if (theme.background)
    for (const [cat, color] of Object.entries(theme.colors) as [
      TokenCategory,
      string,
    ][]) {
      const r = contrastRatio(color, theme.background);
      if (r !== null) {
        contrast[cat] = r;
        if (r < 4.5) lowContrast.push(cat);
      }
    }
  return { theme, unmapped, contrast, lowContrast };
}
