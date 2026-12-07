import type { FilterAstLiteral, FilterAstNode } from './filter-ast-guard.js';
import { TranslationError, columnOf, validateForTranslation, type ColumnMap, type ColumnType, type TranslatorInput } from './translator-core.js';

export const odataVersion = '4.01' as const;

export interface ODataOptions {
  readonly columnMap: ColumnMap;
  /** Use $apply (filter/groupby/aggregate) for grouping. Without it, grouping is a typed error. */
  readonly applySupport?: boolean;
  /** When false, 'in' becomes an or-chain of eq. Default true. */
  readonly supportsIn?: boolean;
}

export interface ODataResult {
  /** Raw option values, already in OData literal syntax (not URL-encoded). */
  readonly options: Readonly<Record<string, string>>;
  /** Each option URL-encoded separately. */
  readonly params: Readonly<Record<string, string>>;
  readonly query: string;
}

/** Field to OData path: dots in the mapped column become '/'. */
export const fieldToODataPath = (column: string): string => column.replace(/\./g, '/');

const guidRe = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
const dateRe = /^\d{4}-\d{2}-\d{2}$/;
const dateTimeRe = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

/**
 * Typed literal formats: string 'x' (quotes doubled); number 1.5; decimal 1.5M; boolean true/false;
 * date 2026-01-31; datetime 2026-01-31T10:00:00Z; guid unquoted 8-4-4-4-12; null null.
 */
export function odataLiteral(value: FilterAstLiteral, type: ColumnType): string {
  if (value === null) return 'null';
  const bad = () => new TranslationError('INVALID_LITERAL', `value does not match type ${type}`);
  switch (type) {
    case 'string': return `'${String(value).replace(/'/g, "''")}'`;
    case 'number': if (typeof value !== 'number' || !Number.isFinite(value)) throw bad(); return String(value);
    case 'decimal': if (typeof value !== 'number' && !(typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value))) throw bad(); return `${String(value)}M`;
    case 'boolean': if (typeof value !== 'boolean') throw bad(); return String(value);
    case 'date': if (typeof value !== 'string' || !dateRe.test(value)) throw bad(); return value;
    case 'datetime': if (typeof value !== 'string' || !dateTimeRe.test(value)) throw bad(); return value;
    case 'guid': if (typeof value !== 'string' || !guidRe.test(value)) throw bad(); return value;
  }
}

export function toOData(input: TranslatorInput, options: ODataOptions): ODataResult {
  const { columnMap } = options;
  validateForTranslation(input, columnMap);
  const path = (f: string) => fieldToODataPath(columnOf(columnMap, f).column);
  const lit = (f: string, v: FilterAstLiteral) => odataLiteral(v, columnOf(columnMap, f).type);
  const cmp = { eq: 'eq', neq: 'ne', lt: 'lt', lte: 'le', gt: 'gt', gte: 'ge' } as const;
  const supportsIn = options.supportsIn !== false;

  const cond = (n: FilterAstNode): string => {
    if (n.type === 'group') {
      if (!n.children.length) return n.op === 'and' ? 'true' : 'false';
      return `(${n.children.map(cond).join(` ${n.op} `)})`;
    }
    const p = path(n.field);
    const v = n.value as FilterAstLiteral;
    switch (n.operator) {
      case 'isNull': return `${p} eq null`;
      case 'contains': return `contains(tolower(${p}),tolower(${lit(n.field, String(v))}))`;
      case 'startsWith': return `startswith(tolower(${p}),tolower(${lit(n.field, String(v))}))`;
      case 'in': {
        const list = (Array.isArray(n.value) ? n.value : []) as FilterAstLiteral[];
        if (!list.length) return 'false';
        return supportsIn
          ? `${p} in (${list.map((x) => lit(n.field, x)).join(',')})`
          : `(${list.map((x) => `${p} eq ${lit(n.field, x)}`).join(' or ')})`;
      }
      default: return `${p} ${cmp[n.operator]} ${lit(n.field, v)}`;
    }
  };

  const opts: Record<string, string> = {};
  const filter = input.request.filterModel ? cond(input.request.filterModel) : '';
  const grouping = (input.groupBy?.length ?? 0) > 0 || (input.aggregates?.length ?? 0) > 0;
  if (grouping) {
    if (!options.applySupport) throw new TranslationError('UNSUPPORTED_FEATURE', 'grouping requires $apply support');
    const fns = { sum: 'sum', avg: 'average', min: 'min', max: 'max', countDistinct: 'countdistinct' } as const;
    const aggs = (input.aggregates ?? []).map((a) =>
      a.aggFn === 'count' || a.field === undefined
        ? `$count as ${a.aggAlias}`
        : `${path(a.field)} with ${fns[a.aggFn]} as ${a.aggAlias}`,
    );
    const keys = (input.groupBy ?? []).map((g) => {
      if (g.dateBucket) throw new TranslationError('UNSUPPORTED_FEATURE', 'date buckets are not translated to OData');
      return path(g.field);
    });
    const parts = [filter ? `filter(${filter})` : '', `groupby((${keys.join(',')})${aggs.length ? `,aggregate(${aggs.join(',')})` : ''})`].filter(Boolean);
    opts.$apply = parts.join('/');
  } else if (filter) opts.$filter = filter;
  if (input.request.sortModel.length)
    opts.$orderby = input.request.sortModel.map((s) => `${path(s.field)} ${s.direction}`).join(',');
  opts.$top = String(input.request.endRow - input.request.startRow);
  opts.$skip = String(input.request.startRow);
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(opts)) params[k] = encodeURIComponent(v);
  return { options: opts, params, query: Object.entries(params).map(([k, v]) => `${encodeURIComponent(k)}=${v}`).join('&') };
}
