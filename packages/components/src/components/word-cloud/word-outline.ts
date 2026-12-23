
/** A turned rectangle: centre, size before turning and the turn in radians. */
export interface Outline {
  x: number;
  y: number;
  w: number;
  h: number;
  rad: number;
}

/** Whether two turned rectangles come closer than `gap` (separating axis test). */
export function outlinesMeet(a: Outline, b: Outline, gap: number): boolean {
  const axes = [a.rad, a.rad + Math.PI / 2, b.rad, b.rad + Math.PI / 2];
  const half = (r: Outline, axis: number): number => {
    const along = Math.abs(Math.cos(axis - r.rad));
    const across = Math.abs(Math.sin(axis - r.rad));
    return (r.w / 2) * along + (r.h / 2) * across;
  };
  return axes.every((axis) => {
    const centres = Math.abs(
      (b.x - a.x) * Math.cos(axis) + (b.y - a.y) * Math.sin(axis),
    );
    return centres < half(a, axis) + half(b, axis) + gap;
  });
}
