/** Timing and group helpers of WarSkeleton; no DOM access, so they are easy to test. */

export const DEFAULT_FADE_MS = 150;
export const MAX_COUNT = 50;
export const MAX_LINES = 20;
export const SHIMMER_PERIOD_MS = 1600;

const EPOCH = Date.now();

/** Non-negative whole milliseconds; anything invalid becomes `fallback`. @exception default-path */
export function sanitizeMs(value: unknown, fallback = 0): number {
  const n =
    typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0
    ? Math.floor(n)
    : fallback;
}

/** Whole number in `1..max`; anything invalid becomes `fallback`. @exception default-path */
export function sanitizeCount(
  value: unknown,
  max: number,
  fallback = 1,
): number {
  const n =
    typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(1, Math.floor(n)));
}

const LENGTH = /^\d*\.?\d+(px|rem|em|%|ch|vw|vh|vmin|vmax)$/;
const RATIO = /^\d*\.?\d+(\s*\/\s*\d*\.?\d+)?$/;

/** A CSS length: bare numbers mean pixels, unsafe or unknown values are dropped. @exception default-path */
export function sanitizeLength(value: unknown): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (/^\d*\.?\d+$/.test(text)) return `${text}px`;
  if (text.toLowerCase() === 'auto') return 'auto';
  return LENGTH.test(text) ? text : undefined;
}

/** A safe CSS `aspect-ratio` such as `16/9` or `1`; `none`, empty and unsafe values give `undefined`. @exception default-path */
export function sanitizeRatio(value: unknown): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value > 0 ? String(value) : undefined;
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!RATIO.test(text)) return undefined;
  const parts = text.split('/').map((part) => Number(part));
  return parts.every((n) => n > 0) ? text : undefined;
}

/** Breakpoint keys of `responsiveLines`, smallest first. */
export const BREAKPOINT_KEYS = ['base', 'sm', 'md', 'lg', 'xl'] as const;
export type Breakpoint = (typeof BREAKPOINT_KEYS)[number];
export type ResponsiveLines = Partial<Record<Breakpoint, number>>;

/** Minimum container width in pixels of each breakpoint. */
export const BREAKPOINT_MIN: Readonly<Record<Breakpoint, number>> = {
  base: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

/** The largest breakpoint whose minimum width fits `width`. */
export function breakpointOf(width: number): Breakpoint {
  let found: Breakpoint = 'base';
  for (const key of BREAKPOINT_KEYS)
    if (Number.isFinite(width) && width >= BREAKPOINT_MIN[key]) found = key;
  return found;
}

/** Parses `responsiveLines` from an object or a JSON string; invalid entries are dropped. */
export function parseResponsiveLines(
  value: unknown,
): ResponsiveLines | undefined {
  let source: unknown = value;
  if (typeof value === 'string') {
    try {
      source = JSON.parse(value);
    } catch {
      return undefined;
    }
  }
  if (!source || typeof source !== 'object' || Array.isArray(source))
    return undefined;
  const result: ResponsiveLines = {};
  for (const key of BREAKPOINT_KEYS) {
    const raw = (source as Record<string, unknown>)[key];
    const n = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw;
    if (typeof n === 'number' && Number.isFinite(n))
      result[key] = Math.min(MAX_LINES, Math.max(1, Math.floor(n)));
  }
  return Object.keys(result).length ? result : undefined;
}

/** Line count for `width`: the nearest defined breakpoint at or below it, else `fallback`. */
export function resolveResponsiveLines(
  map: ResponsiveLines,
  width: number,
  fallback: number,
): number {
  const index = BREAKPOINT_KEYS.indexOf(breakpointOf(width));
  for (let i = index; i >= 0; i -= 1) {
    const value = map[BREAKPOINT_KEYS[i] as Breakpoint];
    if (value !== undefined) return value;
  }
  return fallback;
}

/** A size bound (`max-*`, `min-*`); null, undefined, empty and invalid values clear it. `none` is kept when `allowNone`. @exception default-path */
export function sanitizeBound(
  value: unknown,
  allowNone = false,
): string | undefined {
  if (typeof value === 'string' && value.trim().toLowerCase() === 'none')
    return allowNone ? 'none' : undefined;
  const length = sanitizeLength(value);
  return length === 'auto' ? undefined : length;
}

const GAP_PRESETS: Readonly<Record<string, string>> = {
  none: '0px',
  sm: 'var(--war-space-sm, 0.5rem)',
  md: 'var(--war-space-md, 1rem)',
  lg: 'var(--war-space-lg, 1.5rem)',
  xl: 'var(--war-space-xl, 2rem)',
};

/** Space between repeated items: a preset (`none | sm | md | lg | xl`) or a CSS length; `0` means none. @exception default-path */
export function sanitizeGap(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const preset = GAP_PRESETS[value.trim().toLowerCase()];
    if (preset) return preset;
  }
  const length = sanitizeLength(value);
  return length === 'auto' ? undefined : length;
}

/** Parses `lineWidths` from an array, a JSON array or a comma separated list. @exception default-path */
export function parseLineWidths(value: unknown): string[] {
  let list: unknown = value;
  if (typeof value === 'string') {
    const text = value.trim();
    try {
      list = text.startsWith('[') ? JSON.parse(text) : text.split(',');
    } catch {
      list = [];
    }
  }
  return Array.isArray(list)
    ? list.map((entry) => sanitizeLength(entry) ?? '')
    : [];
}

/** Negative animation delay that puts every grouped skeleton in the same shimmer phase. */
export function sharedPhase(now = Date.now()): string {
  return `-${(now - EPOCH) % SHIMMER_PERIOD_MS}ms`;
}

/** Selector of elements that can take keyboard focus. */
export const FOCUSABLE_SELECTOR =
  'a[href], area[href], button, input, select, textarea, summary, iframe, [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex^="-"])';

/** Focusable elements inside (or equal to) the given nodes. @exception default-path */
export function findFocusable(nodes: readonly Node[]): Element[] {
  const found: Element[] = [];
  for (const node of nodes) {
    if (!(node instanceof Element)) continue;
    if (node.matches(FOCUSABLE_SELECTOR)) found.push(node);
    found.push(...node.querySelectorAll(FOCUSABLE_SELECTOR));
  }
  return found;
}

/** True outside production builds; `NODE_ENV` unset (plain browsers) counts as production. */
export function isDevelopmentBuild(): boolean {
  const env = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env?.['NODE_ENV'];
  return env !== undefined && env !== 'production';
}

/** Skeletons that share a `group` name, keyed by that name. */
const groups = new Map<string, Set<object>>();

export function joinGroup<T extends object>(name: string, member: T): void {
  let set = groups.get(name);
  if (!set) groups.set(name, (set = new Set()));
  set.add(member);
}

export function leaveGroup(name: string, member: object): void {
  const set = groups.get(name);
  if (!set) return;
  set.delete(member);
  if (!set.size) groups.delete(name);
}

export function peersOf<T extends object>(name: string, member: T): T[] {
  return [...(groups.get(name) ?? [])].filter((peer) => peer !== member) as T[];
}
