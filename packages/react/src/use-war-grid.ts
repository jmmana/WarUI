'use client';

import {
  useCallback,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type RefCallback,
} from 'react';
import {
  createGridAdapter,
  type GridAdapter,
  type GridAdapterProps,
  type GridAdapterView,
} from '@warlockcode/warui-core';

export interface UseWarGridResult<TRow extends object> {
  /** Attach to the element that hosts the grid: `<div ref={grid.ref} />`. */
  readonly ref: RefCallback<HTMLElement>;
  /** The shared kernel; `adapter.getApi()` returns the headless core. */
  readonly adapter: GridAdapter<TRow>;
  /** Snapshot of what the grid shows, for React rendering around the grid. */
  readonly view: GridAdapterView;
}

/**
 * Thin React binding (GRID-A01-F27). Props go to the shared adapter, which
 * diffs them into minimal core updates; this hook holds no grid logic.
 * StrictMode double mounts reuse one core because disposal is deferred.
 */
export function useWarGrid<TRow extends object>(
  props: GridAdapterProps<TRow>,
): UseWarGridResult<TRow> {
  // The adapter creates no core until it is attached, so a discarded
  // StrictMode initializer allocates nothing.
  const [adapter] = useState(() => createGridAdapter(props));
  useLayoutEffect(() => {
    adapter.update(props);
  });
  const ref = useCallback(
    (node: HTMLElement | null) => {
      if (node) void adapter.attach(node);
      else adapter.detach();
    },
    [adapter],
  );
  const view = useSyncExternalStore(
    adapter.subscribe,
    adapter.getView,
    adapter.getView,
  );
  return { ref, adapter, view };
}
