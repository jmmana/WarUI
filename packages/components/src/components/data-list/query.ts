import { toText } from './text.js';
export type WarDataListQueryDirection = 'asc' | 'desc';
export interface WarDataListQueryCollation {
  locale?: string;
  numeric?: boolean;
  sensitivity?: 'base' | 'accent' | 'case' | 'variant';
  caseFirst?: 'upper' | 'lower' | 'false';
}
export interface WarDataListQuerySortField {
  field: string;
  label?: string;
  comparator?: (a: unknown, b: unknown) => number;
  valueGetter?: (item: unknown) => unknown;
  nullsPosition?: 'first' | 'last';
  collation?: WarDataListQueryCollation;
}
export interface WarDataListQuerySortEntry {
  field: string;
  direction: WarDataListQueryDirection;
}
export interface WarDataListQueryFilterField {
  field: string;
  label?: string;
  type?: string;
  operators?: string[];
  valueGetter?: (item: unknown) => unknown;
}
export interface WarDataListQueryCondition {
  field: string;
  operator: string;
  value?: unknown;
}
export interface WarDataListQueryGroup {
  logic: 'and' | 'or';
  not?: boolean;
  children: (WarDataListQueryCondition | WarDataListQueryGroup)[];
}
export type WarDataListQueryFilterModel =
  WarDataListQueryCondition[] | WarDataListQueryGroup;
export interface WarDataListQueryNormalize {
  caseInsensitive?: boolean;
  ignoreDiacritics?: boolean;
  locale?: string;
  custom?: (text: string) => string;
}
export interface WarDataListQueryFuzzy {
  threshold?: number;
  maxDistance?: number;
  fieldWeights?: Record<string, number>;
  rankResults?: boolean;
}
export interface WarDataListQueryOperator {
  label?: string;
  serverKey?: string;
  editor?: string;
  predicate: (value: unknown, operand: unknown) => boolean;
}

export const getField = (item: unknown, field: string): unknown => {
  if (item === null || typeof item !== 'object') return item;
  let current: unknown = item;
  for (const part of field.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
};
const isNil = (value: unknown) =>
  value === null || value === undefined || value === '';

export function makeCollator(c: WarDataListQueryCollation = {}): Intl.Collator {
  return new Intl.Collator(c.locale, {
    numeric: c.numeric,
    sensitivity: c.sensitivity,
    caseFirst: c.caseFirst,
  });
}
/** Sorts a copy of the items by an ordered, multi-field sort model. */
export function sortItems<T>(
  items: T[],
  model: WarDataListQuerySortEntry[],
  fields: WarDataListQuerySortField[] = [],
  collation?: WarDataListQueryCollation,
): T[] {
  if (!model.length) return items;
  const collators = new Map<string, Intl.Collator>();
  const collatorFor = (field?: WarDataListQuerySortField) => {
    const config = field?.collation ?? collation ?? {};
    const id = JSON.stringify(config);
    let found = collators.get(id);
    if (!found) collators.set(id, (found = makeCollator(config)));
    return found;
  };
  const defs = model.map((entry) => ({
    entry,
    field: fields.find((f) => f.field === entry.field),
  }));
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      for (const { entry, field } of defs) {
        const get =
          field?.valueGetter ?? ((it: unknown) => getField(it, entry.field));
        const x = get(a.item);
        const y = get(b.item);
        const sign = entry.direction === 'desc' ? -1 : 1;
        const nullsLast = (field?.nullsPosition ?? 'last') === 'last';
        if (isNil(x) || isNil(y)) {
          if (isNil(x) && isNil(y)) continue;
          // Nulls keep their position regardless of direction.
          return isNil(x) === nullsLast ? 1 : -1;
        }
        let result: number;
        if (field?.comparator) result = field.comparator(x, y);
        else if (typeof x === 'number' && typeof y === 'number') result = x - y;
        else if (x instanceof Date && y instanceof Date)
          result = x.getTime() - y.getTime();
        else result = collatorFor(field).compare(toText(x), toText(y));
        if (result !== 0) return sign * result;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.item);
}

export function normalizeText(
  text: string,
  options: WarDataListQueryNormalize = {},
): string {
  let result = text;
  if (options.custom) result = options.custom(result);
  if (options.ignoreDiacritics)
    result = Array.from(result)
      .map((char) => char.normalize('NFD').replace(/\p{M}/gu, '') || char)
      .join('');
  if (options.caseInsensitive !== false)
    result = options.locale
      ? result.toLocaleLowerCase(options.locale)
      : result.toLowerCase();
  return result;
}
/** Character ranges of every match of the term in the text. */
export function highlightRanges(
  text: string,
  term: string,
  options: WarDataListQueryNormalize = {},
): [number, number][] {
  if (!term) return [];
  const haystack = normalizeText(text, options);
  const needle = normalizeText(term, options);
  if (!needle || haystack.length !== text.length) {
    // Normalization changed the length; fall back to a plain search.
    const plain = text.toLowerCase();
    const n = term.toLowerCase();
    const out: [number, number][] = [];
    for (
      let i = plain.indexOf(n);
      n && i >= 0;
      i = plain.indexOf(n, i + n.length)
    )
      out.push([i, i + n.length]);
    return out;
  }
  const out: [number, number][] = [];
  for (
    let i = haystack.indexOf(needle);
    i >= 0;
    i = haystack.indexOf(needle, i + needle.length)
  )
    out.push([i, i + needle.length]);
  return out;
}
export function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]!;
      row[j] = Math.min(
        row[j]! + 1,
        row[j - 1]! + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      prev = tmp;
    }
  }
  return row[b.length]!;
}
/** Best edit distance between the term and any substring-sized window. */
export function fuzzyDistance(text: string, term: string): number {
  if (!term) return 0;
  if (text.includes(term)) return 0;
  let best = levenshtein(text, term);
  for (const word of text.split(/\s+/))
    best = Math.min(best, levenshtein(word, term));
  return best;
}
export function searchItems<T>(
  items: T[],
  term: string,
  fields: string[],
  normalize: WarDataListQueryNormalize = {},
  fuzzy?: WarDataListQueryFuzzy,
): T[] {
  if (!term.trim()) return items;
  const needle = normalizeText(term, normalize);
  const scored: { item: T; score: number; index: number }[] = [];
  items.forEach((item, index) => {
    let best = Infinity;
    for (const field of fields.length ? fields : ['']) {
      const raw = field ? getField(item, field) : item;
      if (isNil(raw)) continue;
      const text = normalizeText(toText(raw), normalize);
      const weight = fuzzy?.fieldWeights?.[field] ?? 1;
      if (fuzzy) {
        const distance = fuzzyDistance(text, needle);
        const limit =
          fuzzy.maxDistance ?? Math.max(1, Math.floor(needle.length / 4));
        if (distance <= limit) best = Math.min(best, distance / weight);
      } else if (text.includes(needle)) best = 0;
    }
    if (best !== Infinity) scored.push({ item, score: best, index });
  });
  if (fuzzy?.rankResults)
    scored.sort((a, b) => a.score - b.score || a.index - b.index);
  return scored.map((entry) => entry.item);
}
/** 1 for a perfect match down to 0 at the tolerance limit. */
export function matchScore(distance: number, limit: number): number {
  return limit <= 0
    ? distance === 0
      ? 1
      : 0
    : Math.max(0, 1 - distance / (limit + 1));
}

const operators = new Map<string, WarDataListQueryOperator>();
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
export interface WarDataListQueryState {
  sort: WarDataListQuerySortEntry[];
  filter?: WarDataListQueryFilterModel;
  search: string;
  facets: Record<string, unknown[]>;
}
export function serializeQuery(
  state: Partial<WarDataListQueryState>,
  prefix = '',
): string {
  const params = new URLSearchParams();
  if (state.sort?.length)
    params.set(
      `${prefix}sort`,
      state.sort
        .map((s) => `${s.direction === 'desc' ? '-' : ''}${s.field}`)
        .join(','),
    );
  if (state.search) params.set(`${prefix}q`, state.search);
  if (
    state.filter &&
    (Array.isArray(state.filter)
      ? state.filter.length
      : state.filter.children.length)
  )
    params.set(`${prefix}filter`, JSON.stringify(state.filter));
  if (state.facets && Object.values(state.facets).some((v) => v.length))
    params.set(`${prefix}facets`, JSON.stringify(state.facets));
  return params.toString();
}
export function deserializeQuery(
  text: string,
  prefix = '',
): Partial<WarDataListQueryState> {
  const params = new URLSearchParams(text.replace(/^[?#]/, ''));
  const out: Partial<WarDataListQueryState> = {};
  const sort = params.get(`${prefix}sort`);
  if (sort)
    out.sort = sort
      .split(',')
      .filter(Boolean)
      .map((part) =>
        part.startsWith('-')
          ? { field: part.slice(1), direction: 'desc' as const }
          : { field: part, direction: 'asc' as const },
      );
  const q = params.get(`${prefix}q`);
  if (q) out.search = q;
  for (const name of ['filter', 'facets'] as const) {
    const raw = params.get(`${prefix}${name}`);
    if (!raw) continue;
    try {
      (out as Record<string, unknown>)[name] = JSON.parse(raw);
    } catch {
      /* ignore malformed state */
    }
  }
  return out;
}
