import { toText } from './text.js';
import type { WarDataListQueryCollation, WarDataListQuerySortEntry, WarDataListQuerySortField } from './query-types.js';

export const getField = (item: unknown, field: string): unknown => {
  if (item === null || typeof item !== 'object') return item;
  let current: unknown = item;
  for (const part of field.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
};

export const isNil = (value: unknown) =>
  value === null || value === undefined || value === '';


export function makeCollator(c: WarDataListQueryCollation = {}): Intl.Collator {
  return new Intl.Collator(c.locale, {
    numeric: c.numeric,
    sensitivity: c.sensitivity,
    caseFirst: c.caseFirst,
  });
}

/** Sorts a copy of the items by an ordered, multi-field sort model. */
export function sortItems<T>(
  items: T[],
  model: WarDataListQuerySortEntry[],
  fields: WarDataListQuerySortField[] = [],
  collation?: WarDataListQueryCollation,
): T[] {
  if (!model.length) return items;
  const collators = new Map<string, Intl.Collator>();
  const collatorFor = (field?: WarDataListQuerySortField) => {
    const config = field?.collation ?? collation ?? {};
    const id = JSON.stringify(config);
    let found = collators.get(id);
    if (!found) collators.set(id, (found = makeCollator(config)));
    return found;
  };
  const defs = model.map((entry) => ({
    entry,
    field: fields.find((f) => f.field === entry.field),
  }));
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      for (const { entry, field } of defs) {
        const get =
          field?.valueGetter ?? ((it: unknown) => getField(it, entry.field));
        const x = get(a.item);
        const y = get(b.item);
        const sign = entry.direction === 'desc' ? -1 : 1;
        const nullsLast = (field?.nullsPosition ?? 'last') === 'last';
        if (isNil(x) || isNil(y)) {
          if (isNil(x) && isNil(y)) continue;
          // Nulls keep their position regardless of direction.
          return isNil(x) === nullsLast ? 1 : -1;
        }
        let result: number;
        if (field?.comparator) result = field.comparator(x, y);
        else if (typeof x === 'number' && typeof y === 'number') result = x - y;
        else if (x instanceof Date && y instanceof Date)
          result = x.getTime() - y.getTime();
        else result = collatorFor(field).compare(toText(x), toText(y));
        if (result !== 0) return sign * result;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.item);
}
