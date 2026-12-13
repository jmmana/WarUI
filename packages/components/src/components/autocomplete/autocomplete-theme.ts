/** Theme helpers: named themes, token export/import and contrast checks. */

export interface AutoCompleteThemeDefinition {
  /** Another registered theme this one starts from. */
  extends?: string;
  /** Design tokens as `--name: value` pairs (the leading dashes are optional). */
  tokens: Readonly<Record<string, string>>;
}

const registry = new Map<string, AutoCompleteThemeDefinition>();

/** Registers a named theme; use it with `setTheme(name)` or the `theme` property. */
export function autoCompleteDefineTheme(
  name: string,
  definition: AutoCompleteThemeDefinition,
): void {
  registry.set(name, definition);
}

/** The tokens of a registered theme, with its `extends` chain resolved (a cycle stops). */
export function autoCompleteResolveTheme(
  name: string,
): Record<string, string> | undefined {
  const seen = new Set<string>();
  const chain: AutoCompleteThemeDefinition[] = [];
  for (
    let at: string | undefined = name;
    at && !seen.has(at);
    at = chain.at(-1)?.extends
  ) {
    seen.add(at);
    const def = registry.get(at);
    if (!def) break;
    chain.push(def);
  }
  if (chain.length === 0) return undefined;
  const out: Record<string, string> = {};
  for (const def of chain.reverse())
    for (const [k, v] of Object.entries(def.tokens))
      out[k.startsWith('--') ? k : `--${k}`] = v;
  return out;
}

/** WCAG contrast ratio of two `#rgb` / `#rrggbb` colours, or `undefined` if one cannot be read. */
export function autoCompleteContrastRatio(
  foreground: string,
  background: string,
): number | undefined {
  const lum = (hex: string): number | undefined => {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return undefined;
    const h =
      m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join('') : m[1]!;
    const [r, g, b] = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const a = lum(foreground);
  const b = lum(background);
  if (a === undefined || b === undefined) return undefined;
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/** Checks `[foreground token, background token]` pairs against a minimum ratio (default 4.5). */
export function autoCompleteValidateContrast(
  tokens: Readonly<Record<string, string>>,
  pairs: readonly (readonly [string, string])[],
  minimum = 4.5,
): { pair: [string, string]; ratio: number | undefined; pass: boolean }[] {
  const get = (k: string): string => tokens[k] ?? tokens[`--${k}`] ?? '';
  return pairs.map(([fg, bg]) => {
    const ratio = autoCompleteContrastRatio(get(fg), get(bg));
    return {
      pair: [fg, bg],
      ratio,
      pass: ratio !== undefined && ratio >= minimum,
    };
  });
}

/** Tokens as CSS, JSON or a `defineTheme` snippet. */
export function autoCompleteExportTokens(
  tokens: Readonly<Record<string, string>>,
  format: 'css' | 'json' | 'snippet' = 'json',
  name = 'custom',
): string {
  if (format === 'json') return JSON.stringify({ schema: 1, tokens }, null, 2);
  if (format === 'css')
    return `:root {\n${Object.entries(tokens)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join('\n')}\n}\n`;
  return `autoCompleteDefineTheme(${JSON.stringify(name)}, {\n  tokens: ${JSON.stringify(tokens, null, 2)},\n});\n`;
}

/** Reads tokens written by `autoCompleteExportTokens(..., 'json')`; `undefined` on bad or newer data. */
export function autoCompleteImportTokens(
  json: string,
): Record<string, string> | undefined {
  try {
    const data = JSON.parse(json) as { schema?: number; tokens?: unknown };
    if (data.schema !== 1 || typeof data.tokens !== 'object' || !data.tokens)
      return undefined;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(data.tokens))
      if (typeof v === 'string') out[k] = v;
    return out;
  } catch {
    return undefined;
  }
}
