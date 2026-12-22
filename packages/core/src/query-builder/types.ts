import type { KitCondition, KitGroup } from '../grid/filter-kit.js';
import type { SqlDialect } from '../grid/sql-identifiers.js';

/** A value that can stand in a rule. Dates are `YYYY-MM-DD` strings. */
export type QueryScalar = string | number | boolean;

/**
 * One rule. It is WarGrid's `KitCondition` without `type`, which the field
 * declares: `value` (and `to` for ranges) or an array for "is one of".
 */
export interface QueryRule extends Omit<KitCondition, 'type' | 'value' | 'to'> {
  readonly value?: QueryScalar | readonly QueryScalar[];
  readonly to?: QueryScalar;
  /** Kept in the value but ignored by every converter. */
  readonly disabled?: boolean;
}

/** A group of rules and groups, with the same `join`, `not` and `items` as WarGrid's `KitGroup`. */
export interface QueryGroup extends Pick<KitGroup, 'join' | 'not'> {
  readonly items: readonly QueryNode[];
  readonly disabled?: boolean;
}

export type QueryNode = QueryRule | QueryGroup;

export type QueryFieldType = 'text' | 'number' | 'date' | 'boolean' | 'list';

export type QueryArity = 'none' | 'one' | 'two' | 'many';

export type QueryOption =
  QueryScalar | { readonly value: QueryScalar; readonly label: string };

/** What a custom value editor receives. */
export interface QueryEditorContext {
  readonly rule: QueryRule;
  readonly field: QueryField;
  readonly arity: QueryArity;
  readonly disabled: boolean;
  /** Accessible name the editor's control must use. */
  readonly label: string;
  readonly setValue: (value: QueryRule['value'], to?: QueryScalar) => void;
}

/** A field the user can build rules about. Only these names reach the converters. */
export interface QueryField {
  readonly name: string;
  readonly label?: string;
  readonly type: QueryFieldType;
  /** Narrows (and orders) the operators of the type; custom operator names are allowed. */
  readonly operators?: readonly string[];
  /** Choices of a `list` field, or a loader that returns them. */
  readonly options?:
    readonly QueryOption[] | (() => Promise<readonly QueryOption[]>);
  /** Custom value editor: returns a Lit template or a DOM node. */
  readonly editor?: (context: QueryEditorContext) => unknown;
  /** Database column for SQL; `name` when omitted. Dots separate schema and table. */
  readonly column?: string;
  readonly min?: number | string;
  readonly max?: number | string;
  readonly step?: number;
  readonly placeholder?: string;
}

/** What a custom operator's SQL hook receives. It never gets a way to write values as text. */
export interface QuerySqlContext {
  /** The quoted column. */
  readonly column: string;
  /** Adds a value to `values` and returns its placeholder. */
  readonly bind: (value: QueryScalar) => string;
  readonly value: QueryRule['value'];
  readonly to: QueryScalar | undefined;
  readonly dialect: SqlDialect;
}

/** A developer-defined operator. */
export interface QueryOperator {
  readonly name: string;
  readonly label: string;
  readonly types: readonly QueryFieldType[];
  readonly arity: QueryArity;
  /** In-memory meaning, needed by the predicate and the grid filter. */
  readonly test?: (cell: unknown, rule: QueryRule) => boolean;
  /** SQL condition, needed by `toSql`. */
  readonly sql?: (context: QuerySqlContext) => string;
}

/** The configuration every validation and converter needs. */
export interface QueryConfig {
  readonly fields: readonly QueryField[];
  readonly operators?: readonly QueryOperator[];
}
