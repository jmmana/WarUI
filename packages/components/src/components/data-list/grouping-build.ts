import { type WarDataListGroupSpec, type WarDataListGroupOptions, type WarDataListGroup, SEP } from './grouping-types.js';

export function isEmptyKey(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}


export function makeCollator(
  locale?: string,
  options?: Intl.CollatorOptions,
): Intl.Collator {
  return new Intl.Collator(locale, {
    numeric: true,
    sensitivity: 'base',
    ...options,
  });
}


interface Bucket {
  key: unknown;
  label: string;
  empty: boolean;
  entries: { item: unknown; index: number }[];
}


function resolveKey(
  spec: WarDataListGroupSpec,
  item: unknown,
  index: number,
  opts: WarDataListGroupOptions,
): { key: unknown; label?: string; empty: boolean } {
  let result: unknown;
  try {
    result =
      typeof spec === 'function'
        ? spec(item, index)
        : opts.field(item, spec, index);
  } catch (error) {
    opts.warn?.(`groupBy function threw: ${String(error)}`);
    return { key: undefined, empty: true };
  }
  let label: string | undefined;
  if (result !== null && typeof result === 'object' && 'key' in result) {
    const shaped = result as { key: unknown; label?: unknown };
    result = shaped.key;
    if (typeof shaped.label === 'string' && shaped.label !== '')
      label = shaped.label;
  }
  if (isEmptyKey(result)) return { key: undefined, empty: true };
  return { key: result, label, empty: false };
}


function sortBuckets(
  buckets: Bucket[],
  opts: WarDataListGroupOptions,
  collator: Intl.Collator,
): Bucket[] {
  const real = buckets.filter((b) => !b.empty);
  const empties = buckets.filter((b) => b.empty);
  const comparator = opts.comparator;
  const order = opts.order ?? 'none';
  const compare = (a: Bucket, b: Bucket): number => {
    if (comparator) {
      const value = comparator(
        { key: a.key, label: a.label },
        { key: b.key, label: b.label },
      );
      if (Number.isNaN(value)) {
        opts.warn?.('groupComparator returned NaN; treated as 0');
        return 0;
      }
      return value;
    }
    const x = a.key;
    const y = b.key;
    if (typeof x === 'number' && typeof y === 'number') return x - y;
    return collator.compare(String(x), String(y));
  };
  if (comparator || order !== 'none') {
    const sign = !comparator && order === 'desc' ? -1 : 1;
    real.sort((a, b) => sign * compare(a, b));
  }
  const position = opts.emptyPosition ?? 'last';
  if (position === 'first') return [...empties, ...real];
  if (position === 'sorted' && empties.length) {
    const merged = [...real];
    for (const empty of empties) {
      const at = merged.findIndex(
        (b) => collator.compare(b.label, empty.label) > 0,
      );
      merged.splice(at === -1 ? merged.length : at, 0, empty);
    }
    return merged;
  }
  return [...real, ...empties];
}


interface BuildState {
  specs: WarDataListGroupSpec[];
  opts: WarDataListGroupOptions;
  emptyLabel: string;
  collator: Intl.Collator;
  objectIds: Map<object, number>;
  warnedObject: boolean;
}

type Entry = { item: unknown; index: number };

/** Distributes entries into buckets by the group key of one level. */
function bucketEntries(state: BuildState, spec: WarDataListGroupSpec, entries: Entry[]): Bucket[] {
  const { opts } = state;
  const buckets = new Map<unknown, Bucket>();
  let emptyBucket: Bucket | undefined;
  for (const entry of entries) {
    const resolved = resolveKey(spec, entry.item, entry.index, opts);
    if (
      resolved.key !== null &&
      typeof resolved.key === 'object' &&
      !state.warnedObject
    ) {
      state.warnedObject = true;
      opts.warn?.(
        'groupBy returned an object key; groups compare by reference',
      );
    }
    if (resolved.empty) {
      emptyBucket ??= {
        key: undefined,
        label: state.emptyLabel,
        empty: true,
        entries: [],
      };
      emptyBucket.entries.push(entry);
      continue;
    }
    let bucket = buckets.get(resolved.key);
    if (!bucket) {
      const fieldName = typeof spec === 'string' ? spec : undefined;
      const label =
        resolved.label ??
        opts.labelFor?.(resolved.key, fieldName) ??
        String(resolved.key);
      bucket = { key: resolved.key, label, empty: false, entries: [] };
      buckets.set(resolved.key, bucket);
    }
    bucket.entries.push(entry);
  }
  const all = [...buckets.values()];
  if (emptyBucket) all.push(emptyBucket);
  return all;
}

/** Computes the stable group token of a bucket. */
function bucketToken(state: BuildState, bucket: Bucket): string {
  if (bucket.empty) return '\u0000empty';
  if (bucket.key !== null && typeof bucket.key === 'object') {
    const object = bucket.key;
    if (!state.objectIds.has(object))
      state.objectIds.set(object, state.objectIds.size);
    return `obj#${state.objectIds.get(object)}`;
  }
  return `${typeof bucket.key}:${String(bucket.key)}`;
}

/** Sorts the entries of a last-level bucket with the item comparator. */
function sortLastLevelEntries(opts: WarDataListGroupOptions, entries: Entry[]): Entry[] {
  if (!opts.itemComparator) return entries;
  const compare = opts.itemComparator;
  return [...entries].sort((a, b) => {
    const value = compare(a.item, b.item);
    return Number.isNaN(value) ? 0 : value;
  });
}

/** Builds one group level and its children recursively. */
function buildLevel(state: BuildState, entries: Entry[], level: number, parent: string): WarDataListGroup[] {
  const spec = state.specs[level]!;
  const all = bucketEntries(state, spec, entries);
  return sortBuckets(all, state.opts, state.collator).map((bucket) => {
    const token = bucketToken(state, bucket);
    const id = parent ? `${parent}${SEP}${token}` : token;
    const last = level === state.specs.length - 1;
    const list = last ? sortLastLevelEntries(state.opts, bucket.entries) : bucket.entries;
    return {
      id,
      key: bucket.key,
      label: bucket.label === '' ? state.emptyLabel : bucket.label,
      level,
      empty: bucket.empty,
      indexes: last ? list.map((entry) => entry.index) : [],
      count: bucket.entries.length,
      children: last ? [] : buildLevel(state, bucket.entries, level + 1, id),
    };
  });
}

/** Builds the (possibly multi-level) group tree. Source order is preserved inside groups. */
export function buildGroups(
  items: readonly unknown[],
  opts: WarDataListGroupOptions,
): WarDataListGroup[] {
  const specs = (
    Array.isArray(opts.groupBy)
      ? opts.groupBy
      : opts.groupBy === null || opts.groupBy === undefined
        ? []
        : [opts.groupBy]
  ).filter((spec) => spec !== '' && spec !== undefined && spec !== null);
  if (!specs.length) return [];
  const state: BuildState = {
    specs,
    opts,
    emptyLabel: opts.emptyLabel ?? 'Ungrouped',
    collator: makeCollator(opts.locale, opts.collation),
    objectIds: new Map<object, number>(),
    warnedObject: false,
  };
  return buildLevel(
    state,
    items.map((item, index) => ({ item, index })),
    0,
    '',
  );
}


export type WarDataListPlanEntry =
  | { type: 'header'; group: WarDataListGroup; collapsed: boolean }
  | { type: 'item'; index: number; level: number };


/** Flattens groups into an ordered display plan; collapsed groups hide their items. */
export function planGroups(
  groups: readonly WarDataListGroup[],
  collapsed: ReadonlySet<string>,
): WarDataListPlanEntry[] {
  const plan: WarDataListPlanEntry[] = [];
  const walk = (list: readonly WarDataListGroup[]) => {
    for (const group of list) {
      const isCollapsed = collapsed.has(group.id);
      plan.push({ type: 'header', group, collapsed: isCollapsed });
      if (isCollapsed) continue;
      for (const index of group.indexes)
        plan.push({ type: 'item', index, level: group.level + 1 });
      walk(group.children);
    }
  };
  walk(groups);
  return plan;
}


export function flatGroups(
  groups: readonly WarDataListGroup[],
): WarDataListGroup[] {
  const out: WarDataListGroup[] = [];
  const walk = (list: readonly WarDataListGroup[]) => {
    for (const group of list) {
      out.push(group);
      walk(group.children);
    }
  };
  walk(groups);
  return out;
}
