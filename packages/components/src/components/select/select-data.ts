import {
  collectItems,
  isRecord,
  same,
  str,
  type Item,
  type Mapping,
} from './select-model.js';

/** Anything `options` accepts. */
export type WarSelectSource =
  | readonly unknown[]
  | ReadonlyMap<unknown, unknown>
  | Record<string, unknown>
  | PromiseLike<readonly unknown[]>
  | WarSelectObservable
  | (() => readonly unknown[]);

/** Library-independent observable. `subscribe` returns a function or `{ unsubscribe }`. */
export interface WarSelectObservable {
  subscribe(observer: {
    next(options: readonly unknown[]): void;
    error(error: unknown): void;
    complete(): void;
  }): (() => void) | { unsubscribe(): void };
}

/** Turns any backend into options. */
export interface WarSelectDataAdapter {
  load(params: { query: string; signal: AbortSignal }): PromiseLike<unknown>;
  /** Fetches the options of values that are not loaded yet. */
  resolve?(values: unknown[]): PromiseLike<readonly unknown[]>;
  /** Shapes the answer of `load` into options. */
  map?(raw: unknown): readonly unknown[];
}

/** Calls `onChange` when what `getter` reads changes; returns a dispose function. */
export interface WarSelectReactivityAdapter {
  track(getter: () => unknown, onChange: () => void): () => void;
}

export type WarSelectSourceKind =
  'array' | 'map' | 'promise' | 'observable' | 'getter' | 'adapter';

export type WarSelectDuplicatePolicy =
  'warn' | 'keep-first' | 'keep-last' | 'throw';

export interface WarSelectOptionsDiff {
  added: unknown[];
  removed: unknown[];
  updated: unknown[];
  moved: unknown[];
}

/** Kind of options source: array, observable or another supported one. */
export function sourceKind(source: unknown): WarSelectSourceKind {
  if (Array.isArray(source) || !source) return 'array';
  if (typeof (source as WarSelectObservable).subscribe === 'function')
    return 'observable';
  if (typeof source === 'function') return 'getter';
  if (typeof (source as PromiseLike<unknown>).then === 'function')
    return 'promise';
  return 'map';
}

export type WarSelectMapOrder = 'insertion' | 'label-asc' | 'key-asc';

/** Options of a `Map` or plain object: keys become values, entries labels. */
export function mapOptions(
  source: unknown,
  order: WarSelectMapOrder = 'insertion',
  mode: 'key' | 'entry' = 'key',
): unknown[] {
  const entries: [unknown, unknown][] =
    source instanceof Map
      ? [...(source as Map<unknown, unknown>)]
      : Object.entries(isRecord(source) ? source : {});
  const options = entries.map(([key, entry]) => {
    const value = mode === 'entry' ? entry : key;
    return isRecord(entry)
      ? { ...entry, value }
      : { value, label: str(entry), key };
  });
  if (order === 'insertion') return options;
  const by = new Map(
    options.map((option, i) => [
      option,
      str(
        order === 'key-asc'
          ? entries[i]![0]
          : (option as { label?: unknown }).label,
      ),
    ]),
  );
  return options.sort((a, b) =>
    by.get(a)!.localeCompare(by.get(b)!, undefined, { numeric: true }),
  );
}

/** Applies a duplicate policy to normalised items. */
export function dedupe(
  items: Item[],
  policy: WarSelectDuplicatePolicy,
  equal: (a: unknown, b: unknown) => boolean = same,
): { items: Item[]; duplicates: { value: unknown; indices: number[] }[] } {
  const groups: { value: unknown; indices: number[] }[] = [];
  const exact = new Map<unknown, { value: unknown; indices: number[] }>();
  items.forEach((item, index) => {
    const found =
      equal === same
        ? exact.get(item.value)
        : groups.find((group) => equal(group.value, item.value));
    if (found) found.indices.push(index);
    else {
      const group = { value: item.value, indices: [index] };
      groups.push(group);
      exact.set(item.value, group);
    }
  });
  const duplicates = groups.filter((group) => group.indices.length > 1);
  if (!duplicates.length || policy === 'warn') return { items, duplicates };
  if (policy === 'throw')
    throw new Error(
      `Duplicate option value "${str(duplicates[0]!.value)}" at ${duplicates[0]!.indices.join(', ')}.`,
    );
  const drop = new Set(
    duplicates.flatMap(({ indices }) =>
      policy === 'keep-first' ? indices.slice(1) : indices.slice(0, -1),
    ),
  );
  return { items: items.filter((_, i) => !drop.has(i)), duplicates };
}

export interface WarSelectNormalized {
  options: {
    value: unknown;
    label: string;
    key: unknown;
    disabled: boolean;
    group: string;
    option: unknown;
  }[];
  groups: string[];
  indexByValue: Map<unknown, number>;
  warnings: { code: 'duplicate-value'; value: unknown; indices: number[] }[];
}

/** The model `war-select` builds from an array, `Map` or object, as plain data. */
export function normalizeSelectOptions(
  source: unknown,
  config: Partial<Mapping> & {
    duplicatePolicy?: WarSelectDuplicatePolicy;
  } = {},
): WarSelectNormalized {
  const list = Array.isArray(source)
    ? (source as unknown[])
    : mapOptions(source);
  const { items, duplicates } = dedupe(
    collectItems(list, {
      optionValue: undefined,
      optionLabel: 'label',
      optionKey: undefined,
      optionDisabled: 'disabled',
      groupBy: 'group',
      ...config,
    }),
    config.duplicatePolicy ?? 'warn',
  );
  const indexByValue = new Map<unknown, number>();
  items.forEach(({ value }, i) => {
    if (!indexByValue.has(value)) indexByValue.set(value, i);
  });
  return {
    options: items,
    groups: [...new Set(items.map((item) => item.group).filter(Boolean))],
    indexByValue,
    warnings: duplicates.map((d) => ({ code: 'duplicate-value', ...d })),
  };
}

/** What changed between two option lists, by value. */
export function diffItems(
  before: readonly Item[],
  after: readonly Item[],
): WarSelectOptionsDiff {
  const old = new Map(before.map((item, i) => [item.value, { item, i }]));
  const now = new Set(after.map((item) => item.value));
  // Moves are judged among the options present both times.
  const order = before.filter((i) => now.has(i.value)).map((i) => i.value);
  const kept = after.filter((i) => old.has(i.value));
  const signature = (i: Item) =>
    JSON.stringify([
      i.label,
      i.disabled,
      i.group,
      (i.option as { description?: unknown } | null)?.description,
    ]);
  return {
    added: after.filter((i) => !old.has(i.value)).map((i) => i.value),
    removed: before.filter((i) => !now.has(i.value)).map((i) => i.value),
    updated: kept
      .filter((i) => signature(i) !== signature(old.get(i.value)!.item))
      .map((i) => i.value),
    moved: kept.filter((i, n) => order[n] !== i.value).map((i) => i.value),
  };
}
