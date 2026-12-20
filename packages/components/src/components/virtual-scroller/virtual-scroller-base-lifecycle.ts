import { type WarVirtualScrollerState } from './virtual-scroller-public-types.js';
import { handleRememberInner, handleRecallInner, handleSaveView } from './virtual-scroller-scroll-restoration.js';
import { getVirtualScrollerHost } from './virtual-scroller-host.js';
import { handleAppendItems, handlePrependItems, handleNet } from './virtual-scroller-scroll-anchoring.js';
import { isScrolling, handleWindowScroll, handleScroll, getAtBottom, handleWheel } from './virtual-scroller-scroll-tracking.js';
import { handleEnvConnected } from './virtual-scroller-environment.js';
import { handleFocusIn, handleFocusOut } from './virtual-scroller-focus-state.js';
import { handleKey } from './virtual-scroller-keyboard.js';
import { type PropertyValues } from 'lit';
import { handleDevWillUpdate } from './virtual-scroller-dev-diagnostics.js';
import { syncLoadingAndPinnedFocus, applyDerivedModes, syncPaginationState, syncRowsAndScroll, syncIteratorAndLayout, syncRenderDiagnostics, syncViewportReady, syncFollowAndPlacement, syncRangeAndTotals } from './virtual-scroller-update-cycle.js';
import { handlePull } from './virtual-scroller-swipe-pull.js';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import { VirtualScrollerScrollCommandsBase } from './virtual-scroller-base-scroll-commands.js';

/** Holds the lifecycle behavior of the virtual scroller. */
export abstract class VirtualScrollerLifecycleBase extends VirtualScrollerScrollCommandsBase {


  /** Remembers the state of a nested scroller; the oldest is dropped first. */
  rememberInner(key: unknown, state: WarVirtualScrollerState): void { handleRememberInner(getVirtualScrollerHost(this), key, state); }

  /** The remembered state of a nested scroller. */
  recallInner(key: unknown): WarVirtualScrollerState | undefined { return handleRecallInner(getVirtualScrollerHost(this), key); }

  /** Adds items at the end and trims the oldest beyond `maxItems`. */
  appendItems(added: unknown[]): void { handleAppendItems(getVirtualScrollerHost(this), added); }

  /** Adds items at the start; keys stay the same through `firstItemIndex`. */
  prependItems(added: unknown[]): void { handlePrependItems(getVirtualScrollerHost(this), added); }

  /** Whether the list is scrolling fast enough to show placeholders. */
  get isScrolling(): boolean { return isScrolling(getVirtualScrollerHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    getVirtualScrollerHost(this).perfDestroyed = false;
    getVirtualScrollerHost(this).perfBorn = performance.now();
    getVirtualScrollerHost(this).perfFirst = 0;
    if (getVirtualScrollerHost(this).devLeakCheck)
      (WarVirtualScroller as unknown as { leaks?: FinalizationRegistry<unknown> }).leaks?.register(this, this.id || 'instance', this);
    getVirtualScrollerHost(this).targetDirty = true;
    handleEnvConnected(getVirtualScrollerHost(this));
    window.addEventListener('online', this.onNet);
    window.addEventListener('offline', this.onNet);
    getVirtualScrollerHost(this).lastDir = this.resolvedDir;
    if (typeof MutationObserver === 'function') {
      const dirWatch = (getVirtualScrollerHost(this).dirWatch = new MutationObserver(getVirtualScrollerHost(this).onDirMutation));
      dirWatch.observe(this.ownerDocument, {
        attributes: true,
        attributeFilter: ['dir', 'lang'],
        subtree: true,
      });
    }
    window.addEventListener('beforeprint', getVirtualScrollerHost(this).onBeforePrint);
    window.addEventListener('afterprint', getVirtualScrollerHost(this).onAfterPrint);
    if (typeof matchMedia === 'function') {
      const mql = (getVirtualScrollerHost(this).mql = matchMedia('(prefers-reduced-motion: reduce)'));
      mql.addEventListener?.('change', getVirtualScrollerHost(this).onMotion);
    }
    WarVirtualScroller.lists.add((this as unknown as WarVirtualScroller));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    getVirtualScrollerHost(this).release();
    if (getVirtualScrollerHost(this).devLeakCheck) (WarVirtualScroller as unknown as { leaks?: FinalizationRegistry<unknown> }).leaks?.unregister(this);
    window.removeEventListener('online', this.onNet);
    window.removeEventListener('offline', this.onNet);
    getVirtualScrollerHost(this).dirWatch?.disconnect();
    getVirtualScrollerHost(this).dirWatch = null;
    window.removeEventListener('beforeprint', getVirtualScrollerHost(this).onBeforePrint);
    window.removeEventListener('afterprint', getVirtualScrollerHost(this).onAfterPrint);
    getVirtualScrollerHost(this).mql?.removeEventListener?.('change', getVirtualScrollerHost(this).onMotion);
    getVirtualScrollerHost(this).mql = null;
    clearTimeout(getVirtualScrollerHost(this).liveTimer);
    clearTimeout(getVirtualScrollerHost(this).positionTimer);
    WarVirtualScroller.lists.delete((this as unknown as WarVirtualScroller));
    window.removeEventListener('pointermove', getVirtualScrollerHost(this).onPointerMove);
    window.removeEventListener('pointerup', getVirtualScrollerHost(this).onPointerUp);
    window.removeEventListener('keydown', getVirtualScrollerHost(this).onDragKey);
    getVirtualScrollerHost(this).src.cancelAll('unmount');
    getVirtualScrollerHost(this).active?.finish('cancelled');
    if (getVirtualScrollerHost(this).restoreKey && getVirtualScrollerHost(this).didReady) this.saveScroll();
    if (this.persistKey && getVirtualScrollerHost(this).didReady) handleSaveView(getVirtualScrollerHost(this));
    clearTimeout(getVirtualScrollerHost(this).saveTimer);
    clearTimeout(getVirtualScrollerHost(this).settleTimer);
    getVirtualScrollerHost(this).observer?.disconnect();
    getVirtualScrollerHost(this).observer = null;
  }

  private readonly onNet = (): void => handleNet(getVirtualScrollerHost(this));

  private readonly onWindowScroll = (): void => handleWindowScroll(getVirtualScrollerHost(this));

  private readonly onScroll = (event: Event): void => handleScroll(getVirtualScrollerHost(this), event);

  private bottomState = true;

  private startState = false;

  /** Whether the list is at the end, within the stick threshold. */
  get atBottom(): boolean { return getAtBottom(getVirtualScrollerHost(this)); }

  private readonly onInput = (): void => getVirtualScrollerHost(this).interrupt();

  private readonly onWheel = (event: WheelEvent): void => handleWheel(getVirtualScrollerHost(this), event);

  private readonly onFocusIn = (event: FocusEvent): void => handleFocusIn(getVirtualScrollerHost(this), event);

  private readonly onFocusOut = (event: FocusEvent): void => handleFocusOut(getVirtualScrollerHost(this), event);

  private readonly onKey = (event: KeyboardEvent): void => handleKey(getVirtualScrollerHost(this), event);

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const host = getVirtualScrollerHost(this);
    handleDevWillUpdate(host, changed);
    syncLoadingAndPinnedFocus(host, changed);
    applyDerivedModes(host, changed);
    syncPaginationState(host, changed);
    syncRowsAndScroll(host, changed);
    syncIteratorAndLayout(host, changed);
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const host = getVirtualScrollerHost(this);
    syncRenderDiagnostics(host, changed);
    syncViewportReady(host, changed);
    syncFollowAndPlacement(host, changed);
    syncRangeAndTotals(host, changed);
  }

  private async pull(): Promise<void> { return handlePull(getVirtualScrollerHost(this)); }
}
