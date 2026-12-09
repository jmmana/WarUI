import { inspectRegexPattern } from './pattern-filter.js';

/** Client filtering: conditions, nested groups, search, chips, presets and server mode. */

export type KitFilterType = 'text' | 'number' | 'date' | 'set' | (string & {});

export interface KitCondition {
  readonly field: string;
  readonly type: KitFilterType;
  /** equals, notEqual, contains, notContains, startsWith, endsWith, lessThan, greaterThan, before, after, inRange, in, matchesRegex, blank or notBlank. */
  readonly op: string;
  readonly value?: unknown;
  readonly to?: unknown;
}

export interface KitGroup {
  readonly join: 'and' | 'or';
  readonly not?: boolean;
  readonly items: readonly KitNode[];
}

export type KitNode = KitCondition | KitGroup;

export interface TextCompareOptions {
  readonly caseSensitive?: boolean;
  /** When false (default) `é` matches `e`. */
  readonly accentSensitive?: boolean;
  readonly locale?: string;
}

export interface KitEvaluateOptions {
  readonly text?: TextCompareOptions;
  /** IANA zone that decides which calendar day a date-time falls on. Defaults to UTC. */
  readonly timeZone?: string;
  /** Developer-registered filter types: `(cellValue, condition) => matches`. */
  readonly types?: Readonly<
    Record<string, (value: unknown, condition: KitCondition) => boolean>
  >;
  readonly maxRegexLength?: number;
}

const asText = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
    ? `${value}`
    : JSON.stringify(value);
};

/** Folds case, accents and Unicode form so equal-looking text compares equal. */
export function foldFilterText(
  value: unknown,
  options: TextCompareOptions = {},
): string {
  let text = String(value).normalize('NFC');
  if (!options.accentSensitive)
    text = text.normalize('NFD').replace(/\p{M}/gu, '');
  return options.caseSensitive ? text : text.toLocaleLowerCase(options.locale);
}

/** The `YYYY-MM-DD` calendar day of a value in a time zone; date-only strings are kept. */
export function calendarDay(
  value: unknown,
  timeZone = 'UTC',
): string | undefined {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value))
    return value;
  const date = new Date(value as string | number | Date);
  if (value === null || value === '' || Number.isNaN(date.getTime()))
    return undefined;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** null, undefined, NaN and strings of only spaces. */
export function isBlankValue(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'number' && Number.isNaN(value)) ||
    (typeof value === 'string' && value.trim() === '')
  );
}

/** One condition against one value. Blank values only match `blank` (and negations). */
export function matchCondition(
  value: unknown,
  condition: KitCondition,
  options: KitEvaluateOptions = {},
): boolean {
  const { op, type } = condition;
  if (op === 'blank') return isBlankValue(value);
  if (op === 'notBlank') return !isBlankValue(value);
  const custom = options.types?.[type];
  if (custom) return custom(value, condition);
  if (isBlankValue(value)) return op === 'notEqual' || op === 'notContains';
  if (type === 'set')
    return (condition.value as readonly unknown[]).includes(value);
  if (type === 'number' || type === 'date') {
    const read = (v: unknown) =>
      type === 'date'
        ? calendarDay(v, options.timeZone)
        : isBlankValue(v)
          ? undefined
          : Number(v);
    const actual = read(value) as string | number;
    const from = read(condition.value);
    const to = read(condition.to);
    // An incomplete condition filters nothing.
    if (from === undefined) return true;
    if (op === 'equals') return actual === from;
    if (op === 'notEqual') return actual !== from;
    if (op === 'lessThan' || op === 'before') return actual < from;
    if (op === 'greaterThan' || op === 'after') return actual > from;
    if (op === 'inRange')
      return actual >= from && (to === undefined || actual <= to);
    return false;
  }
  const needle = asText(condition.value);
  if (needle === '') return true;
  if (op === 'matchesRegex') {
    const rejected = inspectRegexPattern(needle, {
      maxLength: options.maxRegexLength ?? 100,
    });
    if (rejected) return false;
    try {
      return new RegExp(needle, options.text?.caseSensitive ? 'u' : 'iu').test(
        String(value).slice(0, 10000),
      );
    } catch {
      return false;
    }
  }
  const actual = foldFilterText(value, options.text);
  const wanted = foldFilterText(needle, options.text);
  if (op === 'equals') return actual === wanted;
  if (op === 'notEqual') return actual !== wanted;
  if (op === 'startsWith') return actual.startsWith(wanted);
  if (op === 'endsWith') return actual.endsWith(wanted);
  if (op === 'notContains') return !actual.includes(wanted);
  return actual.includes(wanted);
}

const read = (row: object, field: string) =>
  (row as Record<string, unknown>)[field];

export function matchNode<TRow extends object>(
  row: TRow,
  node: KitNode,
  options: KitEvaluateOptions = {},
): boolean {
  if (!('join' in node))
    return matchCondition(read(row, node.field), node, options);
  if (!node.items.length) return true;
  const test = (item: KitNode) => matchNode(row, item, options);
  const result =
    node.join === 'and' ? node.items.every(test) : node.items.some(test);
  return node.not ? !result : result;
}

/** Nesting depth of a node; a condition is 0. */
export function filterDepth(node: KitNode): number {
  return 'join' in node ? 1 + Math.max(0, ...node.items.map(filterDepth)) : 0;
}

/** Typed shorthand: `>10`, `<=5`, `1..9`, `=done`, `!x`, `^a`, `z$`, `blank`. */
export function parseQuickSyntax(
  field: string,
  type: KitFilterType,
  input: string,
): KitNode | undefined {
  const text = input.trim();
  if (!text) return undefined;
  const make = (op: string, value?: unknown, to?: unknown): KitCondition => ({
    field,
    type,
    op,
    ...(value === undefined ? {} : { value }),
    ...(to === undefined ? {} : { to }),
  });
  if (text === 'blank') return make('blank');
  if (text === '!blank') return make('notBlank');
  const range = /^(.+?)\.\.(.+)$/.exec(text);
  if (range && (type === 'number' || type === 'date'))
    return make('inRange', range[1]?.trim(), range[2]?.trim());
  const [, sign = '', rest = ''] = /^(>=|<=|>|<|=|!|\^)?\s*(.*)$/.exec(text)!;
  if (!rest) return undefined;
  if (sign === '>') return make('greaterThan', rest);
  if (sign === '<') return make('lessThan', rest);
  if (sign === '>=' || sign === '<=')
    return {
      join: 'or',
      items: [
        make(sign === '>=' ? 'greaterThan' : 'lessThan', rest),
        make('equals', rest),
      ],
    };
  if (sign === '=') return make('equals', rest);
  if (sign === '!')
    return make(type === 'text' ? 'notContains' : 'notEqual', rest);
  if (sign === '^') return make('startsWith', rest);
  if (type === 'text' && rest.endsWith('$'))
    return make('endsWith', rest.slice(0, -1));
  return make(type === 'text' ? 'contains' : 'equals', rest);
}

/** Ranges of `text` that match the query, ignoring case and accents. */
export function findMatches(
  text: string,
  query: string,
  options: TextCompareOptions = {},
): readonly (readonly [number, number])[] {
  const needle = foldFilterText(query, options);
  if (!needle) return [];
  // Fold character by character so offsets stay those of the original text.
  const map: number[] = [];
  let folded = '';
  for (let index = 0; index < text.length; index += 1) {
    const piece = foldFilterText(text[index], options);
    for (let i = 0; i < piece.length; i += 1) map.push(index);
    folded += piece;
  }
  const out: [number, number][] = [];
  for (
    let at = folded.indexOf(needle);
    at >= 0;
    at = folded.indexOf(needle, at + needle.length)
  )
    out.push([map[at]!, map[at + needle.length - 1]! + 1]);
  return out;
}

/** Writes text into an element with matches wrapped in `<mark>`; never parses HTML. */
export function renderHighlighted(
  element: HTMLElement,
  text: string,
  query: string,
): number {
  const doc = element.ownerDocument;
  const parts: (Node | string)[] = [];
  let at = 0;
  const matches = findMatches(text, query);
  for (const [from, to] of matches) {
    const mark = doc.createElement('mark');
    mark.textContent = text.slice(from, to);
    parts.push(text.slice(at, from), mark);
    at = to;
  }
  parts.push(text.slice(at));
  element.replaceChildren(...parts);
  return matches.length;
}

/** 1 for a substring, lower with typos or transpositions, 0 for unrelated text. */
export function fuzzyScore(text: string, query: string): number {
  const a = foldFilterText(query);
  const b = foldFilterText(text);
  if (!a || b.includes(a)) return 1;
  // Damerau-Levenshtein distance of the query against the best substring.
  let before: number[] = [];
  let previous: number[] = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      let cost = Math.min(
        previous[j]! + 1,
        row[j - 1]! + 1,
        previous[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        cost = Math.min(cost, before[j - 2]! + 1);
      row.push(cost);
    }
    before = previous;
    previous = row;
  }
  return Math.max(0, 1 - Math.min(...previous) / a.length);
}

/** Calls `run` after a quiet period; `flush` applies at once (Enter). */
export function debounceFilter<TArgs extends unknown[]>(
  run: (...args: TArgs) => void,
  wait: () => number,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: TArgs | undefined;
  const flush = () => {
    clearTimeout(timer);
    const args = pending;
    pending = undefined;
    if (args) run(...args);
  };
  const call = (...args: TArgs) => {
    pending = args;
    clearTimeout(timer);
    timer = setTimeout(flush, wait());
  };
  return Object.assign(call, { flush });
}

export interface SetFilterModel {
  /** Values shown for the current search. */
  getVisible(): readonly string[];
  /** A window of the visible values, for virtualized lists. */
  getWindow(start: number, count: number): readonly string[];
  search(text: string): void;
  isChecked(value: string): boolean;
  setChecked(value: string, checked: boolean): void;
  /** Checks or unchecks only the search results. */
  selectAllResults(checked: boolean): void;
  getSelected(): readonly string[];
  /** Loads distinct values, for example from a server. */
  load(source: () => Promise<readonly unknown[]>): Promise<void>;
}

export function createSetFilterModel(
  values: readonly unknown[] = [],
): SetFilterModel {
  let all: string[] = [];
  let query = '';
  const off = new Set<string>();
  const setValues = (list: readonly unknown[]) => {
    all = [...new Set(list.map((v) => asText(v)))].sort((a, b) =>
      a.localeCompare(b),
    );
  };
  setValues(values);
  const visible = () =>
    query ? all.filter((v) => foldFilterText(v).includes(query)) : all;
  return {
    getVisible: visible,
    getWindow: (start, count) => visible().slice(start, start + count),
    search: (text) => (query = foldFilterText(text)),
    isChecked: (value) => !off.has(value),
    setChecked: (value, checked) =>
      void (checked ? off.delete(value) : off.add(value)),
    selectAllResults(checked) {
      for (const value of visible()) this.setChecked(value, checked);
    },
    getSelected: () => all.filter((v) => !off.has(v)),
    load: (source) => source().then(setValues),
  };
}

export interface FilterChip {
  readonly key: string;
  readonly label: string;
}

export interface KitFilterState {
  readonly columns: Readonly<Record<string, KitNode>>;
  readonly quick: string;
  /** Nested builder tree. */
  readonly advanced?: KitNode;
}

export interface FilterStoreOptions<
  TRow extends object,
> extends KitEvaluateOptions {
  readonly quickFields?: readonly string[];
  /** Minimum fuzzy score (0 to 1) for quick search; exact matching when omitted. */
  readonly fuzzyThreshold?: () => number | undefined;
  /** Application predicate driven by UI outside the grid. */
  readonly external?: {
    readonly label: () => string | undefined;
    readonly test: (row: TRow) => boolean;
    readonly clear: () => void;
  };
  readonly maxConditions?: number;
  readonly maxDepth?: number;
  readonly onChange?: (state: KitFilterState) => void;
}

export interface FilterStore<TRow extends object> {
  getState(): KitFilterState;
  setColumn(field: string, node: KitNode | undefined): void;
  setQuick(text: string): void;
  setAdvanced(node: KitNode | undefined): void;
  apply(rows: readonly TRow[]): readonly TRow[];
  test(row: TRow): boolean;
  getChips(): readonly FilterChip[];
  removeChip(key: string): void;
  clear(): void;
  serialize(): string;
  /** Restores a serialized state; returns false and changes nothing when invalid. */
  restore(json: string): boolean;
  /** Re-notifies after the external predicate changed. */
  refresh(): void;
}

const describe = (node: KitNode): string =>
  'join' in node
    ? `${node.not ? 'not ' : ''}(${node.items.map(describe).join(` ${node.join} `)})`
    : `${node.field} ${node.op}${node.value === undefined ? '' : ` ${asText(node.value)}`}${node.to === undefined ? '' : `..${asText(node.to)}`}`;

const isNode = (value: unknown): value is KitNode => {
  const node = value as Partial<KitGroup & KitCondition> | null;
  if (!node || typeof node !== 'object') return false;
  if (node.join === 'and' || node.join === 'or')
    return Array.isArray(node.items) && node.items.every(isNode);
  return (
    typeof node.field === 'string' &&
    typeof node.type === 'string' &&
    typeof node.op === 'string'
  );
};

export function createFilterStore<TRow extends object>(
  options: FilterStoreOptions<TRow> = {},
): FilterStore<TRow> {
  let state: KitFilterState = { columns: {}, quick: '' };
  const set = (next: KitFilterState) => {
    state = next;
    options.onChange?.(state);
  };
  const check = (node: KitNode) => {
    if (filterDepth(node) > (options.maxDepth ?? 5))
      throw new RangeError('Filter is nested too deeply');
    if (
      'join' in node &&
      node.items.length > (options.maxConditions ?? Infinity)
    )
      throw new RangeError('Too many filter conditions');
  };
  const quick = (row: TRow) => {
    const words = state.quick.trim().split(/\s+/).filter(Boolean);
    const fields = options.quickFields ?? Object.keys(row);
    const threshold = options.fuzzyThreshold?.();
    return words.every((word) =>
      fields.some((field) => {
        const text = asText(read(row, field));
        return threshold === undefined
          ? foldFilterText(text, options.text).includes(
              foldFilterText(word, options.text),
            )
          : fuzzyScore(text, word) >= threshold;
      }),
    );
  };
  const test = (row: TRow) =>
    Object.values(state.columns).every((node) =>
      matchNode(row, node, options),
    ) &&
    (!state.advanced || matchNode(row, state.advanced, options)) &&
    quick(row) &&
    (!options.external?.label() || options.external.test(row));

  return {
    getState: () => state,
    setColumn(field, node) {
      const columns = { ...state.columns };
      if (node) {
        check(node);
        columns[field] = node;
      } else delete columns[field];
      set({ ...state, columns });
    },
    setQuick: (text) => set({ ...state, quick: text }),
    setAdvanced(node) {
      if (node) check(node);
      const rest = { columns: state.columns, quick: state.quick };
      set(node ? { ...rest, advanced: node } : rest);
    },
    apply: (rows) => rows.filter(test),
    test,
    getChips() {
      const chips = Object.entries(state.columns).map(([key, node]) => ({
        key: `column:${key}`,
        label: describe(node),
      }));
      if (state.advanced)
        chips.push({ key: 'advanced', label: describe(state.advanced) });
      if (state.quick)
        chips.push({ key: 'quick', label: `search "${state.quick}"` });
      const external = options.external?.label();
      if (external) chips.push({ key: 'external', label: external });
      return chips;
    },
    removeChip(key) {
      if (key === 'quick') this.setQuick('');
      else if (key === 'advanced') this.setAdvanced(undefined);
      else if (key === 'external') {
        options.external?.clear();
        this.refresh();
      } else this.setColumn(key.slice('column:'.length), undefined);
    },
    clear() {
      options.external?.clear();
      set({ columns: {}, quick: '' });
    },
    serialize: () => JSON.stringify(state),
    restore(json) {
      try {
        const next = JSON.parse(json) as KitFilterState;
        const nodes = Object.values(next.columns);
        if (next.advanced) nodes.push(next.advanced);
        if (typeof next.quick !== 'string' || !nodes.every(isNode))
          return false;
        nodes.forEach(check);
        set(next);
        return true;
      } catch {
        return false;
      }
    },
    refresh: () => set({ ...state }),
  };
}

export interface FilterPreset {
  readonly name: string;
  readonly state: string;
  readonly readOnly?: boolean;
}

/** Named filter combinations; developer presets cannot be overwritten or removed. */
export function createFilterPresets(builtIn: readonly FilterPreset[] = []) {
  const presets = new Map(
    builtIn.map((p) => [p.name, { ...p, readOnly: true }]),
  );
  return {
    list: (): readonly FilterPreset[] => [...presets.values()],
    save(name: string, state: string): boolean {
      if (!name.trim() || presets.get(name)?.readOnly) return false;
      presets.set(name, { name, state, readOnly: false });
      return true;
    },
    remove: (name: string) =>
      !presets.get(name)?.readOnly && presets.delete(name),
    get: (name: string) => presets.get(name),
  };
}

/** Keeps matching rows and every ancestor of them. */
export function filterTreeRows<TRow>(
  rows: readonly TRow[],
  options: {
    readonly getId: (row: TRow) => string | number;
    readonly getParentId: (row: TRow) => string | number | null | undefined;
    readonly test: (row: TRow) => boolean;
    /** Also keep everything under a matching row. */
    readonly includeChildren?: boolean;
  },
): readonly TRow[] {
  const byId = new Map(rows.map((r) => [String(options.getId(r)), r]));
  const parentOf = (row: TRow) =>
    byId.get(String(options.getParentId(row) ?? ''));
  const matched = new Set(rows.filter(options.test));
  const keep = new Set(matched);
  for (const row of matched)
    for (let up = parentOf(row); up && !keep.has(up); up = parentOf(up))
      keep.add(up);
  if (options.includeChildren)
    for (const row of rows) {
      const seen = new Set<TRow>();
      for (let up = parentOf(row); up && !seen.has(up); up = parentOf(up)) {
        if (matched.has(up)) keep.add(row);
        seen.add(up);
      }
    }
  return rows.filter((row) => keep.has(row));
}

/** Filters leaves first, rebuilds groups, then filters groups by their aggregate. */
export function filterGroupedRows<TRow>(
  rows: readonly TRow[],
  options: {
    readonly groupBy: (row: TRow) => string;
    readonly test?: (row: TRow) => boolean;
    readonly aggregate: (rows: readonly TRow[]) => number;
    readonly testAggregate?: (total: number) => boolean;
  },
): { key: string; total: number; rows: TRow[] }[] {
  const groups = new Map<string, TRow[]>();
  for (const row of rows) {
    if (options.test && !options.test(row)) continue;
    const key = options.groupBy(row);
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return [...groups]
    .map(([key, leaves]) => ({
      key,
      total: options.aggregate(leaves),
      rows: leaves,
    }))
    .filter((group) => options.testAggregate?.(group.total) ?? true);
}

/** Server filtering: sends the serialized state; stale responses are aborted and ignored. */
export function createServerFilter<TRow>(options: {
  readonly load: (
    state: string,
    signal: AbortSignal,
  ) => Promise<readonly TRow[]>;
  readonly onRows: (rows: readonly TRow[]) => void;
  readonly onLoading?: (loading: boolean) => void;
  readonly onError?: (error: unknown) => void;
}) {
  let current: AbortController | undefined;
  return (state: string): Promise<void> => {
    current?.abort();
    const controller = (current = new AbortController());
    options.onLoading?.(true);
    return options.load(state, controller.signal).then(
      (rows) => {
        if (controller.signal.aborted) return;
        options.onRows(rows);
        options.onLoading?.(false);
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        options.onLoading?.(false);
        options.onError?.(error);
      },
    );
  };
}

/**
 * Narrows the previous result when the new search only extends the old one, and
 * reports the time spent.
 */
export function createIncrementalSearch<TRow>(
  rows: readonly TRow[],
  textOf: (row: TRow) => string,
) {
  const folded = new Map(rows.map((row) => [row, foldFilterText(textOf(row))]));
  let last = '';
  let result = rows;
  return (query: string) => {
    const start = performance.now();
    const needle = foldFilterText(query);
    const source = last && needle.startsWith(last) ? result : rows;
    result = needle
      ? source.filter((row) => folded.get(row)!.includes(needle))
      : rows;
    last = needle;
    return {
      rows: result,
      scanned: needle ? source.length : 0,
      ms: performance.now() - start,
    };
  };
}
