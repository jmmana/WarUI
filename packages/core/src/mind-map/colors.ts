/** Branch colours: the theme's intent colours, one per main branch. */
const INTENTS = [
  'primary',
  'success',
  'warning',
  'danger',
  'info',
  'secondary',
] as const;

/** The CSS colour of a main branch; `--war-mind-map-branch-1` to `-6` replace it. */
export function getBranchColor(branch: number): string {
  if (branch < 0) return 'var(--war-color-primary)';
  const index = branch % INTENTS.length;
  return `var(--war-mind-map-branch-${index + 1}, var(--war-color-${INTENTS[index]}))`;
}

const SAFE_COLOR =
  /^(#[\da-f]{3,8}|[a-z]+|(rgb|hsl|hwb|lab|lch|oklab|oklch)a?\([\d\s.,%/+-]*\)|var\(--[\w-]+\))$/i;

/** The colour when it is a plain CSS colour, so that it can never load anything. */
export function getSafeColor(color: string | undefined): string | undefined {
  return color && SAFE_COLOR.test(color.trim()) ? color.trim() : undefined;
}

/**
 * The line colour of a topic. A theme colour is used as it is; any other one is
 * mixed half and half with the text colour, which keeps at least 3:1 against
 * the surface in light and dark themes.
 */
export function getTopicColor(
  color: string | undefined,
  branch: number,
): string {
  if (!color) return getBranchColor(branch);
  if (/^var\(--war-color-[a-z]+\)$/.test(color)) return color;
  return `color-mix(in srgb, ${color} 50%, var(--war-color-on-surface))`;
}
