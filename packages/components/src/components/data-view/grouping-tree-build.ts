import type { WarDataViewGroupSpec } from './types.js';
import { dataViewFeatures } from './features.js';
import { NULL_GROUP_KEY, type Node, type WarDataViewGroupingOptions, type WarDataViewGroupOptions, type Entry, resolveGroupPath, describeKey, isPrimitive, UNGROUPED } from './grouping-describe.js';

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
    let nodes: Node[] | undefined;
    ({ nodes, warned } = computeSpec(specs, level, list, options, equals, warned, parent));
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

/** Computes spec for split. */
function computeSpec(specs: WarDataViewGroupSpec[], level: number, list: Entry[], options: WarDataViewGroupingOptions, equals: ((a: unknown, b: unknown) => boolean) | undefined, warned: boolean, parent: Node | undefined) {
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
    const raw = options.treatEmptyStringAsNull && described.raw === ''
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
          'WarDataView: non-primitive group keys need groupKeyEquals'
        );
      }
      node = byText.get(id);
    }
    if (!node) {
      const created: Node = computeText(raw, parent, level, label, options, byText, id, nodes);
      node = created;
    }
    node.entries.push(entry);
    node.count++;
  }
  addEmptyGroups(nodes, level, parent, options);
  dataViewFeatures.attachAggregates?.(nodes, options);
  sortNodes(nodes, level, options);
  placeNullGroup(nodes, options.nullGroupPosition);
  return { nodes, warned };
}

/** Computes text for buildGroupTree. */
function computeText(raw: unknown, parent: Node | undefined, level: number, label: string | undefined, options: WarDataViewGroupingOptions, byText: Map<string, Node>, id: string, nodes: Node[]) {
  const text = textOf(raw);
  const keyPath = [...(parent?.keyPath ?? []), text];
  const created: Node = {
    key: level === 0 ? text : JSON.stringify(keyPath),
    label: label ??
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
  return created;
}
