// The `responsive` rules: only that feature needs them.

export interface ResponsiveRule {
  max: number;
  value: string;
}

/** Parses "480:sm,320:hidden" (viewport max width in px : size or `hidden`). Invalid entries are skipped. */
export function parseResponsive(value: unknown): ResponsiveRule[] {
  if (typeof value !== 'string') return [];
  const rules: ResponsiveRule[] = [];
  for (const part of value.split(',')) {
    const [width, size] = part.split(':').map((x) => x.trim());
    const max = Number(width);
    if (
      Number.isFinite(max) &&
      max > 0 &&
      max < 10_000 &&
      size &&
      ['xs', 'sm', 'md', 'lg', 'xl', 'hidden'].includes(size)
    )
      rules.push({ max, value: size });
  }
  return rules;
}
