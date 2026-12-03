export const BADGE_THEMES = ['light', 'dark', 'auto', 'high-contrast'] as const;
export const BADGE_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
/** States reflected on the host as `:state()` and `data-state`. The list is stable. */
export const BADGE_STATES = [
  'hovered',
  'focused',
  'selected',
  'disabled',
  'loading',
  'empty',
] as const;
/** Exposed parts. `base` is the host box; `count` only exists around numeric text. */
export const BADGE_PARTS = [
  'base',
  'count',
  'dot',
  'label',
  'icon',
  'status',
  'tooltip',
  'empty',
] as const;

export type WarBadgeTheme = (typeof BADGE_THEMES)[number];
export type WarBadgeDensity = (typeof BADGE_DENSITIES)[number];
export type WarBadgeState = (typeof BADGE_STATES)[number];
export type WarBadgePart = (typeof BADGE_PARTS)[number];

type ResolvedTheme = Exclude<WarBadgeTheme, 'auto'>;

function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}

/** Walks the ancestors of `host`, crossing shadow roots, and returns the first value `read` finds. */
function nearest<T>(
  host: Element,
  read: (element: Element) => T | undefined,
): T | undefined {
  for (let node = parentOf(host); node; node = parentOf(node)) {
    if (node.nodeType !== 1) continue;
    const found = read(node as Element);
    if (found !== undefined) return found;
  }
  return undefined;
}

/**
 * Theme the badge renders in. An explicit theme wins; `auto` follows the
 * nearest ancestor region (`data-war-theme`) and then the system preference.
 */
export function resolveBadgeTheme(
  host: Element,
  theme: WarBadgeTheme,
  prefersDark: boolean,
): ResolvedTheme {
  if (theme !== 'auto') return theme;
  const region = nearest(host, (element) => {
    const value = element.getAttribute('data-war-theme');
    return value === 'light' || value === 'dark' || value === 'high-contrast'
      ? value
      : undefined;
  });
  return region ?? (prefersDark ? 'dark' : 'light');
}

/** Density of the nearest page region (`data-war-density`), mapped onto the badge scale. */
export function inheritedDensity(host: Element): WarBadgeDensity | undefined {
  const map: Record<string, WarBadgeDensity> = {
    compact: 'compact',
    normal: 'comfortable',
    comfortable: 'spacious',
  };
  return nearest(host, (element) => {
    const value = element.getAttribute('data-war-density');
    return value !== null ? map[value] : undefined;
  });
}
