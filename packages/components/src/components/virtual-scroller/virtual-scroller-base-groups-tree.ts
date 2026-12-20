import { handlePlace } from './virtual-scroller-masonry.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { getVisibleCells, getGridSize } from './virtual-scroller-grid-render.js';
import { type WarVirtualScrollerAlign } from './virtual-scroller-model.js';
import { type WarVirtualScrollerScrollOptions, type WarVirtualScrollerResult } from './virtual-scroller-scroll.js';
import { handleScrollToCell, handleScrollToGroup, handleScrollToItem } from './virtual-scroller-scroll-commands.js';
import { handleGridKey } from './virtual-scroller-grid-table.js';
import { getGroupStats, getGroups, getRows, handleReflow, toggleGroup, setCollapsedGroups, handleExpandAll, handleCollapseAll } from './virtual-scroller-groups-tree.js';
import { type WarVirtualScrollerRow, type WarVirtualScrollerGroup } from './virtual-scroller-groups.js';
import { toggleNode, handleExpandToLevel, loadNode, handleRetryLoad } from './virtual-scroller-tree-nodes.js';
import { getStickyInset, handleStackHeaders } from './virtual-scroller-sticky-headers.js';
import { handleDragRail } from './virtual-scroller-index-rail.js';
import { VirtualScrollerLifecycleBase } from './virtual-scroller-base-lifecycle.js';

/** Holds the groups tree behavior of the virtual scroller. */
export abstract class VirtualScrollerGroupsTreeBase extends VirtualScrollerLifecycleBase {


  /** Writes positions into the items without inline style attributes. */
  private place(el: HTMLElement): void { handlePlace(getVirtualScrollerHost(this), el); }

  /** The rows and columns that are mounted, and the pinned ones. */
  getVisibleCells(): { rowStart: number; rowEnd: number; colStart: number; colEnd: number; pinnedRows: number[]; pinnedColumns: number[]; } { return getVisibleCells(getVirtualScrollerHost(this)); }

  /** The size of the grid in pixels. */
  getGridSize(): { width: number; height: number } { return getGridSize(getVirtualScrollerHost(this)); }

  /** Scrolls to a cell; `auto` moves only along the axes that need it. */
  scrollToCell(row: number, column: number, options: | WarVirtualScrollerAlign | (WarVirtualScrollerScrollOptions & { rowAlign?: WarVirtualScrollerAlign; columnAlign?: WarVirtualScrollerAlign; }) = 'auto',): Promise<WarVirtualScrollerResult> { return handleScrollToCell(getVirtualScrollerHost(this), row, column, options); }

  private readonly onGridKey = (event: KeyboardEvent): void => handleGridKey(getVirtualScrollerHost(this), event);

  /** The cell that has keyboard focus in a grid. */
  activeCell: [number, number] = [0, 0];

  private collapsed = new Set<unknown>();

  private expanded = new Set<unknown>();

  private loadedKids = new Map<unknown, unknown[]>();

  private loadingNodes = new Set<unknown>();

  private failedNodes = new Set<unknown>();

  private rowsDirty = true;

  private recomputes = 0;

  private activePath: unknown[] = [];

  private pushPx = 0;

  private lastInset = -1;

  private lastProgress = 0;

  private railLabel = '';

  private railTimer: ReturnType<typeof setTimeout> | undefined;

  private railDrag = false;

  private pinTop = 0;

  /** Counts how often the flat rows were rebuilt. */
  getGroupStats(): { recomputes: number; groups: number; rows: number } { return getGroupStats(getVirtualScrollerHost(this)); }

  /** The groups, in order, with their sizes and whether they are collapsed. */
  getGroups(): { key: unknown; count: number; collapsed: boolean }[] { return getGroups(getVirtualScrollerHost(this)); }

  private sigs: unknown[] = [];

  /** The flat rows: headers, items and footers, or tree nodes. */
  getRows(): WarVirtualScrollerRow[] { return getRows(getVirtualScrollerHost(this)); }

  private reflow(action: () => void, anchorKey?: unknown, forcedBefore?: number,): void { handleReflow(getVirtualScrollerHost(this), action, anchorKey, forcedBefore); }

  /** Opens or closes a group; the header keeps its place on screen. */
  toggleGroup(key: unknown, expanded?: boolean): void { toggleGroup(getVirtualScrollerHost(this), key, expanded); }

  /** Sets which groups are collapsed; one layout pass. */
  setCollapsedGroups(keys: unknown[]): void { setCollapsedGroups(getVirtualScrollerHost(this), keys); }

  /** Opens every group. */
  expandAll(): void { handleExpandAll(getVirtualScrollerHost(this)); }

  /** Closes every group, nested ones too. */
  collapseAll(): void { handleCollapseAll(getVirtualScrollerHost(this)); }

  /** Opens or closes a tree node; a node with unloaded children is loaded once. */
  toggleNode(key: unknown, open?: boolean): void { toggleNode(getVirtualScrollerHost(this), key, open); }

  /** Opens every node down to a level; the roots are level 1. */
  expandToLevel(level: number): void { handleExpandToLevel(getVirtualScrollerHost(this), level); }

  private async loadNode(key: unknown, force = false): Promise<void> { return loadNode(getVirtualScrollerHost(this), key, force); }

  /** Loads the children of a node again after a failure. */
  retryLoad(key: unknown): void { handleRetryLoad(getVirtualScrollerHost(this), key); }

  /** The height that sticky chrome takes at the top of the viewport. */
  getStickyInset(): number { return getStickyInset(getVirtualScrollerHost(this)); }

  private stackHeaders(path: unknown[] = this.activePath,): WarVirtualScrollerGroup[] { return handleStackHeaders(getVirtualScrollerHost(this), path); }

  /** Scrolls to a group header, below sticky chrome. */
  scrollToGroup(key: unknown, options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> { return handleScrollToGroup(getVirtualScrollerHost(this), key, options); }

  /** Scrolls to an item by key, opening its group first when asked. */
  async scrollToItem(key: unknown, options: WarVirtualScrollerScrollOptions & { expandIfCollapsed?: boolean; } = {},): Promise<WarVirtualScrollerResult> { return handleScrollToItem(getVirtualScrollerHost(this), key, options); }

  /** Where a scroll lands so that the group `fraction` through the rail shows. */
  dragRail(fraction: number): void { handleDragRail(getVirtualScrollerHost(this), fraction); }
}
