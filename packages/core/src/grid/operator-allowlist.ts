import { GridConfigError } from './create-grid.js';
import {
  filterOperators,
  type FilterFieldSpec,
  type FilterFieldType,
  type FilterOp,
} from './filter-nodes.js';

export interface OperatorPolicyOptions {
  readonly fields: Readonly<Record<string, FilterFieldSpec>>;
  /** Narrowed operator set per field type. Defaults to the full catalog. */
  readonly typeOperatorDefaults?: Readonly<
    Partial<Record<FilterFieldType, readonly FilterOp[]>>
  >;
  /** Per-field operator set. Takes precedence over the type default. */
  readonly fieldOperators?: Readonly<Record<string, readonly FilterOp[]>>;
}

export type OperatorIssueCode = 'OPERATOR_NOT_ALLOWED' | 'FILTER_INVALID';

export interface OperatorIssue {
  readonly code: OperatorIssueCode;
  readonly path: string;
  readonly message: string;
}

export interface OperatorValidation {
  readonly valid: boolean;
  readonly errors: readonly OperatorIssue[];
}

export interface OperatorPolicy {
  /** Operators allowed for a field, in catalog order. Empty for unknown fields. Menus and validation share this rule. */
  getAllowedOperators(field: string): readonly FilterOp[];
  isOperatorAllowed(field: string, op: FilterOp): boolean;
  /** False when the allowed set is empty. */
  isFilterable(field: string): boolean;
  /** Checks every leaf of a filter tree. Not nodes are checked through their inner leaf. */
  validateOperators(node: unknown): OperatorValidation;
}

const allOperators = new Set<string>(Object.values(filterOperators).flat());

function narrow(
  ops: unknown,
  type: FilterFieldType,
  path: string,
): ReadonlySet<FilterOp> {
  if (!Array.isArray(ops))
    throw new GridConfigError(path, 'expected an array of operators');
  const catalog = filterOperators[type] as readonly string[];
  const given = new Set<unknown>(ops as unknown[]);
  for (const op of given) {
    if (typeof op !== 'string' || !allOperators.has(op))
      throw new GridConfigError(
        path,
        `unknown operator ${JSON.stringify(op) ?? 'undefined'}`,
      );
    if (!catalog.includes(op))
      throw new GridConfigError(
        path,
        `operator "${op}" is not in the ${type} catalog and cannot be added`,
      );
  }
  return new Set(given as Set<FilterOp>);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Builds an operator allowlist. Resolution order: field override, type
 * default, global catalog. Sets can only narrow the catalog. Unknown or
 * catalog-external operators raise GridConfigError at definition time.
 */
export function createOperatorPolicy(
  options: OperatorPolicyOptions,
): OperatorPolicy {
  const fields = options?.fields;
  if (!isRecord(fields))
    throw new GridConfigError('operatorPolicy.fields', 'expected an object');
  const typeSets = new Map<FilterFieldType, ReadonlySet<FilterOp>>();
  const defaults: Record<string, unknown> = options.typeOperatorDefaults ?? {};
  for (const key of Object.keys(defaults)) {
    if (!Object.hasOwn(filterOperators, key))
      throw new GridConfigError(
        `typeOperatorDefaults.${key}`,
        'unknown field type',
      );
    typeSets.set(
      key as FilterFieldType,
      narrow(
        defaults[key],
        key as FilterFieldType,
        `typeOperatorDefaults.${key}`,
      ),
    );
  }
  const overrides: Record<string, unknown> = options.fieldOperators ?? {};
  const resolved = new Map<string, readonly FilterOp[]>();
  for (const key of Object.keys(overrides)) {
    if (!Object.hasOwn(fields, key))
      throw new GridConfigError(`fieldOperators.${key}`, 'unknown field');
  }
  for (const name of Object.keys(fields)) {
    const spec = fields[name] as FilterFieldSpec;
    if (!Object.hasOwn(filterOperators, spec.type))
      throw new GridConfigError(`fields.${name}.type`, 'unknown field type');
    let set: ReadonlySet<FilterOp> | undefined;
    if (Object.hasOwn(overrides, name))
      set = narrow(overrides[name], spec.type, `fieldOperators.${name}`);
    else set = typeSets.get(spec.type);
    const catalog = filterOperators[spec.type];
    const list = set ? catalog.filter((op) => set.has(op)) : [...catalog];
    resolved.set(name, Object.freeze(list));
  }
  const none: readonly FilterOp[] = Object.freeze([]);
  const allowed = (field: string): readonly FilterOp[] =>
    resolved.get(field) ?? none;

  return Object.freeze({
    getAllowedOperators: allowed,
    isOperatorAllowed: (field: string, op: FilterOp) =>
      allowed(field).includes(op),
    isFilterable: (field: string) => allowed(field).length > 0,
    validateOperators(node: unknown): OperatorValidation {
      const errors: OperatorIssue[] = [];
      const walk = (value: unknown, path: string): void => {
        if (!isRecord(value)) {
          errors.push({
            code: 'FILTER_INVALID',
            path,
            message: 'expected an object',
          });
          return;
        }
        const type = value.type;
        if (type === 'not') {
          walk(value.child, `${path}.child`);
        } else if (type === 'and' || type === 'or') {
          if (!Array.isArray(value.children))
            errors.push({
              code: 'FILTER_INVALID',
              path: `${path}.children`,
              message: 'expected an array',
            });
          else
            (value.children as unknown[]).forEach((child, i) =>
              walk(child, `${path}.children[${i}]`),
            );
        } else if (type === undefined) {
          const field = value.field;
          const op = value.op;
          if (typeof field !== 'string' || typeof op !== 'string') {
            errors.push({
              code: 'FILTER_INVALID',
              path,
              message: 'expected a field and an operator',
            });
          } else if (!allowed(field).includes(op as FilterOp)) {
            errors.push({
              code: 'OPERATOR_NOT_ALLOWED',
              path: `${path}.op`,
              message: `operator "${op}" is not allowed for field "${field}"`,
            });
          }
        } else {
          errors.push({
            code: 'FILTER_INVALID',
            path: `${path}.type`,
            message: 'expected "and", "or" or "not"',
          });
        }
      };
      walk(node, 'filter');
      return { valid: errors.length === 0, errors };
    },
  });
}
