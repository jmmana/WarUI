/** Geometry of the analog clock dial (viewBox 0..100, centre 50,50). */
export const DIAL_CENTER = 50;
export const OUTER_RADIUS = 40;
export const INNER_RADIUS = 26;

export interface DialPoint {
  value: number;
  x: number;
  y: number;
}

/** Point on a circle for a position out of `count`, 0 at twelve o'clock. */
export function dialPoint(
  position: number,
  count: number,
  radius: number,
): { x: number; y: number } {
  const angle = (position / count) * 2 * Math.PI - Math.PI / 2;
  return {
    x: DIAL_CENTER + radius * Math.cos(angle),
    y: DIAL_CENTER + radius * Math.sin(angle),
  };
}

/** Hour marks: 12 on the outer ring; with `inner`, hours 12..23 (24h) on the inner ring. */
export function hourMarks(h12: boolean, inner: boolean): DialPoint[] {
  const marks: DialPoint[] = [];
  for (let i = 0; i < 12; i++) {
    const p = dialPoint(i, 12, OUTER_RADIUS);
    marks.push({ value: h12 ? (i === 0 ? 12 : i) : i, ...p });
    if (!h12 && inner)
      marks.push({ value: i + 12, ...dialPoint(i, 12, INNER_RADIUS) });
  }
  return marks;
}

/** Minute marks every 5 minutes. */
export function minuteMarks(): DialPoint[] {
  return Array.from({ length: 12 }, (_, i) => ({
    value: i * 5,
    ...dialPoint(i, 12, OUTER_RADIUS),
  }));
}

/** Angle (clockwise from twelve) and distance of a pointer offset from the centre. */
export function polar(dx: number, dy: number): { turn: number; dist: number } {
  const turn = (Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1;
  return { turn, dist: Math.hypot(dx, dy) };
}

/** Hour picked by a pointer at (turn, dist in viewBox units). */
export function hourAt(
  turn: number,
  dist: number,
  h12: boolean,
  inner: boolean,
): number {
  const slot = Math.round(turn * 12) % 12;
  if (h12) return slot === 0 ? 12 : slot;
  const useInner = inner && dist < (OUTER_RADIUS + INNER_RADIUS) / 2;
  return slot + (useInner ? 12 : 0);
}

/** Minute picked by a pointer, snapped to `step`. */
export function minuteAt(turn: number, step: number): number {
  const size = Math.max(1, step);
  return (Math.round((turn * 60) / size) * size) % 60;
}

/** End of the hand for a value on the given view. */
export function handEnd(
  view: 'hours' | 'minutes',
  value: number,
  h12: boolean,
): { x: number; y: number } {
  if (view === 'minutes') return dialPoint(value, 60, OUTER_RADIUS);
  const inner = !h12 && value >= 12;
  return dialPoint(value % 12, 12, inner ? INNER_RADIUS : OUTER_RADIUS);
}
