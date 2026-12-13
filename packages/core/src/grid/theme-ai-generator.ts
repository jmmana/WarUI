export interface GridThemeAiOptions {
  readonly enabled: boolean;
}

export const gridRequiredThemeTokens = [
  '--war-color-accent',
  '--war-color-surface',
  '--war-color-text',
  '--war-grid-border-color',
] as const;

export interface GridThemeAiResult {
  readonly requested: boolean;
  readonly tokens: Record<string, string>;
  readonly missing: string[];
  readonly issues: string[];
}

/** Does nothing (no request) until enabled; validates required tokens and contrast ratio pairs. */
export async function gridGenerateAiTheme(
  prompt: string,
  opts: GridThemeAiOptions,
  generate: (prompt: string) => Promise<Record<string, string>>,
  contrast: (fg: string, bg: string) => number,
): Promise<GridThemeAiResult> {
  if (!opts.enabled)
    return { requested: false, tokens: {}, missing: [], issues: [] };
  const tokens = await generate(prompt);
  const missing = gridRequiredThemeTokens.filter((t) => !(t in tokens));
  const issues: string[] = [];
  const fg = tokens['--war-color-text'];
  const bg = tokens['--war-color-surface'];
  if (fg && bg && contrast(fg, bg) < 4.5)
    issues.push('Text/surface contrast is below 4.5:1');
  return { requested: true, tokens, missing, issues };
}
