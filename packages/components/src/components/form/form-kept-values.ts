/** What `reset(values, { keepDirtyValues })` carries over: edited fields and edited lists. */
import type { FormController } from './form-controller.js';
import { createFormCopy, isSameFormData } from './form-data.js';
import { createItemKey } from './form-list-keys.js';
import { getFormPathValue, setFormPathValue } from './form-path.js';

interface KeptList {
  path: string;
  rows: unknown[];
  keys: string[];
}

const getRows = (source: unknown, path: string): unknown[] => {
  const value = getFormPathValue(source, path);
  return Array.isArray(value) ? createFormCopy(value) : [];
};

/** The lists the user added rows to, removed rows from or reordered. */
function getEditedLists(form: FormController): KeptList[] {
  const { lists, current } = form.values;
  return [...lists]
    .filter(([, keys]) => keys.now.join() !== keys.start.join())
    .map(([path, keys]) => ({ path, rows: getRows(current, path), keys: [...keys.now] }));
}

/** Which row of the new start each row the user has stands for: same content, else same key. */
function getStartKeys(list: KeptList, start: unknown[], oldStart: readonly string[]): string[] {
  const free = new Set(list.rows.keys());
  const found = start.map((item) => {
    const index = [...free].find((at) => isSameFormData(list.rows[at], item));
    if (index === undefined) return undefined;
    free.delete(index);
    return list.keys[index];
  });
  return found.map((key, at) => {
    if (key !== undefined) return key;
    const isSameRow = free.has(at) && oldStart.includes(list.keys[at]!);
    return isSameRow ? list.keys[at]! : createItemKey();
  });
}

/**
 * Takes what the user edited, before the form starts over, and returns how to
 * put it back: an edited field keeps its value, and a list whose rows changed
 * stays as the user has it, so no row added or removed is lost.
 */
export function createKeptValues(form: FormController): () => void {
  const { values } = form;
  const edited = getEditedLists(form);
  const oldStarts = edited.map(({ path }) => [...values.lists.get(path)!.start]);
  const isInEdited = (path: string) => edited.some((list) => path.startsWith(`${list.path}[`));
  const fields = [...values.defaults.keys()]
    .filter((path) => !isInEdited(path) && values.isFieldDirty(path))
    .map((path) => [path, getFormPathValue(values.current, path)] as const);
  return () => {
    for (const [path, value] of fields) values.set(path, value);
    edited.forEach((list, at) => {
      const start = getStartKeys(list, getRows(values.initial, list.path), oldStarts[at]!);
      setFormPathValue(values.current, list.path, list.rows);
      values.lists.set(list.path, { now: list.keys, start });
    });
  };
}
