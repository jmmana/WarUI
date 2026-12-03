import { GridConfigError } from './create-grid.js';

/** Capability flags of one declared field. Every flag defaults to false. */
export interface QuerySchemaField {
  readonly sortable?: boolean;
  readonly filterable?: boolean;
  readonly groupable?: boolean;
  readonly aggregatable?: boolean;
}

export interface QuerySchemaDefinition {
  readonly fields: Readonly<Record<string, QuerySchemaField>>;
  /** Compare field names case-insensitively (toLowerCase only). Defaults to false. */
  readonly ignoreCase?: boolean;
}

export type QueryIssueCode =
  | 'AST_INVALID'
  | 'FIELD_UNKNOWN'
  | 'FIELD_NOT_SORTABLE'
  | 'FIELD_NOT_FILTERABLE'
  | 'FIELD_NOT_GROUPABLE';

export interface QueryIssue {
  readonly code: QueryIssueCode;
  /** Node path such as `ast.sort[0].columnId`. */
  readonly path: string;
  readonly message: string;
}

export interface QueryValidation {
  readonly valid: boolean;
  readonly errors: readonly QueryIssue[];
}

export class QueryValidationError extends Error {
  override name = 'QueryValidationError';

  constructor(readonly issues: readonly QueryIssue[]) {
    super(issues.map((i) => `${i.code} at ${i.path}`).join('; '));
  }
}

export interface QuerySchema {
  /** Declared flags for an exact field name, or undefined when undeclared. */
  getField(name: string): Required<QuerySchemaField> | undefined;
  getFieldNames(): readonly string[];
}

/** Creates an immutable allowlist. Later changes to the definition have no effect. */
export function createQuerySchema(
  definition: QuerySchemaDefinition,
): QuerySchema {
  const raw: unknown = definition?.fields;
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw))
    throw new GridConfigError('querySchema.fields', 'expected an object');
  const fold = definition.ignoreCase === true;
  const map = new Map<string, Required<QuerySchemaField>>();
  const names: string[] = [];
  for (const name of Object.keys(raw)) {
    const key = fold ? name.toLowerCase() : name;
    if (!name) throw new GridConfigError('querySchema.fields', 'empty name');
    if (map.has(key))
      throw new GridConfigError(
        `querySchema.fields.${name}`,
        'duplicate field name',
      );
    const flags = (raw as Record<string, QuerySchemaField>)[name] ?? {};
    map.set(
      key,
      Object.freeze({
        sortable: flags.sortable === true,
        filterable: flags.filterable === true,
        groupable: flags.groupable === true,
        aggregatable: flags.aggregatable === true,
      }),
    );
    names.push(name);
  }
  Object.freeze(names);
  return Object.freeze({
    getField: (name: string) =>
      typeof name === 'string'
        ? map.get(fold ? name.toLowerCase() : name)
        : undefined,
    getFieldNames: () => names,
  });
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Checks every field reference of an AST against the schema and fails closed.
 * Messages never contain the name of an undeclared field.
 */
export function validateQueryAst(
  ast: unknown,
  schema: QuerySchema,
): QueryValidation {
  const errors: QueryIssue[] = [];
  const add = (code: QueryIssueCode, path: string, message: string) =>
    errors.push({ code, path, message });
  const check = (
    value: unknown,
    path: string,
    flag: 'sortable' | 'filterable' | 'groupable',
    code: QueryIssueCode,
  ) => {
    if (typeof value !== 'string') {
      add('AST_INVALID', path, 'expected a field name string');
      return;
    }
    const field = schema.getField(value);
    if (!field)
      add('FIELD_UNKNOWN', path, 'field is not declared in the schema');
    else if (!field[flag]) add(code, path, `field "${value}" is not ${flag}`);
  };
  if (!isRecord(ast)) {
    add('AST_INVALID', 'ast', 'expected an object');
    return { valid: false, errors };
  }
  if (ast.sort !== undefined) {
    if (!Array.isArray(ast.sort))
      add('AST_INVALID', 'ast.sort', 'expected an array');
    else
      (ast.sort as unknown[]).forEach((node, i) => {
        const path = `ast.sort[${i}]`;
        if (!isRecord(node)) add('AST_INVALID', path, 'expected an object');
        else
          check(
            node.columnId,
            `${path}.columnId`,
            'sortable',
            'FIELD_NOT_SORTABLE',
          );
      });
  }
  if (ast.filter !== undefined && ast.filter !== null) {
    if (!isRecord(ast.filter))
      add('AST_INVALID', 'ast.filter', 'expected an object');
    else
      check(
        ast.filter.columnId,
        'ast.filter.columnId',
        'filterable',
        'FIELD_NOT_FILTERABLE',
      );
  }
  if (ast.group !== undefined && ast.group !== null)
    check(ast.group, 'ast.group', 'groupable', 'FIELD_NOT_GROUPABLE');
  return { valid: errors.length === 0, errors };
}

/** Throws QueryValidationError when the AST is not allowed by the schema. */
export function assertQueryAst(ast: unknown, schema: QuerySchema): void {
  const result = validateQueryAst(ast, schema);
  if (!result.valid) throw new QueryValidationError(result.errors);
}
