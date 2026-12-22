import type {
  QueryGroup,
  QueryIssue,
} from '@warlockcode/warui-core/query-builder/api';

export type {
  QueryArity,
  QueryEditorContext,
  QueryField,
  QueryFieldType,
  QueryGroup,
  QueryIssue,
  QueryNode,
  QueryOperator,
  QueryOption,
  QueryRule,
  QueryScalar,
} from '@warlockcode/warui-core/query-builder/api';

/** What the user did. */
export type WarQueryChangeReason =
  'add' | 'remove' | 'duplicate' | 'move' | 'edit' | 'toggle' | 'clear';

/** Detail of `war-before-change`. */
export interface WarQueryBeforeChangeDetail {
  /** The query the change would produce. */
  readonly value: QueryGroup;
  readonly reason: WarQueryChangeReason;
  /** Item indexes from the root group to the node that changed. */
  readonly path: readonly number[];
}

/** Detail of `war-change`. */
export interface WarQueryChangeDetail extends WarQueryBeforeChangeDetail {
  /** What is still incomplete or wrong. */
  readonly issues: readonly QueryIssue[];
}
