'use client';

import { useCallback, useSyncExternalStore, type RefObject } from 'react';
import type { WarAppBar, WarAppBarState } from '@warlockcode/warui';

export type WarAppBarRef = RefObject<WarAppBar | null>;
const EMPTY: Readonly<WarAppBarState> = Object.freeze({
  scrolled: false,
  hidden: false,
  narrow: false,
  drawerOpen: false,
  searchOpen: false,
  active: '',
  selection: 0,
});
const serverSnapshot = () => EMPTY;

/** Put the hook in the consuming child to isolate updates from its parent shell. */
export function useAppBar(ref: WarAppBarRef) {
  const subscribe = useCallback(
    (listener: () => void) => ref.current?.subscribe(listener) ?? (() => {}),
    [ref],
  );
  const snapshot = useCallback(
    () => ref.current?.getSnapshot() ?? EMPTY,
    [ref],
  );
  const state = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return {
    ...state,
    isScrolled: state.scrolled,
    expandSearch: useCallback(() => ref.current?.expandSearch(), [ref]),
    collapseSearch: useCallback(() => ref.current?.collapseSearch(), [ref]),
    closeAllMenus: useCallback(() => ref.current?.closeAllMenus(), [ref]),
    openMobileDrawer: useCallback(() => ref.current?.openMobileDrawer(), [ref]),
  };
}
