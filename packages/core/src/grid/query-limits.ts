import { GridConfigError } from './create-grid.js';

/** Resource limits applied to a filter tree and its group keys. */
export interface QueryLimits {
  /** Deepest allowed nesting. The root is depth 1. */
  readonly maxDepth: number;
  /** Most nodes (groups and leaves) in one tree. */
  readonly maxNodes: number;
  /** Longest allowed array value, such as an `in` list. */
  readonly maxInListSize: number;
  /** Longest allowed string (field names and string values). */
  readonly maxStringLength: number;
  /** Most grouping keys. */
  readonly maxGroupKeys: number;
}

/** Conservative defaults for public queries. */
export const defaultQueryLimits: Readonly<QueryLimits> = Object.freeze({
  maxDepth: 8,
  maxNodes: 100,
  maxInListSize: 100,
  maxStringLength: 1000,
  maxGroupKeys: 5,
});

export interface LimitIssue {
  readonly code: 'LIMIT_EXCEEDED';
  /** Name of the limit that was exceeded. */
  readonly limit: keyof QueryLimits;
  /** The value that exceeded the limit. With early exit it is the first value seen over the limit. */
  readonly actual: number;
  readonly max: number;
  readonly path: string;
  readonly message: string;
}

export interface LimitCheck {
  readonly ok: boolean;
  readonly issues: readonly LimitIssue[];
  /** Depth and node count reached when the check stopped. */
  readonly stats: { readonly depth: number; readonly nodes: number };
}

export interface LimitCheckOptions {
  readonly limits?: Partial<QueryLimits>;
  readonly groupKeys?: readonly unknown[];
}

function resolveLimits(given: Partial<QueryLimits> | undefined): QueryLimits {
  const result: Record<string, number> = { ...defaultQueryLimits };
  if (given) {
    for (const key of Object.keys(
      defaultQueryLimits,
    ) as (keyof QueryLimits)[]) {
      const value = given[key];
      if (value === undefined) continue;
      if (!Number.isSafeInteger(value) || value < 0)
        throw new GridConfigError(
          `limits.${key}`,
          'expected a non-negative safe integer',
        );
      result[key] = value;
    }
  }
  return result as unknown as QueryLimits;
}

interface Entry {
  readonly node: unknown;
  readonly depth: number;
  readonly path: string;
}

/**
 * Checks a filter tree (and optional group keys) against complexity limits.
 * Pure and iterative, so deep trees cannot overflow the stack. It stops at the
 * first exceeded limit, so work is bounded by the limits, not by the input.
 * Call it before translating a query. It always enforces, whatever the client does.
 */
export function checkQueryLimits(
  filter: unknown,
  options: LimitCheckOptions = {},
): LimitCheck {
  const max = resolveLimits(options.limits);
  const stats = { depth: 0, nodes: 0 };
  const fail = (
    limit: keyof QueryLimits,
    actual: number,
    path: string,
  ): LimitCheck => ({
    ok: false,
    issues: [
      {
        code: 'LIMIT_EXCEEDED',
        limit,
        actual,
        max: max[limit],
        path,
        message: `LIMIT_EXCEEDED: ${limit} is ${max[limit]}, actual ${actual}`,
      },
    ],
    stats: { ...stats },
  });
  const keys = options.groupKeys;
  if (keys && keys.length > max.maxGroupKeys)
    return fail('maxGroupKeys', keys.length, 'groupKeys');
  if (filter === undefined || filter === null)
    return { ok: true, issues: [], stats };
  const stack: Entry[] = [{ node: filter, depth: 1, path: 'filter' }];
  for (;;) {
    const entry = stack.pop();
    if (!entry) break;
    const { node, depth, path } = entry;
    stats.nodes++;
    if (depth > stats.depth) stats.depth = depth;
    if (stats.nodes > max.maxNodes) return fail('maxNodes', stats.nodes, path);
    if (depth > max.maxDepth) return fail('maxDepth', depth, path);
    if (typeof node !== 'object' || node === null) continue;
    const rec = node as Record<string, unknown>;
    if (rec.type === 'not') {
      stack.push({ node: rec.child, depth: depth + 1, path: `${path}.child` });
    } else if (rec.type === 'and' || rec.type === 'or') {
      const children: unknown = rec.children;
      if (!Array.isArray(children)) continue;
      const total = stats.nodes + stack.length + children.length;
      if (total > max.maxNodes)
        return fail('maxNodes', total, `${path}.children`);
      for (let i = children.length - 1; i >= 0; i--)
        stack.push({
          node: children[i] as unknown,
          depth: depth + 1,
          path: `${path}.children[${i}]`,
        });
    } else {
      if (
        typeof rec.field === 'string' &&
        rec.field.length > max.maxStringLength
      )
        return fail('maxStringLength', rec.field.length, `${path}.field`);
      const value = rec.value;
      if (typeof value === 'string') {
        if (value.length > max.maxStringLength)
          return fail('maxStringLength', value.length, `${path}.value`);
      } else if (Array.isArray(value)) {
        if (value.length > max.maxInListSize)
          return fail('maxInListSize', value.length, `${path}.value`);
        for (let i = 0; i < value.length; i++) {
          const item: unknown = value[i];
          if (typeof item === 'string' && item.length > max.maxStringLength)
            return fail('maxStringLength', item.length, `${path}.value[${i}]`);
        }
      }
    }
  }
  return { ok: true, issues: [], stats };
}
