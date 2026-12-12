/** Pure tree, value and search logic behind `war-cascading-select`. */

export type CascadingAccessor =
  string | ((raw: Record<string, unknown>) => unknown);

export interface CascadingFieldNames {
  label?: CascadingAccessor;
  value?: CascadingAccessor;
  children?: CascadingAccessor;
  disabled?: CascadingAccessor;
  key?: CascadingAccessor;
  icon?: CascadingAccessor;
  description?: CascadingAccessor;
  badge?: CascadingAccessor;
}

export interface CascadingProblem {
  kind:
    | 'orphan'
    | 'cycle'
    | 'duplicate'
    | 'unknown-field'
    | 'missing-label'
    | 'accessor-error';
  message: string;
  value?: unknown;
}

export interface CascadingNode {
  key: string;
  value: unknown;
  label: string;
  raw: Record<string, unknown>;
  level: number;
  parent: CascadingNode | null;
  children: CascadingNode[];
  disabled: boolean;
  disabledReason?: string;
  /** Marked as a leaf by data, even when children are not loaded yet. */
  leaf: boolean;
  /** Has no children yet but may load them. */
  lazy: boolean;
  selectable: boolean;
  icon?: string;
  description?: string;
  badge?: string;
  group?: string;
  title?: string;
  meta?: unknown;
  keywords: string[];
}

export interface CascadingTreeConfig {
  fieldNames?: CascadingFieldNames;
  labelField?: CascadingAccessor;
  valueField?: CascadingAccessor;
  childrenField?: CascadingAccessor;
  idField?: string;
  parentField?: string;
  rootValue?: unknown;
  groupBy?: string;
  isLeaf?: (raw: Record<string, unknown>) => boolean;
  visibleWhen?: (raw: Record<string, unknown>, context: unknown) => boolean;
  context?: unknown;
  leafOnly?: boolean;
  selectableLevels?: readonly number[];
  locale?: string;
  fallbackLocales?: readonly string[];
  sort?: boolean | ((a: CascadingNode, b: CascadingNode) => number);
  numericSort?: boolean;
  readingField?: string;
  keywordsField?: string;
}

export interface CascadingTree {
  roots: CascadingNode[];
  nodes: Map<string, CascadingNode>;
  problems: CascadingProblem[];
  /** Number of nodes built. */
  size: number;
}

const SEP = '␟';

function read(
  raw: Record<string, unknown>,
  accessor: CascadingAccessor | undefined,
  fallback: string,
  problems?: CascadingProblem[],
): unknown {
  const field = accessor ?? fallback;
  if (typeof field === 'function') {
    try {
      return field(raw);
    } catch (error) {
      problems?.push({
        kind: 'accessor-error',
        message: `Accessor failed: ${error instanceof Error ? error.message : String(error)}`,
      });
      return undefined;
    }
  }
  return raw[field];
}

function text(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean')
    return String(value);
  return JSON.stringify(value);
}

function localised(
  raw: Record<string, unknown>,
  config: CascadingTreeConfig,
): string | undefined {
  const labels = raw['labels'];
  if (!labels || typeof labels !== 'object') return undefined;
  const map = labels as Record<string, string>;
  const wanted = [
    config.locale ?? '',
    (config.locale ?? '').split('-')[0] ?? '',
    ...(config.fallbackLocales ?? []),
  ];
  for (const locale of wanted) if (locale && map[locale]) return map[locale];
  return undefined;
}

/** Normalises a user supplied option list (nested or flat) into a tree. */
export function cascadingSelectBuildTree(
  options: readonly unknown[],
  config: CascadingTreeConfig = {},
  into?: { parent: CascadingNode; nodes: Map<string, CascadingNode> },
): CascadingTree {
  const problems: CascadingProblem[] = [];
  const names = config.fieldNames ?? {};
  const labelField = config.labelField ?? names.label;
  const valueField = config.valueField ?? names.value;
  const childrenField = config.childrenField ?? names.children;
  const list = options.filter(
    (item): item is Record<string, unknown> =>
      typeof item === 'object' && item !== null,
  );
  for (const [accessor, name] of [
    [labelField, 'label'],
    [valueField, 'value'],
  ] as const) {
    if (typeof accessor === 'string' && list.length > 0) {
      if (!list.some((item) => accessor in item))
        problems.push({
          kind: 'unknown-field',
          message: `Field "${accessor}" (${name}) is not present in any option`,
        });
    }
  }
  const nodes = into?.nodes ?? new Map<string, CascadingNode>();
  const make = (
    raw: Record<string, unknown>,
    parent: CascadingNode | null,
  ): CascadingNode | undefined => {
    if (config.visibleWhen && !config.visibleWhen(raw, config.context))
      return undefined;
    const value = read(raw, valueField, 'value', problems);
    const label =
      localised(raw, config) ??
      text(read(raw, labelField, 'label', problems) ?? value);
    if (!label)
      problems.push({
        kind: 'missing-label',
        message: 'Option without label',
        value,
      });
    const key = (parent ? parent.key + SEP : '') + text(value);
    const level = parent ? parent.level + 1 : 0;
    const flagged = config.isLeaf ? config.isLeaf(raw) : raw['isLeaf'] === true;
    const disabledReason = raw['disabledReason'];
    const node: CascadingNode = {
      key,
      value,
      label,
      raw,
      level,
      parent,
      children: [],
      disabled: Boolean(read(raw, names.disabled, 'disabled', problems)),
      ...(typeof disabledReason === 'string' ? { disabledReason } : {}),
      leaf: flagged,
      lazy: false,
      selectable: true,
      keywords: [
        ...(config.readingField ? [text(raw[config.readingField])] : []),
        ...(config.keywordsField && Array.isArray(raw[config.keywordsField])
          ? (raw[config.keywordsField] as unknown[]).map(text)
          : []),
      ].filter(Boolean),
    };
    for (const [prop, accessor, fallback] of [
      ['icon', names.icon, 'icon'],
      ['description', names.description, 'description'],
      ['badge', names.badge, 'badge'],
    ] as const) {
      const found = read(raw, accessor, fallback);
      if (found !== undefined && found !== null) node[prop] = text(found);
    }
    if (typeof raw['title'] === 'string') node.title = raw['title'];
    if (raw['meta'] !== undefined) node.meta = raw['meta'];
    if (config.groupBy && raw[config.groupBy] !== undefined)
      node.group = text(raw[config.groupBy]);
    if (nodes.has(key))
      problems.push({
        kind: 'duplicate',
        message: `Duplicate value "${text(value)}" under the same parent`,
        value,
      });
    nodes.set(key, node);
    return node;
  };

  const roots: CascadingNode[] = [];
  const addNested = (
    items: readonly unknown[],
    parent: CascadingNode | null,
    into: CascadingNode[],
  ) => {
    for (const item of items) {
      if (typeof item !== 'object' || item === null) continue;
      const raw = item as Record<string, unknown>;
      const node = make(raw, parent);
      if (!node) continue;
      into.push(node);
      const kids = read(raw, childrenField, 'children', problems);
      if (Array.isArray(kids)) addNested(kids, node, node.children);
    }
  };

  if (config.idField && config.parentField && !into) {
    const idField = config.idField;
    const parentField = config.parentField;
    const byId = new Map<unknown, Record<string, unknown>>();
    for (const raw of list) byId.set(raw[idField], raw);
    const isRoot = (raw: Record<string, unknown>) => {
      const parent = raw[parentField];
      return config.rootValue === undefined
        ? parent === undefined || parent === null
        : parent === config.rootValue;
    };
    const reachable = new Set<unknown>();
    const children = new Map<unknown, Record<string, unknown>[]>();
    for (const raw of list) {
      const parent = raw[parentField];
      if (isRoot(raw)) continue;
      if (!byId.has(parent)) {
        problems.push({
          kind: 'orphan',
          message: `Option "${text(raw[idField])}" names a missing parent "${text(parent)}"`,
          value: raw[idField],
        });
        continue;
      }
      const bucket = children.get(parent) ?? [];
      bucket.push(raw);
      children.set(parent, bucket);
    }
    const walk = (
      raw: Record<string, unknown>,
      parent: CascadingNode | null,
      into: CascadingNode[],
      seen: Set<unknown>,
    ) => {
      const id = raw[idField];
      if (seen.has(id)) return;
      seen.add(id);
      reachable.add(id);
      const node = make({ ...raw, value: raw['value'] ?? id }, parent);
      if (!node) return;
      into.push(node);
      for (const child of children.get(id) ?? [])
        walk(child, node, node.children, seen);
    };
    for (const raw of list) if (isRoot(raw)) walk(raw, null, roots, new Set());
    for (const raw of list) {
      const id = raw[idField];
      if (!reachable.has(id) && byId.has(raw[parentField]))
        problems.push({
          kind: 'cycle',
          message: `Option "${text(id)}" is part of a parent loop`,
          value: id,
        });
    }
  } else {
    addNested(options, into?.parent ?? null, roots);
  }

  const finish = (items: CascadingNode[]) => {
    for (const node of items) {
      node.lazy =
        !node.leaf &&
        node.children.length === 0 &&
        node.raw['isLeaf'] === false;
      if (node.children.length > 0) node.leaf = false;
      const levelOk = config.selectableLevels
        ? config.selectableLevels.includes(node.level)
        : true;
      const leafOk = config.leafOnly
        ? node.children.length === 0 && !node.lazy
        : true;
      node.selectable = levelOk && leafOk;
      finish(node.children);
    }
  };
  finish(roots);
  if (into) into.parent.children = roots;
  if (config.sort) {
    const collator = new Intl.Collator(config.locale, {
      numeric: config.numericSort ?? false,
    });
    const compare =
      typeof config.sort === 'function'
        ? config.sort
        : (a: CascadingNode, b: CascadingNode) =>
            collator.compare(a.label, b.label);
    const order = (items: CascadingNode[]) => {
      items.sort(compare);
      for (const node of items) order(node.children);
    };
    order(roots);
  }
  return { roots, nodes, problems, size: nodes.size };
}

export function cascadingSelectPath(node: CascadingNode): CascadingNode[] {
  const path: CascadingNode[] = [];
  for (let at: CascadingNode | null = node; at; at = at.parent)
    path.unshift(at);
  return path;
}

export function cascadingSelectFindByPath(
  roots: readonly CascadingNode[],
  path: readonly unknown[],
): CascadingNode | undefined {
  let level: readonly CascadingNode[] = roots;
  let found: CascadingNode | undefined;
  for (const value of path) {
    found = level.find(
      (node) => node.value === value || text(node.value) === text(value),
    );
    if (!found) return undefined;
    level = found.children;
  }
  return found;
}

/** Finds nodes by the last value of a partial path; used to resolve a leaf value. */
export function cascadingSelectResolve(
  roots: readonly CascadingNode[],
  partial: readonly unknown[],
): CascadingNode[] {
  const wanted = partial.map(text);
  const out: CascadingNode[] = [];
  const visit = (items: readonly CascadingNode[]) => {
    for (const node of items) {
      const chain = cascadingSelectPath(node).map((n) => text(n.value));
      if (
        chain.length >= wanted.length &&
        wanted.every(
          (value, i) => chain[chain.length - wanted.length + i] === value,
        )
      )
        out.push(node);
      visit(node.children);
    }
  };
  visit(roots);
  return out;
}

export function cascadingSelectWalk(
  roots: readonly CascadingNode[],
  visit: (node: CascadingNode) => void,
): void {
  for (const node of roots) {
    visit(node);
    cascadingSelectWalk(node.children, visit);
  }
}

export function cascadingSelectLeaves(node: CascadingNode): CascadingNode[] {
  return node.children.length === 0
    ? [node]
    : node.children.flatMap(cascadingSelectLeaves);
}

export type CascadingValueMode = 'path' | 'leaf' | 'object' | 'string';

export function cascadingSelectFormat(
  node: CascadingNode,
  mode: CascadingValueMode,
  separator = '/',
): unknown {
  const path = cascadingSelectPath(node);
  switch (mode) {
    case 'leaf':
      return node.value;
    case 'object':
      return {
        value: node.value,
        label: node.label,
        path: path.map((n) => n.value),
        labels: path.map((n) => n.label),
      };
    case 'string':
      return path.map((n) => text(n.value)).join(separator);
    default:
      return path.map((n) => n.value);
  }
}

/** Reads one value in any format back to a node. */
export function cascadingSelectParseOne(
  roots: readonly CascadingNode[],
  value: unknown,
  mode: CascadingValueMode,
  separator = '/',
): CascadingNode | undefined {
  if (value === undefined || value === null) return undefined;
  if (mode === 'leaf') return cascadingSelectResolve(roots, [value])[0];
  if (mode === 'string')
    return cascadingSelectFindByPath(roots, text(value).split(separator));
  if (mode === 'object' && typeof value === 'object')
    return cascadingSelectFindByPath(
      roots,
      (value as { path?: unknown[] }).path ?? [],
    );
  return Array.isArray(value)
    ? cascadingSelectFindByPath(roots, value as unknown[])
    : undefined;
}

export type CascadingCheckState = 'checked' | 'indeterminate' | 'unchecked';

export function cascadingSelectCheckState(
  node: CascadingNode,
  checked: ReadonlySet<string>,
  strict: boolean,
): CascadingCheckState {
  if (strict || node.children.length === 0)
    return checked.has(node.key) ? 'checked' : 'unchecked';
  const leaves = cascadingSelectLeaves(node).filter((n) => !n.disabled);
  const on = leaves.filter((n) => checked.has(n.key)).length;
  if (leaves.length > 0 && on === leaves.length) return 'checked';
  return on > 0 ? 'indeterminate' : 'unchecked';
}

/** Toggles a node in a checked set, propagating to descendants unless strict. */
export function cascadingSelectToggle(
  checked: Set<string>,
  node: CascadingNode,
  strict: boolean,
  force?: boolean,
): Set<string> {
  const next = new Set(checked);
  const on =
    force ?? cascadingSelectCheckState(node, checked, strict) !== 'checked';
  const targets = strict
    ? [node]
    : cascadingSelectLeaves(node).filter((n) => !n.disabled);
  for (const target of targets)
    if (on) next.add(target.key);
    else next.delete(target.key);
  return next;
}

export type CascadingCheckStrategy = 'all' | 'parent' | 'child';

/** The nodes that make up the value of a checked set under a strategy. */
export function cascadingSelectResult(
  roots: readonly CascadingNode[],
  checked: ReadonlySet<string>,
  strict: boolean,
  strategy: CascadingCheckStrategy,
): CascadingNode[] {
  const out: CascadingNode[] = [];
  const visit = (node: CascadingNode) => {
    const state = cascadingSelectCheckState(node, checked, strict);
    if (strict) {
      if (state === 'checked') out.push(node);
      node.children.forEach(visit);
      return;
    }
    if (node.children.length === 0) {
      if (state === 'checked') out.push(node);
      return;
    }
    if (state === 'checked' && strategy === 'parent') {
      out.push(node);
      return;
    }
    if (state === 'checked' && strategy === 'all') out.push(node);
    node.children.forEach(visit);
  };
  roots.forEach(visit);
  return out;
}

export interface CascadingSearchOptions {
  fields?: readonly ('label' | 'value' | 'description' | 'keywords')[];
  leavesOnly?: boolean;
  ignoreCase?: boolean;
  ignoreAccents?: boolean;
  normalize?: (text: string) => string;
  filter?: (node: CascadingNode, query: string) => boolean;
  fuzzy?: boolean;
  limit?: number;
  sort?: boolean | ((a: CascadingNode, b: CascadingNode) => number);
  locale?: string;
}

export function cascadingSelectNormalize(
  value: string,
  options: CascadingSearchOptions = {},
): string {
  let out = options.normalize ? options.normalize(value) : value;
  if (options.ignoreAccents ?? true)
    out = out.normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (options.ignoreCase ?? true) out = out.toLocaleLowerCase(options.locale);
  return out;
}

function fuzzyMatch(haystack: string, needle: string): boolean {
  let at = 0;
  for (const char of haystack) if (char === needle[at]) at += 1;
  return at === needle.length;
}

export function cascadingSelectMatches(
  node: CascadingNode,
  query: string,
  options: CascadingSearchOptions = {},
): boolean {
  if (options.filter) return options.filter(node, query);
  const needle = cascadingSelectNormalize(query.trim(), options);
  if (!needle) return false;
  const fields = options.fields ?? ['label', 'keywords'];
  const texts: string[] = [];
  if (fields.includes('label')) texts.push(node.label);
  if (fields.includes('value')) texts.push(text(node.value));
  if (fields.includes('description') && node.description)
    texts.push(node.description);
  if (fields.includes('keywords')) texts.push(...node.keywords);
  return texts.some((item) => {
    const hay = cascadingSelectNormalize(item, options);
    return options.fuzzy ? fuzzyMatch(hay, needle) : hay.includes(needle);
  });
}

export interface CascadingSearchResult {
  node: CascadingNode;
  path: CascadingNode[];
}

export function cascadingSelectSearch(
  roots: readonly CascadingNode[],
  query: string,
  options: CascadingSearchOptions = {},
): CascadingSearchResult[] {
  const out: CascadingSearchResult[] = [];
  cascadingSelectWalk(roots, (node) => {
    if (options.leavesOnly && node.children.length > 0) return;
    if (cascadingSelectMatches(node, query, options))
      out.push({ node, path: cascadingSelectPath(node) });
  });
  if (options.sort) {
    const compare =
      typeof options.sort === 'function'
        ? options.sort
        : (a: CascadingNode, b: CascadingNode) =>
            new Intl.Collator(options.locale).compare(a.label, b.label);
    out.sort((a, b) => compare(a.node, b.node));
  }
  return options.limit === undefined ? out : out.slice(0, options.limit);
}

export interface CascadingSegment {
  text: string;
  match: boolean;
}

/** Splits a label into matched and unmatched pieces for highlighting. */
export function cascadingSelectHighlight(
  label: string,
  query: string,
  options: CascadingSearchOptions = {},
): CascadingSegment[] {
  const needle = cascadingSelectNormalize(query.trim(), options);
  if (!needle) return [{ text: label, match: false }];
  const chars = [...label];
  const folded = chars.map((c) => cascadingSelectNormalize(c, options));
  const joined = folded.join('');
  const at = joined.indexOf(needle);
  if (at < 0 || folded.some((c) => c.length !== 1))
    return [{ text: label, match: false }];
  return [
    { text: chars.slice(0, at).join(''), match: false },
    { text: chars.slice(at, at + needle.length).join(''), match: true },
    { text: chars.slice(at + needle.length).join(''), match: false },
  ].filter((part) => part.text);
}

/** Plain-text path of a node, e.g. for the field and for announcements. */
export function cascadingSelectPathText(
  node: CascadingNode,
  separator = ' / ',
  leafOnly = false,
): string {
  return leafOnly
    ? node.label
    : cascadingSelectPath(node)
        .map((n) => n.label)
        .join(separator);
}

/** Replaces `{n}` and `{count, plural, one {...} other {...}}` in a message. */
export function cascadingSelectFormatMessage(
  template: string,
  values: Record<string, string | number>,
  locale = 'en',
): string {
  const plural = /\{(\w+),\s*plural,\s*((?:\w+\s*\{[^}]*\}\s*)+)\}/g;
  return template
    .replace(plural, (_all, name: string, cases: string) => {
      const count = Number(values[name] ?? 0);
      const table = new Map<string, string>();
      for (const part of cases.matchAll(/(\w+)\s*\{([^}]*)\}/g))
        table.set(part[1] ?? '', part[2] ?? '');
      const rule = new Intl.PluralRules(locale).select(count);
      return (table.get(rule) ?? table.get('other') ?? '').replace(
        '#',
        String(count),
      );
    })
    .replace(/\{(\w+)\}/g, (_all, name: string) => String(values[name] ?? ''));
}

/** Rows to render for a long column: first, last and padding heights. */
export function cascadingSelectWindow(
  count: number,
  rowHeight: number,
  overscan: number,
  scrollTop: number,
  viewport: number,
): { start: number; end: number; before: number; after: number } {
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const end = Math.min(
    count,
    Math.ceil((scrollTop + viewport) / rowHeight) + overscan,
  );
  return {
    start,
    end,
    before: start * rowHeight,
    after: Math.max(0, count - end) * rowHeight,
  };
}
