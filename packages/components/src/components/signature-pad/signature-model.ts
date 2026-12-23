/** Strokes of a signature and the pure functions that draw them. */

export type WarSignaturePadTool =
  'pen' | 'eraser' | 'line' | 'rect' | 'ellipse' | 'arrow' | 'text';

/** x, y, pressure from 0 to 1, milliseconds since the first point. */
export type WarSignaturePadPoint = [number, number, number, number];

export interface WarSignaturePadStroke {
  points: WarSignaturePadPoint[];
  color: string;
  width: number;
  kind?: 'line' | 'rect' | 'ellipse' | 'arrow' | 'text';
  text?: string;
}

export interface WarSignaturePadInk {
  smoothing: number;
  velocity: boolean;
  pressure: boolean;
  minWidth: number;
  maxWidth: number;
}

/**
 * @exception sync-public-contract: its result goes into the markup that the public synchronous toSVG() returns.
 */
const round = (n: number): number => Math.round(n * 10) / 10;

/**
 * @exception sync-public-contract: measures ink inside the public synchronous inkLength getter and asText().
 */
export const strokeLength = (stroke: WarSignaturePadStroke): number =>
  stroke.points.reduce((sum, [x, y], i) => {
    const before = stroke.points[i - 1];
    return before ? sum + Math.hypot(x - before[0], y - before[1]) : sum;
  }, 0);

/**
 * @exception sync-public-contract: the public synchronous placement(), toSVG() and quality() return values computed from it.
 */
export function strokeBounds(strokes: readonly WarSignaturePadStroke[]): {
  x: number;
  y: number;
  width: number;
  height: number;
} | null {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const stroke of strokes)
    for (const [x, y] of stroke.points) {
      const half = stroke.width / 2;
      left = Math.min(left, x - half);
      top = Math.min(top, y - half);
      right = Math.max(right, x + half);
      bottom = Math.max(bottom, y + half);
    }
  return right < left
    ? null
    : { x: left, y: top, width: right - left, height: bottom - top };
}

/**
 * A path through the points; smoothing bends it towards the midpoints.
 * @exception sync-public-contract: its result goes into the markup that the public synchronous toSVG() returns.
 */
export function strokePath(
  points: readonly WarSignaturePadPoint[],
  smoothing: number,
): string {
  const [first, ...rest] = points;
  if (!first) return '';
  let path = `M${round(first[0])} ${round(first[1])}`;
  rest.forEach(([x, y], i) => {
    const next = rest[i + 1];
    if (smoothing > 0 && next) {
      const t = Math.min(smoothing, 1) / 2;
      path += `Q${round(x)} ${round(y)} ${round(x + (next[0] - x) * t)} ${round(y + (next[1] - y) * t)}`;
    } else path += `L${round(x)} ${round(y)}`;
  });
  return path;
}

/**
 * Width of every segment, from pen pressure or drawing speed.
 * @exception sync-public-contract: its result goes into the markup that the public synchronous toSVG() returns.
 */
export function segmentWidths(
  stroke: WarSignaturePadStroke,
  ink: WarSignaturePadInk,
): number[] {
  return stroke.points.slice(1).map(([x, y, p, t], i) => {
    const [px, py, , pt] = stroke.points[i]!;
    let width = stroke.width;
    if (ink.velocity) {
      const speed = Math.hypot(x - px, y - py) / Math.max(t - pt, 1);
      width = ink.maxWidth - (ink.maxWidth - ink.minWidth) * Math.min(speed, 1);
    } else if (ink.pressure && p !== 0.5)
      width = ink.minWidth + (ink.maxWidth - ink.minWidth) * p;
    return round(width);
  });
}

/**
 * @exception sync-public-contract: its result goes into the markup that the public synchronous toSVG() returns.
 */
const escape = (text: string): string =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * SVG elements of one stroke.
 * @exception sync-public-contract: its result goes into the markup that the public synchronous toSVG() returns.
 */
export function strokeMarkup(
  stroke: WarSignaturePadStroke,
  ink: WarSignaturePadInk,
): string {
  const color = escape(stroke.color);
  const line = (d: string, width: number) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const a = stroke.points[0];
  if (!a) return '';
  const b = stroke.points.at(-1)!;
  const [x, y] = [Math.min(a[0], b[0]), Math.min(a[1], b[1])];
  const [w, h] = [Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])];
  const outline = `fill="none" stroke="${color}" stroke-width="${stroke.width}"`;
  switch (stroke.kind) {
    case 'text':
      return `<text x="${a[0]}" y="${a[1]}" fill="${color}" font-size="${stroke.width * 8}">${escape(stroke.text ?? '')}</text>`;
    case 'rect':
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${outline}/>`;
    case 'ellipse':
      return `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" ${outline}/>`;
    case 'line':
    case 'arrow': {
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const head = [-0.5, 0.5]
        .map(
          (side) =>
            `M${b[0]} ${b[1]}L${round(b[0] - 14 * Math.cos(angle + side))} ${round(b[1] - 14 * Math.sin(angle + side))}`,
        )
        .join('');
      return line(
        `M${a[0]} ${a[1]}L${b[0]} ${b[1]}${stroke.kind === 'arrow' ? head : ''}`,
        stroke.width,
      );
    }
  }
  if (stroke.points.every(([px, py]) => px === a[0] && py === a[1]))
    return `<circle cx="${a[0]}" cy="${a[1]}" r="${stroke.width / 2}" fill="${color}"/>`;
  if (
    !ink.velocity &&
    !(ink.pressure && stroke.points.some((p) => p[2] !== 0.5))
  )
    return line(strokePath(stroke.points, ink.smoothing), stroke.width);
  return segmentWidths(stroke, ink)
    .map((width, i) =>
      line(strokePath(stroke.points.slice(i, i + 2), 0), width),
    )
    .join('');
}

/**
 * Reads strokes from JSON text, keeping only usable ones.
 * @exception sync-public-contract: parses the seed inside the public synchronous applySeed().
 */
export function parseStrokes(text: string): WarSignaturePadStroke[] {
  if (!text) return [];
  const data = JSON.parse(text) as WarSignaturePadStroke[];
  if (!Array.isArray(data)) throw new Error('Strokes must be a list');
  return data
    .map((stroke) => ({
      ...stroke,
      color: String(stroke.color ?? 'currentColor'),
      width: Number(stroke.width) || 2,
      points: (stroke.points ?? []).filter((p) =>
        p.every((n) => Number.isFinite(n)),
      ),
    }))
    .filter((stroke) => stroke.points.length);
}
