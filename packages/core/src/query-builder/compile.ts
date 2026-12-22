import { checkQueryRule, isQueryGroup } from './rules.js';
import type {
  QueryConfig,
  QueryField,
  QueryGroup,
  QueryNode,
  QueryRule,
  QueryScalar,
} from './types.js';

export interface CompiledRule {
  readonly rule: QueryRule;
  readonly field: QueryField;
  readonly values: readonly QueryScalar[];
}

export interface CompiledGroup {
  readonly join: 'and' | 'or';
  readonly not: boolean;
  readonly items: readonly (CompiledRule | CompiledGroup)[];
}

/** A query reduced to what converters use: enabled, complete and checked rules. */
export interface CompiledQuery {
  /** Undefined when nothing filters. */
  readonly root: CompiledGroup | undefined;
  /** Paths of the incomplete rules that were left out. */
  readonly skipped: readonly (readonly number[])[];
}

const MAX_DEPTH = 20;
const MAX_RULES = 2000;

/** Thrown for a query no converter may run. It never contains user values. */
export class QueryError extends Error {
  constructor(
    readonly code: string,
    readonly path: readonly number[],
  ) {
    super(`Query rejected (${code}) at [${path.join(', ')}]`);
    this.name = 'QueryError';
  }
}

/**
 * Checks untrusted input for the converters. Incomplete rules are skipped;
 * unknown fields, unknown operators, wrong value types and oversized trees throw.
 */
export function compileQuery(
  query: QueryGroup,
  config: QueryConfig,
): CompiledQuery {
  const skipped: (readonly number[])[] = [];
  let count = 0;
  const visit = (
    node: QueryNode,
    path: readonly number[],
  ): CompiledRule | CompiledGroup | undefined => {
    if (++count > MAX_RULES || path.length > MAX_DEPTH)
      throw new QueryError('too-large', path);
    if (node.disabled) return undefined;
    if (isQueryGroup(node)) {
      if (
        !Array.isArray(node.items) ||
        (node.join !== 'and' && node.join !== 'or')
      )
        throw new QueryError('invalid-group', path);
      const items = (node.items as readonly QueryNode[]).flatMap(
        (item, index) => visit(item, [...path, index]) ?? [],
      );
      return items.length
        ? { join: node.join, not: node.not === true, items }
        : undefined;
    }
    const checked = checkQueryRule(node, config);
    if (checked.issue === 'missing-value') {
      skipped.push(path);
      return undefined;
    }
    if (checked.issue) throw new QueryError(checked.issue, path);
    return { rule: node, field: checked.field, values: checked.values };
  };
  const root = visit(query, []) as CompiledGroup | undefined;
  return { root, skipped };
}
