import { checkQueryRule, isQueryGroup, type QueryIssueCode } from './rules.js';
import type { QueryConfig, QueryGroup, QueryNode } from './types.js';

export interface QueryIssue {
  /** Item indexes from the root group to the node. */
  readonly path: readonly number[];
  readonly code: QueryIssueCode | 'empty-group' | 'max-depth' | 'max-rules';
}

export interface QueryLimits {
  /** Levels of groups, the root counted. */
  readonly maxDepth?: number;
  readonly maxRules?: number;
}

export const defaultQueryLimits = { maxDepth: 3, maxRules: 50 } as const;

/** Number of rules in a node, disabled ones included. */
export const countQueryRules = (node: QueryNode): number =>
  isQueryGroup(node)
    ? node.items.reduce((sum, item) => sum + countQueryRules(item), 0)
    : 1;

/** Levels of groups under and including a node; a rule has none. */
export const getQueryDepth = (node: QueryNode): number =>
  isQueryGroup(node) ? 1 + Math.max(0, ...node.items.map(getQueryDepth)) : 0;

/** Every problem of the enabled part of a query: incomplete rules, empty groups and limits. */
export function validateQuery(
  query: QueryGroup,
  config: QueryConfig,
  limits: QueryLimits = {},
): readonly QueryIssue[] {
  const { maxDepth, maxRules } = { ...defaultQueryLimits, ...limits };
  const issues: QueryIssue[] = [];
  const walk = (node: QueryNode, path: readonly number[]): void => {
    if (node.disabled) return;
    if (!isQueryGroup(node)) {
      const { issue } = checkQueryRule(node, config);
      if (issue) issues.push({ path, code: issue });
      return;
    }
    if (path.length >= maxDepth) issues.push({ path, code: 'max-depth' });
    if (path.length && !node.items.length)
      issues.push({ path, code: 'empty-group' });
    node.items.forEach((item, index) => walk(item, [...path, index]));
  };
  walk(query, []);
  if (countQueryRules(query) > maxRules)
    issues.push({ path: [], code: 'max-rules' });
  return issues;
}
