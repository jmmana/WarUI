import { en } from '../i18n/messages/query-builder.js';
import {
  findCustomOperator,
  findQueryField,
  getOperatorArity,
} from './operators.js';
import { isQueryGroup } from './rules.js';
import type {
  QueryConfig,
  QueryField,
  QueryGroup,
  QueryNode,
  QueryOption,
  QueryRule,
  QueryScalar,
} from './types.js';

/** Returns the text of a message key, such as the built-in `queryBuilder…` keys. */
export type QueryText = (key: string) => string;

const english: QueryText = (key) =>
  (en as Readonly<Record<string, unknown>>)[key] as string;

/** The message key of a built-in operator. */
export const getOperatorKey = (name: string): string =>
  `queryBuilderOp${name.charAt(0).toUpperCase()}${name.slice(1)}`;

/** The label of an operator: the custom one's own, or the localised built-in. */
export const getOperatorLabel = (
  config: QueryConfig,
  name: string,
  text: QueryText = english,
): string =>
  findCustomOperator(config, name)?.label ?? text(getOperatorKey(name));

/** How a stored value reads: the option label, yes or no, or the value itself. */
export function getValueLabel(
  field: QueryField | undefined,
  value: unknown,
  text: QueryText = english,
): string {
  if (value === undefined || value === null || value === '') return '…';
  if (field?.type === 'boolean')
    return text(value === true ? 'queryBuilderYes' : 'queryBuilderNo');
  const options = Array.isArray(field?.options)
    ? (field.options as readonly QueryOption[])
    : [];
  const match = options.find(
    (option) => typeof option === 'object' && option.value === value,
  );
  if (typeof match === 'object') return match.label;
  const plain = value as QueryScalar;
  return typeof plain === 'string' && field?.type === 'text'
    ? `"${plain}"`
    : String(plain);
}

/** One rule as a short phrase. */
export function describeRule(
  rule: QueryRule,
  config: QueryConfig,
  text: QueryText = english,
): string {
  const field = findQueryField(config, rule.field);
  const head = `${field?.label ?? rule.field} ${getOperatorLabel(config, rule.op, text)}`;
  const arity = getOperatorArity(config, rule.op);
  const show = (value: unknown) => getValueLabel(field, value, text);
  if (arity === 'none') return head;
  if (arity === 'two')
    return `${head} ${show(rule.value)} ${text('queryBuilderAndValue')} ${show(rule.to)}`;
  const list: unknown = rule.value;
  return Array.isArray(list)
    ? `${head} ${list.length ? list.map(show).join(', ') : '…'}`
    : `${head} ${show(list)}`;
}

/** The whole condition on one line, without disabled parts. Empty when there are no rules. */
export function describeQuery(
  query: QueryGroup,
  config: QueryConfig,
  text: QueryText = english,
): string {
  const visit = (node: QueryNode, nested: boolean): string => {
    if (node.disabled) return '';
    if (!isQueryGroup(node)) return describeRule(node, config, text);
    const parts = node.items.map((item) => visit(item, true)).filter(Boolean);
    const join = text(
      node.join === 'and' ? 'queryBuilderAnd' : 'queryBuilderOr',
    );
    const body = parts.join(` ${join} `);
    if (!body) return '';
    if (node.not) return `${text('queryBuilderNot')} (${body})`;
    return nested && parts.length > 1 ? `(${body})` : body;
  };
  return visit(query, false);
}
