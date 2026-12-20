import { VirtualScrollerSource } from './virtual-scroller-source.js';
import { handleSourceOptions, loadStarted, loadFailed, loadEnded, getCacheState, handlePurgeCache, handleInvalidateBlocks, syncRefreshData, handleRetryFailed, handleCancelRequests, isLoading, getEmptyReason, handleGoToPage, loadMoreDone } from './virtual-scroller-data-source.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { getViewportSize, getPadStart, getLaneCount, getRtl, getResolvedDir, getViewportInsets } from './virtual-scroller-viewport-metrics.js';
import { getMaxScrollOffset } from './virtual-scroller-physical-offsets.js';
import { getSnapshot, handleRestoreSnapshot } from './virtual-scroller-scroll-restoration.js';
import { syncAttach } from './virtual-scroller-following.js';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import { VirtualScrollerStateBase } from './virtual-scroller-base-state.js';

/** Holds the source data behavior of the virtual scroller. */
export abstract class VirtualScrollerSourceDataBase extends VirtualScrollerStateBase {


  private readonly src: VirtualScrollerSource = new VirtualScrollerSource(
    () => handleSourceOptions(getVirtualScrollerHost(this)),
    (name, detail) => {
      this.send(name, detail);
      if (name === 'requeststart') loadStarted(getVirtualScrollerHost(this));
      if (name === 'rangefailed') loadFailed(getVirtualScrollerHost(this));
      if (name === 'requestend') {
        const span = detail as { start: number; end: number };
        loadEnded(getVirtualScrollerHost(this), Math.max(0, span.end - span.start));
      }
      if (name === 'rangefailed' && !this.src.done)
        this.send('sourceerror', detail);
    },
    () => this.requestUpdate(),
  );

  private offline = false;

  private pulling = false;

  private iterDone = false;

  private iterRef: unknown = null;

  private pendingEnd = false;

  private pendingStart = false;

  private reached = false;

  private needKey = '';

  private lastBlock: number | undefined;

  private lastMode: string | undefined;

  private lastBase = 0;

  private lastSpeed = 0;

  /** Every block with its status and when it was last used. */
  getCacheState(): ReturnType<VirtualScrollerSource['getCacheState']> { return getCacheState(getVirtualScrollerHost(this)); }

  /** Forgets every loaded block and cancels the requests in flight. */
  purgeCache(): void { handlePurgeCache(getVirtualScrollerHost(this)); }

  /** Marks blocks as stale; their rows stay until fresh ones arrive. */
  invalidateBlocks(blocks: number[]): void { handleInvalidateBlocks(getVirtualScrollerHost(this), blocks); }

  /** Reloads in place: stale rows show until the new ones arrive. */
  refreshData(): void { syncRefreshData(getVirtualScrollerHost(this)); }

  /** Asks again for every block that failed. */
  retryFailed(): void { handleRetryFailed(getVirtualScrollerHost(this)); }

  /** Cancels what is in flight. */
  cancelRequests(): void { handleCancelRequests(getVirtualScrollerHost(this)); }

  /** Whether anything is loading. */
  get isLoading(): boolean { return isLoading(getVirtualScrollerHost(this)); }

  /** Whether the list is empty, and why. */
  get emptyReason(): 'no-data' | 'filtered' | null { return getEmptyReason(getVirtualScrollerHost(this)); }

  /** Switches to a page and starts at its top. */
  goToPage(page: number): void { handleGoToPage(getVirtualScrollerHost(this), page); }

  /** Tells the list that a load it asked for has finished. */
  loadMoreDone(): void { loadMoreDone(getVirtualScrollerHost(this)); }

  private get viewportSize(): number { return getViewportSize(getVirtualScrollerHost(this)); }

  private get padStart(): number { return getPadStart(getVirtualScrollerHost(this)); }

  /** The number of columns in use. */
  get laneCount(): number { return getLaneCount(getVirtualScrollerHost(this)); }

  /** Whether the list reads right to left. */
  get rtl(): boolean { return getRtl(getVirtualScrollerHost(this)); }

  /** The direction the list uses: its own `dir`, the page's or the locale's. */
  get resolvedDir(): 'ltr' | 'rtl' { return getResolvedDir(getVirtualScrollerHost(this)); }

  private rawModel(): 'negative' | 'reverse' | 'default' {
    const model = getVirtualScrollerHost(this).scrollModel;
    if (model !== 'auto') return model;
    const statics = WarVirtualScroller as unknown as {
      detected?: 'negative' | 'reverse' | 'default';
      detectModel(): 'negative' | 'reverse' | 'default';
    };
    return (statics.detected ??= statics.detectModel());
  }

  /** The largest logical scroll offset. */
  getMaxScrollOffset(): number { return getMaxScrollOffset(getVirtualScrollerHost(this)); }

  /** Which logical sides the scrollbar takes space on, and how much. */
  getViewportInsets(): { start: number; end: number; top: number; bottom: number; } { return getViewportInsets(getVirtualScrollerHost(this)); }

  /** A position that is the same in any direction, locale or browser. */
  getSnapshot(): { version: 2; index: number; offset: number; key: unknown } { return getSnapshot(getVirtualScrollerHost(this)); }

  /** Puts a snapshot back; the achieved accuracy is sent with `war-restored`. */
  restoreSnapshot(snapshot: { version: number; index: number; offset: number; key?: unknown; }): { accuracy: 'exact' | 'item' | 'rejected' } { return handleRestoreSnapshot(getVirtualScrollerHost(this), snapshot); }

  private attach(): void { syncAttach(getVirtualScrollerHost(this)); }
}
