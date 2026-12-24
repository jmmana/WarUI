/** `fieldArray()`: adds, removes and reorders list items, keeping each item's state. */
import { getRowKeys, isRuledList } from './form-array-rules.js';
import type { FormController } from './form-controller.js';
import { setFocus } from './form-focus.js';
import {
  createItemKey,
  getListKeys,
  type FormListKeys,
} from './form-list-keys.js';
import {
  getFormPathValue,
  parseCanonicalPath,
  setFormPathValue,
} from './form-path.js';
import type { WarFormArrayItem } from './form-types.js';

/** An item while a list is edited: its value and its key. */
export interface FormArrayEntry {
  key: string;
  value: unknown;
}

/** Changes a list in place; false when the operation does not apply. */
export type FormArrayEdit = (list: FormArrayEntry[]) => boolean;

const isInside = (list: readonly unknown[], index: number): boolean =>
  Number.isInteger(index) && index >= 0 && index < list.length;

const setInsertedItem = (
  list: FormArrayEntry[],
  index: number,
  value: unknown,
): boolean => {
  if (!Number.isInteger(index) || index < 0 || index > list.length)
    return false;
  list.splice(index, 0, { key: createItemKey(), value });
  return true;
};

export const ARRAY_EDITS = {
  append: (value: unknown) => (list: FormArrayEntry[]) =>
    setInsertedItem(list, list.length, value),
  prepend: (value: unknown) => (list: FormArrayEntry[]) =>
    setInsertedItem(list, 0, value),
  insert: (index: number, value: unknown) => (list: FormArrayEntry[]) =>
    setInsertedItem(list, index, value),
  remove: (index: number) => (list: FormArrayEntry[]) =>
    isInside(list, index) && list.splice(index, 1).length > 0,
  move: (from: number, to: number) => (list: FormArrayEntry[]) => {
    if (!isInside(list, from) || !isInside(list, to) || from === to)
      return false;
    list.splice(to, 0, ...list.splice(from, 1));
    return true;
  },
  swap: (first: number, second: number) => (list: FormArrayEntry[]) => {
    if (!isInside(list, first) || !isInside(list, second) || first === second)
      return false;
    [list[first], list[second]] = [list[second]!, list[first]!];
    return true;
  },
} satisfies Record<string, (...args: never[]) => FormArrayEdit>;

function getKeys(form: FormController, path: string): FormListKeys {
  const { lists, current, initial } = form.values;
  return getListKeys(lists, path, current, initial);
}

/** The items of a list, with their keys. */
export function getArrayItems(
  form: FormController,
  name: string,
): WarFormArrayItem[] {
  const path = parseCanonicalPath(name);
  if (!path) return [];
  const list = getFormPathValue(form.getValues(), path);
  return getKeys(form, path).now.map((key, index) => ({
    key,
    index,
    path: `${path}[${index}]`,
    value: (list as unknown[])[index],
  }));
}

/** Where a path below the list goes; undefined when its item left. */
function getMovedPath(
  list: string,
  before: readonly string[],
  after: readonly string[],
): (path: string) => string | undefined {
  return (path) => {
    if (!path.startsWith(`${list}[`)) return path;
    const end = path.indexOf(']', list.length);
    const index = after.indexOf(
      before[Number(path.slice(list.length + 1, end))] ?? '',
    );
    return index < 0 ? undefined : `${list}[${index}]${path.slice(end + 1)}`;
  };
}

/** Moves touched flags, messages and nested keys along with their items. */
function updateMovedState(
  form: FormController,
  getPath: (path: string) => string | undefined,
): void {
  const { touched, lists, defaults } = form.values;
  const paths = [...touched].map(getPath);
  touched.clear();
  for (const path of paths) if (path !== undefined) touched.add(path);
  for (const map of [lists, defaults] as Map<string, unknown>[]) {
    const entries = [...map];
    map.clear();
    for (const [path, value] of entries) {
      const next = getPath(path);
      if (next !== undefined) map.set(next, value);
    }
  }
  // A move stops every check: those under way start again where they went.
  const waiting = form.checks.remote
    .getPaths()
    .filter((path) => form.checks.remote.isPending(path))
    .map(getPath)
    .filter((path): path is string => path !== undefined);
  form.checks.move(getPath);
  if (waiting.length)
    queueMicrotask(() => void form.checks.run(new Set(waiting)));
}

/** Runs one operation on a list: one change notification, or none. */
export function updateArray(
  form: FormController,
  name: string,
  edit: FormArrayEdit,
): void {
  const path = parseCanonicalPath(name);
  if (!path) return;
  const keys = getKeys(form, path);
  const values = (getFormPathValue(form.values.current, path) ??
    []) as unknown[];
  const list = keys.now.map((key, index) => ({ key, value: values[index] }));
  if (!edit(list)) return;
  const before = keys.now;
  const after = list.map((entry) => entry.key);
  const getPath = getMovedPath(path, before, after);
  const restoreFocus = syncRowFocus(form, path, getPath);
  updateMovedState(form, getPath);
  form.values.lists.set(path, { start: keys.start, now: after });
  setFormPathValue(
    form.values.current,
    path,
    list.map((entry) => entry.value),
  );
  form.forgetFields();
  form.writes.commit([path]);
  restoreFocus();
  if (isRuledList(form, path))
    form.polite.announce(form.text('formRowCount', { count: after.length }));
}

/** A focused input of a row that moved: focus goes with the row. */
function syncRowFocus(
  form: FormController,
  list: string,
  getPath: (path: string) => string | undefined,
): () => void {
  const activeElement = form.host.ownerDocument?.activeElement;
  const group = form.groups.find(
    (other) =>
      other.path.startsWith(`${list}[`) &&
      other.elements.includes(activeElement as never),
  );
  const next = group && getPath(group.path);
  if (!next || next === group.path) return () => {};
  return () => void setFocus(form, next);
}

/** What `fieldArray()` uses of one form. */
export function createArrayApi(form: FormController) {
  return {
    edits: ARRAY_EDITS,
    getItems: (path: string) => getArrayItems(form, path),
    update: (path: string, edit: FormArrayEdit) =>
      updateArray(form, path, edit),
  };
}

/**
 * Writes one value, as `values.set`. A list with an `itemKey` set as a whole
 * moves the state of each row along with it.
 */
export function setRowValue(
  form: FormController,
  path: string,
  value: unknown,
): boolean {
  const itemKey = form.values.getRule(path)?.itemKey;
  if (!itemKey) return form.values.set(path, value);
  const before = getRowKeys(form.values.current, path, itemKey);
  const isChanged = form.values.set(path, value);
  const after = getRowKeys(form.values.current, path, itemKey);
  if (isChanged && before && after)
    updateMovedState(form, getMovedPath(path, before, after));
  return isChanged;
}
