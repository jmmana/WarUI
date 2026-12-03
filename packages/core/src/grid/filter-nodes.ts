/** Declared type of a filterable field. */
export type FilterFieldType = 'string' | 'number' | 'date' | 'enum' | 'boolean';

export interface FilterFieldSpec {
  readonly type: FilterFieldType;
  /** Allowed values of an enum field. */
  readonly options?: readonly string[];
}

export type FilterOp =
  | 'eq'
  | 'neq'
  | 'lt'
  | 'lte'
  | 'gt'
  | 'gte'
  | 'in'
  | 'between'
  | 'contains'
  | 'startsWith'
  | 'isNull';

export type FilterScalar = string | number | boolean;

/** A typed leaf filter node. Dates are ISO strings (YYYY-MM-DD or full ISO instants). */
export interface FilterLeaf {
  readonly field: string;
  readonly op: FilterOp;
  /** Absent for isNull, a two-element [lower, upper] tuple for between, an array for in. */
  readonly value?: FilterScalar | readonly FilterScalar[];
}

export interface FilterIssue {
  readonly path: string;
  readonly message: string;
}

export interface FilterValidation {
  readonly valid: boolean;
  readonly errors: readonly FilterIssue[];
  /** The canonical leaf with coerced values. Present only when valid. */
  readonly leaf?: FilterLeaf;
}

/** Number of values each operator takes. */
export const operatorArity: Readonly<
  Record<FilterOp, 'none' | 'one' | 'two' | 'many'>
> = {
  eq: 'one',
  neq: 'one',
  lt: 'one',
  lte: 'one',
  gt: 'one',
  gte: 'one',
  in: 'many',
  between: 'two',
  contains: 'one',
  startsWith: 'one',
  isNull: 'none',
};

/** Operators available for each field type. Text operators exist only for strings. */
export const filterOperators: Readonly<
  Record<FilterFieldType, readonly FilterOp[]>
> = {
  string: ['eq', 'neq', 'in', 'contains', 'startsWith', 'isNull'],
  number: ['eq', 'neq', 'lt', 'lte', 'gt', 'gte', 'in', 'between', 'isNull'],
  date: ['eq', 'neq', 'lt', 'lte', 'gt', 'gte', 'in', 'between', 'isNull'],
  enum: ['eq', 'neq', 'in', 'isNull'],
  boolean: ['eq', 'neq', 'isNull'],
};

/** Coerces an input to the native literal of a type, or undefined when it does not fit. */
export function coerceFilterValue(
  spec: FilterFieldSpec,
  input: unknown,
): FilterScalar | undefined {
  switch (spec.type) {
    case 'number': {
      if (typeof input === 'number')
        return Number.isFinite(input) ? input : undefined;
      if (typeof input === 'string' && input.trim()) {
        const n = Number(input);
        return Number.isFinite(n) ? n : undefined;
      }
      return undefined;
    }
    case 'boolean':
      if (typeof input === 'boolean') return input;
      if (input === 'true') return true;
      if (input === 'false') return false;
      return undefined;
    case 'enum':
      if (typeof input !== 'string') return undefined;
      return !spec.options || spec.options.includes(input) ? input : undefined;
    case 'date': {
      if (input instanceof Date)
        return Number.isNaN(input.getTime())
          ? undefined
          : input.toISOString().slice(0, 10);
      if (typeof input !== 'string') return undefined;
      if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
        const d = new Date(`${input}T00:00:00Z`);
        return !Number.isNaN(d.getTime()) &&
          d.toISOString().slice(0, 10) === input
          ? input
          : undefined;
      }
      const time = Date.parse(input);
      return Number.isNaN(time) ? undefined : new Date(time).toISOString();
    }
    case 'string':
      return typeof input === 'string' ? input : undefined;
  }
}

function compare(
  type: FilterFieldType,
  a: FilterScalar,
  b: FilterScalar,
): number {
  if (type === 'date') {
    const x = Date.parse(String(a));
    const y = Date.parse(String(b));
    return x < y ? -1 : x > y ? 1 : 0;
  }
  return a < b ? -1 : a > b ? 1 : 0;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Validates an untrusted leaf against declared field types, coerces values to
 * native literals and canonicalizes them (in lists are de-duplicated).
 */
export function validateFilterLeaf(
  input: unknown,
  fields: Readonly<Record<string, FilterFieldSpec>>,
): FilterValidation {
  const errors: FilterIssue[] = [];
  const fail = (path: string, message: string): FilterValidation => {
    errors.push({ path, message });
    return { valid: false, errors };
  };
  if (!isRecord(input)) return fail('filter', 'expected an object');
  const field = input.field;
  if (typeof field !== 'string' || !Object.hasOwn(fields, field))
    return fail(
      'filter.field',
      `unknown field ${JSON.stringify(field) ?? 'undefined'}`,
    );
  const spec = fields[field] as FilterFieldSpec;
  const op = input.op;
  if (
    typeof op !== 'string' ||
    !(filterOperators[spec.type] as readonly string[]).includes(op)
  )
    return fail(
      'filter.op',
      `operator ${JSON.stringify(op) ?? 'undefined'} is not available for ${spec.type} field "${field}"`,
    );
  const operator = op as FilterOp;
  const raw = input.value;
  const arity = operatorArity[operator];
  if (arity === 'none') {
    if (raw !== undefined)
      return fail('filter.value', `${operator} takes no value`);
    return { valid: true, errors, leaf: { field, op: operator } };
  }
  if (arity === 'one') {
    const value = coerceFilterValue(spec, raw);
    if (value === undefined)
      return fail(
        'filter.value',
        `expected a ${spec.type} value for "${field}"`,
      );
    return { valid: true, errors, leaf: { field, op: operator, value } };
  }
  if (!Array.isArray(raw))
    return fail(
      'filter.value',
      arity === 'two' ? 'expected a [lower, upper] tuple' : 'expected an array',
    );
  const list = raw as unknown[];
  if (arity === 'two' && list.length !== 2)
    return fail('filter.value', 'between requires exactly two values');
  if (arity === 'many' && list.length === 0)
    return fail('filter.value', 'in requires a non-empty array');
  const values: FilterScalar[] = [];
  for (const [i, item] of list.entries()) {
    const value = coerceFilterValue(spec, item);
    if (value === undefined)
      return fail(
        `filter.value[${i}]`,
        `expected a ${spec.type} value for "${field}"`,
      );
    values.push(value);
  }
  if (arity === 'two') {
    if (
      compare(spec.type, values[0] as FilterScalar, values[1] as FilterScalar) >
      0
    )
      return fail(
        'filter.value',
        'lower bound must not be greater than upper bound',
      );
    return {
      valid: true,
      errors,
      leaf: { field, op: operator, value: values },
    };
  }
  return {
    valid: true,
    errors,
    leaf: { field, op: operator, value: [...new Set(values)] },
  };
}

/** Tests one cell value against a validated leaf. Null and undefined only match isNull. */
export function evaluateFilterLeaf(
  leaf: FilterLeaf,
  actual: unknown,
  type: FilterFieldType,
): boolean {
  if (actual === null || actual === undefined) return leaf.op === 'isNull';
  if (leaf.op === 'isNull') return false;
  const cell = coerceFilterValue({ type }, actual);
  if (cell === undefined) return false;
  const value = leaf.value;
  if (Array.isArray(value)) {
    const list = value as readonly FilterScalar[];
    if (leaf.op === 'in') return list.some((v) => compare(type, cell, v) === 0);
    if (leaf.op === 'between')
      return (
        compare(type, cell, list[0] as FilterScalar) >= 0 &&
        compare(type, cell, list[1] as FilterScalar) <= 0
      );
    return false;
  }
  if (value === undefined || Array.isArray(value)) return false;
  const one = value as FilterScalar;
  switch (leaf.op) {
    case 'eq':
      return compare(type, cell, one) === 0;
    case 'neq':
      return compare(type, cell, one) !== 0;
    case 'lt':
      return compare(type, cell, one) < 0;
    case 'lte':
      return compare(type, cell, one) <= 0;
    case 'gt':
      return compare(type, cell, one) > 0;
    case 'gte':
      return compare(type, cell, one) >= 0;
    case 'contains':
      return String(cell).toLowerCase().includes(String(one).toLowerCase());
    case 'startsWith':
      return String(cell).toLowerCase().startsWith(String(one).toLowerCase());
    default:
      return false;
  }
}
