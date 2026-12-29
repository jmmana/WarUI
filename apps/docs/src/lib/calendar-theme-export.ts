import { CALENDAR_TOKENS } from '@warlockcode/warui-themes';

/** A theme of the builder: the built-in theme it starts from and the tokens that differ. */
export interface BuilderTheme {
  readonly base: 'light' | 'dark' | 'high-contrast';
  readonly tokens: Readonly<Record<string, string>>;
}

const NAMES = new Set(CALENDAR_TOKENS.map((token) => token.name));

/** Drops what is not a documented token or could leave its CSS declaration (old or hostile files). */
export function parseBuilderTheme(text: string): BuilderTheme {
  try {
    const data = JSON.parse(text) as { base?: unknown; tokens?: Record<string, unknown> };
    const base = data.base === 'dark' || data.base === 'high-contrast' ? data.base : 'light';
    const entries = Object.entries(data.tokens ?? {}).filter(
      (entry): entry is [string, string] => NAMES.has(entry[0]) && typeof entry[1] === 'string' && !/[;{}<]/.test(entry[1]),
    );
    return { base, tokens: Object.fromEntries(entries) };
  } catch {
    return { base: 'light', tokens: {} };
  }
}

/** The export in one of the three formats. */
export function formatBuilderTheme(theme: BuilderTheme, format: 'css' | 'json' | 'js'): string {
  if (format === 'json') return JSON.stringify({ version: 1, ...theme }, null, 2);
  if (format === 'js') {
    return `import { createCalendarTheme } from '@warlockcode/warui';\n\ncreateCalendarTheme('my-theme', ${JSON.stringify(theme.tokens, null, 2)});\n// theme: 'my-theme' (built from ${theme.base})`;
  }
  const lines = Object.entries(theme.tokens).map(([name, value]) => `  --war-cal-${name}: ${value};`);
  return `/* Base theme: ${theme.base}. */\n.war-calendar {\n${lines.join('\n')}\n}\n`;
}

/** The theme as the fragment of a shareable URL: only the changed tokens, base64url. */
export function formatBuilderHash(theme: BuilderTheme): string {
  const bytes = new TextEncoder().encode(JSON.stringify(theme));
  return `#theme=${btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')}`;
}

/** The theme of a shared URL; an empty light theme when there is none. */
export function parseBuilderHash(hash: string): BuilderTheme {
  const encoded = /theme=([\w-]+)/.exec(hash)?.[1];
  if (!encoded) return parseBuilderTheme('');
  try {
    const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'));
    return parseBuilderTheme(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))));
  } catch {
    return parseBuilderTheme('');
  }
}
