import { createServerRowRequest } from './filter-ast-guard.js';
import { toGraphQL } from './graphql-translator.js';
import { toOData } from './odata-translator.js';
import { sqlDialects, toSql } from './sql-translator.js';
import { TranslationError, type ColumnMap } from './translator-core.js';

/** Original WarUI payload corpus. Versioned together with the test suite. */
export const injectionCorpusVersion = 1;
export const injectionPayloads: readonly { readonly id: string; readonly kind: string; readonly value: string }[] = [
  { id: 'quote-breakout', kind: 'SQL quote break-out', value: "x' OR '1'='1" },
  { id: 'comment', kind: 'SQL comment', value: "x'; -- " },
  { id: 'stacked', kind: 'SQL stacked statement', value: "x'; DROP TABLE people; --" },
  { id: 'odata-dollar', kind: 'OData $-injection', value: "x' or 1 eq 1&$top=1000000" },
  { id: 'graphql-alias', kind: 'GraphQL alias abuse', value: 'x") { id } secret: users(first: 99) { id' },
];

export type InjectionTarget = 'value' | 'field';
export interface InjectionOutcome {
  readonly id: string;
  readonly target: InjectionTarget;
  readonly pass: boolean;
  readonly detail: string;
}

const request = (field: string, value: string) =>
  createServerRowRequest({ filterModel: { type: 'condition', field, operator: 'eq', value }, startRow: 0, endRow: 25 });

/**
 * Value payloads must leave the SQL and GraphQL text byte-identical to a benign value and appear only in
 * params or variables; OData literals must stay one well-formed string literal. Field payloads must be rejected.
 * Application code must still never concatenate translator output with user input.
 */
export function runInjectionShowcase(columnMap: ColumnMap, tableSource: string, field: string): InjectionOutcome[] {
  const out: InjectionOutcome[] = [];
  for (const p of injectionPayloads) {
    const benignReq = request(field, 'benign');
    const evilReq = request(field, p.value);
    let same = true;
    for (const sqlDialect of sqlDialects)
      same &&= toSql({ request: evilReq }, { sqlDialect, columnMap, tableSource }).text === toSql({ request: benignReq }, { sqlDialect, columnMap, tableSource }).text;
    const gql = (r: typeof evilReq) => toGraphQL({ request: r }, { columnMap, rootField: 'rows' });
    same &&= gql(evilReq).document === gql(benignReq).document;
    const odata = toOData({ request: evilReq }, { columnMap }).options.$filter ?? '';
    const literal = odata.slice(odata.indexOf(' eq ') + 4);
    const inert = /^'(?:[^']|'')*'$/.test(literal) && literal.slice(1, -1).replace(/''/g, "'") === p.value;
    out.push({ id: p.id, target: 'value', pass: same && inert, detail: same && inert ? 'inert parameter' : 'STRUCTURE CHANGED' });
    let rejected = false;
    try {
      toSql({ request: request(p.value, 'a') }, { sqlDialect: 'postgres', columnMap, tableSource });
    } catch (e) {
      rejected = e instanceof TranslationError && e.issues.some((i) => i.code === 'unknown-field');
    }
    out.push({ id: p.id, target: 'field', pass: rejected, detail: rejected ? 'FIELD_UNKNOWN' : 'ACCEPTED' });
  }
  return out;
}
