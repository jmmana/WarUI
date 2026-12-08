import { capGridErrorText } from './safe-error.js';

/** Version of the request envelope. A server rejects any other version. */
export const filterAstSchemaVersion = 1;

export type FilterAstLiteral = string | number | boolean | null;
export type FilterAstOperator =
  | 'eq'
  | 'neq'
  | 'lt'
  | 'lte'
  | 'gt'
  | 'gte'
  | 'contains'
  | 'startsWith'
  | 'in'
  | 'isNull';
export const filterAstOperators: readonly FilterAstOperator[] = Object.freeze([
  'eq',
  'neq',
  'lt',
  'lte',
  'gt',
  'gte',
  'contains',
  'startsWith',
  'in',
  'isNull',
]);

export interface FilterAstCondition {
  readonly type: 'condition';
  readonly field: string;
  readonly operator: FilterAstOperator;
  readonly value?: FilterAstLiteral | readonly FilterAstLiteral[];
}
export interface FilterAstGroup {
  readonly type: 'group';
  readonly op: 'and' | 'or';
  readonly children: readonly FilterAstNode[];
}
export type FilterAstNode = FilterAstCondition | FilterAstGroup;
export interface FilterAstSort {
  readonly field: string;
  readonly direction: 'asc' | 'desc';
}
export interface ServerRowRequest {
  readonly schemaVersion: number;
  readonly startRow: number;
  readonly endRow: number;
  readonly filterModel: FilterAstNode | null;
  readonly sortModel: readonly FilterAstSort[];
}

export type FilterAstIssueCode =
  | 'invalid-request'
  | 'schema-version-mismatch'
  | 'invalid-range'
  | 'unknown-node-type'
  | 'unknown-key'
  | 'unknown-field'
  | 'unknown-operator'
  | 'operator-not-allowed'
  | 'invalid-value'
  | 'in-list-too-large'
  | 'max-depth-exceeded'
  | 'max-nodes-exceeded'
  | 'sort-not-allowed'
  | 'too-many-sorts'
  | 'invalid-sort';

export interface FilterAstIssue {
  readonly code: FilterAstIssueCode;
  readonly path: string;
  readonly message: string;
}
export interface FilterAstValidation {
  readonly ok: boolean;
  readonly issues: readonly FilterAstIssue[];
}

export type FieldAllowlist =
  | ReadonlyMap<string, readonly string[]>
  | Readonly<Record<string, readonly string[]>>;

export interface ValidateFilterAstOptions {
  /** Field to operators allowed for the current user. Anything else is rejected. */
  readonly fieldAllowlist: FieldAllowlist;
  /** Fields the user may sort by. Default: every field in the allowlist. */
  readonly sortableFields?: readonly string[];
  readonly maxDepth?: number;
  readonly maxNodes?: number;
  readonly maxInListSize?: number;
  readonly maxSorts?: number;
  readonly maxRows?: number;
  readonly maxStringLength?: number;
  readonly expectedVersion?: number;
}

function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    for (const v of Object.values(value)) deepFreeze(v);
    Object.freeze(value);
  }
  return value;
}

/** Builds a deep-frozen, JSON-safe request envelope. Values are copied, never referenced. */
export function createServerRowRequest(input: {
  readonly filterModel?: FilterAstNode | null;
  readonly sortModel?: readonly FilterAstSort[];
  readonly startRow?: number;
  readonly endRow?: number;
}): ServerRowRequest {
  const copy = JSON.parse(
    JSON.stringify({
      schemaVersion: filterAstSchemaVersion,
      startRow: input.startRow ?? 0,
      endRow: input.endRow ?? 100,
      filterModel: input.filterModel ?? null,
      sortModel: input.sortModel ?? [],
    }),
  ) as ServerRowRequest;
  return deepFreeze(copy);
}

/** Reference JSON Schema (draft 2020-12; add the `$schema` keyword in your own copy) of the envelope. Structural only: authorization stays in validateFilterAst. */
export const filterAstJsonSchema = deepFreeze({
  title: 'WarGrid server row request',
  type: 'object',
  additionalProperties: false,
  required: ['schemaVersion', 'startRow', 'endRow', 'filterModel', 'sortModel'],
  properties: {
    schemaVersion: { const: filterAstSchemaVersion },
    startRow: { type: 'integer', minimum: 0 },
    endRow: { type: 'integer', minimum: 1 },
    filterModel: {
      oneOf: [{ type: 'null' }, { $ref: '#/$defs/node' }],
    },
    sortModel: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['field', 'direction'],
        properties: {
          field: { type: 'string' },
          direction: { enum: ['asc', 'desc'] },
        },
      },
    },
  },
  $defs: {
    literal: { type: ['string', 'number', 'boolean', 'null'] },
    node: {
      oneOf: [
        {
          type: 'object',
          additionalProperties: false,
          required: ['type', 'op', 'children'],
          properties: {
            type: { const: 'group' },
            op: { enum: ['and', 'or'] },
            children: { type: 'array', items: { $ref: '#/$defs/node' } },
          },
        },
        {
          type: 'object',
          additionalProperties: false,
          required: ['type', 'field', 'operator'],
          properties: {
            type: { const: 'condition' },
            field: { type: 'string' },
            operator: { enum: [...filterAstOperators] },
            value: {
              oneOf: [
                { $ref: '#/$defs/literal' },
                { type: 'array', items: { $ref: '#/$defs/literal' } },
              ],
            },
          },
        },
      ],
    },
  },
});

const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const safeKey = (k: string) => capGridErrorText(k, 40).text;

function allowedOperators(
  list: FieldAllowlist,
  field: string,
): readonly string[] | undefined {
  if (list instanceof Map)
    return (list as ReadonlyMap<string, readonly string[]>).get(field);
  const record = list as Readonly<Record<string, readonly string[]>>;
  return has(record, field) ? record[field] : undefined;
}

/**
 * Validates a server row request against the schema and the current user's allowlist.
 * The walk is iterative, so nesting depth cannot overflow the stack. Never trust client checks: run this on the server.
 */
export function validateFilterAst(
  request: unknown,
  options: ValidateFilterAstOptions,
): FilterAstValidation {
  const issues: FilterAstIssue[] = [];
  const add = (code: FilterAstIssueCode, path: string, message: string) => {
    if (issues.length < 50) issues.push({ code, path, message });
  };
  const maxDepth = options.maxDepth ?? 8;
  const maxNodes = options.maxNodes ?? 100;
  const maxIn = options.maxInListSize ?? 100;
  const maxSorts = options.maxSorts ?? 5;
  const maxRows = options.maxRows ?? 1000;
  const maxString = options.maxStringLength ?? 256;
  const done = (): FilterAstValidation => ({
    ok: issues.length === 0,
    issues,
  });

  if (!isRecord(request)) {
    add('invalid-request', '', 'The request must be an object.');
    return done();
  }
  for (const key of Object.keys(request))
    if (
      !['schemaVersion', 'startRow', 'endRow', 'filterModel', 'sortModel'].includes(
        key,
      )
    )
      add('unknown-key', safeKey(key), 'Unknown request property.');
  if (request.schemaVersion !== (options.expectedVersion ?? filterAstSchemaVersion))
    add(
      'schema-version-mismatch',
      'schemaVersion',
      `Unsupported schema version. Expected ${options.expectedVersion ?? filterAstSchemaVersion}.`,
    );
  const { startRow, endRow } = request;
  if (
    !Number.isInteger(startRow) ||
    !Number.isInteger(endRow) ||
    (startRow as number) < 0 ||
    (endRow as number) <= (startRow as number) ||
    (endRow as number) - (startRow as number) > maxRows
  )
    add('invalid-range', 'startRow', 'The requested row range is invalid.');

  // Sorts.
  const sorts = request.sortModel;
  if (!Array.isArray(sorts)) add('invalid-sort', 'sortModel', 'sortModel must be an array.');
  else {
    if (sorts.length > maxSorts)
      add('too-many-sorts', 'sortModel', `At most ${maxSorts} sort keys are allowed.`);
    const sortable = options.sortableFields
      ? new Set(options.sortableFields)
      : undefined;
    sorts.slice(0, maxSorts).forEach((s: unknown, i) => {
      const path = `sortModel[${i}]`;
      if (
        !isRecord(s) ||
        typeof s.field !== 'string' ||
        (s.direction !== 'asc' && s.direction !== 'desc')
      )
        return add('invalid-sort', path, 'Each sort needs a field and a direction.');
      const ok = sortable
        ? sortable.has(s.field)
        : allowedOperators(options.fieldAllowlist, s.field) !== undefined;
      if (!ok)
        add('sort-not-allowed', `${path}.field`, `Sorting by "${safeKey(s.field)}" is not allowed.`);
    });
  }

  // Filter tree, iterative.
  const root = request.filterModel;
  if (root !== null && root !== undefined) {
    const stack: { node: unknown; path: string; depth: number }[] = [
      { node: root, path: 'filterModel', depth: 1 },
    ];
    let count = 0;
    while (stack.length > 0) {
      const { node, path, depth } = stack.pop()!;
      count += 1;
      if (count > maxNodes) {
        add('max-nodes-exceeded', path, `The filter has more than ${maxNodes} nodes.`);
        break;
      }
      if (depth > maxDepth) {
        add('max-depth-exceeded', path, `The filter is nested deeper than ${maxDepth} levels.`);
        continue;
      }
      if (!isRecord(node) || typeof node.type !== 'string') {
        add('unknown-node-type', path, 'Unknown filter node.');
        continue;
      }
      if (node.type === 'group') {
        for (const k of Object.keys(node))
          if (!['type', 'op', 'children'].includes(k))
            add('unknown-key', `${path}.${safeKey(k)}`, 'Unknown group property.');
        if (node.op !== 'and' && node.op !== 'or')
          add('unknown-operator', `${path}.op`, 'A group operator must be "and" or "or".');
        const children = node.children;
        if (!Array.isArray(children)) {
          add('invalid-request', `${path}.children`, 'children must be an array.');
          continue;
        }
        if (children.length + count > maxNodes) {
          add('max-nodes-exceeded', `${path}.children`, `The filter has more than ${maxNodes} nodes.`);
          break;
        }
        for (let i = children.length - 1; i >= 0; i -= 1)
          stack.push({ node: children[i], path: `${path}.children[${i}]`, depth: depth + 1 });
      } else if (node.type === 'condition') {
        for (const k of Object.keys(node))
          if (!['type', 'field', 'operator', 'value'].includes(k))
            add('unknown-key', `${path}.${safeKey(k)}`, 'Unknown condition property.');
        const { field, operator, value } = node;
        if (typeof field !== 'string') {
          add('unknown-field', `${path}.field`, 'field must be a string.');
          continue;
        }
        const ops = allowedOperators(options.fieldAllowlist, field);
        if (ops === undefined) {
          add('unknown-field', `${path}.field`, `Field "${safeKey(field)}" is not allowed.`);
          continue;
        }
        if (
          typeof operator !== 'string' ||
          !(filterAstOperators as readonly string[]).includes(operator)
        ) {
          add('unknown-operator', `${path}.operator`, 'Unknown operator.');
          continue;
        }
        if (!ops.includes(operator))
          add('operator-not-allowed', `${path}.operator`, `Operator "${operator}" is not allowed on "${safeKey(field)}".`);
        const literalOk = (v: unknown) =>
          v === null ||
          typeof v === 'boolean' ||
          (typeof v === 'number' && Number.isFinite(v)) ||
          (typeof v === 'string' && v.length <= maxString);
        if (operator === 'in') {
          if (!Array.isArray(value)) add('invalid-value', `${path}.value`, 'in needs an array of literals.');
          else if (value.length > maxIn)
            add('in-list-too-large', `${path}.value`, `An in list may have at most ${maxIn} values.`);
          else if (!value.every(literalOk))
            add('invalid-value', `${path}.value`, 'Values must be strings, finite numbers, booleans or null.');
        } else if (operator === 'isNull') {
          if (value !== undefined) add('invalid-value', `${path}.value`, 'isNull takes no value.');
        } else if (!literalOk(value) || value === undefined)
          add('invalid-value', `${path}.value`, 'Value must be a string, finite number, boolean or null.');
        else if (
          ['lt', 'lte', 'gt', 'gte'].includes(operator) &&
          (value === null || typeof value === 'boolean')
        )
          add('invalid-value', `${path}.value`, 'Range operators need a string or number.');
        else if (
          ['contains', 'startsWith'].includes(operator) &&
          typeof value !== 'string'
        )
          add('invalid-value', `${path}.value`, 'Text operators need a string.');
      } else add('unknown-node-type', `${path}.type`, 'Unknown node type.');
    }
  }
  return done();
}

export type FilterAstResponseKind = 'bad-request' | 'forbidden' | 'error' | 'ok';
export interface FilterAstResponseMessage {
  readonly kind: FilterAstResponseKind;
  /** Plain text. Render with textContent only. */
  readonly message: string;
}

/**
 * Maps a response status to fixed, safe text. Server text is only appended as a bounded, cleaned, plain-text hint,
 * and only when `includeServerText` is set. It is never interpreted as HTML.
 */
export function describeFilterAstResponse(
  status: number,
  serverText?: unknown,
  options: { readonly includeServerText?: boolean; readonly maxLength?: number } = {},
): FilterAstResponseMessage {
  const [kind, base]: [FilterAstResponseKind, string] =
    status >= 200 && status < 300
      ? ['ok', 'Rows loaded.']
      : status === 400
        ? ['bad-request', 'The server rejected the request as invalid (400).']
        : status === 403
          ? ['forbidden', 'You are not allowed to filter or sort on that data (403).']
          : ['error', 'The server could not load rows. Try again later.'];
  if (kind === 'ok' || !options.includeServerText || typeof serverText !== 'string')
    return { kind, message: base };
  const hint = capGridErrorText(serverText, options.maxLength ?? 120).text;
  return { kind, message: hint ? `${base} Server said: ${hint}` : base };
}
