/** Pure tree, value and search logic behind `war-cascading-select`. */

export type CascadingAccessor =
  string | ((raw: Record<string, unknown>) => unknown);

export interface CascadingFieldNames {
  label?: CascadingAccessor;
  value?: CascadingAccessor;
  children?: CascadingAccessor;
  disabled?: CascadingAccessor;
  key?: CascadingAccessor;
  icon?: CascadingAccessor;
  description?: CascadingAccessor;
  badge?: CascadingAccessor;
}

export interface CascadingProblem {
  kind:
    | 'orphan'
    | 'cycle'
    | 'duplicate'
    | 'unknown-field'
    | 'missing-label'
    | 'accessor-error';
  message: string;
  value?: unknown;
}

export interface CascadingNode {
  key: string;
  value: unknown;
  label: string;
  raw: Record<string, unknown>;
  level: number;
  parent: CascadingNode | null;
  children: CascadingNode[];
  disabled: boolean;
  disabledReason?: string;
  /** Marked as a leaf by data, even when children are not loaded yet. */
  leaf: boolean;
  /** Has no children yet but may load them. */
  lazy: boolean;
  selectable: boolean;
  icon?: string;
  description?: string;
  badge?: string;
  group?: string;
  title?: string;
  meta?: unknown;
  keywords: string[];
}

export interface CascadingTreeConfig {
  fieldNames?: CascadingFieldNames;
  labelField?: CascadingAccessor;
  valueField?: CascadingAccessor;
  childrenField?: CascadingAccessor;
  idField?: string;
  parentField?: string;
  rootValue?: unknown;
  groupBy?: string;
  isLeaf?: (raw: Record<string, unknown>) => boolean;
  visibleWhen?: (raw: Record<string, unknown>, context: unknown) => boolean;
  context?: unknown;
  leafOnly?: boolean;
  selectableLevels?: readonly number[];
  locale?: string;
  fallbackLocales?: readonly string[];
  sort?: boolean | ((a: CascadingNode, b: CascadingNode) => number);
  numericSort?: boolean;
  readingField?: string;
  keywordsField?: string;
}

export interface CascadingTree {
  roots: CascadingNode[];
  nodes: Map<string, CascadingNode>;
  problems: CascadingProblem[];
  /** Number of nodes built. */
  size: number;
}
