import { enumOr, clamp } from '../../base/variants.js';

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

export const MAX_RULE_LENGTH = 200;

export const MAX_RULES = 50;

export const MAX_PATH_LENGTH = 2000;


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

/** Parses a fab position name, or undefined when it is not one of the known positions. */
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
