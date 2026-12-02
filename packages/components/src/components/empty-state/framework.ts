import { defineWarElement } from '../../base/registration.js';
import { WarEmptyState, type WarEmptyStateBinding } from './war-empty-state.js';

const prefixedElements = new Map<string, CustomElementConstructor>();

/** Registers this version under a host-supplied prefix or in a scoped registry. */
export function registerEmptyState({
  prefix = 'war',
  registry,
}: { prefix?: string; registry?: CustomElementRegistry } = {}): string {
  if (prefix === 'war')
    return defineWarElement('empty-state', WarEmptyState, { prefix, registry });
  let constructor = prefixedElements.get(prefix);
  if (!constructor) {
    constructor = class extends WarEmptyState {};
    const tag = defineWarElement('empty-state', constructor, {
      prefix,
      registry,
    });
    prefixedElements.set(prefix, constructor);
    return tag;
  }
  return defineWarElement('empty-state', constructor, { prefix, registry });
}

export interface WarEmptyStateAdapter<TData, TItem> {
  toModel(data: TData): WarEmptyStateBinding<TItem>;
  fromModel(model: WarEmptyStateBinding<TItem>, previous: TData): TData;
}

/** Adapts a nullable list. A model with absent items keeps the previous list. */
export function emptyStateListAdapter<TItem>(): WarEmptyStateAdapter<
  readonly TItem[] | null,
  TItem
> {
  return {
    toModel: (items) => (items === null ? {} : { items }),
    fromModel: ({ items }, previous) => items ?? previous,
  };
}

/** Adapts nested or legacy data while preserving the host's metadata. */
export function emptyStateDataAdapter<TData, TItem>(
  read: (data: TData) => readonly TItem[] | undefined,
  write: (data: TData, items: readonly TItem[]) => TData,
): WarEmptyStateAdapter<TData, TItem> {
  return {
    toModel(data) {
      const items = read(data);
      return items === undefined ? {} : { items };
    },
    fromModel: ({ items }, previous) =>
      items === undefined ? previous : write(previous, items),
  };
}
