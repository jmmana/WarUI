/** Interaction modes: which bars a pointer or keyboard position reaches. */

export interface ModeShape {
  /** Key of the bar: `category|series`. */
  key: string;
  category: number;
  series: number;
  value: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface InteractionContext {
  /** Pointer or virtual keyboard position in plot pixels. */
  pointer: { x: number; y: number } | undefined;
  source: 'pointer' | 'keyboard';
  /** Only bars under the position count. */
  intersect: boolean;
  shapes: readonly ModeShape[];
  horizontal: boolean;
  plot: { x: number; y: number; width: number; height: number };
}

/** Returns the keys of the bars a position reaches, most relevant first. */
export type InteractionModeFn = (context: InteractionContext) => string[];

const inside = (s: ModeShape, p: { x: number; y: number }) =>
  p.x >= s.x && p.x <= s.x + s.width && p.y >= s.y && p.y <= s.y + s.height;

const distance = (s: ModeShape, p: { x: number; y: number }) =>
  Math.hypot(s.x + s.width / 2 - p.x, s.y + s.height / 2 - p.y);

const point: InteractionModeFn = ({ pointer, shapes }) =>
  pointer ? shapes.filter((s) => inside(s, pointer)).map((s) => s.key) : [];

const nearest: InteractionModeFn = ({ pointer, shapes, intersect }) => {
  if (!pointer) return [];
  const pool = intersect ? shapes.filter((s) => inside(s, pointer)) : shapes;
  const best = [...pool].sort(
    (a, b) => distance(a, pointer) - distance(b, pointer),
  )[0];
  return best ? [best.key] : [];
};

const category: InteractionModeFn = (context) => {
  const hit = nearest(context)[0];
  const at = context.shapes.find((s) => s.key === hit)?.category;
  return at === undefined
    ? []
    : context.shapes.filter((s) => s.category === at).map((s) => s.key);
};

export const builtinModes: Record<string, InteractionModeFn> = {
  point,
  nearest,
  category,
};

/** Custom modes registered with `WarBarChart.registerInteractionMode`. */
export const customModes = new Map<string, InteractionModeFn>();

export function modeFor(
  name: string | undefined,
): InteractionModeFn | undefined {
  return name ? (customModes.get(name) ?? builtinModes[name]) : undefined;
}

/** Runs a mode; an invalid return is an empty result and `onInvalid` is told. */
export function runMode(
  fn: InteractionModeFn,
  context: InteractionContext,
  onInvalid: (value: unknown) => void,
): string[] {
  let result: unknown;
  try {
    result = fn(context);
  } catch (error) {
    onInvalid(error);
    return [];
  }
  const known = new Set(context.shapes.map((s) => s.key));
  if (!Array.isArray(result) || result.some((key) => typeof key !== 'string')) {
    onInvalid(result);
    return [];
  }
  return (result as string[]).filter((key) => known.has(key));
}

/** The mode names for hover, tooltip and selection. */
export function modeNames(
  mode:
    | string
    | { hover?: string; tooltip?: string; selection?: string }
    | undefined,
  tooltip?: string,
): { hover?: string; tooltip?: string; selection?: string } {
  const own =
    typeof mode === 'string'
      ? { hover: mode, tooltip: mode, selection: mode }
      : (mode ?? {});
  return { ...own, tooltip: tooltip ?? own.tooltip };
}
