import { DEFAULT_BREAKPOINTS, normalizeBreakpoints } from './breakpoints.js';
import { parseLength } from './length.js';
import { parseAspectRatio } from './sizing.js';
import { isValidSlotMinutes, parseTime } from './time-grid.js';

/** Option model, defaults and validation for WarCalendar. DOM-free. */

export type RegionName = 'header' | 'toolbar' | 'body' | 'footer';

/** Text (inserted as a text node, never parsed as HTML) or a DOM node. */
export type RegionContent = string | Node;

export interface RegionRenderContext {
  readonly region: RegionName;
  readonly calendar: unknown;
}

/**
 * Returns replacement content for a region, `undefined` for the default
 * content, or `null` to hide the region (ignored for the body).
 */
export type RegionRenderer = (
  context: RegionRenderContext,
) => RegionContent | null | undefined;

export interface WarCalendarOptions {
  label?: string;
  toolbarLabel?: string;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  showHeader?: boolean;
  showToolbar?: boolean;
  /** The body cannot be hidden; `false` is ignored and logs a warning. */
  showBody?: boolean;
  showFooter?: boolean;
  headerContent?: RegionContent | null;
  toolbarContent?: RegionContent | null;
  footerContent?: RegionContent | null;
  renderRegion?: RegionRenderer | null;
  view?: 'month' | 'week' | 'day';
  /** Month view only: always render six week rows. */
  fixedWeeks?: boolean;
  sizing?: 'fixed' | 'auto' | 'fill' | 'aspect';
  /** Number (px) or CSS length; used by the fixed mode. */
  width?: number | string | null;
  height?: number | string | null;
  /** Number or `'w/h'` string; used by the aspect mode. */
  aspectRatio?: number | string;
  aspectTarget?: 'root' | 'body';
  minWidth?: number | string | null;
  maxWidth?: number | string | null;
  minHeight?: number | string | null;
  maxHeight?: number | string | null;
  /** Name to min width (px), or an ordered list of `{ name, min }`. */
  breakpoints?: Record<string, number> | { name: string; min: number }[];
  breakpointSource?: 'container' | 'viewport';
  /** Breakpoint used when no measurement is possible (no window). */
  initialBreakpoint?: string | null;
  /** Per-breakpoint option overrides, keyed by breakpoint name. */
  responsive?: Record<string, Record<string, unknown>>;
  stickyHeader?: boolean;
  stickyHeaderShadow?: boolean;
  stickyTarget?: 'body' | 'page' | HTMLElement;
  stickyOffset?: number | string | (() => number);
  stickyRegions?: ('header' | 'toolbar' | 'columns')[];
  /** Time (`'HH:MM'`) the week and day views scroll to on mount. */
  initialScrollTime?: string | null;
  scrollPreservation?: 'time' | 'pixel' | 'reset';
  /** Minutes per slot of the week and day views; must divide 1440. */
  slotMinutes?: number;
  /** Height of one slot in px. */
  slotHeight?: number;
}

export type ResolvedWarCalendarOptions = Readonly<Required<WarCalendarOptions>> & {
  readonly showBody: true;
};

const defaults: ResolvedWarCalendarOptions = {
  label: 'Calendar',
  toolbarLabel: 'Calendar toolbar',
  headingLevel: 2,
  showHeader: true,
  showToolbar: true,
  showBody: true,
  showFooter: true,
  headerContent: null,
  toolbarContent: null,
  footerContent: null,
  renderRegion: null,
  view: 'month',
  fixedWeeks: false,
  sizing: 'fill',
  width: 600,
  height: 400,
  aspectRatio: 1.35,
  aspectTarget: 'root',
  minWidth: null,
  maxWidth: null,
  minHeight: null,
  maxHeight: null,
  breakpoints: DEFAULT_BREAKPOINTS,
  breakpointSource: 'container',
  initialBreakpoint: null,
  responsive: {},
  stickyHeader: true,
  stickyHeaderShadow: true,
  stickyTarget: 'body',
  stickyOffset: 0,
  stickyRegions: ['columns'],
  initialScrollTime: null,
  scrollPreservation: 'time',
  slotMinutes: 30,
  slotHeight: 24,
};

export const DEFAULT_OPTIONS: ResolvedWarCalendarOptions = Object.freeze(defaults);

type Check = (value: unknown) => { value: unknown } | string;
const ok = (value: unknown) => ({ value });
const bool: Check = (v) => ok(Boolean(v));
const oneOf =
  (...allowed: unknown[]): Check =>
  (v) =>
    allowed.includes(v) ? ok(v) : `must be one of ${allowed.map(String).join(', ')}`;
const lengthOrNull: Check = (v) =>
  v === null || parseLength(v) ? ok(v) : 'must be a non-negative number or CSS length';
const content: Check = (v) => ok(v);

const CHECKS: Readonly<Record<string, Check>> = {
  label: (v) => ok(String(v)),
  toolbarLabel: (v) => ok(String(v)),
  headingLevel: (v) =>
    [1, 2, 3, 4, 5, 6].includes(v as number)
      ? ok(v)
      : (() => {
          throw new RangeError('WarCalendar: headingLevel must be an integer from 1 to 6.');
        })(),
  showHeader: bool,
  showToolbar: bool,
  showFooter: bool,
  headerContent: content,
  toolbarContent: content,
  footerContent: content,
  renderRegion: content,
  view: oneOf('month', 'week', 'day'),
  fixedWeeks: bool,
  sizing: oneOf('fixed', 'auto', 'fill', 'aspect'),
  width: lengthOrNull,
  height: lengthOrNull,
  aspectRatio: (v) =>
    parseAspectRatio(v) === null ? 'must be a positive number or a "w/h" string' : ok(v),
  aspectTarget: oneOf('root', 'body'),
  minWidth: lengthOrNull,
  maxWidth: lengthOrNull,
  minHeight: lengthOrNull,
  maxHeight: lengthOrNull,
  breakpoints: (v) => {
    normalizeBreakpoints(v as Record<string, number>);
    return ok(v);
  },
  breakpointSource: oneOf('container', 'viewport'),
  initialBreakpoint: (v) => (v === null || typeof v === 'string' ? ok(v) : 'must be a string or null'),
  responsive: (v) =>
    typeof v === 'object' && v !== null ? ok(v) : 'must be an object',
  stickyHeader: bool,
  stickyHeaderShadow: bool,
  stickyTarget: (v) =>
    v === 'body' || v === 'page' || (typeof v === 'object' && v !== null && (v as Node).nodeType === 1)
      ? ok(v)
      : 'must be "body", "page" or an element',
  stickyOffset: (v) =>
    typeof v === 'function' || parseLength(v) ? ok(v) : 'must be a number, CSS length or function',
  stickyRegions: (v) =>
    Array.isArray(v) && v.every((r) => r === 'header' || r === 'toolbar' || r === 'columns')
      ? ok([...(v as string[])])
      : 'must list header, toolbar or columns',
  initialScrollTime: (v) =>
    v === null || parseTime(v) !== null ? ok(v) : 'must be "HH:MM" or null',
  scrollPreservation: oneOf('time', 'pixel', 'reset'),
  slotMinutes: (v) => (isValidSlotMinutes(v) ? ok(v) : 'must be a whole number of minutes that divides 1440'),
  slotHeight: (v) =>
    typeof v === 'number' && Number.isFinite(v) && v > 0 ? ok(v) : 'must be a positive number',
};

/**
 * Validates a partial option set. Invalid values and unknown keys are dropped
 * (and warned about) so the previously resolved value is kept.
 */
export function sanitizeOptions(
  input: Readonly<Record<string, unknown>>,
  warn: (message: string) => void,
  context = 'WarCalendar',
): WarCalendarOptions {
  const clean: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(input)) {
    if (raw === undefined) continue;
    if (key === 'showBody') {
      if (raw === false) warn('WarCalendar: the body region cannot be hidden; showBody is ignored.');
      continue;
    }
    const check = CHECKS[key];
    if (!check) {
      warn(`${context}: unknown option "${key}" ignored.`);
      continue;
    }
    const result = check(raw);
    if (typeof result === 'string') {
      warn(`${context}: ${key} ${result}; the previous value is kept.`);
      continue;
    }
    clean[key] = result.value;
  }
  return clean;
}

const NOT_OVERRIDABLE = ['breakpoints', 'breakpointSource', 'responsive'] as const;

/** Options replaced wholesale instead of deep-merged. */
const REPLACED = new Set<string>(NOT_OVERRIDABLE);

/** Sanitizes the `responsive` map: each entry is validated like top-level options. */
export function sanitizeResponsive(
  responsive: Readonly<Record<string, Record<string, unknown>>>,
  warn: (message: string) => void,
): Record<string, WarCalendarOptions> {
  const out: Record<string, WarCalendarOptions> = {};
  for (const [name, overrides] of Object.entries(responsive)) {
    const clean: Record<string, unknown> = { ...sanitizeOptions(overrides, warn, `WarCalendar responsive.${name}`) };
    for (const key of NOT_OVERRIDABLE) {
      if (key in clean) {
        warn(`WarCalendar responsive.${name}: ${key} cannot be overridden per breakpoint; ignored.`);
        delete clean[key];
      }
    }
    out[name] = clean;
  }
  return out;
}

function isPlain(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const proto = Object.getPrototypeOf(value) as unknown;
  return proto === Object.prototype || proto === null;
}

/** Deep-merges plain objects; arrays, nodes and functions are replaced. */
export function mergeOptions<T extends object>(base: T, extra: object): T {
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(extra)) {
    const previous = out[key];
    out[key] =
      !REPLACED.has(key) && isPlain(previous) && isPlain(value)
        ? mergeOptions(previous, value)
        : value;
  }
  return out as T;
}
