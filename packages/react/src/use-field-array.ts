'use client';

import { useCallback, useRef, useSyncExternalStore } from 'react';
import type { WarFormArray, WarFormArrayItem } from '@warlockcode/warui';
import type { WarFormRef } from './use-form-selector.js';

const NONE: readonly WarFormArrayItem[] = [];
const getServerItems = () => NONE;

export type UseFieldArrayResult = Omit<WarFormArray, 'items'> & {
  /** The rows, each with a key that follows it when rows move. */
  fields: readonly WarFormArrayItem[];
};

/** A list of a form, rendered again when the list changes. */
export function useFieldArray(
  ref: WarFormRef,
  path: string,
): UseFieldArrayResult {
  // Kept with its path: another list must not show these rows.
  const rows = useRef({ path, items: NONE });
  const subscribe = useCallback(
    (handleChange: () => void) => {
      const form = ref.current;
      if (!form) return () => {};
      let isStopped = false;
      const keep = () => {
        rows.current = { path, items: form.fieldArray(path).items };
        handleChange();
      };
      const stop = form.subscribeField(path, keep, { slices: ['value'] });
      void form.getState().then(() => {
        if (!isStopped) keep();
      });
      return () => {
        isStopped = true;
        stop();
      };
    },
    [ref, path],
  );
  const fields = useSyncExternalStore(
    subscribe,
    () => (rows.current.path === path ? rows.current.items : NONE),
    getServerItems,
  );
  const run =
    <Name extends Exclude<keyof WarFormArray, 'items'>>(name: Name) =>
    (...args: Parameters<WarFormArray[Name]>): Promise<void> => {
      const list = ref.current?.fieldArray(path);
      const operation = list?.[name] as
        ((...values: unknown[]) => Promise<void>) | undefined;
      return operation?.(...args) ?? Promise.resolve();
    };
  return {
    fields,
    append: run('append'),
    prepend: run('prepend'),
    insert: run('insert'),
    remove: run('remove'),
    move: run('move'),
    swap: run('swap'),
  };
}
