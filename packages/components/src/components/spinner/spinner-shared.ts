import { clamp } from '../../base/variants.js';

/** Inputs every spinner type module receives from the element. */
export interface SpinnerContext {
  /** Number of dots (3-12). */
  dotCount: number;
  dotMotion: 'bounce' | 'pulse' | 'orbit';
  /** Bar count (1-12). */
  barCount: number;
  /** Bar thickness as a percentage of the spinner size (2-30). */
  barWidth: number;
  /** Milliseconds between the phase of two neighbouring bars (0-1000). */
  phaseDelay: number;
  barLayout: 'linear' | 'radial';
  /** Ripple count (1-5). */
  rippleCount: number;
  /** Milliseconds between two ripples (100-10000). */
  interval: number;
  /** Orbit count (1-3). */
  orbits: number;
  /** Signed turns per second for each orbit; negative reverses, zero stops. */
  orbitSpeeds: readonly number[];
  /** Arc length in degrees (0-360). */
  arcLength: number;
  /** Whether the arc grows and shrinks while it turns. */
  breathe: boolean;
  /** Ring stroke width in viewBox units (0-50, 100 is the full size). */
  strokeWidth: number;
  /** Cap shape of the ring arc. */
  strokeCap: 'round' | 'square' | 'butt';
  /** Whether the faint track circle is drawn. */
  track: boolean;
  /** Track opacity (0-1). */
  trackOpacity: number;
  /** Whether the ring arc uses a gradient stroke. */
  gradient: boolean;
  /** Instance-unique SVG gradient id. */
  gradientId: string;
  /** Resolved CSS color stops for the gradient stroke. */
  gradientStops: readonly string[];
  /** Gradient rotation angle in degrees. */
  gradientAngle: number;
  /** Fraction (0-1) of the ring that is filled when progress is known. */
  fraction: number | undefined;
  /** Number of ring segments; 0 means unsegmented. */
  segments: number;
  /** Lit segments (0-segments). */
  activeSegments: number;
  /** Gap between segments in degrees (0-30). */
  segmentGap: number;
  frames: readonly string[];
  frame: number;
  imageSrc: string;
  imageMotion: 'fade' | 'scale' | 'turn' | 'none';
  /** Fraction (0-1) of the image that is revealed, or undefined for all. */
  reveal: number | undefined;
  onImageError: () => void;
}

export const DEFAULT_ORBIT_SPEEDS = [1, -0.75, 0.5] as const;

/** Rounds `value` into `[min, max]`; anything that is not a finite number becomes `fallback`. */
export function boundedInt(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  return Math.round(clamp(value, min, max, fallback));
}

/** Clamps `value` to the range and returns its position in it as a fraction (0-1). */
export function fractionOf(value: unknown, min: number, max: number): number {
  const low = Number.isFinite(min) ? min : 0;
  const high = Number.isFinite(max) ? max : 100;
  if (high <= low) return 0;
  return (clamp(value, low, high, low) - low) / (high - low);
}

/**
 * Parses `1, -0.5` or an array into `count` finite numbers. Missing or invalid
 * entries take the value at the same position in `fallback`.
 */
export function parseNumberList(
  value: unknown,
  count: number,
  fallback: readonly number[],
): number[] {
  const items: unknown[] =
    typeof value === 'string'
      ? value.split(',').map((part) => (part.trim() === '' ? NaN : Number(part)))
      : Array.isArray(value)
        ? value
        : [];
  return Array.from({ length: count }, (_, index) => {
    const item = items[index];
    const number = typeof item === 'number' ? item : Number(item);
    return item !== undefined && Number.isFinite(number)
      ? number
      : (fallback[index] ?? 0);
  });
}

/**
 * Formats the progress label. `percent` (default) prints a rounded percentage,
 * `value` the raw number; any text containing `{value}`, `{percent}`, `{min}`
 * or `{max}` is used as a template, for example `{value} of {max} MB`.
 */
export function formatValue(
  format: string,
  value: number,
  min: number,
  max: number,
  formatter?: ValueFormatter,
): string {
  const round = (n: number): string =>
    formatter ? formatter.number(n) : String(Number(n.toFixed(2)));
  const fraction = fractionOf(value, min, max);
  const percent = Math.round(fraction * 100);
  if (format === 'value') return round(value);
  if (!format.includes('{'))
    return formatter ? formatter.percent(fraction) : `${percent}%`;
  return format
    .replaceAll('{value}', round(value))
    .replaceAll('{percent}', formatter ? formatter.number(percent) : String(percent))
    .replaceAll('{min}', round(min))
    .replaceAll('{max}', round(max));
}

/** Locale-aware number output of `Intl.NumberFormat`. */
export interface ValueFormatter {
  /** A plain number. */
  number(value: number): string;
  /** A fraction from 0 to 1 as a percentage, such as `65%`. */
  percent(fraction: number): string;
}

const LENGTH = /^(\d+(?:\.\d+)?|\.\d+)(px|em|rem|ex|ch|vw|vh|vmin|vmax|%)?$/i;

/**
 * Normalises a size or gap into a CSS length. Accepts a bare number (pixels) or
 * a number with `px | em | rem | ex | ch | vw | vh | vmin | vmax | %`. Negative
 * numbers, functions and anything else return `undefined`.
 */
export function parseLength(value: unknown): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  if (typeof value !== 'string') return undefined;
  const match = LENGTH.exec(value.trim());
  if (!match) return undefined;
  return `${match[1]}${(match[2] ?? 'px').toLowerCase()}`;
}

/** Formats a CSS time in milliseconds. */
export const ms = (value: number): string => `${value}ms`;

export const DEFAULT_GRADIENT_STOPS = [
  'var(--war-color-primary)',
  'var(--war-color-success)',
  'var(--war-color-warning)',
] as const;

/** Normalises an angle in degrees into `[0, 360)`. */
export function normalizeAngle(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? ((value % 360) + 360) % 360
    : 0;
}

/** Normalises rotation direction; `'ccw'` or `'counter-clockwise'` reverses. */
export function normalizeDirection(value: unknown): 'cw' | 'ccw' {
  const text = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return text === 'ccw' || text === 'counter-clockwise' ? 'ccw' : 'cw';
}

/** Splits a string on top-level commas or pipes without breaking functional CSS colours. */
function splitStopList(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;
    else if (depth === 0 && (ch === ',' || ch === '|')) {
      out.push(text.slice(start, i));
      start = i + 1;
    }
  }
  out.push(text.slice(start));
  return out;
}

/** Parses `gradientStops` (comma/pipe string or array) into valid CSS colours; empty falls back. */
export function parseGradientStops(
  value: unknown,
  isSupported: (color: string) => boolean,
  fallback: readonly string[] = DEFAULT_GRADIENT_STOPS,
): string[] {
  const raw = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : typeof value === 'string'
      ? splitStopList(value)
      : [];
  const valid = raw
    .map((item) => item.trim())
    .filter((item) => item !== '' && isSupported(item));
  return valid.length > 0 ? valid : [...fallback];
}

/** Parses rotating messages from an array, a JSON array string, or a `|`-delimited string. */
export function parseMessages(value: unknown): string[] {
  let items: unknown[] = [];
  if (Array.isArray(value)) {
    items = value;
  } else if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        items = Array.isArray(parsed) ? parsed : trimmed.split('|');
      } catch {
        items = trimmed.split('|');
      }
    } else if (trimmed !== '') {
      items = trimmed.split('|');
    }
  }
  return items
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

interface SyncGroupEntry {
  startedAt: number;
  members: Set<object>;
}

const syncGroups = new Map<string, SyncGroupEntry>();

/** Joins a shared rotation clock and returns elapsed milliseconds since the group started. */
export function joinSyncGroup(member: object, group: string, now = Date.now()): number {
  let entry = syncGroups.get(group);
  if (!entry) {
    entry = { startedAt: now, members: new Set() };
    syncGroups.set(group, entry);
  }
  entry.members.add(member);
  return Math.max(0, now - entry.startedAt);
}

/** Removes a spinner from its shared rotation clock and frees empty groups. */
export function leaveSyncGroup(member: object, group: string | undefined): void {
  if (!group) return;
  const entry = syncGroups.get(group);
  if (!entry) return;
  entry.members.delete(member);
  if (entry.members.size === 0) syncGroups.delete(group);
}
