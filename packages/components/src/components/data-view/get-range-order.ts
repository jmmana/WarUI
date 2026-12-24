import type { SelectionHost, Key } from './selection-apply.js';

/** The keys a range walks: as drawn, or in the order of `data` with `rangeOrder: 'data'`. */
export function getRangeOrder(host: SelectionHost, from: Key, to: Key): Key[] {
  const visible = host.visibleKeys();
  if (host.selectionOptions?.rangeOrder !== 'data') return visible;
  const { data, keyFn, keyField } = host as unknown as {
    data?: unknown;
    keyFn?: (item: unknown, index: number) => Key;
    keyField: string;
  };
  const shown = new Set(visible);
  const source = (Array.isArray(data) ? data : [])
    .map((item, index) =>
      keyFn ? keyFn(item, index) : (item as Record<string, Key>)[keyField]!,
    )
    .filter((key) => shown.has(key));
  return source.includes(from) && source.includes(to) ? source : visible;
}
