import type { TreeNode } from './tree-model.js';
import type {
  Draft,
  TreeFilterDefinition,
  TreeFilterModel,
  TreeMatchCount,
  TreeView,
} from './tree-query-types.js';

/** Public state of the query controller: menus, drafts and announcements. */
export abstract class TreeQueryState {
  abstract view(): TreeView | undefined;
  protected abstract rootsPaged(): boolean;
  abstract list(
    list: readonly TreeNode[],
    parent: TreeNode | undefined,
  ): readonly TreeNode[];
  abstract filterActive(): boolean;
  abstract getMatchCount(): TreeMatchCount;
  protected abstract afterApply(
    source: 'user' | 'api' | 'reset',
    model?: TreeFilterModel,
  ): void;
  version = 0;

  /** Number of predicate evaluations of the last filter pass. */
  evalCount = 0;

  readonly custom = new Map<string, TreeFilterDefinition>();

  drafts = new Map<string, Draft>();

  menuOpen: string | undefined;

  menuTab: 'filter' | 'set' = 'filter';

  menuDraft: Draft = {};

  menuSet: Set<string> | undefined;

  menuSetSearch = '';

  announcement = '';

  activeIndex = -1;

  focusEmpty = false;

  serverError: unknown;
}
