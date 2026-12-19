export interface TriggerMatch {
  trigger: string;
  query: string;
  start: number;
}


/** Finds an active trigger (`/` or `@`) before the caret: it must start a word. */
export function findTrigger(
  text: string,
  caret: number,
  triggers: readonly string[] = ['/', '@'],
): TriggerMatch | null {
  const head = text.slice(0, caret);
  for (let i = head.length - 1; i >= 0; i -= 1) {
    const ch = head[i]!;
    if (/\s/.test(ch)) return null;
    if (triggers.includes(ch) && (i === 0 || /\s/.test(head[i - 1]!)))
      return { trigger: ch, query: head.slice(i + 1), start: i };
  }
  return null;
}


/** Case- and accent-insensitive filter for command or mention menus. */
export function filterMenu<T extends { label: string }>(
  items: readonly T[],
  query: string,
): T[] {
  const fold = (s: string) =>
    s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const q = fold(query);
  return items.filter((i) => fold(i.label).includes(q));
}
