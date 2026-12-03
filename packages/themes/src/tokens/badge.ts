/** A documented `--war-badge-*` token and its default. */
export interface BadgeToken {
  name: string;
  /** Default value, always built from base tokens; empty when the token is optional. */
  default: string;
  description: string;
}

/** The stable token contract of `war-badge`; every visual detail of the badge reads one of these. */
export const badgeTokens: readonly BadgeToken[] = [
  { name: '--war-badge-background', default: '', description: 'Background; follows the variant and appearance.' },
  { name: '--war-badge-foreground', default: '', description: 'Text colour; follows the variant and appearance.' },
  { name: '--war-badge-border', default: '', description: 'Border colour.' },
  { name: '--war-badge-border-width', default: 'var(--war-border-width)', description: 'Border width.' },
  { name: '--war-badge-radius', default: 'var(--war-radius-md)', description: 'Corner radius (pill and circle default to the full radius).' },
  { name: '--war-badge-padding-inline', default: 'var(--war-space-sm)', description: 'Inline padding; density changes it.' },
  { name: '--war-badge-gap', default: 'var(--war-space-xs)', description: 'Space between icon, status and text.' },
  { name: '--war-badge-font-family', default: 'var(--war-font-family)', description: 'Font family of the text.' },
  { name: '--war-badge-font-size', default: 'var(--war-font-size-sm)', description: 'Font size; size changes it.' },
  { name: '--war-badge-font-weight', default: 'var(--war-font-weight-semibold)', description: 'Font weight.' },
  { name: '--war-badge-numeric', default: 'tabular-nums', description: 'Numeric style of the text (font-variant-numeric).' },
  { name: '--war-badge-shadow', default: 'none', description: 'Elevation; overrides the elevation attribute.' },
];

/**
 * Scales the `--war-font-size-*` tokens by `factor` (0.5 to 3). Sizes stay in
 * `rem`, so the user's browser font setting still applies on top.
 */
export function fontScale(factor: number): Record<string, string> {
  if (!Number.isFinite(factor)) throw new RangeError('fontScale needs a finite number.');
  const f = Math.min(3, Math.max(0.5, factor));
  const sizes = { xs: 0.75, sm: 0.875, md: 1, lg: 1.25 } as const;
  return Object.fromEntries(
    Object.entries(sizes).map(([name, rem]) => [
      `--war-font-size-${name}`,
      `${Math.round(rem * f * 1000) / 1000}rem`,
    ]),
  );
}
