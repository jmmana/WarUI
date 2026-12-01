import { GridConfigError } from './create-grid.js';
import {
  evaluateFilterLeaf,
  validateFilterLeaf,
  type FilterFieldSpec,
  type FilterIssue,
  type FilterLeaf,
} from './filter-nodes.js';

/** Default maximum nesting depth of group nodes. */
export const defaultMaxFilterDepth = 8;

export interface FilterAndOr {
  readonly type: 'and' | 'or';
  readonly children: readonly FilterNode[];
}

export interface FilterNot {
  readonly type: 'not';
  readonly child: FilterNode;
}

export type FilterGroup = FilterAndOr | FilterNot;

export type FilterNode = FilterLeaf | FilterGroup;

export interface FilterGroupOptions {
  /** Largest accepted group nesting depth. Defaults to 8. */
  readonly maxFilterDepth?: number;
}

export interface FilterTreeValidation {
  readonly valid: boolean;
  readonly errors: readonly FilterIssue[];
  /** The canonical tree with coerced leaf values. Present only when valid. */
  readonly node?: FilterNode;
}

export const and = (...children: FilterNode[]): FilterGroup => ({
  type: 'and',
  children,
});

export const or = (...children: FilterNode[]): FilterGroup => ({
  type: 'or',
  children,
});

export const not = (child: FilterNode): FilterGroup => ({
  type: 'not',
  child,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function maxDepth(options: FilterGroupOptions): number {
  const max = options.maxFilterDepth ?? defaultMaxFilterDepth;
  if (!Number.isSafeInteger(max) || max < 1)
    throw new GridConfigError(
      'maxFilterDepth',
      'expected a positive safe integer',
    );
  return max;
}

/**
 * Validates an untrusted filter tree. Leaves follow validateFilterLeaf, a not
 * node needs exactly one child and group depth is bounded by maxFilterDepth.
 * Empty and single-child groups are valid here and removed by normalizeFilter.
 */
export function validateFilterNode(
  input: unknown,
  fields: Readonly<Record<string, FilterFieldSpec>>,
  options: FilterGroupOptions = {},
): FilterTreeValidation {
  const max = maxDepth(options);
  const errors: FilterIssue[] = [];
  const fail = (path: string, message: string): undefined => {
    errors.push({ path, message });
    return undefined;
  };
  const walk = (
    value: unknown,
    path: string,
    depth: number,
  ): FilterNode | undefined => {
    if (!isRecord(value)) return fail(path, 'expected an object');
    const type = value.type;
    if (type === undefined) {
      const result = validateFilterLeaf(value, fields);
      for (const issue of result.errors)
        errors.push({
          path: issue.path.replace(/^filter/, path),
          message: issue.message,
        });
      return result.leaf;
    }
    if (type !== 'and' && type !== 'or' && type !== 'not')
      return fail(`${path}.type`, 'expected "and", "or" or "not"');
    if (depth > max)
      return fail(path, `group depth exceeds maxFilterDepth ${max}`);
    const before = errors.length;
    if (type === 'not') {
      if (value.child === undefined || 'children' in value)
        return fail(path, 'a not node requires exactly one child');
      const child = walk(value.child, `${path}.child`, depth + 1);
      return errors.length === before && child
        ? { type: 'not', child }
        : undefined;
    }
    if (!Array.isArray(value.children))
      return fail(`${path}.children`, 'expected an array');
    const children: FilterNode[] = [];
    (value.children as unknown[]).forEach((item, i) => {
      const child = walk(item, `${path}.children[${i}]`, depth + 1);
      if (child) children.push(child);
    });
    return errors.length === before ? { type, children } : undefined;
  };
  const node = walk(input, 'filter', 1);
  if (errors.length || !node) return { valid: false, errors };
  return { valid: true, errors, node };
}

/**
 * Canonicalizes a tree. Empty groups vanish, single-child and/or groups are
 * replaced by their child, and an empty root yields undefined (no filter).
 * Double negation is kept unless `collapseDoubleNegation` is true.
 */
export function normalizeFilter(
  node: FilterNode,
  options: { readonly collapseDoubleNegation?: boolean } = {},
): FilterNode | undefined {
  if (!('type' in node)) return node;
  if (node.type === 'not') {
    const child = normalizeFilter(node.child, options);
    if (!child) return undefined;
    if (
      options.collapseDoubleNegation &&
      'type' in child &&
      child.type === 'not'
    )
      return child.child;
    return { type: 'not', child };
  }
  const children: FilterNode[] = [];
  for (const item of node.children) {
    const child = normalizeFilter(item, options);
    if (child) children.push(child);
  }
  if (children.length === 0) return undefined;
  if (children.length === 1) return children[0];
  return { type: node.type, children };
}

/** Tests one row. An empty and group is true and an empty or group is false. */
export function evaluateFilterNode(
  node: FilterNode,
  getValue: (field: string) => unknown,
  fields: Readonly<Record<string, FilterFieldSpec>>,
): boolean {
  if (!('type' in node)) {
    if (!Object.hasOwn(fields, node.field)) return false;
    const spec = fields[node.field] as FilterFieldSpec;
    return evaluateFilterLeaf(node, getValue(node.field), spec.type);
  }
  if (node.type === 'not')
    return !evaluateFilterNode(node.child, getValue, fields);
  const test = (child: FilterNode) =>
    evaluateFilterNode(child, getValue, fields);
  return node.type === 'and'
    ? node.children.every(test)
    : node.children.some(test);
}
