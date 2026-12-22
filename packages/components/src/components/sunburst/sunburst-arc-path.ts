/** Where an angle (degrees clockwise from the top) falls on a circle. */
export function getArcPoint(
  cx: number,
  cy: number,
  mirrored: boolean,
  angle: number,
  r: number,
): string {
  const a = ((mirrored ? -angle : angle) - 90) * (Math.PI / 180);
  return `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
}

/** Path data of one ring segment from angle `b0` to angle `b1`. */
export function getArcPath(
  cx: number,
  cy: number,
  mirrored: boolean,
  b0: number,
  b1: number,
  r0: number,
  r1: number,
): string {
  const point = (angle: number, r: number) =>
    getArcPoint(cx, cy, mirrored, angle, r);
  const large = b1 - b0 > 180 ? 1 : 0;
  const turn = mirrored ? 0 : 1;
  return `M${point(b0, r1)}A${r1} ${r1} 0 ${large} ${turn} ${point(b1, r1)}L${point(b1, r0)}A${r0} ${r0} 0 ${large} ${1 - turn} ${point(b0, r0)}Z`;
}
