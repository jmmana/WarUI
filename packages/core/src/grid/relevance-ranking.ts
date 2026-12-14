/** Scores a text against a query: exact > prefix > word start > substring; shorter texts rank higher on ties. */
export function getGridMatchScore(text: string, query: string): number {
  const t = text.toLowerCase();
  const q = query.toLowerCase();
  if (!q) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 80 - Math.min(10, t.length - q.length) / 10;
  if (new RegExp(`\\b${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t))
    return 60;
  return t.includes(q) ? 40 : 0;
}

/** Ranks rows by best score over the given fields; zero scores drop out and ties keep the original order. */
export function rankGridSearchResults<T extends Record<string, unknown>>(
  rows: readonly T[],
  query: string,
  fields: readonly string[],
): T[] {
  return rows
    .map((row, index) => ({
      row,
      index,
      score: Math.max(
        0,
        ...fields.map((f) =>
          getGridMatchScore(typeof row[f] === 'string' ? row[f] : '', query),
        ),
      ),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((x) => x.row);
}
