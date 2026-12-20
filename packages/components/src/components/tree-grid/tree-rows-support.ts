import type { TreeAggregateFn } from './tree-rows-types.js';

export const registry = new Map<string, TreeAggregateFn>();

/** Registers a named aggregate usable from any column. */
export function registerTreeAggregate(name: string, fn: TreeAggregateFn): void {
  registry.set(name, fn);
}


export const NAMES: Record<string, [string, string, string]> = {
  sum: ['Sum', 'summed', 'Σ'],
  avg: ['Average', 'averaged', 'avg'],
  min: ['Minimum', 'minimum', 'min'],
  max: ['Maximum', 'maximum', 'max'],
  count: ['Count', 'counted', '#'],
};

export const isNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);

export const absent = (v: unknown): boolean =>
  v === null ||
  v === undefined ||
  (typeof v === 'number' && Number.isNaN(v)) ||
  (v instanceof Date && Number.isNaN(v.getTime()));

export const orderKey = (v: unknown): number | string =>
  v instanceof Date ? v.getTime() : isNum(v) ? v : String(v);


export type Spec = string | TreeAggregateFn | ((rows: readonly unknown[]) => unknown);
