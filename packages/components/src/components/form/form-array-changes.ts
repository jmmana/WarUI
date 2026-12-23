/** `getArrayChanges()` and matching items by their `idKey`. */
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { createFormCopy } from './form-data.js';
import { createItemKey, getListKeys } from './form-list-keys.js';
import type { WarFormArrayChanges } from './form-option-types.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';

const getList = (source: unknown, path: string): unknown[] => {
  const value = getFormPathValue(source, path);
  return Array.isArray(value) ? value : [];
};

/** The ids of the items, or undefined when one is missing or repeated. */
function getIds(list: unknown[], idKey: string): unknown[] | undefined {
  const ids = list.map(
    (item) => (item as Record<string, unknown> | null | undefined)?.[idKey],
  );
  const isUsable = ids.every((id) => id !== undefined && id !== null);
  return isUsable && new Set(ids).size === ids.length ? ids : undefined;
}

/** Makes the key of each item follow its id, however the list was written. */
export function alignListKeys(
  form: FormController,
  idKeys: ReadonlyMap<string, string>,
): void {
  const { lists, current, initial } = form.values;
  for (const [path, idKey] of idKeys) {
    const now = getIds(getList(current, path), idKey);
    const start = getIds(getList(initial, path), idKey);
    if (!now || !start) continue;
    const keys = getListKeys(lists, path, current, initial);
    const known = new Map<unknown, string>();
    start.forEach((id, index) => known.set(id, keys.start[index]!));
    keys.now = now.map((id) => {
      const key = known.get(id) ?? createItemKey();
      known.set(id, key);
      return key;
    });
  }
}

/** Where each item was at the start; -1 for a new one. */
function getOrigins(
  form: FormController,
  path: string,
  length: number,
  idKey: string | undefined,
): number[] {
  const { values } = form;
  const byIndex = Array.from({ length }, (_, index) =>
    index < getList(values.initial, path).length ? index : -1,
  );
  if (values.host?.arrayDirtyMode === 'index') return byIndex;
  if (idKey !== undefined) {
    const now = getIds(getList(values.current, path), idKey);
    const start = getIds(getList(values.initial, path), idKey);
    if (now && start) return now.map((id) => start.indexOf(id));
    devWarn(
      'war-form',
      `"${path}" has items without a unique "${idKey}": matched by index.`,
    );
    return byIndex;
  }
  const keys = values.lists.get(path);
  return keys ? keys.now.map((key) => keys.start.indexOf(key)) : byIndex;
}

/** The longest run that kept its order; what is outside it has moved. */
function getSettled(origins: readonly number[]): Set<number> {
  const runs: number[][] = [];
  for (const origin of origins) {
    if (origin < 0) continue;
    let best: number[] = [];
    for (const run of runs)
      if (run.at(-1)! < origin && run.length > best.length) best = run;
    runs.push([...best, origin]);
  }
  return new Set(
    runs.reduce(
      (longest, run) => (run.length > longest.length ? run : longest),
      [],
    ),
  );
}

/** Items added, removed, moved and modified since the start. */
export function getArrayChanges(
  form: FormController,
  name: string,
  idKey: string | undefined,
): WarFormArrayChanges {
  const changes: WarFormArrayChanges = {
    added: [],
    removed: [],
    moved: [],
    modified: [],
  };
  const path = parseCanonicalPath(name);
  if (!path) return changes;
  const now = createFormCopy(getList(form.values.current, path));
  const start = createFormCopy(getList(form.values.initial, path));
  const origins = getOrigins(form, path, now.length, idKey);
  const settled = getSettled(origins);
  now.forEach((value, index) => {
    const from = origins[index]!;
    if (from < 0) return void changes.added.push({ index, value });
    if (!settled.has(from)) changes.moved.push({ from, to: index, value });
    if (!form.values.isSame(value, start[from], `${path}[${index}]`))
      changes.modified.push({ index, from, value });
  });
  const taken = new Set(origins);
  start.forEach((value, index) => {
    if (!taken.has(index)) changes.removed.push({ index, value });
  });
  return changes;
}
