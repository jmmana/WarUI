import type { CascadingAccessor, CascadingProblem, CascadingNode, CascadingTreeConfig, CascadingTree } from './cascading-select-tree-types.js';

export const SEP = '␟';

export function read(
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

export function text(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean')
    return String(value);
  return JSON.stringify(value);
}

export function localised(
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
