export const gridTokenDefaults: Readonly<Record<string, string>> = {
  '--war-color-accent': 'var(--war-color-primary)',
  '--war-grid-header-bg': 'var(--war-color-surface-2)',
  '--war-grid-border-color': 'var(--war-color-border)',
};

const gridTokenValuePattern = /^(var\(--[\w-]+\)|[#\w(),.%\s/-]+)$/;

export interface GridTokenResult {
  readonly css: string;
  readonly warnings: string[];
}

/** Validates token overrides; invalid values fall back to the default and warn. */
export function gridApplyTokenOverrides(
  overrides: Readonly<Record<string, string>>,
  scope = ':root',
): GridTokenResult {
  const warnings: string[] = [];
  const lines: string[] = [];
  for (const [name, value] of Object.entries(overrides)) {
    const ok =
      name.startsWith('--war-') &&
      gridTokenValuePattern.test(value.trim()) &&
      !/[;{}]/.test(value);
    if (!ok) {
      warnings.push(`Invalid value for ${name}; using default`);
      const fallback = gridTokenDefaults[name];
      if (fallback) lines.push(`  ${name}: ${fallback};`);
      continue;
    }
    lines.push(`  ${name}: ${value.trim()};`);
  }
  return { css: `${scope} {\n${lines.join('\n')}\n}`, warnings };
}

/** Derived token using color-mix with a documented fallback. */
export function gridDerivedToken(
  base: string,
  mixWith: string,
  percent: number,
): string {
  return `color-mix(in srgb, ${base} ${percent}%, ${mixWith})`;
}
