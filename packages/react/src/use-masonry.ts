'use client';

import type { WarMasonry, WarMasonryItemData } from '@warlockcode/warui';
import { useMemo, useRef, type RefObject } from 'react';

export interface UseMasonryResult {
  /** Pass to `<WarMasonry ref={masonry.ref} />`. */
  readonly ref: RefObject<HTMLElement | null>;
  /** The element, or `null` before mount and after unmount. */
  readonly element: () => WarMasonry | null;
  layout(): void;
  invalidate(): void;
  appendItems(items: WarMasonryItemData[]): void;
  prependItems(items: WarMasonryItemData[]): void;
  removeItem(key: string | number): void;
  updateItem(key: string | number, patch: Partial<WarMasonryItemData>): void;
  reorder(from: number, to: number): boolean;
  getItemGeometry: WarMasonry['getItemGeometry'];
  getColumnHeights(): number[];
}

/**
 * Imperative access to a `<WarMasonry>`. The returned object is stable across
 * renders, so it is safe in effect dependencies and in Strict Mode; calls made
 * while the element is not mounted do nothing.
 */
export function useMasonry(): UseMasonryResult {
  const ref = useRef<HTMLElement | null>(null);
  return useMemo(() => {
    const element = () => ref.current as WarMasonry | null;
    return {
      ref,
      element,
      layout: () => element()?.layout(),
      invalidate: () => element()?.invalidate(),
      appendItems: (items) => element()?.appendItems(items),
      prependItems: (items) => element()?.prependItems(items),
      removeItem: (key) => element()?.removeItem(key),
      updateItem: (key, patch) => element()?.updateItem(key, patch),
      reorder: (from, to) => element()?.reorder(from, to) ?? false,
      getItemGeometry: (key) => element()?.getItemGeometry(key),
      getColumnHeights: () => element()?.getColumnHeights() ?? [],
    } satisfies UseMasonryResult;
  }, []);
}
