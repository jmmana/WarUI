/** Option-list helpers for WarMultiSelect: duplicate detection and policy. */

export type MultiSelectDuplicatePolicy =
  'first-wins' | 'last-wins' | 'keep-all-warn' | 'error';

export interface MultiSelectDuplicateResult<T> {
  options: readonly T[];
  /** Keys that occurred more than once, in first-seen order. */
  duplicates: readonly unknown[];
}

/** Applies a duplicate policy; throws a RangeError for `error` when duplicates exist. Same array when no duplicates. */
export function multiSelectApplyDuplicatePolicy<T>(
  options: readonly T[],
  keyOf: (option: T) => unknown,
  policy: MultiSelectDuplicatePolicy = 'first-wins',
): MultiSelectDuplicateResult<T> {
  const counts = new Map<unknown, number>();
  for (const o of options) {
    const k = keyOf(o);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const duplicates = [...counts].filter(([, n]) => n > 1).map(([k]) => k);
  if (duplicates.length === 0) return { options, duplicates };
  if (policy === 'error')
    throw new RangeError(
      `Duplicate option keys: ${duplicates.map(String).join(', ')}`,
    );
  if (policy === 'keep-all-warn') return { options, duplicates };
  const seen = new Set<unknown>();
  const list = policy === 'last-wins' ? [...options].reverse() : options;
  const kept = list.filter((o) => {
    const k = keyOf(o);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return {
    options: policy === 'last-wins' ? kept.reverse() : kept,
    duplicates,
  };
}

export type MultiSelectOptionsInput =
  | readonly unknown[]
  | Iterable<unknown>
  | ((context: Record<string, unknown>) => Iterable<unknown>);

/** Normalizes arrays, Sets, Maps (value to label), generators and factories to one array. Arrays keep identity. */
export function multiSelectNormalizeOptions(
  input: MultiSelectOptionsInput | null | undefined,
  context: Record<string, unknown> = {},
): readonly unknown[] {
  if (input === null || input === undefined) return [];
  const src = typeof input === 'function' ? input(context) : input;
  if (Array.isArray(src)) return src as readonly unknown[];
  if (src instanceof Map)
    return [...(src as Map<unknown, unknown>)].map(([value, label]) => ({
      value,
      label: String(label),
    }));
  return [...(src as Iterable<unknown>)];
}

/** Merges a page into existing options by key: known keys are updated in place, new ones appended. */
export function multiSelectMergeOptions<T>(
  existing: readonly T[],
  page: readonly T[],
  keyOf: (option: T) => unknown,
): readonly T[] {
  const out = [...existing];
  const at = new Map(out.map((o, i) => [keyOf(o), i] as const));
  for (const o of page) {
    const i = at.get(keyOf(o));
    if (i === undefined) {
      at.set(keyOf(o), out.length);
      out.push(o);
    } else out[i] = o;
  }
  return out;
}

export interface MultiSelectSubscribable {
  subscribe(callback: (options: readonly unknown[]) => void): () => void;
}

/** Unified adapter contract: static, async or reactive sources behind one shape. */
export interface MultiSelectDataSource {
  load?(): readonly unknown[] | Promise<readonly unknown[]>;
  subscribe?: MultiSelectSubscribable['subscribe'];
}

/** Pulls options from a data source: load() first, then live updates through subscribe(). Returns unsubscribe. */
export function multiSelectConnectSource(
  source: MultiSelectDataSource,
  apply: (options: readonly unknown[]) => void,
): () => void {
  let live = true;
  const guarded = (o: readonly unknown[]): void => {
    if (live) apply(o);
  };
  void Promise.resolve(source.load?.()).then((o) => {
    if (o) guarded(o);
  });
  const off = source.subscribe?.(guarded);
  return () => {
    live = false;
    off?.();
  };
}

export interface MultiSelectGroupDef {
  id: string;
  label?: string;
  order?: number;
  disabled?: boolean;
}

/** Orders options by group definition order and reports which are in disabled groups. Same array when no definitions. */
export function multiSelectApplyGroups<T>(
  options: readonly T[],
  groups: readonly MultiSelectGroupDef[],
  groupOf: (option: T) => string | null | undefined,
): { options: readonly T[]; disabled: ReadonlySet<T> } {
  if (groups.length === 0) return { options, disabled: new Set() };
  const rank = new Map(groups.map((g, i) => [g.id, g.order ?? i] as const));
  const disabled = new Set<T>();
  const sorted = options
    .map((o, index) => ({
      o,
      index,
      r: rank.get(groupOf(o) ?? '') ?? Infinity,
    }))
    .sort((a, b) => a.r - b.r || a.index - b.index)
    .map((e) => e.o);
  const off = new Set(groups.filter((g) => g.disabled).map((g) => g.id));
  for (const o of options) if (off.has(groupOf(o) ?? '')) disabled.add(o);
  return { options: sorted, disabled };
}
