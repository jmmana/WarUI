import type { TreeNode } from './tree-model.js';

export type TreeStateKind = 'loading' | 'error' | 'empty';

/**
 * What a loading, error or empty template receives. State rows render one level deeper than
 * the node, so `depth` is the depth of the node itself.
 */
export interface TreeStateContext<T> {
  node: TreeNode<T>;
  depth: number;
  /** Present only while the node is in the error state. */
  error?: unknown;
  /** Same effect as `TreeModel.retryNode(node.id)`. */
  retry(): void;
  /** Aborts a load in flight and collapses the node. */
  cancel(): void;
}

export type TreeStateTemplate<T, R> = (context: TreeStateContext<T>) => R;

/** Describes one placeholder row. Skeleton rows are hidden from assistive technology. */
export interface SkeletonRow {
  index: number;
  /** The child level of the node, so skeletons match the indentation of the children. */
  depth: number;
  hidden: true;
  focusable: false;
}

const DEFAULT_SKELETON_ROWS = 3;

/** Clamps `skeletonRowCount` to 1–5. Invalid values mean 3. */
export function skeletonRowCount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value))
    return DEFAULT_SKELETON_ROWS;
  return Math.min(5, Math.max(1, Math.round(value)));
}

export function skeletonRowsFor<T>(
  context: TreeStateContext<T>,
  count?: unknown,
): SkeletonRow[] {
  return Array.from({ length: skeletonRowCount(count) }, (_, index) => ({
    index,
    depth: context.depth + 1,
    hidden: true as const,
    focusable: false as const,
  }));
}

/** Accessible name of the retry control, for example `Retry loading Documents`. */
export function retryLabel(node: { label: string }): string {
  return `Retry loading ${node.label}`;
}

/**
 * Renders a custom template. When the template is missing or throws, the default is used; a
 * throwing template also reports a warning.
 */
export function renderStateTemplate<T, R>(
  kind: TreeStateKind,
  template: TreeStateTemplate<T, R> | undefined,
  context: TreeStateContext<T>,
  fallback: TreeStateTemplate<T, R>,
  warn: (message: string, error: unknown) => void = (message, error) =>
    console.warn(message, error),
): R {
  if (template) {
    try {
      return template(context);
    } catch (error) {
      warn(`The ${kind} template threw; using the default template.`, error);
    }
  }
  return fallback(context);
}
