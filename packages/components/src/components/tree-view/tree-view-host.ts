/** What the element and its on-demand features ask of each other. */
import type { WarFeatureController } from '../../base/features.js';
import type { TreeViewData, TreeViewRow } from './tree-view-data.js';
import type { WarTreeMovePlace } from './tree-view-types.js';
import type { WarTreeView } from './war-tree-view.js';

export interface FilterFeature extends WarFeatureController {
  /** The rows that match, with their ancestors; undefined while there is no query. */
  rows(): TreeViewRow[] | undefined;
  toggle(key: string, open: boolean): void;
  /** The part of a label that matches, as start and end offsets. */
  range(label: string): readonly [number, number] | undefined;
}

export interface ChecksFeature extends WarFeatureController {
  state(key: string): boolean | 'mixed';
  toggle(key: string): void;
  checkedKeys(): string[];
  /** Gives newly loaded children the check of their parent. */
  loaded(key: string): void;
  reset(): void;
}

export interface MoveFeature extends WarFeatureController {
  begin(key?: string): boolean;
  complete(targetKey?: string, place?: WarTreeMovePlace): Promise<boolean>;
  cancel(): void;
  renderBar(): unknown;
}

/** What the virtual renderer offers. */
export type VirtualModule = {
  renderRows: (
    host: TreeViewHost,
    rows: readonly TreeViewRow[],
    focused: number,
    draw: (row: TreeViewRow) => unknown,
  ) => unknown;
};

/** The members of the element that features use. */
export type TreeViewHost = WarTreeView & {
  readonly data: TreeViewData;
  emitEvent<T>(name: string, detail: T, cancelable?: boolean): boolean;
  message(key: string, values?: Record<string, string | number>): string;
  announce(text: string): void;
  focusKey(key: string): void;
  visibleRows(): readonly TreeViewRow[];
};
