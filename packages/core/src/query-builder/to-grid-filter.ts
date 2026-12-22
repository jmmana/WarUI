import type {
  KitCondition,
  KitEvaluateOptions,
  KitNode,
} from '../grid/filter-kit.js';
import { compileQuery, QueryError, type CompiledRule } from './compile.js';
import { findCustomOperator } from './operators.js';
import type { QueryConfig, QueryGroup, QueryScalar } from './types.js';

const KIT_TYPES = {
  text: 'text',
  number: 'number',
  date: 'date',
  boolean: 'text',
  list: 'set',
} as const;

/** Inclusive bounds the kit writes as the strict bound or equality. */
const INCLUSIVE: Readonly<Record<string, string>> = {
  greaterThanOrEqual: 'greaterThan',
  lessThanOrEqual: 'lessThan',
  onOrBefore: 'before',
  onOrAfter: 'after',
};

const customType = (operator: string): string => `query:${operator}`;

/** One kit condition, or a group of them for operators the kit lacks. */
function toKitNode(compiled: CompiledRule, config: QueryConfig): KitNode {
  const { rule, field, values } = compiled;
  const { op } = rule;
  const type = KIT_TYPES[field.type];
  const make = (name: string, value?: unknown, to?: unknown): KitCondition => ({
    field: field.name,
    type,
    op: name,
    ...(value === undefined ? {} : { value }),
    ...(to === undefined ? {} : { to }),
  });
  if (findCustomOperator(config, op))
    return {
      ...make(op, rule.value, rule.to),
      type: customType(op),
    };
  const not = (node: KitNode): KitNode => ({
    join: 'and',
    not: true,
    items: [node],
  });
  const anyOf = (list: readonly QueryScalar[]): KitNode =>
    type === 'set'
      ? make('in', list)
      : { join: 'or', items: list.map((value) => make('equals', value)) };
  const [first, second] = values;
  if (op === 'in' || (type === 'set' && op === 'equals')) return anyOf(values);
  if (op === 'notIn' || (type === 'set' && op === 'notEqual'))
    return not(anyOf(values));
  if (op === 'notInRange') return not(make('inRange', first, second));
  const strict = INCLUSIVE[op];
  if (strict)
    return {
      join: 'or',
      items: [make(strict, first), make('equals', first)],
    };
  return make(op, first, second);
}

/**
 * The query as WarGrid's filter tree, for `grid.filterApi.setAdvanced(node)`.
 * Undefined when nothing filters. Custom operators also need `toGridFilterTypes`.
 */
export function toGridFilter(
  query: QueryGroup,
  config: QueryConfig,
): KitNode | undefined {
  const { root } = compileQuery(query, config);
  if (!root) return undefined;
  const convert = (node: NonNullable<typeof root>['items'][number]): KitNode =>
    'items' in node
      ? {
          join: node.join,
          ...(node.not && { not: true }),
          items: node.items.map(convert),
        }
      : toKitNode(node, config);
  return convert(root);
}

/** The `types` option a filter store needs to run the custom operators of a query. */
export function toGridFilterTypes(
  config: QueryConfig,
): NonNullable<KitEvaluateOptions['types']> {
  return Object.fromEntries(
    (config.operators ?? []).map((operator) => [
      customType(operator.name),
      (cell: unknown, condition: KitCondition) => {
        const { test } = operator;
        if (!test) throw new QueryError('operator-without-test', []);
        const { field, op, value, to } = condition;
        return test(cell, { field, op, value, to } as never);
      },
    ]),
  );
}
