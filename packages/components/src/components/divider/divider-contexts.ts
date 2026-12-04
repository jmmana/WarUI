import { clamp } from '../../base/variants.js';

/** Layout contexts a divider can be tuned for. */
export const CONTEXTS = [
  'list',
  'menu',
  'toolbar',
  'section',
  'form',
  'table',
] as const;
export type WarDividerContext = (typeof CONTEXTS)[number];

export interface ContextPreset {
  /** Orientation the context implies, when it does. */
  orientation?: 'horizontal' | 'vertical';
  /** Spacing token used while `spacing` is `none`. */
  spacing?: string;
  /** Role of the host; `none` removes the divider from the accessibility tree. */
  role: 'separator' | 'none';
}

/** Context presets are data: role, orientation and spacing per context. */
export const CONTEXT_PRESETS: Readonly<
  Record<WarDividerContext, ContextPreset>
> = {
  list: { role: 'separator' },
  menu: { role: 'separator', spacing: 'xs' },
  toolbar: { role: 'separator', orientation: 'vertical', spacing: 'xs' },
  section: { role: 'separator', spacing: 'md' },
  form: { role: 'separator', spacing: 'lg' },
  table: { role: 'none' },
};

/** Minimum viewport widths in CSS pixels per breakpoint token. */
export const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const;
export type WarDividerBreakpoint = keyof typeof BREAKPOINTS;

export function isBreakpoint(value: unknown): value is WarDividerBreakpoint {
  return typeof value === 'string' && value in BREAKPOINTS;
}

export interface ResponsiveRule {
  /** Minimum width in pixels; 0 is the base rule. */
  min: number;
  orientation: 'horizontal' | 'vertical';
}

/**
 * Parses responsive rules such as `vertical md:horizontal`.
 * An entry without a breakpoint is the base rule; invalid entries are ignored.
 */
export function parseResponsive(value: unknown): ResponsiveRule[] {
  if (typeof value !== 'string') return [];
  const rules: ResponsiveRule[] = [];
  for (const entry of value.trim().split(/\s+/)) {
    const [first, second] = entry.split(':');
    const name = second === undefined ? first : second;
    if (name !== 'horizontal' && name !== 'vertical') continue;
    if (second === undefined) rules.push({ min: 0, orientation: name });
    else if (isBreakpoint(first))
      rules.push({ min: BREAKPOINTS[first], orientation: name });
  }
  return rules.sort((a, b) => a.min - b.min);
}

/** Picks the orientation of the widest rule whose minimum width matches. */
export function resolveResponsive(
  rules: readonly ResponsiveRule[],
  matches: (min: number) => boolean,
): 'horizontal' | 'vertical' | undefined {
  let result: 'horizontal' | 'vertical' | undefined;
  for (const rule of rules)
    if (rule.min === 0 || matches(rule.min)) result = rule.orientation;
  return result;
}

export interface ResizeLimits {
  min: number;
  max: number;
  step: number;
}

/** Normalises limits: invalid numbers fall back, a reversed range is swapped. */
export function resizeLimits(
  min: unknown,
  max: unknown,
  step: unknown,
): ResizeLimits {
  const num = (value: unknown, fallback: number): number =>
    value === undefined || value === '' || !Number.isFinite(Number(value))
      ? fallback
      : Number(value);
  const a = num(min, 0);
  const b = num(max, 100);
  const s = num(step, 1);
  return {
    min: Math.min(a, b),
    max: Math.max(a, b),
    step: s > 0 ? s : 1,
  };
}

/** Value after a key press, or undefined when the key is not handled. */
export function keyboardValue(
  key: string,
  value: number,
  limits: ResizeLimits,
  vertical: boolean,
  rtl: boolean,
): number | undefined {
  const { min, max, step } = limits;
  let next: number;
  switch (key) {
    case 'ArrowRight':
      if (!vertical) return undefined;
      next = value + (rtl ? -step : step);
      break;
    case 'ArrowLeft':
      if (!vertical) return undefined;
      next = value + (rtl ? step : -step);
      break;
    case 'ArrowDown':
      if (vertical) return undefined;
      next = value + step;
      break;
    case 'ArrowUp':
      if (vertical) return undefined;
      next = value - step;
      break;
    case 'PageUp':
      next = value + step * 10;
      break;
    case 'PageDown':
      next = value - step * 10;
      break;
    case 'Home':
      next = min;
      break;
    case 'End':
      next = max;
      break;
    default:
      return undefined;
  }
  return clamp(next, min, max);
}

export interface StackDividerItem {
  /** False for hidden, `display: none` or empty children. */
  visible: boolean;
  /** Wrapped line the item sits on; items sharing a number share a line. */
  line?: number;
}

/**
 * Which stack children get a divider before them: every visible child except
 * the first visible one and the first of each wrapped line. Hidden children
 * are skipped, so a single visible child gets none.
 */
export function stackDividerFlags(
  items: readonly StackDividerItem[],
): boolean[] {
  let previous: StackDividerItem | undefined;
  return items.map((item) => {
    if (!item.visible) return false;
    const draw = previous !== undefined && previous.line === item.line;
    previous = item;
    return draw;
  });
}
