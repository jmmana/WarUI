import {
  validateFilterAst,
  filterAstOperators,
  type FilterAstCondition,
  type FilterAstIssue,
  type FilterAstNode,
  type ServerRowRequest,
} from './filter-ast-guard.js';
import type { AggregateNode, GroupNode } from './query-group.js';

export type TranslationErrorCode =
  | 'INVALID_QUERY'
  | 'UNSUPPORTED_OPERATOR'
  | 'UNSUPPORTED_FEATURE'
  | 'INVALID_LITERAL'
  | 'INVALID_MAPPING'
  | 'FORBIDDEN_FIELD'
  | 'OPERATOR_UNSUPPORTED_BY_TRANSLATOR'
  | 'FORBIDDEN_RELATION';

/** Typed error thrown by every reference translator. It never contains user values. */
export class TranslationError extends Error {
  readonly code: TranslationErrorCode;
  readonly issues: readonly FilterAstIssue[];
  constructor(code: TranslationErrorCode, message: string, issues: readonly FilterAstIssue[] = []) {
    super(message);
    this.name = 'TranslationError';
    this.code = code;
    this.issues = issues;
  }
}

export type ColumnType = 'string' | 'number' | 'decimal' | 'boolean' | 'date' | 'datetime' | 'guid';

/** Field name (as the client knows it) to database column or API path. Only these names are ever emitted as identifiers. */
export type ColumnMap = Readonly<Record<string, string | { readonly column: string; readonly type?: ColumnType }>>;

export function columnOf(map: ColumnMap, field: string): { column: string; type: ColumnType } {
  if (!Object.prototype.hasOwnProperty.call(map, field))
    throw new TranslationError('INVALID_QUERY', 'unknown field');
  const entry = map[field] as string | { column: string; type?: ColumnType };
  return typeof entry === 'string' ? { column: entry, type: 'string' } : { column: entry.column, type: entry.type ?? 'string' };
}

/** Grouping and aggregation shared by all translators (evaluation order: filter, group, aggregate). */
export interface GroupingInput {
  readonly groupBy?: readonly GroupNode[];
  readonly aggregates?: readonly AggregateNode[];
}

export interface TranslatorInput extends GroupingInput {
  readonly request: ServerRowRequest;
  /** Custom operator predicates, AND-ed after the validated request. Requires `operators` in the translator options. */
  readonly custom?: readonly import('./custom-operators.js').CustomCondition[];
}

const safeIdentifier = /^[A-Za-z_][A-Za-z0-9_$]*(\.[A-Za-z_][A-Za-z0-9_$]*)*$/;
const aliasPattern = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;

/** Validates the columnMap itself (developer input) and the request (untrusted input). Runs inside every translator. */
export function validateForTranslation(input: TranslatorInput, map: ColumnMap): void {
  for (const [field, entry] of Object.entries(map)) {
    const column = typeof entry === 'string' ? entry : entry.column;
    if (!safeIdentifier.test(column)) throw new TranslationError('INVALID_MAPPING', `column map entry for "${field}" is not a safe identifier`);
  }
  const allowlist: Record<string, readonly string[]> = {};
  for (const field of Object.keys(map)) allowlist[field] = filterAstOperators;
  const result = validateFilterAst(input.request, { fieldAllowlist: allowlist, sortableFields: Object.keys(map), maxRows: 10_000 });
  if (!result.ok) throw new TranslationError('INVALID_QUERY', 'request failed validation', result.issues);
  const aliases = new Set<string>();
  for (const a of input.aggregates ?? []) {
    if (!aliasPattern.test(a.aggAlias) || aliases.has(a.aggAlias)) throw new TranslationError('INVALID_QUERY', 'invalid or duplicate aggregate alias');
    aliases.add(a.aggAlias);
    if (a.field !== undefined) columnOf(map, a.field);
  }
  for (const g of input.groupBy ?? []) columnOf(map, g.field);
}

export function walkConditions(node: FilterAstNode | null, visit: (c: FilterAstCondition) => void): void {
  if (!node) return;
  if (node.type === 'condition') visit(node);
  else for (const child of node.children) walkConditions(child, visit);
}

export const likeEscape = (text: string): string => text.replace(/[\\%_]/g, (m) => `\\${m}`);
