import type { Rec } from './tree-model-types.js';

export const read = (row: unknown, path: string): unknown => {
  if (row === null || typeof row !== 'object') return undefined;
  const direct = (row as Rec)[path];
  if (direct !== undefined || !path.includes('.')) return direct;
  let cur: unknown = row;
  for (const part of path.split('.')) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = (cur as Rec)[part];
  }
  return cur;
};

export const treeRead = read;

/** A key as text: objects have no meaningful key, so they become JSON. */
export const treeStr = (v: unknown): string =>
  typeof v === 'string'
    ? v
    : typeof v === 'object' && v !== null
      ? JSON.stringify(v)
      : String(v);

export const isIterable = (v: unknown): v is Iterable<unknown> =>
  v !== null &&
  typeof v === 'object' &&
  typeof (v as Iterable<unknown>)[Symbol.iterator] === 'function';

export const ORPHAN_GROUP = '__orphans__';
