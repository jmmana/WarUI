/** Pure policy helpers behind the baseline WarSelect behaviours. */

export type SelectModeWarning =
  'controlled-to-uncontrolled' | 'uncontrolled-to-controlled';


/** Describes a controlled/uncontrolled switch, or `undefined` when none happened. */
export function selectModeSwitchWarning(
  previous: unknown,
  next: unknown,
): SelectModeWarning | undefined {
  if (previous === undefined && next !== undefined)
    return 'uncontrolled-to-controlled';
  if (previous !== undefined && next === undefined)
    return 'controlled-to-uncontrolled';
  return undefined;
}


/** Inclusion/exclusion selection that never lists every item. */
export interface SelectBulk {
  mode: 'include' | 'exclude';
  ids: Set<string>;
}


export const selectBulkNone = (): SelectBulk => ({
  mode: 'include',
  ids: new Set(),
});

export const selectBulkAll = (): SelectBulk => ({
  mode: 'exclude',
  ids: new Set(),
});


export function selectBulkToggle(state: SelectBulk, id: string): SelectBulk {
  const ids = new Set(state.ids);
  if (!ids.delete(id)) ids.add(id);
  return { mode: state.mode, ids };
}


export const selectBulkHas = (state: SelectBulk, id: string): boolean =>
  state.ids.has(id) === (state.mode === 'include');


export const selectBulkCount = (state: SelectBulk, total: number): number =>
  state.mode === 'include' ? state.ids.size : total - state.ids.size;


/** Groups selected labels by group: caption keeps them, collapsed shows counts. */
export function selectGroupTags(
  items: readonly { label: string; group: string }[],
  mode: 'none' | 'caption' | 'collapsed',
): string[] {
  if (mode === 'none') return items.map((item) => item.label);
  const groups = new Map<string, string[]>();
  for (const item of items)
    groups.set(item.group, [...(groups.get(item.group) ?? []), item.label]);
  return [...groups].map(([group, labels]) =>
    mode === 'collapsed'
      ? `${group}: ${labels.length}`
      : `${group}: ${labels.join(', ')}`,
  );
}


/** Builds the value index in chunks so the first rows are ready early. */
export function selectLazyIndex<T>(
  items: readonly T[],
  key: (item: T) => string,
  chunk = 1000,
) {
  const index = new Map<string, number>();
  let built = 0;
  const step = () => {
    const end = Math.min(items.length, built + chunk);
    for (; built < end; built += 1) index.set(key(items[built] as T), built);
    return built >= items.length;
  };
  return {
    step,
    index,
    get built() {
      return built;
    },
    find(value: string) {
      while (!index.has(value) && !step());
      return index.get(value);
    },
  };
}


/** Precomputed lowercase search keys, then a plain scan. */
export function selectSearchKeys(labels: readonly string[]): string[] {
  return labels.map((label) =>
    label.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(),
  );
}


export function selectFilterKeys(
  keys: readonly string[],
  query: string,
): number[] {
  const needle = selectSearchKeys([query])[0] ?? '';
  const hits: number[] = [];
  keys.forEach((key, i) => {
    if (key.includes(needle)) hits.push(i);
  });
  return hits;
}


export interface SelectGroupNode<T> {
  group: string;
  children: SelectGroupNode<T>[];
  items: T[];
}


/** Builds nested groups from several accessors. */
export function selectNestGroups<T>(
  items: readonly T[],
  accessors: readonly ((item: T) => string)[],
): SelectGroupNode<T>[] {
  const roots: SelectGroupNode<T>[] = [];
  for (const item of items) {
    let level = roots;
    let node: SelectGroupNode<T> | undefined;
    for (const accessor of accessors) {
      const name = accessor(item);
      node = level.find((entry) => entry.group === name);
      if (!node) {
        node = { group: name, children: [], items: [] };
        level.push(node);
      }
      level = node.children;
    }
    node?.items.push(item);
  }
  return roots;
}
