export const gridThemeTokens = [
  '--war-grid-header-bg',
  '--war-grid-border-color',
  '--war-color-accent',
  '--war-grid-row-bg',
] as const;
export const gridStablePartNames = [
  'header',
  'row',
  'cell',
  'footer',
  'overlay',
] as const;

/** Token resolution is the same function in every adapter: same input, same output. */
export function gridResolveToken(
  token: string,
  overrides: Readonly<Record<string, string>>,
  defaults: Readonly<Record<string, string>>,
): string {
  return overrides[token] ?? defaults[token] ?? '';
}

/** Parity check: tokens resolve identically across adapters. */
export function gridTokenParity(
  adapters: Readonly<Record<string, Readonly<Record<string, string>>>>,
  defaults: Readonly<Record<string, string>>,
): { identical: boolean; differing: string[] } {
  const differing = gridThemeTokens.filter(
    (t) =>
      new Set(
        Object.values(adapters).map((o) => gridResolveToken(t, o, defaults)),
      ).size > 1,
  );
  return { identical: differing.length === 0, differing };
}

/** Theming must never need !important. */
export function gridUsesImportant(css: string): boolean {
  return /!\s*important/i.test(css);
}

export const gridThemeModes = ['light', 'dark', 'high-contrast'] as const;

export function gridPartSelector(part: string): string {
  return `war-grid::part(${part})`;
}
