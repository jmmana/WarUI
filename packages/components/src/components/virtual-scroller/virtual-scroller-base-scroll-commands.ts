import { type WarVirtualScrollerStatus, type WarVirtualScrollerScrollOptions, type WarVirtualScrollerResult } from './virtual-scroller-scroll.js';
import { handleNow } from './virtual-scroller-measure-phases.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { isProgrammaticScrolling, handleCancelScroll, handleInterrupt, applyScroll, handlePhysical, handleRun, handleSettled } from './virtual-scroller-scroll-animation.js';
import { type ScrollTarget } from './virtual-scroller-constants.js';
import { type WarVirtualScrollerAlign } from './virtual-scroller-model.js';
import { handleScrollToIndex, handleScrollToKey, getIndexForKey, handleScrollToOffset, handleScrollDelta, getScrollOffset, handleScrollToStart, handleScrollToEnd } from './virtual-scroller-scroll-commands.js';
import { type WarVirtualScrollerSnapshot, type WarVirtualScrollerState } from './virtual-scroller-public-types.js';
import { handleCaptureScroll, handleRestoreScroll, handleSaveScroll, handleClearSavedScroll, getScrollPosition, getScrollState, handleRestoreScrollState } from './virtual-scroller-scroll-restoration.js';
import { handleAsText } from './virtual-scroller-a11y-roles.js';
import { VirtualScrollerSizingBase } from './virtual-scroller-base-sizing.js';

/** Holds the scroll commands behavior of the virtual scroller. */
export abstract class VirtualScrollerScrollCommandsBase extends VirtualScrollerSizingBase {


  private active: {
    id: number;
    finish: (status: WarVirtualScrollerStatus) => void;
    interrupt: boolean;
  } | null = null;

  private chain: Promise<unknown> = Promise.resolve();

  private requestId = 0;

  private keyMap = new Map<unknown, number>();

  private keyMapFor: unknown[] | null = null;

  private didReady = false;

  private followSmooth = false;

  private followAdjusts = 0;

  private detached = false;

  private unread = 0;

  private firstUnread: unknown = undefined;

  private lastLength = 0;

  private jump = { top: false, bottom: false };

  private saveTimer: ReturnType<typeof setTimeout> | undefined;

  private now(): number { return handleNow(getVirtualScrollerHost(this)); }

  /** True between the start and the end of a programmatic scroll. */
  isProgrammaticScrolling(): boolean { return isProgrammaticScrolling(getVirtualScrollerHost(this)); }

  /** Stops a running programmatic scroll where it is. */
  cancelScroll(): void { handleCancelScroll(getVirtualScrollerHost(this)); }

  private interrupt(): void { handleInterrupt(getVirtualScrollerHost(this)); }

  private applyScroll(offset: number, cross?: number): void { applyScroll(getVirtualScrollerHost(this), offset, cross); }

  private physical(target: ScrollTarget): number { return handlePhysical(getVirtualScrollerHost(this), target); }

  private run(resolve: () => ScrollTarget | null, options: WarVirtualScrollerScrollOptions,): Promise<WarVirtualScrollerResult> { return handleRun(getVirtualScrollerHost(this), resolve, options); }

  private settled(status: WarVirtualScrollerStatus, index = 0,): Promise<WarVirtualScrollerResult> { return handleSettled(getVirtualScrollerHost(this), status, index); }

  /** Scrolls so that an item is in view; the promise says how it ended. */
  scrollToIndex(index: number, options: WarVirtualScrollerAlign | WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> { return handleScrollToIndex(getVirtualScrollerHost(this), index, options); }

  /** Scrolls so that the item with this key is in view. */
  scrollToKey(key: unknown, options: WarVirtualScrollerAlign | WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> { return handleScrollToKey(getVirtualScrollerHost(this), key, options); }

  /** The index of a key, or -1; the key index is built once per data. */
  getIndexForKey(key: unknown): number { return getIndexForKey(getVirtualScrollerHost(this), key); }

  /** Scrolls to an offset in pixels; it is kept within the list. */
  scrollToOffset(offset: number, options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> { return handleScrollToOffset(getVirtualScrollerHost(this), offset, options); }

  /** Scrolls by pixels, items or pages, forwards or backwards. */
  scrollDelta(delta: number, options: WarVirtualScrollerScrollOptions & { unit?: 'px' | 'item' | 'page'; } = {},): Promise<WarVirtualScrollerResult> { return handleScrollDelta(getVirtualScrollerHost(this), delta, options); }

  /** The current scroll offset in pixels. */
  getScrollOffset(): number { return getScrollOffset(getVirtualScrollerHost(this)); }

  /** Scrolls to the start of the list. */
  scrollToStart(options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> { return handleScrollToStart(getVirtualScrollerHost(this), options); }

  /** Scrolls to the end and follows it again. */
  scrollToEnd(options: WarVirtualScrollerScrollOptions = {},): Promise<WarVirtualScrollerResult> { return handleScrollToEnd(getVirtualScrollerHost(this), options); }

  /** A position that can be saved as JSON; keys must be plain values. */
  captureScroll(options: { includeMeasurements?: boolean } = {},): WarVirtualScrollerSnapshot { return handleCaptureScroll(getVirtualScrollerHost(this), options); }

  /** Goes back to a captured position; the anchor wins over the offset. */
  restoreScroll(snapshot: WarVirtualScrollerSnapshot): { strategy: 'anchor' | 'offset' | 'failed'; } { return handleRestoreScroll(getVirtualScrollerHost(this), snapshot); }

  /** Saves the position under `restoreKey` now. */
  saveScroll(): void { handleSaveScroll(getVirtualScrollerHost(this)); }

  /** Forgets the saved position of this list. */
  clearSavedScroll(): void { handleClearSavedScroll(getVirtualScrollerHost(this)); }

  /** The current scroll offset in pixels. */
  get scrollPosition(): number { return getScrollPosition(getVirtualScrollerHost(this)); }

  /** A position that can be restored after a remount or data change. */
  getScrollState(): WarVirtualScrollerState { return getScrollState(getVirtualScrollerHost(this)); }

  /** Goes back to a saved position, finding the item by key when it moved. */
  restoreScrollState(state: WarVirtualScrollerState): void { handleRestoreScrollState(getVirtualScrollerHost(this), state); }

  override asText(): string[] { return handleAsText(getVirtualScrollerHost(this)); }
}
