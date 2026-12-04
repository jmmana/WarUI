/** What a rating bundle pulls in at runtime; verified against the sources by the unit tests. */
export interface RatingBundleAudit {
  /** Third-party npm packages imported at runtime. Always empty. */
  readonly thirdParty: readonly string[];
  /** The rendering base shared by every WarUI component. */
  readonly platform: readonly string[];
  /** ESM subpath that loads and registers the element. */
  readonly entry: string;
  /** Modules free of side effects, safe to tree-shake when unused. */
  readonly pure: readonly string[];
}

export const ratingBundleAudit: RatingBundleAudit = {
  thirdParty: [],
  platform: ['lit'],
  entry: '@warlockcode/warui/components/rating/war-rating.js',
  pure: ['rating-value.js', 'rating-locale.js', 'bundle-audit.js'],
};

/** Bare package names imported by `source` (relative and `@warlockcode/*` imports excluded). */
export function externalImports(source: string): string[] {
  const names = new Set<string>();
  const pattern =
    /(?:^|\n)\s*(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g;
  for (const match of source.matchAll(pattern)) {
    const specifier = match[1] ?? '';
    if (specifier.startsWith('.') || specifier.startsWith('@warlockcode/'))
      continue;
    const parts = specifier.split('/');
    names.add(
      specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]!,
    );
  }
  return [...names].sort();
}
