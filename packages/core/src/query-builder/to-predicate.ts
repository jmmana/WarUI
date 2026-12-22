import { matchNode, type KitEvaluateOptions } from '../grid/filter-kit.js';
import { toGridFilter, toGridFilterTypes } from './to-grid-filter.js';
import type { QueryConfig, QueryGroup } from './types.js';

/** Text comparison and time zone, as in WarGrid filtering. */
export type QueryPredicateOptions = Pick<
  KitEvaluateOptions,
  'text' | 'timeZone'
>;

/**
 * A function for `rows.filter(...)` with the same meaning as WarGrid filtering:
 * text ignores case and accents, and negated operators match blank cells.
 */
export function toPredicate<TRow extends object = Record<string, unknown>>(
  query: QueryGroup,
  config: QueryConfig,
  options: QueryPredicateOptions = {},
): (row: TRow) => boolean {
  const node = toGridFilter(query, config);
  if (!node) return () => true;
  const evaluate = { ...options, types: toGridFilterTypes(config) };
  return (row) => matchNode(row, node, evaluate);
}
