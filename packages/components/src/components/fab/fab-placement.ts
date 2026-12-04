import { clamp, enumOr } from '../../base/variants.js';

/** Pure helpers of the FAB placement features (position, scroll, routes, groups, snapping). */

export const FAB_POSITIONS = [
  'top-start',
  'top',
  'top-end',
  'start',
  'end',
  'bottom-start',
  'bottom',
  'bottom-end',
] as const;
export const FAB_MODES = ['fixed', 'anchored'] as const;
export const FAB_SNAPS = ['edge', 'corner', 'none'] as const;
export const FAB_RESPONSIVE_SIZES = ['sm', 'md', 'lg'] as const;

export type WarFabPosition = (typeof FAB_POSITIONS)[number];
export type WarFabMode = (typeof FAB_MODES)[number];
export type WarFabSnap = (typeof FAB_SNAPS)[number];

export const DEFAULT_OFFSET = 16;
export const MAX_OFFSET = 512;
export const DEFAULT_SCROLL_THRESHOLD = 10;
export const MAX_SCROLL_THRESHOLD = 500;
export const DEFAULT_COLLAPSE_DELAY_MS = 300;
export const MAX_COLLAPSE_DELAY_MS = 5000;
export const DEFAULT_GROUP_GAP = 12;
export const MAX_GROUP_GAP = 128;
export const MAX_Z_INDEX = 2147483647;
export const KEYBOARD_MIN_INSET = 100;
export const AUTO_AVOID_SELECTOR =
  'footer, [role="contentinfo"], [data-war-avoid]';
const MAX_RULE_LENGTH = 200;
const MAX_RULES = 50;
const MAX_PATH_LENGTH = 2000;

/** A placement rule picked by viewport width; later matching rules win. All fields are optional. */
export interface WarFabResponsiveRule {
  minWidth?: number;
  maxWidth?: number;
  /** A position, or `inline` to leave the FAB in the page flow. */
  position?: WarFabPosition | 'inline';
  offset?: number | string;
  size?: 'sm' | 'md' | 'lg';
  extended?: boolean;
  hidden?: boolean;
}

export interface FabEffective {
  position: WarFabPosition | undefined;
  offset: { x: number; y: number };
  size: 'sm' | 'md' | 'lg' | undefined;
  extended: boolean | undefined;
  hidden: boolean;
}

export function parsePosition(value: unknown): WarFabPosition | undefined {
  return enumOr(value, FAB_POSITIONS, undefined);
}

/** Parses `offset`: one number (both axes) or two (`x y`, in px). Invalid input falls back to 16. */
export function parseOffset(
  value: unknown,
  fallback: { x: number; y: number } = { x: DEFAULT_OFFSET, y: DEFAULT_OFFSET },
): { x: number; y: number } {
  let parts: unknown[] = [];
  if (typeof value === 'number') parts = [value];
  else if (typeof value === 'string' && value.trim() !== '')
    parts = value
      .trim()
      .split(/[\s,]+/)
      .map(Number);
  if (
    parts.length === 0 ||
    parts.length > 2 ||
    parts.some((part) => typeof part !== 'number' || !Number.isFinite(part))
  )
    return fallback;
  const x = clamp(parts[0], 0, MAX_OFFSET);
  return { x, y: clamp(parts[1] ?? parts[0], 0, MAX_OFFSET) };
}

/** Reads the `responsive` attribute (JSON) or property; invalid input yields no rules. */
export function parseResponsive(value: unknown): WarFabResponsiveRule[] {
  let data = value;
  if (typeof value === 'string') {
    try {
      data = JSON.parse(value) as unknown;
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];
  return data
    .slice(0, MAX_RULES)
    .filter(
      (rule): rule is WarFabResponsiveRule =>
        typeof rule === 'object' && rule !== null && !Array.isArray(rule),
    );
}

/** Applies every rule whose width range contains `width`, in order, over the base placement. */
export function resolveResponsive(
  base: {
    position: WarFabPosition | undefined;
    offset: string | number | undefined;
  },
  rules: readonly WarFabResponsiveRule[],
  width: number,
): FabEffective {
  const result: FabEffective = {
    position: base.position,
    offset: parseOffset(base.offset),
    size: undefined,
    extended: undefined,
    hidden: false,
  };
  for (const rule of rules) {
    const min = typeof rule.minWidth === 'number' ? rule.minWidth : -Infinity;
    const max = typeof rule.maxWidth === 'number' ? rule.maxWidth : Infinity;
    if (!(width >= min && width <= max)) continue;
    if (rule.position === 'inline') result.position = undefined;
    else result.position = parsePosition(rule.position) ?? result.position;
    if (rule.offset !== undefined)
      result.offset = parseOffset(rule.offset, result.offset);
    const size = enumOr(rule.size, FAB_RESPONSIVE_SIZES, undefined);
    if (size) result.size = size;
    if (typeof rule.extended === 'boolean') result.extended = rule.extended;
    if (typeof rule.hidden === 'boolean') result.hidden = rule.hidden;
  }
  return result;
}

/** Tracks scroll travel so small back-and-forth moves (jitter) never flip the direction. */
export interface ScrollTrack {
  last: number;
  travel: number;
}

/** Returns the settled direction once travel in one direction reaches `threshold` px. */
export function scrollStep(
  track: ScrollTrack,
  y: number,
  threshold: number,
): 'down' | 'up' | undefined {
  const delta = y - track.last;
  track.last = y;
  if (delta === 0) return undefined;
  if (Math.sign(delta) !== Math.sign(track.travel)) track.travel = 0;
  track.travel += delta;
  if (Math.abs(track.travel) < threshold) return undefined;
  const direction = track.travel > 0 ? 'down' : 'up';
  track.travel = 0;
  return direction;
}

/** Splits `show-in` into rules. Routes start with `/`, anything else is a section selector, `!` negates. */
export function parseShowIn(value: unknown): string[] {
  const items = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/[\s,]+/)
      : [];
  return items
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item !== '' && item.length <= MAX_RULE_LENGTH)
    .slice(0, MAX_RULES);
}

/**
 * Matches a path against a route pattern. `*` or `:name` match one segment, `**` any number.
 * Done by dynamic programming over segments, so hostile patterns cannot backtrack.
 */
export function matchRoute(pattern: string, path: string): boolean {
  if (pattern.length > MAX_RULE_LENGTH || path.length > MAX_PATH_LENGTH)
    return false;
  const split = (text: string) => text.split('/').filter(Boolean);
  const rule = split(pattern);
  const parts = split(path.split(/[?#]/)[0] ?? '');
  const memo = new Map<number, boolean>();
  const walk = (r: number, p: number): boolean => {
    const key = r * (parts.length + 1) + p;
    const known = memo.get(key);
    if (known !== undefined) return known;
    let result: boolean;
    const token = rule[r];
    if (token === undefined) result = p === parts.length;
    else if (token === '**')
      result = walk(r + 1, p) || (p < parts.length && walk(r, p + 1));
    else if (p >= parts.length) result = false;
    else if (token === '*' || token.startsWith(':') || token === parts[p])
      result = walk(r + 1, p + 1);
    else result = false;
    memo.set(key, result);
    return result;
  };
  return walk(0, 0);
}

export interface ShowInContext {
  path: string;
  /** Whether any element matching the selector is in the viewport. */
  section: (selector: string) => boolean;
}

/** Evaluates `show-in`: shown when no rule includes it or one does, and no `!` rule matches. */
export function evaluateShowIn(
  rules: readonly string[],
  context: ShowInContext,
): boolean {
  const test = (rule: string) =>
    rule.startsWith('/')
      ? matchRoute(rule, context.path)
      : context.section(rule);
  const include = rules.filter((rule) => !rule.startsWith('!'));
  const exclude = rules
    .filter((rule) => rule.startsWith('!') && rule.length > 1)
    .map((rule) => rule.slice(1));
  if (exclude.some(test)) return false;
  return include.length === 0 || include.some(test);
}

/** `print-hidden`: `all` (default, print and embedded), `print` only, or `none`. */
export function parsePrintHidden(value: unknown): 'all' | 'print' | 'none' {
  if (typeof value !== 'string') return 'all';
  const text = value.trim().toLowerCase();
  if (text === 'false' || text === 'none') return 'none';
  return text === 'print' ? 'print' : 'all';
}

/** True inside an iframe; a cross-origin parent counts as embedded. */
export function isEmbedded(view: { self: unknown; top: unknown }): boolean {
  try {
    return view.self !== view.top;
  } catch {
    return true;
  }
}

/** Space taken by an on-screen keyboard: 0 when pinch-zoomed or when the difference is browser chrome. */
export function keyboardInset(
  view: { innerHeight: number },
  viewport:
    { height: number; offsetTop: number; scale: number } | null | undefined,
): number {
  if (!viewport || viewport.scale > 1.01) return 0;
  const inset = view.innerHeight - viewport.height - viewport.offsetTop;
  return Number.isFinite(inset) && inset >= KEYBOARD_MIN_INSET
    ? Math.round(inset)
    : 0;
}

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Extra bottom offset needed so the FAB at `fab` clears every `obstacles` box that overlaps it.
 * `edge` is the bottom of the reference area (viewport or container), `base` the current bottom offset.
 */
export function avoidInset(
  fab: Box,
  obstacles: readonly Box[],
  edge: number,
  base: number,
  gap: number,
): number {
  let inset = 0;
  for (const box of obstacles) {
    const sizeless = box.right <= box.left && box.bottom <= box.top;
    const horizontal = box.left < fab.right && box.right > fab.left;
    const vertical = box.bottom > edge - base - (fab.bottom - fab.top);
    if (sizeless || !horizontal || !vertical || box.top >= edge) continue;
    inset = Math.max(inset, edge - box.top + gap - base);
  }
  return Math.max(0, Math.round(inset));
}

export interface StackMember {
  priority: number;
  height: number;
}

/** Offsets of members already sorted by stacking order: each sits above the heights before it. */
export function stackOffsets(
  members: readonly StackMember[],
  gap: number,
): number[] {
  const offsets: number[] = [];
  let total = 0;
  for (const member of members) {
    offsets.push(total);
    total += member.height + gap;
  }
  return offsets;
}

/** Snaps a dragged position to the nearest edge or corner of the free area. */
export function snapPoint(
  point: { x: number; y: number },
  area: { width: number; height: number; margin: { x: number; y: number } },
  mode: WarFabSnap,
): { x: number; y: number } {
  const maxX = Math.max(area.margin.x, area.width - area.margin.x);
  const maxY = Math.max(area.margin.y, area.height - area.margin.y);
  const x = clamp(point.x, area.margin.x, maxX);
  const y = clamp(point.y, area.margin.y, maxY);
  if (mode === 'none') return { x, y };
  const snapX = x - area.margin.x < maxX - x ? area.margin.x : maxX;
  if (mode === 'edge') return { x: snapX, y };
  return { x: snapX, y: y - area.margin.y < maxY - y ? area.margin.y : maxY };
}

/** Stored dragged positions are ratios of the free area, so they survive a resize. */
export function parseStoredPoint(
  value: unknown,
): { x: number; y: number } | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const data = JSON.parse(value) as Record<string, unknown>;
    const { x, y } = data;
    if (
      typeof x === 'number' &&
      typeof y === 'number' &&
      x >= 0 &&
      x <= 1 &&
      y >= 0 &&
      y <= 1
    )
      return { x, y };
  } catch {
    // Corrupt storage is ignored.
  }
  return undefined;
}

export function parseZIndex(value: unknown): number | undefined {
  const number = typeof value === 'string' ? Number(value) : value;
  if (typeof number !== 'number' || !Number.isFinite(number)) return undefined;
  return Math.round(clamp(number, 0, MAX_Z_INDEX));
}
