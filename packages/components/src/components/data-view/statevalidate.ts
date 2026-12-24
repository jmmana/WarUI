/** Holds a state from a link, a URL or a store to its types and to the app's limits. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import type { WarDataViewStateValidation } from './stateurl.js';

type Host = any;

const BANNED = new Set(['__proto__', 'constructor', 'prototype']);

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const isKey = (value: unknown): boolean => typeof value === 'string' || typeof value === 'number';

/** A copy without the keys that reach prototypes, and no deeper than 30 levels. */
export function createCleanCopy(value: unknown, depth = 0): unknown {
  if (value instanceof Date) return new Date(value);
  if (depth > 30) return undefined;
  if (Array.isArray(value)) return value.map((entry) => createCleanCopy(entry, depth + 1));
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([name]) => !BANNED.has(name))
      .map(([name, entry]) => [name, createCleanCopy(entry, depth + 1)]),
  );
}

/** What each slice must look like; one that does not is dropped. */
const SHAPES: Record<string, (value: any) => boolean> = {
  layout: (value) =>
    isObject(value) &&
    ['layout', 'density'].every(
      (name) => value[name] === undefined || (typeof value[name] === 'string' && /^[a-z-]{1,30}$/.test(value[name])),
    ),
  sort: (value) =>
    Array.isArray(value) &&
    value.every((entry) => typeof entry?.field === 'string' && (entry.direction === 'asc' || entry.direction === 'desc')),
  filters: (value) =>
    isObject(value) &&
    (value.search === undefined || typeof value.search === 'string') &&
    (value.facets === undefined || isObject(value.facets)),
  grouping: (value) =>
    isObject(value) &&
    ['groupBy', 'collapsed', 'expanded'].every(
      (name) => value[name] === undefined || (Array.isArray(value[name]) && (value[name] as unknown[]).every(isKey)),
    ),
  page: (value) => isObject(value) && Number.isInteger(value.page) && Number.isInteger(value.pageSize) && Number(value.page) > 0,
  selection: (value) => Array.isArray(value?.keys) && (value.keys as unknown[]).every(isKey),
  scroll: isObject,
};

/** Drops the slices whose shape a view cannot apply. */
export function applyTypeRules(state: any, reasons: string[]): void {
  for (const [slice, isFitting] of Object.entries(SHAPES))
    if (state[slice] !== undefined && !isFitting(state[slice])) {
      reasons.push(`${slice} has the wrong shape`);
      delete state[slice];
    }
}

/** The expression without forbidden fields, no deeper and no larger than the limits. */
function createLimitedFilter(
  node: any,
  rules: WarDataViewStateValidation,
  seen: { nodes: number },
  depth: number,
): unknown {
  if (++seen.nodes > (rules.maxFilterNodes ?? 100) || depth > (rules.maxFilterDepth ?? 6) || !isObject(node))
    return undefined;
  if (Array.isArray(node.filters)) {
    const filters = (node.filters as unknown[]).map((child) => createLimitedFilter(child, rules, seen, depth + 1));
    // A group that lost a part would mean something else, so it goes whole.
    return filters.every((child) => child !== undefined) ? { ...node, filters } : undefined;
  }
  const allowed = !rules.allowedColumns || rules.allowedColumns.includes(node.field as string);
  return typeof node.field === 'string' && typeof node.operator === 'string' && allowed ? node : undefined;
}

/** Facets and the filter expression may only name allowed columns. */
export function applyFilterRules(host: Host, state: any, rules: WarDataViewStateValidation, reasons: string[]): void {
  const filters = state.filters;
  if (!filters) return;
  if (rules.allowedColumns) {
    const facets = (host.facets ?? []) as { id?: string; field: string }[];
    const fields = new Map(facets.map((facet) => [facet.id ?? facet.field, facet.field]));
    for (const name of Object.keys(filters.facets ?? {}))
      if (!rules.allowedColumns.includes(fields.get(name) ?? name)) {
        reasons.push('filter on a column that is not allowed');
        delete filters.facets[name];
      }
  }
  if (filters.expression === undefined) return;
  const kept = createLimitedFilter(filters.expression, rules, { nodes: 0 }, 1);
  if (kept === undefined) reasons.push('filter expression is not allowed or too large');
  filters.expression = kept;
}
