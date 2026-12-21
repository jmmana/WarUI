/** Path data of one ring segment starting at an angle and covering `part` degrees. */
export function getArcPath(
  cx: number,
  cy: number,
  mirrored: boolean,
  a0: number,
  part: number,
  padAngle: number,
  r0: number,
  r1: number,
  cornerRadius: number,
): string {
  const full = part >= 359.99;
  const pad = Math.min(padAngle, part / 2) / 2;
  const b0 = a0 + (full ? 0 : pad);
  const b1 = a0 + part - (full ? 0.01 : pad);
  const point = (angle: number, r: number) => {
    const a = ((mirrored ? -angle : angle) - 90) * (Math.PI / 180);
    return `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
  };
  const large = b1 - b0 > 180 ? 1 : 0;
  const turn = mirrored ? 0 : 1;
  // Rounded corners: a short quadratic curve at each of the four ends.
  const c = Math.min(cornerRadius, (r1 - r0) / 2);
  const inset = (r: number) =>
    Math.min((c / (r || 1)) * (180 / Math.PI), (b1 - b0) / 2);
  const o = inset(r1);
  const i = inset(r0);
  return c
    ? `M${point(b0 + o, r1)}A${r1} ${r1} 0 ${large} ${turn} ${point(b1 - o, r1)}Q${point(b1, r1)} ${point(b1, r1 - c)}L${point(b1, r0 + c)}Q${point(b1, r0)} ${point(b1 - i, r0)}A${r0} ${r0} 0 ${large} ${1 - turn} ${point(b0 + i, r0)}Q${point(b0, r0)} ${point(b0, r0 + c)}L${point(b0, r1 - c)}Q${point(b0, r1)} ${point(b0 + o, r1)}Z`
    : `M${point(b0, r1)}A${r1} ${r1} 0 ${large} ${turn} ${point(b1, r1)}L${point(b1, r0)}A${r0} ${r0} 0 ${large} ${1 - turn} ${point(b0, r0)}Z`;
}
