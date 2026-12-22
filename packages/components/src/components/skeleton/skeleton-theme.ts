/** Theme, density, radius and colour helpers of WarSkeleton; pure functions, easy to test. */

export const SKELETON_THEMES = [
  'auto',
  'light',
  'dark',
  'high-contrast',
] as const;
export const SKELETON_DENSITIES = [
  'compact',
  'comfortable',
  'spacious',
] as const;
export const SKELETON_RADII = ['none', 'sm', 'md', 'lg', 'full'] as const;

export type WarSkeletonTheme = (typeof SKELETON_THEMES)[number];
export type WarSkeletonDensity = (typeof SKELETON_DENSITIES)[number];
export type WarSkeletonRadius = (typeof SKELETON_RADII)[number];
export type ResolvedSkeletonTheme = Exclude<WarSkeletonTheme, 'auto'>;

/** Attributes that can carry a theme on an ancestor; watched while the theme is `auto`. */
export const THEME_ATTRIBUTES = [
  'data-theme',
  'data-war-theme',
  'class',
  'theme',
  'density',
  'data-war-density',
];

const THEME_VALUES = ['light', 'dark', 'high-contrast'];

/** Parent of, run by the default mount. @exception default-path */
function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}

/** Ancestor elements of `host`, nearest first, crossing shadow roots. @exception default-path */
export function ancestorsOf(host: Element): Element[] {
  const found: Element[] = [];
  for (let node = parentOf(host); node; node = parentOf(node))
    if (node.nodeType === 1) found.push(node as Element);
  return found;
}

/** Theme of element, run by the default mount. @exception default-path */
function themeOfElement(element: Element): ResolvedSkeletonTheme | undefined {
  for (const name of ['data-war-theme', 'data-theme']) {
    const value = element.getAttribute(name)?.trim().toLowerCase();
    if (value && THEME_VALUES.includes(value))
      return value as ResolvedSkeletonTheme;
  }
  if (element.classList?.contains('dark')) return 'dark';
  if (element.classList?.contains('light')) return 'light';
  return undefined;
}

/** Color scheme of, run by the default mount. @exception default-path */
function colorSchemeOf(
  element: Element | undefined,
): 'light' | 'dark' | undefined {
  if (!element || typeof globalThis.getComputedStyle !== 'function')
    return undefined;
  const value = globalThis.getComputedStyle(element).colorScheme;
  const words = (value ?? '')
    .split(/\s+/)
    .filter((word) => word && word !== 'only');
  return words.length === 1 && (words[0] === 'dark' || words[0] === 'light')
    ? words[0]
    : undefined;
}

/**
 * Theme the skeleton renders in. An explicit theme wins; `auto` follows the
 * nearest `[data-theme]` / `[data-war-theme]` / `.dark` ancestor, then the
 * inherited CSS `color-scheme`, then `prefers-color-scheme`.
 * @exception default-path
 */
export function resolveSkeletonTheme(
  host: Element,
  theme: WarSkeletonTheme,
  prefersDark: boolean,
): ResolvedSkeletonTheme {
  if (theme !== 'auto') return theme;
  const ancestors = ancestorsOf(host);
  const provided = providerValue(ancestors, 'theme');
  if (provided && THEME_VALUES.includes(provided))
    return provided as ResolvedSkeletonTheme;
  for (const element of ancestors) {
    const found = themeOfElement(element);
    if (found) return found;
  }
  return colorSchemeOf(ancestors[0]) ?? (prefersDark ? 'dark' : 'light');
}

/** Attribute of the nearest `<war-ui-config>` provider that sets it, lower-cased. @exception default-path */
export function providerValue(
  ancestors: readonly Element[],
  name: string,
): string | undefined {
  for (const element of ancestors) {
    if (element.localName !== 'war-ui-config') continue;
    const value = element.getAttribute(name)?.trim().toLowerCase();
    if (value) return value;
  }
  return undefined;
}

/** Density of the nearest page region (`data-war-density`), mapped onto the skeleton scale. @exception default-path */
export function inheritedDensity(
  host: Element,
): WarSkeletonDensity | undefined {
  const map: Record<string, WarSkeletonDensity> = {
    compact: 'compact',
    normal: 'comfortable',
    comfortable: 'spacious',
    spacious: 'spacious',
  };
  for (const element of ancestorsOf(host)) {
    if (element.localName === 'war-ui-config') {
      const own = element.getAttribute('density')?.trim().toLowerCase();
      if (own && (SKELETON_DENSITIES as readonly string[]).includes(own))
        return own as WarSkeletonDensity;
    }
    const value = element.getAttribute('data-war-density');
    if (value !== null && map[value]) return map[value];
  }
  return undefined;
}

const RADIUS_TOKENS: Record<WarSkeletonRadius, string> = {
  none: '0',
  sm: 'var(--war-radius-sm, 0.25rem)',
  md: 'var(--war-radius-md, 0.5rem)',
  lg: 'var(--war-radius-lg, 0.75rem)',
  full: '9999px',
};

const RADIUS_LENGTH = /^\d*\.?\d+(px|rem|em|%|ch|vw|vh|vmin|vmax)$/;

/** CSS value of a radius preset or custom length; `undefined` when invalid or empty. @exception default-path */
export function radiusValue(value: unknown): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  if (typeof value !== 'string') return undefined;
  const text = value.trim().toLowerCase();
  if ((SKELETON_RADII as readonly string[]).includes(text))
    return RADIUS_TOKENS[text as WarSkeletonRadius];
  if (/^\d*\.?\d+$/.test(text)) return `${text}px`;
  return RADIUS_LENGTH.test(text) ? text : undefined;
}

const COLOR_CHARS = /^[#a-z0-9(),.%\s/+-]+$/i;

/** A safe CSS colour (no `url()`, images or declarations); `undefined` when empty or unsafe. @exception default-path */
export function sanitizeColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text || text.length > 120) return undefined;
  if (!COLOR_CHARS.test(text) || /url|image/i.test(text)) return undefined;
  const supports = (
    globalThis as { CSS?: { supports?: (p: string, v: string) => boolean } }
  ).CSS?.supports;
  if (typeof supports === 'function' && !supports('color', text))
    return undefined;
  return text;
}

/** Subtle highlight that matches a custom base colour. */
export function deriveHighlight(color: string): string {
  return `color-mix(in oklab, ${color} 55%, Canvas)`;
}
