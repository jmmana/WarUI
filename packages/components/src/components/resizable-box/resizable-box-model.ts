export interface WarResizableBoxBounds {
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
}

export interface WarResizableBoxSizeOptions extends WarResizableBoxBounds {
  /** Width divided by height; 0 means free. */
  ratio: number;
  stepSize: number;
  snapPoints: readonly number[];
  snapThreshold: number;
}

export interface WarResizableBoxContext {
  rem: number;
  em: number;
  viewportWidth: number;
  viewportHeight: number;
  /** Size of the reference box for percentages along this axis. */
  parent: number;
}

/** Converts a CSS length such as `20rem`, `50%` or `320` to pixels. @exception sync-public-contract */
export function boxLengthToPixels(
  value: string | number | null | undefined,
  context: WarResizableBoxContext,
): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  if (typeof value === 'number')
    return Number.isFinite(value) ? value : undefined;
  const match = /^\s*(-?\d*\.?\d+)\s*([a-z%]*)\s*$/i.exec(value);
  if (!match) return undefined;
  const amount = Number(match[1]);
  switch ((match[2] ?? '').toLowerCase()) {
    case '':
    case 'px':
      return amount;
    case 'rem':
      return amount * context.rem;
    case 'em':
      return amount * context.em;
    case '%':
      return (amount / 100) * context.parent;
    case 'vw':
      return (amount / 100) * context.viewportWidth;
    case 'vh':
    case 'svh':
    case 'dvh':
      return (amount / 100) * context.viewportHeight;
    case 'vmin':
      return (
        (amount / 100) * Math.min(context.viewportWidth, context.viewportHeight)
      );
    case 'vmax':
      return (
        (amount / 100) * Math.max(context.viewportWidth, context.viewportHeight)
      );
    default:
      return undefined;
  }
}

/** Reads `16/9`, `1.5` or `4:3` as width divided by height. @exception sync-public-contract */
export function boxParseRatio(
  value: string | number | null | undefined,
): number {
  if (typeof value === 'number') return value > 0 ? value : 0;
  if (!value) return 0;
  const [a, b] = value.split(/[/:]/).map(Number);
  if (!a || !Number.isFinite(a)) return 0;
  return b && Number.isFinite(b) ? a / b : a;
}

/** Stays in the core because the public API reads boxClamp synchronously. @exception sync-public-contract */
export function boxClamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

/** Snaps a value to the nearest snap point for the public `boxConstrain()` helper. @exception sync-public-contract */
function snap(
  value: number,
  stepSize: number,
  points: readonly number[],
  threshold: number,
): number {
  let result = value;
  if (stepSize > 0) result = Math.round(result / stepSize) * stepSize;
  let best = Infinity;
  for (const point of points) {
    const distance = Math.abs(point - value);
    if (distance <= threshold && distance < best) {
      best = distance;
      result = point;
    }
  }
  return result;
}

/**
 * Applies bounds, steps, snap points and the aspect ratio to a wanted size.
 * `lead` says which axis the user is moving, so the other one follows.
  * @exception sync-public-contract
 */
export function boxConstrain(
  width: number,
  height: number,
  options: WarResizableBoxSizeOptions,
  lead: 'width' | 'height' | 'both' = 'both',
): { width: number; height: number } {
  let w = snap(
    width,
    options.stepSize,
    options.snapPoints,
    options.snapThreshold,
  );
  let h = snap(
    height,
    options.stepSize,
    options.snapPoints,
    options.snapThreshold,
  );
  if (options.ratio > 0) {
    // Widths the ratio allows once both sets of bounds are respected.
    const low = Math.max(options.minWidth, options.minHeight * options.ratio);
    const high = Math.min(options.maxWidth, options.maxHeight * options.ratio);
    if (lead === 'height') w = h * options.ratio;
    w = boxClamp(w, low, Math.max(low, high));
    h = w / options.ratio;
    return { width: w, height: h };
  }
  return {
    width: boxClamp(w, options.minWidth, options.maxWidth),
    height: boxClamp(h, options.minHeight, options.maxHeight),
  };
}

export const HANDLE_NAMES = [
  'n',
  's',
  'e',
  'w',
  'ne',
  'nw',
  'se',
  'sw',
] as const;
export type WarResizableBoxHandle = (typeof HANDLE_NAMES)[number];

/** Reads `"e s se"`, `"all"` or an array into a list of handles. @exception default-path */
export function boxParseHandles(
  value: string | readonly string[] | null | undefined,
  axis: 'both' | 'horizontal' | 'vertical',
): WarResizableBoxHandle[] {
  const raw = Array.isArray(value)
    ? (value as string[])
    : String(value ?? '')
        .toLowerCase()
        .split(/[\s,]+/);
  let list: string[] = [];
  for (const part of raw) {
    if (part === 'all') list = [...HANDLE_NAMES];
    else if (part === 'none') list = [];
    else if (part) list.push(part);
  }
  const known = [...new Set(list)].filter((h): h is WarResizableBoxHandle =>
    (HANDLE_NAMES as readonly string[]).includes(h),
  );
  return known.filter((handle) => {
    if (axis === 'horizontal') return handle === 'e' || handle === 'w';
    if (axis === 'vertical') return handle === 'n' || handle === 's';
    return true;
  });
}
