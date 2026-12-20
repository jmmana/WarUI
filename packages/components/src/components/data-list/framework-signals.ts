import type { WarDataListFramework } from './framework-instance.js';

export interface WarDataListSignal<T> {
  (): T;
  set(value: T): void;
  subscribe(listener: (value: T) => void): () => void;
}


/** Tiny signal used by the Angular/Solid recipes (F07, F09). */
export function createSignal<T>(initial: T): WarDataListSignal<T> {
  let value = initial;
  const listeners = new Set<(value: T) => void>();
  const read = (() => value) as WarDataListSignal<T>;
  read.set = (next) => {
    if (Object.is(next, value)) return;
    value = next;
    for (const listener of [...listeners]) listener(next);
  };
  read.subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return read;
}


export function createComputed<T>(
  sources: readonly WarDataListSignal<unknown>[],
  compute: () => T,
): WarDataListSignal<T> {
  const out = createSignal(compute());
  for (const source of sources) source.subscribe(() => out.set(compute()));
  return out;
}


/** Keys whose rows changed between two item arrays: drives row-level updates (F09). */
export function changedKeys(
  before: readonly Record<string, unknown>[],
  after: readonly Record<string, unknown>[],
  key = 'id',
): unknown[] {
  const old = new Map(before.map((item) => [item[key], item]));
  const changed: unknown[] = [];
  for (const item of after)
    if (old.get(item[key]) !== item) changed.push(item[key]);
  return changed;
}


export interface WarDataListItemContext<T = unknown> {
  item: T;
  index: number;
  selected: boolean;
  active: boolean;
}


/** One context shape for every framework template mechanism (F10). */
export function itemContext<T>(
  item: T,
  index: number,
  selection: readonly unknown[],
  activeIndex: number,
  key: (item: T) => unknown,
): WarDataListItemContext<T> {
  return {
    item,
    index,
    selected: selection.includes(key(item)),
    active: index === activeIndex,
  };
}


export const WAR_DATA_LIST_TEMPLATE_SYNTAX: Record<
  WarDataListFramework,
  string
> = {
  element: '<template slot="item">',
  react: 'renderItem={(ctx) => ...}',
  vue: '<template #item="ctx">',
  angular: '<ng-template warDataListItem let-ctx>',
  svelte: '{#snippet item(ctx)}',
  solid: '{(ctx) => ...}',
};
