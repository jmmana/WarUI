import { validateFilterAst, filterAstOperators, type FilterAstNode, type ServerRowRequest } from './filter-ast-guard.js';

export interface JpaContract {
  readonly allowedFields: readonly string[];
  readonly operators: readonly string[];
  readonly keyField: string;
  readonly maxPageSize: number;
}

export type JpaErrorCode = 'UNSUPPORTED_FIELD' | 'UNSUPPORTED_NODE' | 'INVALID_PAGE';
export interface JpaError { readonly code: JpaErrorCode; readonly message: string }

export interface Pageable { readonly page: number; readonly size: number; readonly sort: readonly { readonly property: string; readonly direction: 'ASC' | 'DESC'; readonly nullHandling: 'NULLS_FIRST' | 'NULLS_LAST' }[] }
export type SpecificationNode =
  | { readonly kind: 'and' | 'or'; readonly children: readonly SpecificationNode[] }
  | { readonly kind: 'predicate'; readonly property: string; readonly op: string; readonly value?: unknown };

export type JpaResult = { readonly ok: true; readonly pageable: Pageable; readonly specification: SpecificationNode | null } | { readonly ok: false; readonly error: JpaError };

/** The typed contract a generated client uses, aligned with the server's allowed fields and operators. */
export function generateClient(contract: JpaContract): string {
  const union = (xs: readonly string[]) => xs.map((x) => JSON.stringify(x)).join(' | ');
  return `export type Field = ${union(contract.allowedFields)};\nexport type Operator = ${union(contract.operators)};\nexport const keyField = ${JSON.stringify(contract.keyField)};\nexport const maxPageSize = ${contract.maxPageSize};\nexport type ErrorCode = "UNSUPPORTED_FIELD" | "UNSUPPORTED_NODE" | "INVALID_PAGE";\n`;
}

/** Reference translation the Java WarGridJpaAdapter mirrors. Paging is stable: the key field is always the final sort level. */
export function toJpa(request: unknown, contract: JpaContract): JpaResult {
  const allow: Record<string, readonly string[]> = {};
  for (const f of contract.allowedFields) allow[f] = contract.operators.length ? contract.operators : filterAstOperators;
  const v = validateFilterAst(request, { fieldAllowlist: allow, maxRows: contract.maxPageSize * 1000 });
  if (!v.ok) {
    const node = v.issues.some((i) => i.code === 'unknown-node-type' || i.code === 'unknown-key' || i.code === 'unknown-operator' || i.code === 'operator-not-allowed');
    const field = v.issues.some((i) => i.code === 'unknown-field' || i.code === 'sort-not-allowed');
    const page = v.issues.some((i) => i.code === 'invalid-range');
    return { ok: false, error: field ? { code: 'UNSUPPORTED_FIELD', message: 'field not available' } : node ? { code: 'UNSUPPORTED_NODE', message: 'node not supported' } : page ? { code: 'INVALID_PAGE', message: 'invalid page range' } : { code: 'UNSUPPORTED_NODE', message: 'request failed validation' } };
  }
  const r = request as ServerRowRequest;
  const size = r.endRow - r.startRow;
  if (size <= 0 || size > contract.maxPageSize || r.startRow % size !== 0) return { ok: false, error: { code: 'INVALID_PAGE', message: 'range must align to a page of at most maxPageSize rows' } };
  const sort = r.sortModel.map((s) => ({ property: s.field, direction: s.direction === 'asc' ? ('ASC' as const) : ('DESC' as const), nullHandling: s.direction === 'asc' ? ('NULLS_LAST' as const) : ('NULLS_FIRST' as const) }));
  if (!sort.some((s) => s.property === contract.keyField)) sort.push({ property: contract.keyField, direction: 'ASC', nullHandling: 'NULLS_LAST' });
  const spec = (n: FilterAstNode): SpecificationNode =>
    n.type === 'group'
      ? { kind: n.op, children: n.children.map(spec) }
      : { kind: 'predicate', property: n.field, op: n.operator, ...(n.value !== undefined && { value: n.value }) };
  return { ok: true, pageable: { page: r.startRow / size, size, sort }, specification: r.filterModel ? spec(r.filterModel) : null };
}
