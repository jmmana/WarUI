import {
  createServerRowRequest, validateFilterAst, filterAstOperators,
  type FilterAstCondition, type FilterAstNode, type ServerRowRequest,
} from './filter-ast-guard.js';
import type { GroupingInput } from './translator-core.js';

export interface QueryPolicy<TPrincipal> {
  /** Fields each principal may touch in filter, sort, group or aggregate. */
  readonly fieldPermissions: (principal: TPrincipal) => readonly string[];
  /** Mandatory predicates (tenant, ownership). Added with AND after client validation. */
  readonly policyPredicates: (principal: TPrincipal) => readonly FilterAstCondition[];
}

export type AuthorizeResult =
  | { readonly ok: true; readonly request: ServerRowRequest }
  | { readonly ok: false; readonly code: 'FORBIDDEN_FIELD' | 'INVALID_QUERY'; readonly message: string };

/**
 * Pipeline: validate the untrusted AST, check field permissions for the caller, then AND the policy predicates.
 * The client allowlist is a UX aid only. Errors never reveal whether a forbidden field exists.
 */
export function authorizeQuery<TPrincipal>(
  request: unknown,
  policy: QueryPolicy<TPrincipal>,
  principal: TPrincipal,
  grouping: GroupingInput = {},
): AuthorizeResult {
  const allowed = policy.fieldPermissions(principal);
  const allowlist: Record<string, readonly string[]> = {};
  for (const f of allowed) allowlist[f] = filterAstOperators;
  const result = validateFilterAst(request, { fieldAllowlist: allowlist, sortableFields: allowed });
  if (!result.ok) {
    const forbidden = result.issues.some((i) => i.code === 'unknown-field' || i.code === 'sort-not-allowed' || i.code === 'operator-not-allowed');
    return forbidden
      ? { ok: false, code: 'FORBIDDEN_FIELD', message: 'field not available' }
      : { ok: false, code: 'INVALID_QUERY', message: 'request failed validation' };
  }
  const usesForbidden =
    (grouping.groupBy ?? []).some((g) => !allowed.includes(g.field)) ||
    (grouping.aggregates ?? []).some((a) => a.field !== undefined && !allowed.includes(a.field));
  if (usesForbidden) return { ok: false, code: 'FORBIDDEN_FIELD', message: 'field not available' };
  const req = request as ServerRowRequest;
  const predicates = policy.policyPredicates(principal);
  const children: FilterAstNode[] = [...predicates];
  if (req.filterModel) children.push(req.filterModel);
  const filterModel: FilterAstNode | null = children.length ? { type: 'group', op: 'and', children } : null;
  return { ok: true, request: createServerRowRequest({ filterModel, sortModel: req.sortModel, startRow: req.startRow, endRow: req.endRow }) };
}
