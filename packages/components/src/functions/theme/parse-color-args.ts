/** Parses the color args. */
export function parseColorArgs(
  raw: string,
): { parts: string[]; alpha?: string } | undefined {
  const slashIdx = raw.indexOf('/');
  const main = slashIdx >= 0 ? raw.slice(0, slashIdx).trim() : raw.trim();
  const alpha = slashIdx >= 0 ? raw.slice(slashIdx + 1).trim() : undefined;
  const parts = main.includes(',')
    ? main.split(',').map((s) => s.trim())
    : main.split(/\s+/).map((s) => s.trim());
  if (slashIdx >= 0 && parts.length !== 3) return undefined;
  if (slashIdx < 0 && parts.length === 4) {
    return { parts: parts.slice(0, 3), alpha: parts[3] };
  }
  if (parts.length !== 3) return undefined;
  return { parts, alpha };
}
