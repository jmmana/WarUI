/** Stable keys of the list items of a form, so state follows an item when it moves. */
import {
  formatFormPath,
  getFormPathValue,
  parseFormPath,
} from './form-path.js';

/** The keys of one list: as it is now and as it started. */
export interface FormListKeys {
  now: string[];
  start: string[];
}

export type FormLists = Map<string, FormListKeys>;

let count = 0;

/** A key no other item has had. */
export const createItemKey = (): string => `item-${++count}`;

const getList = (source: unknown, path: string): readonly unknown[] => {
  const value = getFormPathValue(source, path);
  return Array.isArray(value) ? value : [];
};

/** The keys of a list, created or resized to match the values it has now. */
export function getListKeys(
  lists: FormLists,
  path: string,
  current: unknown,
  initial: unknown,
): FormListKeys {
  const length = getList(current, path).length;
  let keys = lists.get(path);
  if (!keys) {
    const start = getList(initial, path).map(createItemKey);
    lists.set(path, (keys = { now: start.slice(), start }));
  }
  while (keys.now.length < length) keys.now.push(createItemKey());
  keys.now.length = length;
  return keys;
}

/** New keys for every tracked list, after the form starts over. */
export function updateListKeys(lists: FormLists, initial: unknown): void {
  for (const [path, keys] of lists) {
    keys.start = getList(initial, path).map(createItemKey);
    keys.now = keys.start.slice();
  }
}

/** Where the item of a path started; undefined when it was added later. */
export function getStartPath(
  lists: FormLists,
  path: string,
): string | undefined {
  if (!lists.size) return path;
  const now: string[] = [];
  const start: string[] = [];
  for (const segment of parseFormPath(path) ?? []) {
    const keys = lists.get(formatFormPath(now));
    const index = keys
      ? keys.start.indexOf(keys.now[Number(segment)] ?? '')
      : undefined;
    if (index === -1) return undefined;
    start.push(index === undefined ? segment : String(index));
    now.push(segment);
  }
  return formatFormPath(start);
}

/** True for a field of an item that its list no longer has. */
export function isRemovedItem(lists: FormLists, path: string): boolean {
  for (const [list, keys] of lists) {
    if (!path.startsWith(`${list}[`)) continue;
    if (Number.parseInt(path.slice(list.length + 1), 10) >= keys.now.length)
      return true;
  }
  return false;
}
