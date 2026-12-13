import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewGroupAggregate } from './groupaggs.js';
import type { WarDataViewSectionOptions } from './groupgrid.js';
import type { WarDataViewIndexBarConfig } from './groupindex.js';
import type {
  WarDataViewGroupableField,
  WarDataViewGroupPanelConfig,
} from './grouppanel.js';
import type {
  WarDataViewGroupContext,
  WarDataViewTemplateResult,
  WarDataViewGroupSpec,
  WarDataViewItem,
} from './types.js';

type Entry = [string | number, WarDataViewItem];

export interface WarDataViewGroupInfo {
  /** Stable identity: the plain key at level 0, a JSON key path deeper. */
  key: string;
  label: string;
  level: number;
  parentKey?: string;
  keyPath: string[];
  count: number;
  /** Items under the group after filtering, including descendants. */
  leafCount?: number;
  childCount?: number;
  aggregates?: Record<string, unknown>;
  /** Keys of every item under the group. */
  keys?: (string | number)[];
}

export interface WarDataViewGroupsChange {
  groups: WarDataViewGroupInfo[];
}

export interface WarDataViewExpansionAdapter {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}
export interface WarDataViewExpansionPersistence {
  storage: 'local' | 'session' | WarDataViewExpansionAdapter;
  key: string;
  version?: number;
  /** Write debounce in milliseconds, default 250. */
  debounce?: number;
}

export type WarDataViewGroupSort =
  | 'asc'
  | 'desc'
  | 'source'
  | ((a: WarDataViewGroupInfo, b: WarDataViewGroupInfo) => number);

/** Extra grouping options, set through the single `groupOptions` property. */
export interface WarDataViewGroupOptions {
  /** One sort for every level, or one entry per level. */
  groupSort?: WarDataViewGroupSort | WarDataViewGroupSort[];
  /** 'key', 'count' or an aggregate id. */
  groupSortBy?: string | string[];
  /** Keys that come first, in this order (one list, or one per level). */
  groupOrder?: string[] | string[][];
  /** Initial expansion, for every level or per level. Default true. */
  groupsExpandedByDefault?: boolean | boolean[];
  expansionPersistence?: WarDataViewExpansionPersistence;
  /** Label of the group for null and undefined keys. Default 'Ungrouped'. */
  nullGroupLabel?: string;
  /** Puts empty strings in the null group. Default false. */
  treatEmptyStringAsNull?: boolean;
  nullGroupPosition?: 'first' | 'last' | 'sorted';
  /** Predefined keys per level (one list, or one per level). */
  groupKeys?: string[] | string[][];
  /** Renders predefined keys that have no items. */
  showEmptyGroups?: boolean;
  /** Message inside an empty, expanded group. */
  emptyGroupMessage?: string;
  /** Header count: false hides it, 'leaves' (default) counts items, 'children' counts subgroups. */
  groupCount?: boolean | 'leaves' | 'children';
  /** Formats the count; the output is rendered as text. */
  groupAggregates?: WarDataViewGroupAggregate[];
  /** Renders the footer of an expanded group. */
  groupFooterTemplate?: (
    context: WarDataViewGroupContext,
  ) => WarDataViewTemplateResult;
  /** Extra class for a header, per group. */
  groupHeaderClass?: string | ((group: WarDataViewGroupContext) => string);
  /** Shows the interactive group-by panel. */
  groupPanel?: boolean | WarDataViewGroupPanelConfig;
  groupableFields?: WarDataViewGroupableField[];
  /** Alphabetical jump bar over the top-level groups. */
  indexBar?: boolean | WarDataViewIndexBarConfig;
  indexKey?: (group: WarDataViewGroupInfo) => string;
  /** Expand the target group when jumping. Default true. */
  indexJumpExpands?: boolean;
  /** Gap between items inside a section of a grouped grid. */
  itemGap?: number | string;
  /** Gap between sections. */
  sectionGap?: number | string;
  /** Per-section grid overrides. */
  sectionOptions?: (
    group: WarDataViewGroupContext,
  ) => WarDataViewSectionOptions;
  /** Tri-state selection checkbox on group headers. */
  groupSelectable?: boolean;
  /** Selection ignores items the filter hides. Default false. */
  selectionRespectsFilter?: boolean;
  /** Expands every group that has matches while a search is active. */
  autoExpandOnSearch?: boolean;
  /** Restores the pre-search expansion when the search clears. Default true. */
  restoreExpansionOnClear?: boolean;
  groupSummaryPosition?: 'header' | 'footer' | 'both';
  grandTotal?: boolean;
  groupCountFormat?: (count: number, group: WarDataViewGroupInfo) => string;
  /** BCP 47 locale for count formatting. */
  locale?: string;
}

export interface WarDataViewGroupingOptions extends WarDataViewGroupOptions {
  groupBy: WarDataViewGroupSpec | WarDataViewGroupSpec[] | undefined;
  groupHeaderLabel?: (key: string, group: WarDataViewGroupInfo) => string;
  groupKeyEquals?: (a: unknown, b: unknown) => boolean;
  maxGroupDepth?: number;
}

interface Node extends WarDataViewGroupInfo {
  raw: unknown;
  aggregates?: Record<string, unknown>;
  entries: Entry[];
  children: Node[];
}

const UNGROUPED = 'Ungrouped';
/** Stable key of the null group, independent of its label. */
export const NULL_GROUP_KEY = '__null__';

/** Resolves a dot-notation path such as `owner.team`. */
export function resolveGroupPath(item: unknown, path: string): unknown {
  let current: unknown = item;
  for (const part of path.split('.')) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

const isPrimitive = (value: unknown): boolean =>
  value == null || (typeof value !== 'object' && typeof value !== 'function');

function describeKey(value: unknown): { raw: unknown; label?: string } {
  if (
    value &&
    typeof value === 'object' &&
    !(value instanceof Date) &&
    'key' in value
  ) {
    const wrapped = value as { key: unknown; label?: unknown };
    return {
      raw: wrapped.key,
      label:
        wrapped.label == null
          ? undefined
          : typeof wrapped.label === 'string'
            ? wrapped.label
            : JSON.stringify(wrapped.label),
    };
  }
  return { raw: value };
}

function textOf(raw: unknown): string {
  if (raw == null) return NULL_GROUP_KEY;
  if (raw instanceof Date) return raw.toISOString();
  return typeof raw === 'object'
    ? JSON.stringify(raw)
    : typeof raw === 'string'
      ? raw
      : JSON.stringify(raw);
}

/** Normalised, de-duplicated level specs; extra field levels are ignored with a warning. */
export function normaliseGroupSpecs(
  by: WarDataViewGroupSpec | WarDataViewGroupSpec[] | undefined,
  maxDepth = Infinity,
): WarDataViewGroupSpec[] {
  if (by == null || by === '') return [];
  const list = Array.isArray(by) ? by : [by];
  const seen = new Set<unknown>();
  const out: WarDataViewGroupSpec[] = [];
  for (const spec of list) {
    if (spec == null || spec === '') continue;
    if (seen.has(spec)) {
      console.warn(
        `WarDataView: duplicate groupBy entry "${String(spec)}" ignored`,
      );
      continue;
    }
    seen.add(spec);
    out.push(spec);
  }
  return out.slice(0, Math.max(1, maxDepth));
}

function compareKeys(a: Node, b: Node): number {
  if (typeof a.raw === 'number' && typeof b.raw === 'number')
    return a.raw - b.raw;
  return a.key.localeCompare(b.key, undefined, { numeric: true });
}

function sortNodes(
  nodes: Node[],
  level: number,
  options: WarDataViewGroupingOptions,
): void {
  const sort = Array.isArray(options.groupSort)
    ? options.groupSort[level]
    : options.groupSort;
  const by = Array.isArray(options.groupSortBy)
    ? options.groupSortBy[level]
    : options.groupSortBy;
  const explicit = options.groupOrder ?? options.groupKeys;
  const order = Array.isArray(explicit?.[0])
    ? (explicit as string[][])[level]
    : (explicit as string[] | undefined);
  const rank = (node: Node): number => {
    const at = order?.indexOf(node.key) ?? -1;
    return at < 0 ? Infinity : at;
  };
  const metric = (node: Node): number => {
    if (by === 'count') return node.count;
    const value = by && by !== 'key' ? node.aggregates?.[by] : undefined;
    return typeof value === 'number' ? value : 0;
  };
  const direction = sort === 'desc' ? -1 : 1;
  const compare = (a: Node, b: Node): number => {
    if (typeof sort === 'function') return sort(a, b);
    if (by && by !== 'key') {
      const delta = (metric(a) - metric(b)) * direction;
      return delta || compareKeys(a, b);
    }
    return compareKeys(a, b) * direction;
  };
  const sorting =
    sort === 'asc' ||
    sort === 'desc' ||
    typeof sort === 'function' ||
    (by && by !== 'key');
  if (!sorting && !order?.length) return;
  const source = new Map(nodes.map((n, i) => [n, i]));
  nodes.sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra === Infinity ? 1 : rb === Infinity ? -1 : ra - rb;
    return sorting ? compare(a, b) : source.get(a)! - source.get(b)!;
  });
}

function addEmptyGroups(
  nodes: Node[],
  level: number,
  parent: Node | undefined,
  options: WarDataViewGroupingOptions,
): void {
  if (!options.showEmptyGroups || !options.groupKeys) return;
  const keys = Array.isArray(options.groupKeys[0])
    ? ((options.groupKeys as string[][])[level] ?? [])
    : (options.groupKeys as string[]);
  if (!Array.isArray(options.groupKeys[0]) && level > 0) return;
  for (const text of keys) {
    if (nodes.some((n) => n.keyPath.at(-1) === text)) continue;
    const keyPath = [...(parent?.keyPath ?? []), text];
    nodes.push({
      key: level === 0 ? text : JSON.stringify(keyPath),
      label: text,
      level,
      parentKey: parent?.key,
      keyPath,
      count: 0,
      raw: text,
      entries: [],
      children: [],
    });
  }
}

function placeNullGroup(
  nodes: Node[],
  position: WarDataViewGroupOptions['nullGroupPosition'],
): void {
  if (!position || position === 'sorted') return;
  const at = nodes.findIndex((n) => n.keyPath.at(-1) === NULL_GROUP_KEY);
  if (at < 0) return;
  const [node] = nodes.splice(at, 1);
  if (position === 'first') nodes.unshift(node!);
  else nodes.push(node!);
}

/** Builds the group hierarchy; each key function runs once per item. */
export function buildGroupTree(
  entries: Entry[],
  options: WarDataViewGroupingOptions,
): Node[] {
  const specs = normaliseGroupSpecs(options.groupBy, options.maxGroupDepth);
  if (!specs.length) return [];
  const equals = options.groupKeyEquals;
  let warned = false;
  const split = (
    list: Entry[],
    level: number,
    parent: Node | undefined,
  ): Node[] => {
    const spec = specs[level]!;
    const nodes: Node[] = [];
    const byText = new Map<string, Node>();
    for (const entry of list) {
      let value: unknown;
      try {
        value =
          typeof spec === 'function'
            ? spec(entry[1])
            : resolveGroupPath(entry[1], spec);
      } catch {
        value = null;
      }
      const described = describeKey(value);
      const raw =
        options.treatEmptyStringAsNull && described.raw === ''
          ? null
          : described.raw;
      const label = raw == null ? undefined : described.label;
      let node: Node | undefined;
      const id = raw == null ? 'null' : `${typeof raw}:${textOf(raw)}`;
      if (equals && raw != null)
        node = nodes.find((n) => n.raw != null && equals(n.raw, raw));
      else {
        if (!isPrimitive(raw) && !(raw instanceof Date) && !warned) {
          warned = true;
          console.warn(
            'WarDataView: non-primitive group keys need groupKeyEquals',
          );
        }
        node = byText.get(id);
      }
      if (!node) {
        const text = textOf(raw);
        const keyPath = [...(parent?.keyPath ?? []), text];
        const created: Node = {
          key: level === 0 ? text : JSON.stringify(keyPath),
          label:
            label ??
            (raw == null
              ? (options.nullGroupLabel ?? UNGROUPED)
              : text === ''
                ? '(empty)'
                : text),
          level,
          parentKey: parent?.key,
          keyPath,
          count: 0,
          raw,
          entries: [],
          children: [],
        };
        byText.set(id, created);
        nodes.push(created);
        node = created;
      }
      node.entries.push(entry);
      node.count++;
    }
    addEmptyGroups(nodes, level, parent, options);
    dataViewFeatures.attachAggregates?.(nodes, options);
    sortNodes(nodes, level, options);
    placeNullGroup(nodes, options.nullGroupPosition);
    for (const node of nodes) {
      if (options.groupHeaderLabel)
        node.label = options.groupHeaderLabel(node.key, node);
      if (level + 1 < specs.length)
        node.children = split(node.entries, level + 1, node);
    }
    return nodes;
  };
  return split(entries, 0, undefined);
}

const cache = new WeakMap<
  object,
  { entries: Entry[]; refs: unknown[]; tree: Node[] }
>();

/** Memoised tree: regroups only when items or grouping options change. */
export function groupTreeFor(
  host: object,
  entries: Entry[],
  options: WarDataViewGroupingOptions,
): Node[] {
  const refs = [
    options.groupBy,
    options.groupHeaderLabel,
    options.groupKeyEquals,
    options.maxGroupDepth,
    options.groupSort,
    options.groupSortBy,
    options.groupOrder,
    options.nullGroupLabel,
    options.treatEmptyStringAsNull,
    options.nullGroupPosition,
    options.groupKeys,
    options.showEmptyGroups,
    options.groupAggregates,
    options.groupCount,
  ];
  const hit = cache.get(host);
  if (
    hit &&
    hit.entries.length === entries.length &&
    hit.refs.length === refs.length &&
    hit.refs.every((r, i) => r === refs[i]) &&
    hit.entries.every(
      (e, i) => e[1] === entries[i]![1] && e[0] === entries[i]![0],
    )
  )
    return hit.tree;
  const tree = buildGroupTree(entries, options);
  cache.set(host, { entries: [...entries], refs, tree });
  return tree;
}

function countText(node: Node, options?: WarDataViewGroupOptions): string {
  const mode = options?.groupCount ?? 'leaves';
  if (mode === false) return '';
  const value =
    mode === 'children' && node.children.length
      ? node.children.length
      : node.count;
  const info = {
    ...node,
    leafCount: node.count,
    childCount: node.children.length,
  };
  const text = options?.groupCountFormat
    ? options.groupCountFormat(value, info)
    : new Intl.NumberFormat(options?.locale).format(value);
  return options?.groupCountFormat ? text : `(${text})`;
}

/** Flat render list: a group, then (when expanded) its children or its items. */
export function flattenGroups(
  tree: Node[],
  toggle: (key: string) => void,
  isCollapsed: (group: WarDataViewGroupInfo) => boolean,
  options?: WarDataViewGroupOptions,
): WarDataViewGroupContext[] {
  const out: WarDataViewGroupContext[] = [];
  const visit = (nodes: Node[]): void => {
    nodes.forEach((node, index) => {
      const collapsed = isCollapsed(node);
      out.push({
        key: node.key,
        label: node.label,
        count: node.count,
        items: node.children.length ? [] : node.entries.map(([, i]) => i),
        collapsed,
        expanded: !collapsed,
        toggle: () => toggle(node.key),
        entries: node.children.length ? [] : node.entries,
        level: node.level,
        parentKey: node.parentKey,
        keyPath: node.keyPath,
        siblings: nodes.length,
        position: index + 1,
        leafCount: node.count,
        childCount: node.children.length,
        aggregates: node.aggregates,
        keys: node.entries.map(([k]) => k),
        summaryText: (node as { aggregateText?: string }).aggregateText,
        countText: countText(node, options),
      } as WarDataViewGroupContext);
      if (!collapsed) visit(node.children);
    });
  };
  visit(tree);
  return out;
}

/** Every group of the tree in rendered order, collapsed or not. */
export function listGroups(tree: Node[]): WarDataViewGroupInfo[] {
  const out: WarDataViewGroupInfo[] = [];
  const visit = (nodes: Node[]): void => {
    for (const n of nodes) {
      out.push({
        key: n.key,
        label: n.label,
        level: n.level,
        parentKey: n.parentKey,
        keyPath: n.keyPath,
        count: n.count,
        leafCount: n.count,
        childCount: n.children.length,
        aggregates: n.aggregates,
        keys: n.entries.map(([k]) => k),
      });
      visit(n.children);
    }
  };
  visit(tree);
  return out;
}

/** Stable signature used to emit groupsChange only when the grouping changed. */
export function groupsSignature(groups: WarDataViewGroupInfo[]): string {
  return groups
    .map(
      (g) =>
        `${g.key}:${g.count}:${g.aggregates ? JSON.stringify(g.aggregates) : ''}`,
    )
    .join('|');
}

registerDataViewFeatures({
  groupTreeFor,
  flattenGroups,
  listGroups,
  groupsSignature,
});
