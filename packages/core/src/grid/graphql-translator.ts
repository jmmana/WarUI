import type { FilterAstNode } from './filter-ast-guard.js';
import { unsupportedByTranslator, type OperatorRegistry } from './custom-operators.js';
import { sha256Hex } from './query-canonical.js';
import { TranslationError, columnOf, validateForTranslation, type ColumnMap, type TranslatorInput } from './translator-core.js';

export type GraphQLConvention = 'generic' | 'relay' | 'custom';
type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

export interface GraphQLOptions {
  readonly columnMap: ColumnMap;
  readonly convention?: GraphQLConvention;
  readonly operationName?: string;
  /** Root query field. Developer-chosen identifier. */
  readonly rootField: string;
  readonly operators?: OperatorRegistry;
  /** Relay cursor paging. Maps to first/after or last/before. */
  readonly relayConnection?: { readonly first?: number; readonly after?: string; readonly last?: number; readonly before?: string };
  /** Pure function from the validated query to variables. Output is checked to be plain JSON with allowed keys. */
  readonly graphqlInputMapping?: (query: { filter: Json; orderBy: Json; offset: number; limit: number }) => Record<string, Json>;
}

export interface GraphQLResult {
  /** Constant for a fixed convention, root field and column selection. Never contains user values. */
  readonly document: string;
  readonly variables: Readonly<Record<string, Json>>;
  readonly operationName: string;
  readonly documentHash: string;
}

const nameRe = /^[A-Za-z_][A-Za-z0-9_]*$/;
const variableKeys: Record<GraphQLConvention, readonly string[]> = {
  generic: ['filter', 'orderBy', 'first', 'offset'],
  relay: ['filter', 'orderBy', 'first', 'after', 'last', 'before'],
  custom: ['filter', 'orderBy', 'first', 'offset', 'after', 'last', 'before'],
};

export function toGraphQL(input: TranslatorInput, options: GraphQLOptions): GraphQLResult {
  const { columnMap } = options;
  const convention = options.convention ?? 'generic';
  const operationName = options.operationName ?? 'GridQuery';
  if (!nameRe.test(operationName) || !nameRe.test(options.rootField))
    throw new TranslationError('INVALID_MAPPING', 'operationName and rootField must be GraphQL names');
  validateForTranslation(input, columnMap);
  if ((input.groupBy?.length ?? 0) + (input.aggregates?.length ?? 0) > 0)
    throw new TranslationError('UNSUPPORTED_FEATURE', 'grouping is not part of the GraphQL convention');
  const name = (f: string) => columnOf(columnMap, f).column;
  const fields = Object.keys(columnMap).map((f) => name(f).replace(/\./g, '_'));
  for (const f of fields) if (!nameRe.test(f)) throw new TranslationError('INVALID_MAPPING', 'column names must be GraphQL names');
  const selection = [...new Set(fields)].sort().join(' ');

  const mapFilter = (n: FilterAstNode): Json =>
    n.type === 'group'
      ? { op: n.op, children: n.children.map(mapFilter) }
      : { field: name(n.field), operator: n.operator, ...(n.value !== undefined && { value: n.value as Json }) };
  const customNodes: Json[] = (input.custom ?? []).map((c) => {
    if (!options.operators) throw unsupportedByTranslator(c.operator, 'graphql');
    options.operators.validate(c);
    const hook = options.operators.get(c.operator)?.translators.graphql;
    if (!hook) throw unsupportedByTranslator(c.operator, 'graphql');
    return hook({ path: name(c.field) }, c.args) as Json;
  });
  const base: Json = input.request.filterModel ? mapFilter(input.request.filterModel) : null;
  const filter: Json = customNodes.length ? { op: 'and', children: [...(base ? [base] : []), ...customNodes] } : base;
  const orderBy: Json = input.request.sortModel.map((s) => ({ field: name(s.field), direction: s.direction.toUpperCase() }));
  const limit = input.request.endRow - input.request.startRow;
  const offset = input.request.startRow;

  let document: string;
  let variables: Record<string, Json>;
  if (convention === 'relay') {
    const rc = options.relayConnection ?? { first: limit };
    document = `query ${operationName}($filter: GridFilterInput, $orderBy: [GridOrderInput!], $first: Int, $after: String, $last: Int, $before: String) { ${options.rootField}(filter: $filter, orderBy: $orderBy, first: $first, after: $after, last: $last, before: $before) { edges { cursor node { ${selection} } } pageInfo { hasNextPage hasPreviousPage startCursor endCursor } } }`;
    variables = { filter, orderBy, first: rc.first ?? null, after: rc.after ?? null, last: rc.last ?? null, before: rc.before ?? null };
  } else {
    document = `query ${operationName}($filter: GridFilterInput, $orderBy: [GridOrderInput!], $first: Int, $offset: Int) { ${options.rootField}(filter: $filter, orderBy: $orderBy, first: $first, offset: $offset) { nodes { ${selection} } totalCount } }`;
    variables = { filter, orderBy, first: limit, offset };
  }
  if (convention === 'custom') {
    if (!options.graphqlInputMapping) throw new TranslationError('INVALID_MAPPING', 'custom convention needs graphqlInputMapping');
    const mapped = options.graphqlInputMapping({ filter, orderBy, offset, limit });
    const plain = JSON.parse(JSON.stringify(mapped)) as Record<string, Json>;
    if (typeof mapped !== 'object' || mapped === null || Array.isArray(mapped) || JSON.stringify(plain) !== JSON.stringify(mapped))
      throw new TranslationError('INVALID_MAPPING', 'mapping must return a plain JSON object');
    for (const k of Object.keys(plain))
      if (!variableKeys.custom.includes(k)) throw new TranslationError('INVALID_MAPPING', `mapping returned unknown variable "${k}"`);
    variables = plain;
  }
  return { document, variables, operationName, documentHash: sha256Hex(document) };
}
