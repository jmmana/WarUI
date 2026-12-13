export interface GridFrameworkTheme {
  readonly name: string;
  readonly tokens: Readonly<Record<string, string>>;
  readonly supportsDark: boolean;
}

export const gridBootstrap5Theme: GridFrameworkTheme = {
  name: 'bootstrap5',
  supportsDark: true,
  tokens: {
    '--war-color-accent': 'var(--bs-primary)',
    '--war-color-text': 'var(--bs-body-color)',
    '--war-color-surface': 'var(--bs-body-bg)',
    '--war-grid-border-color': 'var(--bs-border-color)',
    '--war-radius': 'var(--bs-border-radius)',
  },
};

export const gridFrameworkThemes: Readonly<Record<string, GridFrameworkTheme>> =
  { bootstrap5: gridBootstrap5Theme };

/** CSS for a framework theme: tokens reference the framework variables so overriding them re-themes the grid. */
export function gridFrameworkThemeCss(
  theme: GridFrameworkTheme,
  dark = false,
): string {
  const selector =
    dark && theme.supportsDark
      ? `[data-bs-theme="dark"] .war-grid`
      : '.war-grid';
  return `${selector} {\n${Object.entries(theme.tokens)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n}`;
}

/** Every token must follow a framework variable (no hard-coded values). */
export function gridFollowsFrameworkVariables(
  theme: GridFrameworkTheme,
): boolean {
  return Object.values(theme.tokens).every((v) => v.startsWith('var(--'));
}
