import { handleEndRailDrag, getRailBubbleLabel } from './virtual-scroller-index-rail.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { getViewState, handleRestoreViewState } from './virtual-scroller-scroll-restoration.js';
import { type WarVirtualScrollerSnapshot } from './virtual-scroller-public-types.js';
import { isSelected, getSelection, getSelectedCount, handleSelect, toggleSelection, handleSelectRange, handleSelectAll, handleClearSelection } from './virtual-scroller-selection.js';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import { VirtualScrollerGroupsTreeBase } from './virtual-scroller-base-groups-tree.js';

/** Holds the selection focus behavior of the virtual scroller. */
export abstract class VirtualScrollerSelectionFocusBase extends VirtualScrollerGroupsTreeBase {


  /** Ends a rail drag; the bubble hides after its delay. */
  endRailDrag(): void { handleEndRailDrag(getVirtualScrollerHost(this)); }

  /** The label of the bubble while the rail is dragged. */
  get railBubbleLabel(): string { return getRailBubbleLabel(getVirtualScrollerHost(this)); }

  /** What is needed to come back to this view: collapse state and position. */
  getViewState(): { version: 1; collapsed: unknown[]; expanded: unknown[]; scroll: WarVirtualScrollerSnapshot; } { return getViewState(getVirtualScrollerHost(this)); }

  /** Goes back to a saved view. */
  restoreViewState(state: ReturnType<WarVirtualScroller['getViewState']>,): void { handleRestoreViewState(getVirtualScrollerHost(this), state); }

  private picked = new Set<unknown>();

  private allMode = false;

  private excluded = new Set<unknown>();

  private anchorKey: unknown = undefined;

  private focusKey: unknown = undefined;

  private focusAt = -1;

  private modality: 'mouse' | 'touch' | 'keyboard' = 'mouse';

  private selRef: unknown = null;

  private focusInside = false;

  private parking = false;

  private suppressClick = false;

  private typed = '';

  private typedTimer: ReturnType<typeof setTimeout> | undefined;

  private drag: {
    keys: unknown[];
    from: number;
    to: number;
    source: 'pointer' | 'keyboard';
    started: boolean;
    x: number;
    y: number;
    x0: number;
    y0: number;
    group: string;
    accepted: Map<WarVirtualScroller, boolean>;
    target: WarVirtualScroller | null;
    handle: boolean;
  } | null = null;

  private autoSpeed = 0;

  private autoFrame = 0;

  private press: {
    key: unknown;
    x: number;
    y: number;
    timer?: ReturnType<typeof setTimeout>;
    pointer: string;
  } | null = null;

  private swipe: {
    index: number;
    x: number;
    y: number;
    dx: number;
    locked: boolean | null;
  } | null = null;

  private swipeOpen: unknown = undefined;

  private pullState: { y: number; dy: number } | null = null;

  private refreshing = false;

  /** Whether a key is selected; works for rows that are not mounted. */
  isSelected(key: unknown): boolean { return isSelected(getVirtualScrollerHost(this), key); }

  /** What is selected: the keys, or everything except the exclusions. */
  getSelection(): { mode: 'keys' | 'all'; keys: unknown[]; exclusions: unknown[]; } { return getSelection(getVirtualScrollerHost(this)); }

  /** How many items are selected, without listing them in all mode. */
  getSelectedCount(): number { return getSelectedCount(getVirtualScrollerHost(this)); }

  /** Selects one item and nothing else, or adds it with `add`. */
  select(key: unknown, add = false): void { handleSelect(getVirtualScrollerHost(this), key, add); }

  /** Flips one item and keeps the rest. */
  toggleSelection(key: unknown): void { toggleSelection(getVirtualScrollerHost(this), key); }

  /** Selects the items from one key to another, unmounted ones included. */
  selectRange(from: unknown, to: unknown, add = false): void { handleSelectRange(getVirtualScrollerHost(this), from, to, add); }

  /** Selects everything; deselecting afterwards records exclusions. */
  selectAll(): void { handleSelectAll(getVirtualScrollerHost(this)); }

  /** Empties the selection. */
  clearSelection(): void { handleClearSelection(getVirtualScrollerHost(this)); }
}
