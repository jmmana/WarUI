import {
  findQueryField,
  getFieldOperators,
  getOperatorArity,
  type QueryArity,
  type QueryConfig,
  type QueryField,
  type QueryRule,
  type QueryScalar,
} from '@warlockcode/warui-core/query-builder/api';

/** The value a fresh rule starts with: only a switch has an obvious one. */
const getStartValue = (field: QueryField, arity: QueryArity) =>
  field.type === 'boolean' && arity === 'one' ? true : undefined;

/** A new rule for a field (the first one by default) with its first operator. */
export function createRule(config: QueryConfig, name?: string): QueryRule {
  const field = (name && findQueryField(config, name)) || config.fields[0]!;
  const op = getFieldOperators(config, field)[0] ?? 'equals';
  const value = getStartValue(field, getOperatorArity(config, op));
  return { field: field.name, op, ...(value !== undefined && { value }) };
}

/** The rule with another operator, keeping the value where the shapes allow it. */
export function updateOperator(
  config: QueryConfig,
  rule: QueryRule,
  op: string,
): QueryRule {
  const before = getOperatorArity(config, rule.op);
  const after = getOperatorArity(config, op);
  const field = findQueryField(config, rule.field);
  const { value: old, to, ...rest } = rule;
  const list: unknown = old;
  let value = (
    before === 'many' && Array.isArray(list) ? list[0] : old
  ) as QueryRule['value'];
  if (after === 'many')
    value = before === 'many' ? old : value === undefined ? undefined : [value as QueryScalar];
  if (after === 'none') value = undefined;
  if (value === undefined && field) value = getStartValue(field, after);
  return {
    ...rest,
    op,
    ...(value !== undefined && { value }),
    ...(after === 'two' && to !== undefined && { to }),
  };
}

/** The rule about another field; the value stays only between fields of one type. */
export function updateField(
  config: QueryConfig,
  rule: QueryRule,
  name: string,
): QueryRule {
  const previous = findQueryField(config, rule.field);
  const field = findQueryField(config, name);
  if (!field) return rule;
  const sameType = previous?.type === field.type && field.type !== 'list';
  if (sameType && getFieldOperators(config, field).includes(rule.op))
    return { ...rule, field: name };
  const fresh = createRule(config, name);
  return rule.disabled ? { ...fresh, disabled: true } : fresh;
}
