export interface Part {
  text: string;
  hit: boolean;
}

/** Splits a label into plain and highlighted parts. */
export function highlightParts(
  label: string,
  ranges: ReadonlyArray<readonly [number, number]>,
): Part[] {
  const parts: Part[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start > at) parts.push({ text: label.slice(at, start), hit: false });
    parts.push({ text: label.slice(start, end), hit: true });
    at = end;
  }
  if (at < label.length) parts.push({ text: label.slice(at), hit: false });
  return parts;
}
