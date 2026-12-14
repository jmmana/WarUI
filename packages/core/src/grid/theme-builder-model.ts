export interface GridThemeTokens {
  readonly [token: string]: string;
}

/** Exported CSS custom property block. */
export function gridThemeToCss(
  tokens: GridThemeTokens,
  selector = ':root',
): string {
  return `${selector} {\n${Object.entries(tokens)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n}`;
}

export function gridThemeToJson(tokens: GridThemeTokens): string {
  return JSON.stringify(tokens, null, 2);
}

/** Importing a previously exported JSON or CSS file restores all values. */
export function gridImportTheme(text: string): GridThemeTokens {
  const trimmed = text.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}') && trimmed.includes('"'))
    return JSON.parse(trimmed) as GridThemeTokens;
  const out: Record<string, string> = {};
  for (const m of trimmed.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g))
    out[m[1] as string] = (m[2] as string).trim();
  return out;
}

/** The share URL fragment encodes only changed tokens. */
export function gridThemeShareFragment(
  tokens: GridThemeTokens,
  defaults: GridThemeTokens,
): string {
  const changed = Object.entries(tokens).filter(([k, v]) => defaults[k] !== v);
  return new URLSearchParams(changed).toString();
}

export function gridThemeFromShareFragment(
  fragment: string,
  defaults: GridThemeTokens,
): GridThemeTokens {
  return { ...defaults, ...Object.fromEntries(new URLSearchParams(fragment)) };
}

/** Tailwind preset export. */
export function gridThemeToTailwind(tokens: GridThemeTokens): string {
  const colors = Object.keys(tokens)
    .filter((k) => k.startsWith('--war-color-'))
    .map((k) => `    '${k.slice(12)}': 'var(${k})'`);
  return `export default { theme: { extend: { colors: {\n${colors.join(',\n')}\n  } } } };`;
}
