/** One scope chip: an id matched against the option field named by `scopeField`. */
export interface AutoCompleteScope {
  id: string;
  label: string;
}

function read(item: unknown, field: string): unknown {
  if (item === null || typeof item !== 'object') return undefined;
  return field
    .split('.')
    .reduce<unknown>(
      (cur, key) =>
        cur !== null && typeof cur === 'object'
          ? (cur as Record<string, unknown>)[key]
          : undefined,
      item,
    );
}

/** Whether `item` belongs to `scope` (an empty scope means "all"). */
export function autoCompleteInScope(
  item: unknown,
  scope: string,
  field: string,
): boolean {
  return scope === '' || String(read(item, field)) === scope;
}

/** Picks a scope from a typed prefix such as `@ada` or `in:docs`; the longest prefix wins. */
export function autoCompleteParseScope(
  text: string,
  prefixes: Readonly<Record<string, string>>,
  strip = true,
): { scope: string | undefined; query: string } {
  let best: string | undefined;
  for (const p of Object.keys(prefixes))
    if (
      p &&
      text.startsWith(p) &&
      (best === undefined || p.length > best.length)
    )
      best = p;
  if (best === undefined) return { scope: undefined, query: text };
  return {
    scope: prefixes[best],
    query: strip ? text.slice(best.length).trimStart() : text,
  };
}

/** Matches per scope id for the given (already text-filtered) items. */
export function autoCompleteScopeCounts(
  items: readonly unknown[],
  scopes: readonly AutoCompleteScope[],
  field: string,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of scopes)
    out[s.id] = items.filter((i) => autoCompleteInScope(i, s.id, field)).length;
  return out;
}
