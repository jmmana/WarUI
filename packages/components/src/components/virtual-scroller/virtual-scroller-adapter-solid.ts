import type { WarVirtualizerItem, WarRangeChangeDetail, WarVirtualizerOptions } from './virtual-scroller-core.js';
import { type WarVirtualScrollerBinding, createWarVirtualScrollerBinding } from './virtual-scroller-adapter-binding.js';

// ---------------------------------------------------------------- Solid

export interface WarSolidOwner {
  onCleanup(fn: () => void): void;
}

export interface WarVirtualScrollerSolidApi<T> {
  binding: WarVirtualScrollerBinding<T>;
  /** Accessors, never plain values. */
  virtualItems: () => WarVirtualizerItem<T>[];
  totalSize: () => number;
  range: () => WarRangeChangeDetail;
  /** Returns the same row object while its key stays in range. */
  row<R>(
    item: WarVirtualizerItem<T>,
    create: (item: WarVirtualizerItem<T>) => R,
  ): R;
  /** How many rows were created, the render counter of the demo. */
  rowsCreated(): number;
  warnings: string[];
}

/** Builds the Solid primitive. Without an owner it warns and does not clean up. */
export function createWarSolidAdapter<T = unknown>(
  options: Omit<WarVirtualizerOptions<T>, 'getScrollElement'>,
  owner?: WarSolidOwner | null,
): WarVirtualScrollerSolidApi<T> {
  const binding = createWarVirtualScrollerBinding<T>(options);
  const warnings: string[] = [];
  const rows = new Map<unknown, unknown>();
  let created = 0;
  if (owner) {
    owner.onCleanup(() => {
      binding.detach();
      rows.clear();
    });
  } else {
    warnings.push(
      'createWarVirtualizer ran without an owner; call destroy yourself.',
    );
  }
  return {
    binding,
    virtualItems: () => binding.getSnapshot().items,
    totalSize: () => binding.getSnapshot().totalSize,
    range: () => binding.getSnapshot().range,
    row(item, create) {
      if (rows.has(item.key)) return rows.get(item.key) as never;
      created++;
      const made = create(item);
      rows.set(item.key, made);
      return made;
    },
    rowsCreated: () => created,
    warnings,
  };
}
