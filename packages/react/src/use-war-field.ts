'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import type {
  WarForm,
  WarFormFieldSlice,
  WarFormFieldSubscription,
} from '@warlockcode/warui';
import {
  createFieldBinding,
  type WarFieldOptions,
  type WarFieldRender,
} from '@warlockcode/warui/components/form/field-controller';
import type { WarFormRef } from './use-form-selector.js';

const getServerState = () => undefined;

/**
 * The value and state of one field. The component renders again only when one
 * of `slices` changes (all by default); undefined before the form is there.
 */
export function useFieldState(
  ref: WarFormRef,
  path: string,
  slices?: readonly WarFormFieldSlice[],
): WarFormFieldSubscription | undefined {
  // Kept with its path: another path must not show what this one held.
  const state = useRef<{ path: string; field: WarFormFieldSubscription }>(
    undefined,
  );
  const key = slices?.join();
  const subscribe = useCallback(
    (handleChange: () => void) => {
      const form = ref.current;
      if (!form) return () => {};
      const keep = (next: WarFormFieldSubscription) => {
        state.current = { path, field: next };
        handleChange();
      };
      const options = key
        ? { slices: key.split(',') as WarFormFieldSlice[] }
        : {};
      const stop = form.subscribeField(path, keep, options);
      let isStopped = false;
      // The first state comes with the form code.
      void form.getState().then(() => {
        if (!isStopped) keep(form.getFieldState(path));
      });
      return () => {
        isStopped = true;
        stop();
      };
    },
    [ref, path, key],
  );
  return useSyncExternalStore(
    subscribe,
    () => (state.current?.path === path ? state.current.field : undefined),
    getServerState,
  );
}

/** The value of one field, rendering again only when it changes. */
export function useFieldValue(ref: WarFormRef, path: string): unknown {
  return useFieldState(ref, path, ['value'])?.value;
}

/** Binds a custom component to a path: its `field` props and `fieldState`. */
export function useWarField(
  ref: WarFormRef,
  path: string,
  options?: WarFieldOptions,
): WarFieldRender | undefined {
  const drawn = useRef<WarFieldRender>(undefined);
  // The binding reads this object, so later options reach it.
  const live = useRef<WarFieldOptions>({ ...options });
  const redraw = useRef<() => void>(undefined);
  const { disabled, readOnly } = options ?? {};
  // Before the store subscribes, so a new binding starts with these.
  useEffect(() => {
    Object.assign(live.current, { disabled, readOnly });
    redraw.current?.();
  }, [disabled, readOnly]);
  const subscribe = useCallback(
    (handleChange: () => void) => {
      const form: WarForm | null = ref.current;
      if (!form) return () => {};
      const binding = createFieldBinding(
        form,
        path,
        () => {
          drawn.current = binding.get();
          handleChange();
        },
        live.current,
      );
      redraw.current = () => {
        drawn.current = binding.get();
        handleChange();
      };
      redraw.current();
      return () => {
        binding.destroy();
        redraw.current = undefined;
      };
    },
    [ref, path],
  );
  return useSyncExternalStore(
    subscribe,
    () => (drawn.current?.field.name === path ? drawn.current : undefined),
    getServerState,
  );
}
