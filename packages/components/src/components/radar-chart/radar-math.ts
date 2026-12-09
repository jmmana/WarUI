/** Framework-free polar geometry of `war-radar-chart`. */

const n = (value: number) => Math.round(value * 100) / 100;

export function polarPoint(
  cx: number,
  cy: number,
  r: number,
  degrees: number,
): [number, number] {
  const a = (degrees * Math.PI) / 180;
  return [n(cx + r * Math.sin(a)), n(cy - r * Math.cos(a))];
}

/** Where a value sits between the centre (0) and the outer ring (1). */
export function position(
  value: number,
  low: number,
  high: number,
  scale: 'linear' | 'log' | 'sqrt' = 'linear',
  inverted = false,
): number {
  const f =
    scale === 'log'
      ? (v: number) => Math.log10(Math.max(v, low > 0 ? low : 1))
      : scale === 'sqrt'
        ? (v: number) => Math.sqrt(Math.max(0, v))
        : (v: number) => v;
  const span = f(high) - f(low);
  const t = span ? (f(value) - f(low)) / span : 0;
  const clamped = Math.min(1, Math.max(0, t));
  return inverted ? 1 - clamped : clamped;
}

/** Closed curve through the points. */
export function smoothClosed(points: [number, number][]): string {
  const size = points.length;
  if (size < 3) return '';
  const at = (i: number) => points[(i + size) % size]!;
  let d = `M${at(0).join(' ')}`;
  for (let i = 0; i < size; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${c.join(' ')}`;
  }
  return `${d}Z`;
}

/** Area of the polygon as a share of the polygon with every value at 1. */
export function polygonArea(fractions: readonly number[]): number {
  const size = fractions.length;
  if (size < 3) return 0;
  return (
    fractions.reduce((sum, f, i) => sum + f * fractions[(i + 1) % size]!, 0) /
    size
  );
}

export interface LabelBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Higher stays visible when labels collide. */
  priority: number;
}

export interface PlacedLabel {
  id: string;
  x: number;
  y: number;
  /** The label could not be placed without overlap and is not drawn. */
  hidden: boolean;
}

const overlaps = (a: LabelBox, b: LabelBox): boolean =>
  Math.abs(a.x - b.x) * 2 < a.width + b.width &&
  Math.abs(a.y - b.y) * 2 < a.height + b.height;

/**
 * Places labels so none overlap: the highest priority goes first, a label that
 * collides is shifted up or down in steps, and one that still collides is
 * hidden. `x`, `y` are the centre of the box.
 */
export function placeLabels(
  labels: readonly LabelBox[],
  tries = 3,
): PlacedLabel[] {
  const order = labels
    .map((label, index) => ({ label, index }))
    .sort((a, b) => b.label.priority - a.label.priority || a.index - b.index);
  const placed: LabelBox[] = [];
  const result = new Map<string, PlacedLabel>();
  for (const { label } of order) {
    let found: LabelBox | undefined;
    for (let step = 0; step <= tries && !found; step++) {
      for (const sign of step === 0 ? [0] : [1, -1]) {
        const moved = { ...label, y: label.y + sign * step * label.height };
        if (!placed.some((other) => overlaps(moved, other))) {
          found = moved;
          break;
        }
      }
    }
    if (found) placed.push(found);
    result.set(label.id, {
      id: label.id,
      x: found?.x ?? label.x,
      y: found?.y ?? label.y,
      hidden: !found,
    });
  }
  return labels.map((l) => result.get(l.id)!);
}

/** Keeps the zoomed view inside the drawing; `pan` is the offset from the centre. */
export function clampView(
  zoom: number,
  pan: readonly [number, number],
  width: number,
  height: number,
  limits: readonly [number, number] = [1, 8],
): { zoom: number; pan: [number, number] } {
  const z = Math.min(limits[1], Math.max(limits[0], zoom));
  const room = (size: number) => (size * (z - 1)) / 2;
  const clamp = (value: number, size: number) =>
    Math.min(room(size), Math.max(-room(size), value));
  return { zoom: z, pan: [clamp(pan[0], width), clamp(pan[1], height)] };
}
