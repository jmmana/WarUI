/** Parses the length approx px. */
export function parseLengthApproxPx(input: string | number | undefined): number | undefined {
  if (typeof input === 'number') {
    return Number.isFinite(input) ? input : undefined;
  }
  if (typeof input !== 'string') return undefined;
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return undefined;
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) return Number(trimmed);
  const pxMatch = /^(-?\d+(?:\.\d+)?)px$/.exec(trimmed);
  if (pxMatch) return Number(pxMatch[1]);
  const remMatch = /^(-?\d+(?:\.\d+)?)(?:rem|em)$/.exec(trimmed);
  if (remMatch) return Number(remMatch[1]) * 16;
  const chMatch = /^(-?\d+(?:\.\d+)?)ch$/.exec(trimmed);
  if (chMatch) return Number(chMatch[1]) * 8;
  return undefined;
}
