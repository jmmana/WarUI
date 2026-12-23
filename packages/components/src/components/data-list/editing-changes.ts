import { readPath, writePath } from './editing-validation.js';

// ------------------------------------------------------------- dirty / diff

export interface WarDataListChangeSet<T = unknown> {
  added: { key: string | number; item: T; index: number }[];
  updated: { key: string | number; item: T; original: T; fields: string[] }[];
  removed: { key: string | number; item: T }[];
  moved: { key: string | number; from: number; to: number }[];
}


function changedFields(a: unknown, b: unknown): string[] {
  const left = (a ?? {}) as Record<string, unknown>;
  const right = (b ?? {}) as Record<string, unknown>;
  const names = new Set([...Object.keys(left), ...Object.keys(right)]);
  return [...names].filter(
    (name) => JSON.stringify(left[name]) !== JSON.stringify(right[name]),
  );
}


export function diffItems<T>(
  original: readonly T[],
  current: readonly T[],
  getKey: (item: T, index: number) => string | number,
): WarDataListChangeSet<T> {
  const before = new Map(
    original.map((item, i) => [getKey(item, i), { item, index: i }]),
  );
  const set: WarDataListChangeSet<T> = {
    added: [],
    updated: [],
    removed: [],
    moved: [],
  };
  const seen = new Set<string | number>();
  const survivors: (string | number)[] = [];
  current.forEach((item, index) => {
    const key = getKey(item, index);
    seen.add(key);
    const old = before.get(key);
    if (!old) {
      set.added.push({ key, item, index });
      return;
    }
    survivors.push(key);
    const fields = changedFields(old.item, item);
    if (fields.length)
      set.updated.push({ key, item, original: old.item, fields });
  });
  for (const [key, old] of before)
    if (!seen.has(key)) set.removed.push({ key, item: old.item });
  const baseline = original
    .map((item, i) => getKey(item, i))
    .filter((key) => seen.has(key));
  survivors.forEach((key, to) => {
    const from = baseline.indexOf(key);
    if (from !== to) set.moved.push({ key, from, to });
  });
  return set;
}


export function isDirtySet(set: WarDataListChangeSet): boolean {
  return !!(
    set.added.length ||
    set.updated.length ||
    set.removed.length ||
    set.moved.length
  );
}


// ---------------------------------------------------------------- conflicts

export interface WarDataListConflict<T = unknown> {
  key: string | number;
  local: T;
  server: T;
  localVersion: unknown;
  serverVersion: unknown;
}


export function detectConflict<T>(
  key: string | number,
  local: T,
  server: T,
  versionField: string,
): WarDataListConflict<T> | undefined {
  const localVersion = readPath(local, versionField);
  const serverVersion = readPath(server, versionField);
  if (serverVersion === undefined || localVersion === serverVersion)
    return undefined;
  return { key, local, server, localVersion, serverVersion };
}


export type WarDataListConflictResolution =
  'keep-local' | 'keep-server' | 'merge';


export function resolveConflict<T>(
  conflict: WarDataListConflict<T>,
  resolution: 'keep-local' | 'keep-server' | 'merge' | T,
  versionField: string,
): T {
  if (resolution === 'keep-server') return conflict.server;
  if (resolution === 'keep-local')
    return writePath(conflict.local, versionField, conflict.serverVersion);
  if (resolution === 'merge') {
    const merged = { ...(conflict.server as Record<string, unknown>) };
    for (const field of changedFields(conflict.local, conflict.server))
      if (field !== versionField)
        merged[field] = (conflict.local as Record<string, unknown>)[field];
    merged[versionField] = conflict.serverVersion;
    return merged as T;
  }
  return resolution;
}
