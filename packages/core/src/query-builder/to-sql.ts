import {
  quoteSqlIdentifier,
  sqlDialects,
  sqlPlaceholder,
  type SqlDialect,
} from '../grid/sql-identifiers.js';
import { compileQuery, QueryError, type CompiledRule } from './compile.js';
import { findCustomOperator } from './operators.js';
import type { QueryConfig, QueryGroup, QueryScalar } from './types.js';

export type { SqlDialect };

export interface QuerySqlOptions extends QueryConfig {
  readonly dialect: SqlDialect;
  /** Placeholders already used by the statement around this condition. */
  readonly paramOffset?: number;
}

export interface QuerySql {
  /** A condition for `WHERE`; empty when nothing filters. */
  readonly text: string;
  /** The values of the placeholders, in order. */
  readonly values: readonly QueryScalar[];
  /** Paths of the incomplete rules that were left out. */
  readonly skipped: readonly (readonly number[])[];
}

interface Writer {
  readonly options: QuerySqlOptions;
  readonly values: QueryScalar[];
  readonly bind: (value: QueryScalar) => string;
}

const NEGATED: Readonly<Record<string, string>> = {
  notEqual: 'equals',
  notContains: 'contains',
  notIn: 'in',
  notInRange: 'inRange',
  notBlank: 'blank',
};

const SIGNS: Readonly<Record<string, string>> = {
  greaterThan: '>',
  after: '>',
  greaterThanOrEqual: '>=',
  onOrAfter: '>=',
  lessThan: '<',
  before: '<',
  lessThanOrEqual: '<=',
  onOrBefore: '<=',
};

/** A `LIKE` with `!` as escape, which reads the same in every dialect. */
function writeLike(
  writer: Writer,
  column: string,
  op: string,
  value: QueryScalar,
) {
  const wild = writer.options.dialect === 'mssql' ? /[!%_[]/g : /[!%_]/g;
  const text = String(value).replace(wild, (match) => `!${match}`);
  const before = op === 'startsWith' ? '' : '%';
  const after = op === 'endsWith' ? '' : '%';
  const mark = writer.bind(`${before}${text}${after}`);
  return `LOWER(${column}) LIKE LOWER(${mark}) ESCAPE '!'`;
}

/** The condition of a positive built-in operator. */
function writePositive(
  writer: Writer,
  compiled: CompiledRule,
  column: string,
  op: string,
): string {
  const { field, values } = compiled;
  const isText = field.type === 'text';
  const bind = (value: QueryScalar) =>
    isText ? `LOWER(${writer.bind(value)})` : writer.bind(value);
  const target = isText ? `LOWER(${column})` : column;
  const [first, second] = values as [QueryScalar, QueryScalar];
  if (op === 'blank')
    return isText
      ? `(${column} IS NULL OR TRIM(${column}) = '')`
      : `${column} IS NULL`;
  if (op === 'equals') return `${target} = ${bind(first)}`;
  if (op === 'in') return `${target} IN (${values.map(bind).join(', ')})`;
  if (op === 'inRange')
    return `${column} BETWEEN ${writer.bind(first)} AND ${writer.bind(second)}`;
  if (op === 'contains' || op === 'startsWith' || op === 'endsWith')
    return writeLike(writer, column, op, first);
  const sign = SIGNS[op];
  if (!sign) throw new QueryError('unknown-operator', []);
  return `${column} ${sign} ${writer.bind(first)}`;
}

/**
 * One rule, negated when asked. A negation is the exact complement, so it
 * keeps the rows where the column is NULL, as the in-memory predicate does.
 */
function writeRule(
  writer: Writer,
  compiled: CompiledRule,
  negate: boolean,
): string {
  const { rule, field } = compiled;
  const { dialect } = writer.options;
  const column = quoteSqlIdentifier(dialect, field.column ?? field.name);
  const custom = findCustomOperator(writer.options, rule.op);
  if (custom) {
    if (!custom.sql) throw new QueryError('operator-without-sql', []);
    const { bind } = writer;
    const { value, to } = rule;
    const text = custom.sql({ column, bind, value, to, dialect });
    return negate ? `CASE WHEN ${text} THEN 0 ELSE 1 END = 1` : `(${text})`;
  }
  const positive = NEGATED[rule.op];
  const op = positive ?? rule.op;
  const flip = negate !== Boolean(positive);
  if (op === 'blank' && flip)
    return field.type === 'text'
      ? `(${column} IS NOT NULL AND TRIM(${column}) <> '')`
      : `${column} IS NOT NULL`;
  const text = writePositive(writer, compiled, column, op);
  return flip ? `(${column} IS NULL OR NOT (${text}))` : text;
}

/**
 * The query as a parameterised SQL condition: placeholders in `text`, values
 * apart. User text is never written into `text`, and only the configured
 * fields become identifiers, quoted for the dialect.
 */
export function toSql(query: QueryGroup, options: QuerySqlOptions): QuerySql {
  const { dialect, paramOffset = 0 } = options;
  if (!sqlDialects.includes(dialect))
    throw new QueryError('unknown-dialect', []);
  const { root, skipped } = compileQuery(query, options);
  const values: QueryScalar[] = [];
  const bind = (value: QueryScalar) => {
    values.push(value);
    return sqlPlaceholder(dialect, paramOffset + values.length);
  };
  const writer: Writer = { options, values, bind };
  // NOT is pushed down to the rules (De Morgan), so NULLs never turn a row away twice.
  const write = (
    node: NonNullable<typeof root>['items'][number],
    negate: boolean,
  ): string => {
    if (!('items' in node)) return writeRule(writer, node, negate);
    const flip = negate !== node.not;
    const join = (node.join === 'and') !== flip ? ' AND ' : ' OR ';
    const parts = node.items.map((item) => write(item, flip));
    return parts.length > 1 ? `(${parts.join(join)})` : parts[0]!;
  };
  return { text: root ? write(root, false) : '', values, skipped };
}
