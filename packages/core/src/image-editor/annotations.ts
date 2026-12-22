/** Geometry of annotations: where they are, what a point hits, how they move. */
import {
  apply,
  boundsOf,
  invert,
  type Matrix,
  type Point,
} from './geometry.js';
import type { EditAnnotation, EditRect, EditSize } from './state.js';

/** Measures a text annotation; its size in frame pixels at a scale of 1. */
export type TextMeasure = (annotation: EditAnnotation) => EditSize;

/** Estimate used when no canvas can measure text. */
export const estimateText: TextMeasure = (a) => {
  const lines = (a.text ?? '').split('\n');
  const size = a.fontSize ?? 32;
  return {
    width: Math.max(...lines.map((line) => line.length), 1) * size * 0.55,
    height: lines.length * size * 1.2,
  };
};

const isStroke = (a: EditAnnotation) => a.type === 'line' || a.type === 'arrow';

/** The points a user can drag, in source pixels. Text has none. */
export function handlePoints(a: EditAnnotation): Point[] {
  if (a.type === 'text') return [];
  if (isStroke(a))
    return [
      [a.x1, a.y1],
      [a.x2, a.y2],
    ];
  const box =
    a.type === 'freehand' && a.points?.length
      ? boundsOf(a.points)
      : boundsOf([
          [a.x1, a.y1],
          [a.x2, a.y2],
        ]);
  const right = box.x + box.width;
  const bottom = box.y + box.height;
  return [
    [box.x, box.y],
    [right, box.y],
    [right, bottom],
    [box.x, bottom],
  ];
}

/** The rectangle around an annotation, in frame pixels. */
export function annotationBounds(
  a: EditAnnotation,
  matrix: Matrix,
  measure: TextMeasure = estimateText,
): EditRect {
  if (a.type === 'text') {
    const [x, y] = apply(matrix, [a.x1, a.y1]);
    const scale = Math.hypot(matrix[0], matrix[1]);
    const size = measure(a);
    const width = size.width * scale;
    const height = size.height * scale;
    return { x: x - width / 2, y: y - height / 2, width, height };
  }
  const points = a.type === 'freehand' ? (a.points ?? []) : handlePoints(a);
  return boundsOf(points.map((p) => apply(matrix, p)));
}

/** Distance from a point to a segment. */
export function segmentDistance(p: Point, from: Point, to: Point): number {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = dx * dx + dy * dy;
  const t = length
    ? Math.min(
        1,
        Math.max(0, ((p[0] - from[0]) * dx + (p[1] - from[1]) * dy) / length),
      )
    : 0;
  return Math.hypot(p[0] - from[0] - t * dx, p[1] - from[1] - t * dy);
}

/** Whether a frame point touches an annotation, with some tolerance. */
export function hitAnnotation(
  a: EditAnnotation,
  point: Point,
  matrix: Matrix,
  tolerance: number,
  measure?: TextMeasure,
): boolean {
  const scale = Math.hypot(matrix[0], matrix[1]);
  if (a.type === 'text') {
    const box = annotationBounds(a, matrix, measure);
    return (
      point[0] >= box.x - tolerance &&
      point[0] <= box.x + box.width + tolerance &&
      point[1] >= box.y - tolerance &&
      point[1] <= box.y + box.height + tolerance
    );
  }
  const p = apply(invert(matrix), point);
  const reach = tolerance / scale + a.width / 2;
  if (isStroke(a))
    return segmentDistance(p, [a.x1, a.y1], [a.x2, a.y2]) <= reach;
  if (a.type === 'freehand')
    return (a.points ?? []).some(
      (from, i, all) => segmentDistance(p, from, all[i + 1] ?? from) <= reach,
    );
  const corners = handlePoints(a);
  const [left, top] = corners[0]!;
  const [right, bottom] = corners[2]!;
  return (
    p[0] >= left - reach &&
    p[0] <= right + reach &&
    p[1] >= top - reach &&
    p[1] <= bottom + reach
  );
}

/** Moves an annotation by source pixels. */
export function moveAnnotation(
  a: EditAnnotation,
  dx: number,
  dy: number,
): EditAnnotation {
  return {
    ...a,
    x1: a.x1 + dx,
    y1: a.y1 + dy,
    x2: a.x2 + dx,
    y2: a.y2 + dy,
    ...(a.points && {
      points: a.points.map(([x, y]) => [x + dx, y + dy] as Point),
    }),
  };
}

/** Drags handle `index` of an annotation to a source point. */
export function dragAnnotationHandle(
  a: EditAnnotation,
  index: number,
  to: Point,
): EditAnnotation {
  if (isStroke(a))
    return index === 0
      ? { ...a, x1: to[0], y1: to[1] }
      : { ...a, x2: to[0], y2: to[1] };
  const corners = handlePoints(a);
  const fixed = corners[(index + 2) % 4];
  const moving = corners[index];
  if (!fixed || !moving) return a;
  if (a.type !== 'freehand')
    return { ...a, x1: fixed[0], y1: fixed[1], x2: to[0], y2: to[1] };
  const sx = (to[0] - fixed[0]) / (moving[0] - fixed[0] || 1);
  const sy = (to[1] - fixed[1]) / (moving[1] - fixed[1] || 1);
  return {
    ...a,
    points: (a.points ?? []).map(
      ([x, y]) =>
        [
          fixed[0] + (x - fixed[0]) * sx,
          fixed[1] + (y - fixed[1]) * sy,
        ] as Point,
    ),
  };
}
