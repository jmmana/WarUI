import type { TreeColumnDef } from './tree-columns.js';

export const treeFieldOf = (def: TreeColumnDef, id: string): string =>
  def.field ?? def.id ?? id;


export const write = (row: unknown, path: string, value: unknown): void => {
  if (row === null || typeof row !== 'object') return;
  const parts = path.split('.');
  let cur = row as Record<string, unknown>;
  if (!(path in cur) && parts.length > 1) {
    for (const p of parts.slice(0, -1)) {
      const next = cur[p];
      if (next === null || typeof next !== 'object') cur[p] = {};
      cur = cur[p] as Record<string, unknown>;
    }
    cur[parts[parts.length - 1]!] = value;
    return;
  }
  cur[path] = value;
};


export const same = (a: unknown, b: unknown): boolean =>
  a instanceof Date && b instanceof Date
    ? a.getTime() === b.getTime()
    : Object.is(a, b);


export const ck = (id: string, col: string): string => `${id}\u0000${col}`;
