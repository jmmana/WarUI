/** Parses the hue degrees. */
export function parseHueDegrees(token: string): number | undefined {
  const trimmed = token.trim().toLowerCase();
  if (!trimmed) return undefined;
  let value: number;
  if (trimmed.endsWith('deg')) {
    value = Number(trimmed.slice(0, -3));
  } else if (trimmed.endsWith('rad')) {
    value = (Number(trimmed.slice(0, -3)) * 180) / Math.PI;
  } else if (trimmed.endsWith('grad')) {
    value = Number(trimmed.slice(0, -4)) * 0.9;
  } else if (trimmed.endsWith('turn')) {
    value = Number(trimmed.slice(0, -4)) * 360;
  } else {
    value = Number(trimmed);
  }
  if (!Number.isFinite(value)) return undefined;
  return ((value % 360) + 360) % 360;
}
