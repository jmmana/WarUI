import { toText } from './text.js';
import type { WarDataListQueryOperator, WarDataListQueryCondition, WarDataListQueryGroup, WarDataListQueryFilterModel, WarDataListQueryFilterField } from './query-types.js';
import { normalizeText } from './query-search.js';
import { isNil, getField } from './query-sort.js';

export const operators = new Map<string, WarDataListQueryOperator>();

const asNumber = (v: unknown) => (v instanceof Date ? v.getTime() : Number(v));

const builtin: Record<string, WarDataListQueryOperator> = {
  contains: {
    label: 'contains',
    predicate: (v, o) =>
      normalizeText(toText(v)).includes(normalizeText(toText(o))),
  },
  notContains: {
    label: 'does not contain',
    predicate: (v, o) =>
      !normalizeText(toText(v)).includes(normalizeText(toText(o))),
  },
  equals: { label: 'equals', predicate: (v, o) => String(v) === String(o) },
  startsWith: {
    label: 'starts with',
    predicate: (v, o) =>
      normalizeText(toText(v)).startsWith(normalizeText(toText(o))),
  },
  endsWith: {
    label: 'ends with',
    predicate: (v, o) =>
      normalizeText(toText(v)).endsWith(normalizeText(toText(o))),
  },
  eq: { label: '=', predicate: (v, o) => asNumber(v) === asNumber(o) },
  neq: { label: '!=', predicate: (v, o) => asNumber(v) !== asNumber(o) },
  gt: { label: '>', predicate: (v, o) => asNumber(v) > asNumber(o) },
  gte: { label: '>=', predicate: (v, o) => asNumber(v) >= asNumber(o) },
  lt: { label: '<', predicate: (v, o) => asNumber(v) < asNumber(o) },
  lte: { label: '<=', predicate: (v, o) => asNumber(v) <= asNumber(o) },
  between: {
    label: 'between',
    predicate: (v, o) =>
      Array.isArray(o) &&
      asNumber(v) >= asNumber(o[0]) &&
      asNumber(v) <= asNumber(o[1]),
  },
  is: { label: 'is', predicate: (v, o) => Boolean(v) === Boolean(o) },
  in: {
    label: 'is one of',
    predicate: (v, o) =>
      Array.isArray(o) && o.some((x) => String(x) === String(v)),
  },
  isEmpty: { label: 'is empty', predicate: (v) => isNil(v) },
  isNotEmpty: { label: 'is not empty', predicate: (v) => !isNil(v) },
};

export function registerFilterOperator(
  name: string,
  operator: WarDataListQueryOperator,
): void {
  operators.set(name, operator);
}

export function unregisterFilterOperator(name: string): void {
  operators.delete(name);
}

export function getFilterOperator(
  name: string,
): WarDataListQueryOperator | undefined {
  return operators.get(name) ?? builtin[name];
}

export function listFilterOperators(): string[] {
  return [...Object.keys(builtin), ...operators.keys()];
}

const isGroup = (
  node: WarDataListQueryCondition | WarDataListQueryGroup,
): node is WarDataListQueryGroup => 'children' in node;

export function evaluateFilter(
  item: unknown,
  model: WarDataListQueryFilterModel | undefined,
  fields: WarDataListQueryFilterField[] = [],
): boolean {
  if (!model) return true;
  const node: WarDataListQueryGroup = Array.isArray(model)
    ? { logic: 'and', children: model }
    : model;
  const run = (group: WarDataListQueryGroup): boolean => {
    if (!group.children.length) return true;
    const results = group.children.map((child) => {
      if (isGroup(child)) return run(child);
      const operator = getFilterOperator(child.operator);
      if (!operator) return true;
      const def = fields.find((f) => f.field === child.field);
      const value = def?.valueGetter
        ? def.valueGetter(item)
        : getField(item, child.field);
      return operator.predicate(value, child.value);
    });
    const outcome =
      group.logic === 'or' ? results.some(Boolean) : results.every(Boolean);
    return group.not ? !outcome : outcome;
  };
  return run(node);
}

export function filterItems<T>(
  items: T[],
  model: WarDataListQueryFilterModel | undefined,
  fields: WarDataListQueryFilterField[] = [],
): T[] {
  return model && (Array.isArray(model) ? model.length : model.children.length)
    ? items.filter((item) => evaluateFilter(item, model, fields))
    : items;
}

/** Returns problems with a filter model; an empty list means valid. */
export function validateFilterModel(
  model: WarDataListQueryFilterModel,
  options: {
    maxDepth?: number;
    allowNot?: boolean;
    fields?: WarDataListQueryFilterField[];
  } = {},
): string[] {
  const problems: string[] = [];
  const walk = (
    node: WarDataListQueryCondition | WarDataListQueryGroup,
    depth: number,
  ) => {
    if (isGroup(node)) {
      if (options.maxDepth !== undefined && depth > options.maxDepth)
        problems.push(`Group nesting exceeds ${options.maxDepth}`);
      if (node.not && options.allowNot === false)
        problems.push('NOT groups are not allowed');
      if (node.logic !== 'and' && node.logic !== 'or')
        problems.push(`Unknown logic "${String(node.logic)}"`);
      node.children.forEach((child) => walk(child, depth + 1));
      return;
    }
    if (!getFilterOperator(node.operator))
      problems.push(`Unknown operator "${node.operator}"`);
    if (options.fields && !options.fields.some((f) => f.field === node.field))
      problems.push(`Unknown field "${node.field}"`);
  };
  walk(Array.isArray(model) ? { logic: 'and', children: model } : model, 1);
  return problems;
}

export interface WarDataListFacetDefinition {
  field: string;
  maxVisible?: number;
  sortBy?: 'count' | 'label';
  multiSelect?: boolean;
}

/** Counts per facet value, ignoring the facet's own selection. */
export function facetCounts<T>(
  items: T[],
  facets: WarDataListFacetDefinition[],
  selected: Record<string, unknown[]>,
): Record<string, { value: unknown; count: number }[]> {
  const result: Record<string, { value: unknown; count: number }[]> = {};
  for (const facet of facets) {
    const others = facets.filter(
      (f) => f.field !== facet.field && selected[f.field]?.length,
    );
    const pool = items.filter((item) =>
      others.every((f) =>
        selected[f.field]!.some(
          (v) => String(v) === String(getField(item, f.field)),
        ),
      ),
    );
    const counts = new Map<unknown, number>();
    for (const item of pool) {
      const value = getField(item, facet.field);
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    for (const value of selected[facet.field] ?? [])
      if (!counts.has(value)) counts.set(value, 0);
    const list = [...counts].map(([value, count]) => ({ value, count }));
    list.sort(
      facet.sortBy === 'label'
        ? (a, b) => String(a.value).localeCompare(String(b.value))
        : (a, b) =>
            b.count - a.count || String(a.value).localeCompare(String(b.value)),
    );
    result[facet.field] = list;
  }
  return result;
}
