import type { WarDataViewFilterExpression, WarDataViewItem } from './types.js';

export type WarDataViewOperator = (value: unknown, operand: unknown) => boolean;

const num = (value: unknown): number =>
  typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
const text = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : '';

export const builtInOperators: Record<string, WarDataViewOperator> = {
  eq: (v, o) => v === o,
  neq: (v, o) => v !== o,
  lt: (v, o) => num(v) < num(o),
  lte: (v, o) => num(v) <= num(o),
  gt: (v, o) => num(v) > num(o),
  gte: (v, o) => num(v) >= num(o),
  in: (v, o) => Array.isArray(o) && o.includes(v),
  notIn: (v, o) => Array.isArray(o) && !o.includes(v),
  contains: (v, o) =>
    Array.isArray(v)
      ? v.includes(o)
      : text(v).toLowerCase().includes(text(o).toLowerCase()),
  startsWith: (v, o) => text(v).toLowerCase().startsWith(text(o).toLowerCase()),
  between: (v, o) =>
    Array.isArray(o) && num(v) >= num(o[0]) && num(v) <= num(o[1]),
  isEmpty: (v) =>
    v === null ||
    v === undefined ||
    v === '' ||
    (Array.isArray(v) && v.length === 0),
};

export interface WarDataViewExpressionError {
  path: string;
  message: string;
}

/** Checks an expression tree; returns every problem with its path. */
export function validateFilterExpression(
  expression: unknown,
  operators: Record<string, WarDataViewOperator> = builtInOperators,
  path = '$',
): WarDataViewExpressionError[] {
  if (!expression || typeof expression !== 'object')
    return [{ path, message: 'Expected an object' }];
  const node = expression as Record<string, unknown>;
  if ('logic' in node) {
    if (node.logic !== 'and' && node.logic !== 'or')
      return [{ path: `${path}.logic`, message: 'logic must be and or or' }];
    if (!Array.isArray(node.filters))
      return [{ path: `${path}.filters`, message: 'filters must be an array' }];
    return node.filters.flatMap((child, i) =>
      validateFilterExpression(child, operators, `${path}.filters[${i}]`),
    );
  }
  const errors: WarDataViewExpressionError[] = [];
  if (typeof node.field !== 'string' || !node.field)
    errors.push({ path: `${path}.field`, message: 'field is required' });
  if (typeof node.operator !== 'string' || !(node.operator in operators))
    errors.push({
      path: `${path}.operator`,
      message: `Unknown operator "${text(node.operator)}"`,
    });
  return errors;
}

export function evaluateExpression(
  item: WarDataViewItem,
  expression: WarDataViewFilterExpression & { negate?: boolean },
  operators: Record<string, WarDataViewOperator>,
): boolean {
  let result: boolean;
  if ('logic' in expression) {
    const parts = expression.filters;
    result = !parts.length
      ? true
      : expression.logic === 'and'
        ? parts.every((p) => evaluateExpression(item, p, operators))
        : parts.some((p) => evaluateExpression(item, p, operators));
  } else {
    const operator = operators[expression.operator];
    result = operator
      ? operator(item[expression.field], expression.value)
      : true;
  }
  return (expression as { negate?: boolean }).negate ? !result : result;
}

import { registerDataViewFeatures } from './features.js';
registerDataViewFeatures({
  builtInOperators,
  evaluateExpression,
  validateFilterExpression,
});
