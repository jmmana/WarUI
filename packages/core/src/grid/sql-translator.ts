import type { FilterAstNode, FilterAstLiteral } from './filter-ast-guard.js';
import { unsupportedByTranslator, type OperatorRegistry } from './custom-operators.js';
import {
  TranslationError, columnOf, likeEscape, validateForTranslation,
  type ColumnMap, type TranslatorInput,
} from './translator-core.js';

export const sqlDialects = ['postgres', 'mssql', 'mysql', 'sqlite'] as const;
export type SqlDialect = (typeof sqlDialects)[number];

export interface SqlOptions {
  readonly sqlDialect: SqlDialect;
  readonly columnMap: ColumnMap;
  /** Table or view, as a dotted identifier chosen by the developer, never by the client. */
  readonly tableSource: string;
  readonly includePaging?: boolean;
  readonly includeGroup?: boolean;
  readonly operators?: OperatorRegistry;
}

export interface SqlResult {
  readonly text: string;
  readonly params: readonly (string | number | boolean | null)[];
}

const quote = (dialect: SqlDialect, ident: string): string =>
  ident
    .split('.')
    .map((part) => (dialect === 'mssql' ? `[${part.replace(/]/g, ']]')}]` : dialect === 'mysql' ? `\`${part.replace(/`/g, '``')}\`` : `"${part.replace(/"/g, '""')}"`))
    .join('.');

const placeholder = (dialect: SqlDialect, n: number): string =>
  dialect === 'postgres' ? `$${n}` : dialect === 'mssql' ? `@p${n}` : '?';

/**
 * Per-dialect strategy (documented): case-insensitive text matching uses LOWER(col) LIKE LOWER(?) with ESCAPE '\\'.
 * Null ordering: postgres and sqlite use NULLS FIRST/LAST; mssql and mysql use a leading IS NULL sort key.
 * The result is parameterized: no value from the request is ever written into `text`.
 */
export function toSql(input: TranslatorInput, options: SqlOptions): SqlResult {
  const { sqlDialect: d, columnMap, tableSource } = options;
  if (!sqlDialects.includes(d)) throw new TranslationError('UNSUPPORTED_FEATURE', 'unknown dialect');
  validateForTranslation(input, columnMap);
  const params: (string | number | boolean | null)[] = [];
  const bind = (v: FilterAstLiteral | number): string => {
    params.push(v);
    return placeholder(d, params.length);
  };
  const col = (field: string) => quote(d, columnOf(columnMap, field).column);

  const cond = (node: FilterAstNode): string => {
    if (node.type === 'group') {
      if (node.children.length === 0) return node.op === 'and' ? '1 = 1' : '1 = 0';
      return `(${node.children.map(cond).join(node.op === 'and' ? ' AND ' : ' OR ')})`;
    }
    const c = col(node.field);
    const v = node.value;
    switch (node.operator) {
      case 'isNull': return `${c} IS NULL`;
      case 'eq': return v === null || v === undefined ? `${c} IS NULL` : `${c} = ${bind(v as FilterAstLiteral)}`;
      case 'neq': return v === null || v === undefined ? `${c} IS NOT NULL` : `${c} <> ${bind(v as FilterAstLiteral)}`;
      case 'lt': return `${c} < ${bind(v as FilterAstLiteral)}`;
      case 'lte': return `${c} <= ${bind(v as FilterAstLiteral)}`;
      case 'gt': return `${c} > ${bind(v as FilterAstLiteral)}`;
      case 'gte': return `${c} >= ${bind(v as FilterAstLiteral)}`;
      case 'contains': return `LOWER(${c}) LIKE LOWER(${bind(`%${likeEscape(String(v))}%`)}) ESCAPE '\\'`;
      case 'startsWith': return `LOWER(${c}) LIKE LOWER(${bind(`${likeEscape(String(v))}%`)}) ESCAPE '\\'`;
      case 'in': {
        const list = Array.isArray(v) ? (v as FilterAstLiteral[]) : [];
        return list.length === 0 ? '1 = 0' : `${c} IN (${list.map((x) => bind(x)).join(', ')})`;
      }
    }
  };

  const grouped = options.includeGroup === true && ((input.groupBy?.length ?? 0) > 0 || (input.aggregates?.length ?? 0) > 0);
  const groupCols = (input.groupBy ?? []).map((g) => {
    const c = col(g.field);
    if (!g.dateBucket) return { expr: c, alias: quote(d, g.field) };
    const fns: Record<string, Partial<Record<SqlDialect, string>>> = {
      day: { postgres: `date_trunc('day', ${c})`, mysql: `DATE(${c})`, sqlite: `strftime('%Y-%m-%d', ${c})`, mssql: `CAST(${c} AS date)` },
      month: { postgres: `date_trunc('month', ${c})`, mysql: `DATE_FORMAT(${c}, '%Y-%m-01')`, sqlite: `strftime('%Y-%m', ${c})`, mssql: `DATEFROMPARTS(YEAR(${c}), MONTH(${c}), 1)` },
      year: { postgres: `date_trunc('year', ${c})`, mysql: `DATE_FORMAT(${c}, '%Y-01-01')`, sqlite: `strftime('%Y', ${c})`, mssql: `DATEFROMPARTS(YEAR(${c}), 1, 1)` },
      week: { postgres: `date_trunc('week', ${c})` },
      quarter: { postgres: `date_trunc('quarter', ${c})` },
    };
    const expr = fns[g.dateBucket]?.[d];
    if (!expr) throw new TranslationError('UNSUPPORTED_FEATURE', `date bucket ${g.dateBucket} is not available for ${d}`);
    return { expr, alias: quote(d, g.field) };
  });
  const aggSql = (input.aggregates ?? []).map((a) => {
    const target = a.field === undefined ? '*' : col(a.field);
    const fn = a.aggFn === 'countDistinct' ? 'COUNT' : a.aggFn.toUpperCase();
    const inner = a.aggFn === 'countDistinct' ? `DISTINCT ${target}` : target;
    return `${fn}(${inner}) AS ${quote(d, a.aggAlias)}`;
  });

  const select = grouped
    ? [...groupCols.map((g) => `${g.expr} AS ${g.alias}`), ...aggSql].join(', ')
    : Object.keys(columnMap).map((f) => `${col(f)} AS ${quote(d, f)}`).join(', ');
  let text = `SELECT ${select} FROM ${quote(d, tableSource)}`;
  const baseWhere = input.request.filterModel ? cond(input.request.filterModel) : '';
  const customParts = (input.custom ?? []).map((c) => {
    if (!options.operators) throw unsupportedByTranslator(c.operator, 'sql');
    options.operators.validate(c);
    const hook = options.operators.get(c.operator)?.translators.sql;
    if (!hook) throw unsupportedByTranslator(c.operator, 'sql');
    return hook({ bind: (v) => bind(v), column: col(c.field) }, c.args);
  });
  const where = [baseWhere, ...customParts].filter(Boolean).join(' AND ');
  if (where) text += ` WHERE ${where}`;
  if (grouped && groupCols.length) text += ` GROUP BY ${groupCols.map((g) => g.expr).join(', ')}`;

  const order: string[] = [];
  for (const s of input.request.sortModel) {
    const c = col(s.field);
    const dir = s.direction === 'asc' ? 'ASC' : 'DESC';
    const nullsLast = s.direction === 'asc';
    if (d === 'postgres' || d === 'sqlite') order.push(`${c} ${dir} NULLS ${nullsLast ? 'LAST' : 'FIRST'}`);
    else order.push(`(CASE WHEN ${c} IS NULL THEN 1 ELSE 0 END) ${nullsLast ? 'ASC' : 'DESC'}, ${c} ${dir}`);
  }
  const paging = options.includePaging !== false;
  if (order.length) text += ` ORDER BY ${order.join(', ')}`;
  if (paging) {
    const offset = input.request.startRow;
    const limit = input.request.endRow - input.request.startRow;
    if (d === 'mssql') {
      if (!order.length) text += ` ORDER BY (SELECT NULL)`;
      text += ` OFFSET ${bind(offset)} ROWS FETCH NEXT ${bind(limit)} ROWS ONLY`;
    } else {
      const l = bind(limit);
      const o = bind(offset);
      text += ` LIMIT ${l} OFFSET ${o}`;
    }
  }
  return { text, params };
}
