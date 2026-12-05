import { GridConfigError } from './create-grid.js';

export interface PrimitiveItem<T> {
  readonly key: string;
  readonly value: T;
}

export interface PrimitiveBindingError {
  readonly key: string;
  readonly index: number;
  readonly message: string;
}

export interface PrimitiveSourceOptions<T> {
  readonly primitiveSource: readonly T[];
  /** Column id the value is exposed under. Defaults to 'value'. */
  readonly valueColumn?: string;
  /** Stable identity per entry. Defaults to the position at creation. Must be unique. */
  readonly getItemKey?: (value: T, index: number) => string | number;
  /** Expected typeof for every entry (null is allowed). Mismatches become binding errors. */
  readonly itemType?: 'string' | 'number' | 'boolean';
}

export interface PrimitiveRow<T> {
  readonly __key: string;
  readonly [column: string]: T | string | null | undefined;
}

export interface PrimitiveSource<T> {
  readonly valueColumn: string;
  readonly items: readonly PrimitiveItem<T>[];
  readonly errors: readonly PrimitiveBindingError[];
  getItemKey(index: number): string;
  toRows(): PrimitiveRow<T>[];
  /** Position text for announcing duplicates, e.g. "North, item 2 of 5". */
  describe(key: string): string;
  /** Reorders by keys. Selection by key survives because identity is the key. */
  reorder(keys: readonly string[]): void;
  add(value: T, key?: string): PrimitiveItem<T>;
}

/** Exposes primitive entries as one column; identity is the key, not the value. */
export function createPrimitiveSource<T>(
  options: PrimitiveSourceOptions<T>,
): PrimitiveSource<T> {
  if (!Array.isArray(options.primitiveSource))
    throw new GridConfigError('primitiveSource', 'expected an array');
  const valueColumn = options.valueColumn ?? 'value';
  const errors: PrimitiveBindingError[] = [];
  let items: PrimitiveItem<T>[] = [];
  const used = new Set<string>();
  let serial = 0;
  const nextKey = () => {
    let k: string;
    do k = `item-${serial++}`;
    while (used.has(k));
    return k;
  };
  const push = (value: T, index: number, supplied?: string) => {
    let key = supplied ?? String(index);
    if (supplied !== undefined && used.has(key)) {
      errors.push({ key, index, message: `duplicate key "${key}" replaced` });
      key = nextKey();
    }
    if (supplied === undefined && used.has(key)) key = nextKey();
    used.add(key);
    if (
      options.itemType &&
      value !== null &&
      value !== undefined &&
      typeof value !== options.itemType
    )
      errors.push({
        key,
        index,
        message: `expected ${options.itemType}, got ${typeof value}`,
      });
    const item = { key, value };
    items.push(item);
    return item;
  };
  // Array.from visits holes as undefined, so sparse arrays keep their positions.
  Array.from(options.primitiveSource).forEach((value, index) =>
    push(
      value as T,
      index,
      options.getItemKey
        ? String(options.getItemKey(value as T, index))
        : undefined,
    ),
  );
  return {
    valueColumn,
    get items() {
      return items;
    },
    errors,
    getItemKey: (i) => items[i]?.key ?? '',
    toRows: () =>
      items.map((item) => ({
        __key: item.key,
        [valueColumn]: item.value ?? null,
      })),
    describe(key) {
      const index = items.findIndex((i) => i.key === key);
      if (index < 0) return '';
      return `${String(items[index]!.value ?? 'empty')}, item ${index + 1} of ${items.length}`;
    },
    reorder(keys) {
      const byKey = new Map(items.map((i) => [i.key, i]));
      const next = keys
        .map((k) => byKey.get(k))
        .filter((i): i is PrimitiveItem<T> => !!i);
      if (next.length !== items.length)
        throw new GridConfigError('keys', 'must list every key exactly once');
      items = next;
    },
    add(value, key) {
      return push(value, items.length, key);
    },
  };
}
