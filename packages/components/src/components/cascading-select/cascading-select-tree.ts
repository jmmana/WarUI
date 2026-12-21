import type { CascadingAccessor, CascadingProblem, CascadingNode, CascadingTreeConfig, CascadingTree } from './cascading-select-tree-types.js';
import { resolveNodeFlags, applyNodeSort } from './cascading-select-tree-order.js';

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
interface BuildContext {
  config: CascadingTreeConfig;
  names: NonNullable<CascadingTreeConfig['fieldNames']>;
  labelField: CascadingAccessor | undefined;
  valueField: CascadingAccessor | undefined;
  childrenField: CascadingAccessor | undefined;
  problems: CascadingProblem[];
  nodes: Map<string, CascadingNode>;
}

/** Collect extra search keywords from the reading and keywords fields. */
function getKeywords(
  raw: Record<string, unknown>,
  config: CascadingTreeConfig,
): string[] {
  return [
    ...(config.readingField ? [text(raw[config.readingField])] : []),
    ...(config.keywordsField && Array.isArray(raw[config.keywordsField])
      ? (raw[config.keywordsField] as unknown[]).map(text)
      : []),
  ].filter(Boolean);
}

/** Copy optional display fields (icon, description, badge, title, meta, group) onto a node. */
function applyOptionalFields(
  node: CascadingNode,
  raw: Record<string, unknown>,
  ctx: BuildContext,
): void {
  const { names, config } = ctx;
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
}

/** Create one tree node from a raw option, or undefined when hidden. */
function createNode(
  ctx: BuildContext,
  raw: Record<string, unknown>,
  parent: CascadingNode | null,
): CascadingNode | undefined {
  const { config, names, problems, nodes } = ctx;
  if (config.visibleWhen && !config.visibleWhen(raw, config.context))
    return undefined;
  const value = read(raw, ctx.valueField, 'value', problems);
  const label =
    localised(raw, config) ??
    text(read(raw, ctx.labelField, 'label', problems) ?? value);
  if (!label)
    problems.push({
      kind: 'missing-label',
      message: 'Option without label',
      value,
    });
  const key = (parent ? parent.key + SEP : '') + text(value);
  const flagged = config.isLeaf ? config.isLeaf(raw) : raw['isLeaf'] === true;
  const disabledReason = raw['disabledReason'];
  const node: CascadingNode = {
    key,
    value,
    label,
    raw,
    level: parent ? parent.level + 1 : 0,
    parent,
    children: [],
    disabled: Boolean(read(raw, names.disabled, 'disabled', problems)),
    ...(typeof disabledReason === 'string' ? { disabledReason } : {}),
    leaf: flagged,
    lazy: false,
    selectable: true,
    keywords: getKeywords(raw, config),
  };
  applyOptionalFields(node, raw, ctx);
  if (nodes.has(key))
    problems.push({
      kind: 'duplicate',
      message: `Duplicate value "${text(value)}" under the same parent`,
      value,
    });
  nodes.set(key, node);
  return node;
}

/** Recursively add nested options (children field) under a parent. */
function createNestedNodes(
  ctx: BuildContext,
  items: readonly unknown[],
  parent: CascadingNode | null,
  into: CascadingNode[],
): void {
  for (const item of items) {
    if (typeof item !== 'object' || item === null) continue;
    const raw = item as Record<string, unknown>;
    const node = createNode(ctx, raw, parent);
    if (!node) continue;
    into.push(node);
    const kids = read(raw, ctx.childrenField, 'children', ctx.problems);
    if (Array.isArray(kids)) createNestedNodes(ctx, kids, node, node.children);
  }
}

/** Group non-root flat options under their parent id, reporting orphans. */
function getChildrenByParent(
  ctx: BuildContext,
  list: Record<string, unknown>[],
  isRoot: (raw: Record<string, unknown>) => boolean,
  byId: Map<unknown, Record<string, unknown>>,
): Map<unknown, Record<string, unknown>[]> {
  const idField = ctx.config.idField as string;
  const parentField = ctx.config.parentField as string;
  const children = new Map<unknown, Record<string, unknown>[]>();
  for (const raw of list) {
    const parent = raw[parentField];
    if (isRoot(raw)) continue;
    if (!byId.has(parent)) {
      ctx.problems.push({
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
  return children;
}

/** Build roots from flat options linked by idField and parentField. */
function createFlatNodes(
  ctx: BuildContext,
  list: Record<string, unknown>[],
  roots: CascadingNode[],
): void {
  const { config, problems } = ctx;
  const idField = config.idField as string;
  const parentField = config.parentField as string;
  const byId = new Map<unknown, Record<string, unknown>>();
  for (const raw of list) byId.set(raw[idField], raw);
  const isRoot = (raw: Record<string, unknown>) => {
    const parent = raw[parentField];
    return config.rootValue === undefined
      ? parent === undefined || parent === null
      : parent === config.rootValue;
  };
  const reachable = new Set<unknown>();
  const children = getChildrenByParent(ctx, list, isRoot, byId);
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
    const node = createNode(ctx, { ...raw, value: raw['value'] ?? id }, parent);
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
}

/** Report accessor field names that no option contains. */
function applyFieldChecks(
  ctx: BuildContext,
  list: Record<string, unknown>[],
): void {
  for (const [accessor, name] of [
    [ctx.labelField, 'label'],
    [ctx.valueField, 'value'],
  ] as const) {
    if (typeof accessor === 'string' && list.length > 0) {
      if (!list.some((item) => accessor in item))
        ctx.problems.push({
          kind: 'unknown-field',
          message: `Field "${accessor}" (${name}) is not present in any option`,
        });
    }
  }
}

/** Normalises a user supplied option list (nested or flat) into a tree. */
export function createCascadingSelectTree(
  options: readonly unknown[],
  config: CascadingTreeConfig = {},
  into?: { parent: CascadingNode; nodes: Map<string, CascadingNode> },
): CascadingTree {
  const names = config.fieldNames ?? {};
  const ctx: BuildContext = {
    config,
    names,
    labelField: config.labelField ?? names.label,
    valueField: config.valueField ?? names.value,
    childrenField: config.childrenField ?? names.children,
    problems: [],
    nodes: into?.nodes ?? new Map<string, CascadingNode>(),
  };
  const list = options.filter(
    (item): item is Record<string, unknown> =>
      typeof item === 'object' && item !== null,
  );
  applyFieldChecks(ctx, list);
  const roots: CascadingNode[] = [];
  if (config.idField && config.parentField && !into) createFlatNodes(ctx, list, roots);
  else createNestedNodes(ctx, options, into?.parent ?? null, roots);
  resolveNodeFlags(roots, config);
  if (into) into.parent.children = roots;
  if (config.sort) applyNodeSort(roots, config);
  return { roots, nodes: ctx.nodes, problems: ctx.problems, size: ctx.nodes.size };
}

export { createCascadingSelectTree as cascadingSelectBuildTree };
