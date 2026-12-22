/** Where a query matches inside a label. */
/** Ranges of every case-insensitive occurrence of `query` in `text`. */
export function computeMatchRanges(
  text: string,
  query: string,
): [number, number][] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const hay = text.toLowerCase();
  const out: [number, number][] = [];
  for (
    let i = hay.indexOf(needle);
    i >= 0;
    i = hay.indexOf(needle, i + needle.length)
  )
    out.push([i, i + needle.length]);
  return out;
}
