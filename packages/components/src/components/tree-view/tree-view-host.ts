/** What the element and its on-demand features ask of each other. */
import type { WarFeatureController } from '../../base/features.js';
import type { TreeViewData, TreeViewRow } from './tree-view-data.js';
import type { WarTreeNodeEditState } from './tree-view-edit-types.js';
import type {
  WarTreeBulkOptions,
  WarTreeDepthOptions,
  WarTreeExpandReason,
  WarTreeRevealOptions,
  WarTreeRevealResult,
} from './tree-view-expand-types.js';
import type {
  WarTreeCheckOptions,
  WarTreeCheckStrategy,
  WarTreeItem,
  WarTreeMovePlace,
} from './tree-view-types.js';
import type { WarTreeView } from './war-tree-view.js';

export interface FilterFeature extends WarFeatureController {
  /** The rows that match, with their ancestors; undefined while there is no query. */
  rows(): TreeViewRow[] | undefined;
  toggle(key: string, open: boolean): void;
  /** The part of a label that matches, as start and end offsets. */
  range(label: string): readonly [number, number] | undefined;
}

export interface ChecksFeature extends WarFeatureController {
  isMultiple(): boolean;
  getRowCheck(row: TreeViewRow): RowCheck;
  /** Named groups of radios; undefined outside radio mode. */
  renderGroups(
    rows: readonly TreeViewRow[],
    render: (row: TreeViewRow) => unknown,
  ): unknown;
  toggle(key: string, isAlone?: boolean): void;
  checkedKeys(strategy?: WarTreeCheckStrategy): string[];
  getCheckedNodes(strategy?: WarTreeCheckStrategy): WarTreeItem[];
  getIndeterminateKeys(): string[];
  getPendingKeys(): string[];
  setChecked(
    keys: string | readonly string[],
    checked: boolean,
    options?: WarTreeCheckOptions,
  ): string[];
  toggleChecked(key: string, options?: WarTreeCheckOptions): string[];
  setAll(checked: boolean, options?: WarTreeCheckOptions): string[];
  setInverted(options?: WarTreeCheckOptions): string[];
  /** Gives newly loaded children the check of their parent. */
  loaded(key: string): void;
  reset(): void;
}

/** What a row shows of its check. */
export interface RowCheck {
  checked: boolean | 'mixed' | undefined;
  isLocked: boolean;
  describedBy: string | undefined;
  box: unknown;
  extra: unknown;
}

export interface ExpansionFeature extends WarFeatureController {
  /** The rows with those that are still closing. */
  getRows(rows: readonly TreeViewRow[]): readonly TreeViewRow[];
  /** Whether a row is on its way out. */
  isClosing(key: string): boolean;
  prepareChange(key: string, open: boolean): void;
  applyChange(key: string, open: boolean, reason: WarTreeExpandReason): void;
  applyAll(open: boolean, options: number | WarTreeBulkOptions): void;
  applyData(before: {
    open: readonly string[];
    rows: readonly TreeViewRow[];
    focused: string | undefined;
  }): void;
  applyDepth(depth: number, options: WarTreeDepthOptions): void;
  openPath(
    key: string,
    options: WarTreeRevealOptions,
  ): Promise<WarTreeRevealResult>;
  handleClear(): void;
  /** Reports, while developing, options that match no node. */
  handleCheck(): void;
  /** The part of a label the search matched. */
  getRange(label: string): readonly [number, number] | undefined;
  /** Opens or closes as `expandTrigger` says. */
  handleTrigger(row: TreeViewRow, reason: WarTreeExpandReason): void;
  /** Whether this click opens without selecting. */
  keepsSelection(row: TreeViewRow, event: MouseEvent): boolean;
  /** Says whether it took care of what the click opens. */
  handleRowClick(row: TreeViewRow, event: MouseEvent): boolean;
  handleDoubleClick(row: TreeViewRow, event: MouseEvent): boolean;
  renderBar(): unknown;
}

export interface MoveFeature extends WarFeatureController {
  begin(key?: string): boolean;
  complete(targetKey?: string, place?: WarTreeMovePlace): Promise<boolean>;
  cancel(): void;
  renderBar(): unknown;
}

/** What a row shows while nodes can be renamed. */
export interface RowEdit {
  editor: unknown;
  marks: unknown;
  isReadOnly: boolean;
  readOnlyStyle: 'dimmed' | undefined;
  isBusy: boolean;
  describedBy: string | undefined;
}

export interface EditingFeature extends WarFeatureController {
  start(
    key: string,
    options?: { trigger?: string; value?: string },
  ): Promise<boolean>;
  stop(options?: { cancel?: boolean }): Promise<boolean>;
  getKey(): string | null;
  addNode(
    parentKey: string | null,
    data: Record<string, unknown> | undefined,
    edit: boolean,
  ): Promise<string | undefined>;
  retrySave(key: string): boolean;
  getNodeState(key: string): WarTreeNodeEditState;
  getRowEdit(row: TreeViewRow): RowEdit;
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
  setOpen(key: string, open: boolean, reason?: WarTreeExpandReason): boolean;
};
