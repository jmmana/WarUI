import { coerceFilterValue } from '../grid/filter-nodes.js';
import {
  findQueryField,
  getFieldOperators,
  getOperatorArity,
} from './operators.js';
import type {
  QueryConfig,
  QueryField,
  QueryNode,
  QueryRule,
  QueryScalar,
} from './types.js';

export type QueryIssueCode =
  | 'unknown-field'
  | 'unknown-operator'
  | 'missing-value'
  | 'invalid-value'
  | 'range-order';

/** A checked rule: the values in their native types, or why it cannot be used. */
export type CheckedRule =
  | { readonly issue: QueryIssueCode }
  | {
      readonly issue?: undefined;
      readonly field: QueryField;
      readonly values: readonly QueryScalar[];
    };

/** True for a group node. */
export const isQueryGroup = (
  node: QueryNode,
): node is Extract<QueryNode, { items: unknown }> =>
  typeof node === 'object' && node !== null && 'join' in node;

const COERCE_TYPES = {
  text: 'string',
  number: 'number',
  date: 'date',
  boolean: 'boolean',
} as const;

/** The value as the native type of the field, or undefined when it does not fit. */
function coerceValue(
  field: QueryField,
  input: unknown,
): QueryScalar | undefined {
  if (field.type !== 'list')
    return coerceFilterValue({ type: COERCE_TYPES[field.type] }, input);
  return ['string', 'number', 'boolean'].includes(typeof input)
    ? (input as QueryScalar)
    : undefined;
}

const isMissing = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

/** The raw values an arity asks for. */
function readValues(rule: QueryRule, arity: string): readonly unknown[] {
  if (arity === 'none') return [];
  if (arity === 'two') return [rule.value, rule.to];
  if (arity === 'one') return [rule.value];
  const list: unknown = rule.value;
  return Array.isArray(list) && list.length ? list : [undefined];
}

/** Checks one rule against the configuration and coerces its values. */
export function checkQueryRule(
  rule: QueryRule,
  config: QueryConfig,
): CheckedRule {
  const field = findQueryField(config, rule.field);
  if (!field) return { issue: 'unknown-field' };
  if (!getFieldOperators(config, field).includes(rule.op))
    return { issue: 'unknown-operator' };
  const arity = getOperatorArity(config, rule.op);
  const raw = readValues(rule, arity);
  if (raw.some(isMissing)) return { issue: 'missing-value' };
  const values = raw.map((value) => coerceValue(field, value));
  if (values.includes(undefined)) return { issue: 'invalid-value' };
  if (
    arity === 'two' &&
    (values[0] as QueryScalar) > (values[1] as QueryScalar)
  )
    return { issue: 'range-order' };
  return { field, values: values as QueryScalar[] };
}
