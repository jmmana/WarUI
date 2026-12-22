import type { QueryField } from '@warlockcode/warui-core/query-builder/api';
import type { EditingHost, QueryPath } from './query-builder-editing.js';
import type { OptionsState } from './query-builder-editors.js';

/** What the templates of one render need. */
export interface BuilderView extends EditingHost {
  readonly isDisabled: boolean;
  /** True once the user left a rule, or validity was reported. */
  readonly showsIssue: (node: object) => boolean;
  readonly touch: (node: object) => void;
  readonly options: (field: QueryField) => OptionsState;
  readonly retryOptions: (field: QueryField) => void;
  /** A key or pointer event on a drag handle. */
  readonly reorder: (event: Event, path: QueryPath) => void;
}
