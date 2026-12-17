import {
  type LineColorAssignment,
  type LinePaletteName,
} from './line-chart-core-types.js';

// ---- palettes ---------------------------------------------------------------

/** Reads a theme colour token as a CSS variable reference. */
export const getToken = (name: string): string => `var(--war-color-${name})`;

/** Mixes a colour with the surface colour by a percentage. */
export const getBlend = (a: string, share: number, b: string): string =>
  `color-mix(in srgb, ${getToken(a)} ${share}%, ${getToken(b)})`;

/** Series colors, all from theme tokens, so they follow the light, dark and brand themes. */
export const LINE_PALETTES: Record<LinePaletteName, string[]> = {
  default: [
    getToken('primary'),
    getToken('danger'),
    getToken('success'),
    getToken('warning'),
    getToken('info'),
    getBlend('danger', 50, 'primary'),
    getToken('secondary'),
    getBlend('warning', 50, 'success'),
  ],
  cool: [
    getToken('primary'),
    getToken('info'),
    getToken('success'),
    getToken('secondary'),
    getBlend('primary', 50, 'success'),
    getBlend('info', 50, 'secondary'),
    getBlend('success', 50, 'info'),
    getBlend('primary', 50, 'secondary'),
  ],
  mono: [100, 85, 70, 55, 40, 25, 10, 0].map((share) =>
    getBlend('primary', share, 'on-surface'),
  ),
};

/** Hashes a text into a stable non-negative number. */
export const getHash = (text: string): number => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * Palette slot of each series (null when it has an explicit color). Slots held by an
 * explicit color are skipped; with `byId` a slot depends on the id only.
 */
export function resolveSlots(
  ids: readonly string[],
  explicit: readonly (string | undefined)[],
  palette: LinePaletteName,
  assignment: LineColorAssignment,
): (number | null)[] {
  const colors = LINE_PALETTES[palette] ?? LINE_PALETTES.default;
  const size = colors.length;
  const norm = (c: string) => c.replace(/\s+/g, '').toLowerCase();
  const claimed = new Set<number>();
  for (const c of explicit) {
    if (!c) continue;
    colors.forEach((entry, i) => {
      if (norm(entry) === norm(c)) claimed.add(i);
    });
  }
  const free = [...Array(size).keys()].filter((i) => !claimed.has(i));
  const pool = free.length ? free : [...Array(size).keys()];
  let next = 0;
  return ids.map((id, i) => {
    if (explicit[i]) return null;
    if (assignment === 'byId') return pool[getHash(id) % pool.length]!;
    return pool[next++ % pool.length]!;
  });
}

export { resolveSlots as assignSlots };
