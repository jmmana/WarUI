'use client';

import { useCallback, useRef, useSyncExternalStore } from 'react';
import type { RefObject } from 'react';
import type { WarForm, WarFormModelState } from '@warlockcode/warui';

export type WarFormRef = RefObject<WarForm | null>;
type Selection<T> = {
  state: WarFormModelState;
  select: (state: WarFormModelState) => T;
  slice: T;
};

const getServerSlice = () => undefined;

/**
 * One slice of a form's state. The component renders again only when
 * `isSame` says the slice changed; undefined until the form is ready.
 */
export function useFormSelector<T>(
  ref: WarFormRef,
  select: (state: WarFormModelState) => T,
  isSame: (first: T, second: T) => boolean = Object.is,
): T | undefined {
  const state = useRef<WarFormModelState>(undefined);
  const selection = useRef<Selection<T>>(undefined);

  const subscribe = useCallback(
    (onChange: () => void) => {
      const form = ref.current;
      if (!form) return () => {};
      let isStopped = false;
      const keep = (next: WarFormModelState) => {
        state.current = next;
        onChange();
      };
      const stop = form.subscribe(keep);
      // The first state comes with the form code.
      void form.getState().then(() => {
        if (!isStopped) keep(form.formState);
      });
      return () => {
        isStopped = true;
        stop();
      };
    },
    [ref],
  );

  const getSlice = () => {
    const now = state.current;
    const last = selection.current;
    if (!now) return undefined;
    if (last && last.state === now && last.select === select) return last.slice;
    let slice = last?.slice as T;
    try {
      const found = select(now);
      if (!last || !isSame(last.slice, found)) slice = found;
    } catch (error) {
      console.error(error);
    }
    selection.current = { state: now, select, slice };
    return slice;
  };

  return useSyncExternalStore(subscribe, getSlice, getServerSlice);
}
