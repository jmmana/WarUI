/** Pure helpers of WarStack: value normalisation and responsive resolution. */

export const AXES = ['column', 'row', 'column-reverse', 'row-reverse'] as const;
export const GAP_PRESETS = [
  'none',
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
] as const;
export const EQUALIZE_MODES = ['none', 'width', 'height', 'both'] as const;
export const OVERFLOWS = [
  'visible',
  'hidden',
  'clip',
  'auto',
  'scroll',
] as const;
/** Minimum viewport width in pixels of each responsive key; `base` always applies. */
export const BREAKPOINTS = {
  base: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;
export const BREAKPOINT_KEYS = Object.keys(BREAKPOINTS) as WarStackBreakpoint[];

export type WarStackBreakpoints = Record<WarStackBreakpoint, number>;

export type WarStackAxis = (typeof AXES)[number];
export type WarStackGapPreset = (typeof GAP_PRESETS)[number];
export type WarStackEqualize = (typeof EQUALIZE_MODES)[number];
export type WarStackOverflow = (typeof OVERFLOWS)[number];
export type WarStackBreakpoint = keyof typeof BREAKPOINTS;
export type WarStackResponsive = Partial<Record<WarStackBreakpoint, string>>;

const PRESET_VALUES: Record<WarStackGapPreset, string> = {
  none: '0',
  xs: '0.25rem',
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1.5rem',
  xl: '2rem',
  '2xl': '3rem',
};
const LENGTH =
  /^(?:0|\d*\.?\d+(?:px|rem|em|vw|vh|vmin|vmax|%|ch|ex|cm|mm|in|pt|pc))$/;
const FUNCTION = /^(?:calc|min|max|clamp)\([0-9a-z%.,+\-*/ ()]*\)$/i;
const VAR = /^var\(--[a-z0-9-]+\)$/i;
const RATIO = /^\d*\.?\d+(?:\s*\/\s*\d*\.?\d+)?$/;

export function isAxis(value: unknown): value is WarStackAxis {
  return (AXES as readonly unknown[]).includes(value);
}

/** Returns the axis, or `undefined` when the value is not one of the four axes. */
export function normalizeAxis(value: unknown): WarStackAxis | undefined {
  const text = typeof value === 'string' ? value.trim().toLowerCase() : value;
  return isAxis(text) ? text : undefined;
}

/**
 * Normalises a gap: a preset name stays as is, a bare number means pixels,
 * and a safe CSS length (or `calc()`/`var()`) is kept. Anything else is `undefined`.
 */
export function normalizeGap(value: unknown): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  if (typeof value !== 'string') return undefined;
  const text = value.trim().toLowerCase();
  if ((GAP_PRESETS as readonly string[]).includes(text)) return text;
  if (/^\d*\.?\d+$/.test(text)) return text === '0' ? '0' : `${text}px`;
  return LENGTH.test(text) || FUNCTION.test(text) || VAR.test(text)
    ? text
    : undefined;
}

/** CSS value of a normalised gap. */
export function gapCss(gap: string): string {
  if (gap === 'none') return '0';
  return gap in PRESET_VALUES
    ? `var(--war-space-${gap}, ${PRESET_VALUES[gap as WarStackGapPreset]})`
    : gap;
}

/** A CSS length for size constraints; empty, `null`, `undefined` and invalid values clear it. */
export function normalizeLength(value: unknown): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  if (typeof value !== 'string') return undefined;
  const text = value.trim().toLowerCase();
  if (text === 'none' || text === 'auto') return text;
  if (/^\d*\.?\d+$/.test(text)) return text === '0' ? '0' : `${text}px`;
  return LENGTH.test(text) || FUNCTION.test(text) || VAR.test(text)
    ? text
    : undefined;
}

/** `16/9`, `1 / 1` or `1.5`; `none`, empty and invalid values clear it. */
export function normalizeRatio(value: unknown): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value > 0 ? String(value) : undefined;
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!RATIO.test(text)) return undefined;
  return text.replace(/\s*\/\s*/, ' / ');
}

/**
 * Parses a responsive map from an object, a JSON object or tokens such as
 * `base:column md:row`. Unknown keys are ignored; values are kept as text and
 * validated by the caller.
 */
export function parseResponsive(value: unknown): WarStackResponsive {
  let source: unknown = value;
  if (typeof value === 'string') {
    const text = value.trim();
    if (text.startsWith('{')) {
      try {
        source = JSON.parse(text);
      } catch {
        return {};
      }
    } else {
      const map: Record<string, string> = {};
      for (const entry of text.split(/\s+/)) {
        const at = entry.indexOf(':');
        if (at > 0) map[entry.slice(0, at)] = entry.slice(at + 1);
      }
      source = map;
    }
  }
  const result: WarStackResponsive = {};
  if (source && typeof source === 'object')
    for (const key of BREAKPOINT_KEYS) {
      const entry = (source as Record<string, unknown>)[key];
      if (
        typeof entry === 'string' ||
        typeof entry === 'number' ||
        typeof entry === 'boolean'
      )
        result[key] = String(entry);
    }
  return result;
}

/** A boolean word (`true|false|on|off|yes|no`); anything else is `undefined`. */
export function normalizeBoolean(value: string): boolean | undefined {
  const text = value.trim().toLowerCase();
  if (text === 'true' || text === 'on' || text === 'yes') return true;
  if (text === 'false' || text === 'off' || text === 'no') return false;
  return undefined;
}

/**
 * Resolves custom pixel thresholds (`{ md: 600 }`, JSON or `md:600 lg:900`)
 * against the defaults. Invalid or negative entries are ignored. Thresholds
 * always ascend: custom values keep their order (a lower custom value after a
 * higher one is raised to it) and default values move to fit around them.
 */
export function resolveBreakpoints(value: unknown): WarStackBreakpoints {
  const custom: Partial<Record<WarStackBreakpoint, number>> = {};
  const parsed = parseResponsive(value);
  for (const key of BREAKPOINT_KEYS) {
    if (key === 'base' || parsed[key] === undefined) continue;
    const text = parsed[key].trim().replace(/px$/i, '');
    const number = text === '' ? NaN : Number(text);
    if (Number.isFinite(number) && number >= 0) custom[key] = number;
  }
  const keys = BREAKPOINT_KEYS.filter((key) => key !== 'base');
  const values: number[] = [];
  let lastCustom = 0;
  for (const key of keys) {
    const own = custom[key];
    if (own === undefined) {
      values.push(BREAKPOINTS[key]);
    } else {
      lastCustom = Math.max(own, lastCustom);
      values.push(lastCustom);
    }
  }
  for (let i = 0; i < keys.length; i++)
    if (custom[keys[i] as WarStackBreakpoint] === undefined)
      values[i] = Math.max(values[i] as number, values[i - 1] ?? 0);
  for (let i = keys.length - 1; i >= 0; i--)
    if (
      custom[keys[i] as WarStackBreakpoint] === undefined &&
      i + 1 < keys.length
    )
      values[i] = Math.min(values[i] as number, values[i + 1] as number);
  const result = { base: 0 } as WarStackBreakpoints;
  keys.forEach((key, i) => {
    result[key] = values[i] as number;
  });
  return result;
}

/**
 * Picks the value of the widest breakpoint that fits `width` and passes
 * `accept`; omitted or invalid keys fall back to the nearest smaller one.
 */
export function pickResponsive<T>(
  map: WarStackResponsive,
  width: number,
  accept: (value: string) => T | undefined,
  thresholds: WarStackBreakpoints = BREAKPOINTS,
): T | undefined {
  for (let i = BREAKPOINT_KEYS.length - 1; i >= 0; i--) {
    const key = BREAKPOINT_KEYS[i] as WarStackBreakpoint;
    if (thresholds[key] > width) continue;
    const entry = map[key];
    const accepted = entry === undefined ? undefined : accept(entry);
    if (accepted !== undefined) return accepted;
  }
  return undefined;
}

export const ALIGNS = [
  'stretch',
  'start',
  'center',
  'end',
  'baseline',
] as const;
export const JUSTIFIES = [
  'start',
  'center',
  'end',
  'between',
  'around',
  'evenly',
] as const;
export const ALIGN_CONTENTS = [
  'stretch',
  'start',
  'center',
  'end',
  'between',
  'around',
] as const;

export type WarStackAlign = (typeof ALIGNS)[number];
export type WarStackJustify = (typeof JUSTIFIES)[number];
export type WarStackAlignContent = (typeof ALIGN_CONTENTS)[number];

/** CSS keyword of each alignment word; `flex-start`/`flex-end` follow the flex axis, so they mirror in RTL and reversed axes. */
const CSS_KEYWORDS: Record<string, string> = {
  stretch: 'stretch',
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  baseline: 'baseline',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
};

/** CSS value of a normalised alignment word. */
export function alignCss(word: string): string {
  return CSS_KEYWORDS[word] ?? 'stretch';
}

function oneOf<T extends string>(
  list: readonly T[],
  value: unknown,
): T | undefined {
  const text = typeof value === 'string' ? value.trim().toLowerCase() : value;
  return (list as readonly unknown[]).includes(text) ? (text as T) : undefined;
}

/** Returns the cross-axis alignment, or `undefined` when the value is not one of the five. */
export function normalizeAlign(value: unknown): WarStackAlign | undefined {
  return oneOf(ALIGNS, value);
}

/** Returns the main-axis justification, or `undefined` when the value is not one of the six. */
export function normalizeJustify(value: unknown): WarStackJustify | undefined {
  return oneOf(JUSTIFIES, value);
}

/** Returns the multi-line distribution, or `undefined` when the value is not one of the six. */
export function normalizeAlignContent(
  value: unknown,
): WarStackAlignContent | undefined {
  return oneOf(ALIGN_CONTENTS, value);
}

export const THEMES = ['auto', 'light', 'dark', 'high-contrast'] as const;
export const DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export const PADDING_PRESETS = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
export const ROUNDED_PRESETS = [
  'none',
  'sm',
  'md',
  'lg',
  'xl',
  'full',
] as const;
export const DIVIDER_STYLES = ['solid', 'dashed', 'dotted'] as const;

export type WarStackTheme = (typeof THEMES)[number];
export type WarStackDensity = (typeof DENSITIES)[number];
export type WarStackPaddingPreset = (typeof PADDING_PRESETS)[number];
export type WarStackRounded = (typeof ROUNDED_PRESETS)[number];
export type WarStackDividerStyle = (typeof DIVIDER_STYLES)[number];

/** Default gap and box padding of each density; `comfortable` equals the historic default `md`. */
export const DENSITY_GAP: Record<WarStackDensity, WarStackGapPreset> = {
  compact: 'sm',
  comfortable: 'md',
  spacious: 'lg',
};
export const DENSITY_PADDING: Record<WarStackDensity, WarStackPaddingPreset> = {
  compact: 'sm',
  comfortable: 'md',
  spacious: 'lg',
};

const PADDING_VALUES: Record<WarStackPaddingPreset, string> = {
  none: '0',
  xs: '0.25rem',
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.5rem',
};
const RADIUS_VALUES: Record<WarStackRounded, string> = {
  none: '0',
  sm: 'var(--war-radius-sm, 0.25rem)',
  md: 'var(--war-radius-md, 0.5rem)',
  lg: 'var(--war-radius-lg, 0.75rem)',
  xl: 'calc(var(--war-radius-lg, 0.75rem) * 1.5)',
  full: 'var(--war-radius-full, 9999px)',
};

export function normalizeTheme(value: unknown): WarStackTheme | undefined {
  return oneOf(THEMES, value);
}

export function normalizeDensity(value: unknown): WarStackDensity | undefined {
  return oneOf(DENSITIES, value);
}

export function normalizeRounded(value: unknown): WarStackRounded | undefined {
  return oneOf(ROUNDED_PRESETS, value);
}

export function normalizeDividerStyle(
  value: unknown,
): WarStackDividerStyle | undefined {
  return oneOf(DIVIDER_STYLES, value);
}

/** A padding preset (`none` to `xl`) or a safe CSS length; anything else is `undefined`. */
export function normalizePadding(value: unknown): string | undefined {
  const text = normalizeGap(value);
  if (text === undefined) return undefined;
  if ((GAP_PRESETS as readonly string[]).includes(text))
    return (PADDING_PRESETS as readonly string[]).includes(text)
      ? text
      : undefined;
  return text;
}

/** CSS value of a normalised padding. */
export function paddingCss(padding: string): string {
  if (padding === 'none') return '0';
  return padding in PADDING_VALUES
    ? `var(--war-space-${padding}, ${PADDING_VALUES[padding as WarStackPaddingPreset]})`
    : padding;
}

/** CSS value of a border radius preset. */
export function radiusCss(rounded: WarStackRounded): string {
  return RADIUS_VALUES[rounded];
}

const REPLACED = new Set([
  'img',
  'svg',
  'canvas',
  'video',
  'audio',
  'iframe',
  'input',
  'select',
  'textarea',
  'button',
  'hr',
  'progress',
  'meter',
  'object',
  'embed',
  'slot',
]);
const SIZED = [
  'width',
  'height',
  'minWidth',
  'minHeight',
  'inlineSize',
  'blockSize',
] as const;

/**
 * True for a conditional placeholder that renders nothing: no element
 * children, only whitespace text, and nothing that gives it a size or a
 * meaning (replaced elements, custom elements, explicit size, `aria-label`,
 * `data-war-keep`).
 */
export function isEmptyItem(element: Element): boolean {
  const tag = element.localName;
  if (REPLACED.has(tag) || tag.includes('-')) return false;
  if (element.children.length > 0 || (element.textContent ?? '').trim() !== '')
    return false;
  if (
    element.hasAttribute('data-war-keep') ||
    element.hasAttribute('aria-label') ||
    element.hasAttribute('aria-labelledby') ||
    element.hasAttribute('role') ||
    element.hasAttribute('tabindex')
  )
    return false;
  const style = (element as HTMLElement).style;
  return !style || SIZED.every((name) => !style[name]);
}
