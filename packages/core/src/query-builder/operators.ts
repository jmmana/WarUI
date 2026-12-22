import type {
  QueryArity,
  QueryConfig,
  QueryField,
  QueryFieldType,
} from './types.js';

const NULLS = ['blank', 'notBlank'] as const;
const SAME = ['equals', 'notEqual'] as const;
const ANY = ['in', 'notIn'] as const;
const RANGE = ['inRange', 'notInRange'] as const;

/** Built-in operators of each field type, in menu order. Names match WarGrid's filter kit. */
export const queryOperators: Readonly<
  Record<QueryFieldType, readonly string[]>
> = {
  text: [
    ...['contains', 'notContains', ...SAME, 'startsWith', 'endsWith'],
    ...ANY,
    ...NULLS,
  ],
  number: [
    ...SAME,
    ...['greaterThan', 'greaterThanOrEqual', 'lessThan', 'lessThanOrEqual'],
    ...RANGE,
    ...ANY,
    ...NULLS,
  ],
  date: [
    ...SAME,
    ...['before', 'onOrBefore', 'after', 'onOrAfter'],
    ...RANGE,
    ...NULLS,
  ],
  boolean: ['equals', ...NULLS],
  list: [...SAME, ...ANY, ...NULLS],
};

/** The field of that name, or undefined when it is not configured. */
export const findQueryField = (
  config: QueryConfig,
  name: string,
): QueryField | undefined => config.fields.find((field) => field.name === name);

/** The developer operator of that name, if there is one. */
export const findCustomOperator = (config: QueryConfig, name: string) =>
  config.operators?.find((operator) => operator.name === name);

/** The operators a field offers, narrowed and ordered by `field.operators`. */
export function getFieldOperators(
  config: QueryConfig,
  field: QueryField,
): readonly string[] {
  const all = [
    ...queryOperators[field.type],
    ...(config.operators ?? [])
      .filter((operator) => operator.types.includes(field.type))
      .map((operator) => operator.name),
  ];
  return field.operators
    ? field.operators.filter((name) => all.includes(name))
    : all;
}

/** How many values an operator takes. */
export function getOperatorArity(
  config: QueryConfig,
  name: string,
): QueryArity {
  const custom = findCustomOperator(config, name);
  if (custom) return custom.arity;
  if (name === 'blank' || name === 'notBlank') return 'none';
  if (name === 'inRange' || name === 'notInRange') return 'two';
  return name === 'in' || name === 'notIn' ? 'many' : 'one';
}
