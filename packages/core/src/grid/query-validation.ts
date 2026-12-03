import { GridConfigError } from './create-grid.js';
import { validateQueryAst, type QuerySchema } from './query-schema.js';

/** `collect-all` reports every problem, `fail-fast` stops at the first one. */
export type ValidationMode = 'collect-all' | 'fail-fast';

/**
 * Stable issue codes. They change only in major versions.
 * JSON_PARSE: the text is not valid JSON (line and column are set).
 * NOT_OBJECT: the AST is not an object.
 * VERSION_UNSUPPORTED: `v` is missing or not 1.
 * UNKNOWN_PROPERTY: an extra property was found. Extras are rejected.
 * TYPE_INVALID: a value has the wrong type.
 * SORT_DIRECTION_INVALID, SORT_NULLS_INVALID, DUPLICATE_SORT_COLUMN: sort node problems.
 * PAGE_INVALID: page limit or offset is invalid.
 * FIELD_UNKNOWN, FIELD_NOT_SORTABLE, FIELD_NOT_FILTERABLE, FIELD_NOT_GROUPABLE: schema allowlist problems.
 */
export const validationIssueCodes = [
  'JSON_PARSE',
  'NOT_OBJECT',
  'VERSION_UNSUPPORTED',
  'UNKNOWN_PROPERTY',
  'TYPE_INVALID',
  'SORT_DIRECTION_INVALID',
  'SORT_NULLS_INVALID',
  'DUPLICATE_SORT_COLUMN',
  'PAGE_INVALID',
  'FIELD_UNKNOWN',
  'FIELD_NOT_SORTABLE',
  'FIELD_NOT_FILTERABLE',
  'FIELD_NOT_GROUPABLE',
] as const;
export type ValidationIssueCode = (typeof validationIssueCodes)[number];

export interface ValidationIssue {
  readonly code: ValidationIssueCode;
  /** RFC 6901 JSON Pointer. The empty string is the document root. */
  readonly path: string;
  readonly message: string;
  /** One-based position, only for JSON_PARSE. */
  readonly line?: number;
  readonly column?: number;
}

export interface ValidationResult {
  readonly ok: boolean;
  readonly issues: readonly ValidationIssue[];
}

export interface ValidateQueryOptions {
  /** Defaults to 'collect-all'. */
  readonly validationMode?: ValidationMode;
  /** When set, field references are also checked against this allowlist. */
  readonly schema?: QuerySchema;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const esc = (key: string) => key.replace(/~/g, '~0').replace(/\//g, '~1');

function parseFailure(text: string, error: unknown): ValidationIssue {
  const message = error instanceof Error ? error.message : 'Invalid JSON';
  let line = 1;
  let column = 1;
  const lc = /line (\d+) column (\d+)/.exec(message);
  const pos = /position (\d+)/.exec(message);
  if (lc) {
    line = Number(lc[1]);
    column = Number(lc[2]);
  } else if (pos) {
    const before = text.slice(0, Number(pos[1]));
    const lines = before.split('\n');
    line = lines.length;
    column = (lines[lines.length - 1] ?? '').length + 1;
  }
  return { code: 'JSON_PARSE', path: '', message, line, column };
}

/**
 * Validates a query AST (an object or JSON text) and reports every problem.
 * Pure and deterministic. Unknown properties are rejected.
 */
export function validateQuery(
  input: unknown,
  options: ValidateQueryOptions = {},
): ValidationResult {
  const mode = options.validationMode ?? 'collect-all';
  if (mode !== 'collect-all' && mode !== 'fail-fast')
    throw new GridConfigError(
      'validationMode',
      'expected "collect-all" or "fail-fast"',
    );
  const issues: ValidationIssue[] = [];
  const add = (code: ValidationIssueCode, path: string, message: string) => {
    issues.push({ code, path, message });
  };
  const finish = (): ValidationResult => {
    const list = mode === 'fail-fast' ? issues.slice(0, 1) : issues;
    return { ok: list.length === 0, issues: Object.freeze(list) };
  };
  let ast: unknown = input;
  if (typeof input === 'string') {
    try {
      ast = JSON.parse(input);
    } catch (error) {
      issues.push(parseFailure(input, error));
      return finish();
    }
  }
  if (!isRecord(ast)) {
    add('NOT_OBJECT', '', 'Expected an object');
    return finish();
  }
  const extras = (
    node: Record<string, unknown>,
    allowed: string[],
    base: string,
  ) => {
    for (const key of Object.keys(node))
      if (!allowed.includes(key))
        add(
          'UNKNOWN_PROPERTY',
          `${base}/${esc(key)}`,
          `Unknown property "${key}"`,
        );
  };
  extras(ast, ['v', 'sort', 'filter', 'group', 'page'], '');
  if (ast.v !== 1) add('VERSION_UNSUPPORTED', '/v', 'Expected version 1');
  if (ast.sort !== undefined) {
    if (!Array.isArray(ast.sort))
      add('TYPE_INVALID', '/sort', 'Expected an array');
    else {
      const seen = new Set<string>();
      (ast.sort as unknown[]).forEach((node, i) => {
        const base = `/sort/${i}`;
        if (!isRecord(node)) {
          add('TYPE_INVALID', base, 'Expected an object');
          return;
        }
        extras(node, ['columnId', 'direction', 'nulls'], base);
        const id = node.columnId;
        if (typeof id !== 'string' || !id)
          add(
            'TYPE_INVALID',
            `${base}/columnId`,
            'Expected a non-empty string',
          );
        else if (seen.has(id))
          add(
            'DUPLICATE_SORT_COLUMN',
            `${base}/columnId`,
            'Duplicate sort column',
          );
        else seen.add(id);
        if (node.direction !== 'asc' && node.direction !== 'desc')
          add(
            'SORT_DIRECTION_INVALID',
            `${base}/direction`,
            'Expected "asc" or "desc"',
          );
        if (
          node.nulls !== undefined &&
          node.nulls !== 'first' &&
          node.nulls !== 'last'
        )
          add(
            'SORT_NULLS_INVALID',
            `${base}/nulls`,
            'Expected "first" or "last"',
          );
      });
    }
  }
  if (ast.filter !== undefined && ast.filter !== null) {
    const f = ast.filter;
    if (!isRecord(f))
      add('TYPE_INVALID', '/filter', 'Expected an object or null');
    else {
      extras(f, ['columnId', 'text'], '/filter');
      if (typeof f.columnId !== 'string' || !f.columnId)
        add('TYPE_INVALID', '/filter/columnId', 'Expected a non-empty string');
      if (typeof f.text !== 'string')
        add('TYPE_INVALID', '/filter/text', 'Expected a string');
    }
  }
  if (
    ast.group !== undefined &&
    ast.group !== null &&
    (typeof ast.group !== 'string' || !ast.group)
  )
    add('TYPE_INVALID', '/group', 'Expected a non-empty string');
  if (ast.page !== undefined) {
    const p = ast.page;
    if (!isRecord(p)) add('TYPE_INVALID', '/page', 'Expected an object');
    else {
      extras(p, ['mode', 'offset', 'limit'], '/page');
      if (p.mode !== 'offset')
        add('TYPE_INVALID', '/page/mode', 'Expected "offset"');
      const limit = p.limit;
      const limitOk =
        typeof limit === 'number' && Number.isSafeInteger(limit) && limit > 0;
      if (!limitOk)
        add('PAGE_INVALID', '/page/limit', 'Expected a positive integer');
      const offset = p.offset;
      if (
        typeof offset !== 'number' ||
        !Number.isSafeInteger(offset) ||
        offset < 0 ||
        (limitOk && offset % limit !== 0)
      )
        add(
          'PAGE_INVALID',
          '/page/offset',
          'Expected a non-negative multiple of limit',
        );
    }
  }
  if (options.schema && issues.length === 0) {
    const checked = validateQueryAst(ast, options.schema);
    for (const issue of checked.errors)
      add(
        issue.code as ValidationIssueCode,
        issue.path
          .replace(/^ast/, '')
          .replace(/\[(\d+)\]/g, '/$1')
          .replace(/\./g, '/'),
        issue.message,
      );
  }
  return finish();
}
