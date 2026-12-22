import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { VirtualScrollerRuntimeState } from './virtual-scroller-runtime-state.js';
import { VirtualScrollerScrollRestore } from './virtual-scroller-scroll-restore.js';

/** Connection and scroll input listeners. */
export abstract class VirtualScrollerLifecycle extends VirtualScrollerScrollRestore {
  override connectedCallback(): void {
    super.connectedCallback();
    this.perfDestroyed = false;
    this.perfBorn = performance.now();
    this.perfFirst = 0;
    if (this.devLeakCheck)
      VirtualScrollerRuntimeState.leaks?.register(this, this.id || 'instance', this);
    this.targetDirty = true;
    this.envConnected();
    window.addEventListener('online', this.onNet);
    window.addEventListener('offline', this.onNet);
    this.lastDir = this.resolvedDir;
    if (typeof MutationObserver === 'function') {
      this.dirWatch = new MutationObserver(this.onDirMutation);
      this.dirWatch.observe(this.ownerDocument, {
        attributes: true,
        attributeFilter: ['dir', 'lang'],
        subtree: true,
      });
    }
    window.addEventListener('beforeprint', this.onBeforePrint);
    window.addEventListener('afterprint', this.onAfterPrint);
    if (typeof matchMedia === 'function') {
      this.mql = matchMedia('(prefers-reduced-motion: reduce)');
      this.mql.addEventListener?.('change', this.onMotion);
    }
    VirtualScrollerRuntimeState.lists.add((this as unknown as WarVirtualScroller));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.release();
    if (this.devLeakCheck) VirtualScrollerRuntimeState.leaks?.unregister(this);
    window.removeEventListener('online', this.onNet);
    window.removeEventListener('offline', this.onNet);
    this.dirWatch?.disconnect();
    this.dirWatch = null;
    window.removeEventListener('beforeprint', this.onBeforePrint);
    window.removeEventListener('afterprint', this.onAfterPrint);
    this.mql?.removeEventListener?.('change', this.onMotion);
    this.mql = null;
    clearTimeout(this.liveTimer);
    clearTimeout(this.positionTimer);
    VirtualScrollerRuntimeState.lists.delete((this as unknown as WarVirtualScroller));
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('keydown', this.onDragKey);
    this.src.cancelAll('unmount');
    this.active?.finish('cancelled');
    if (this.restoreKey && this.didReady) this.saveScroll();
    if (this.persistKey && this.didReady) this.saveView();
    clearTimeout(this.saveTimer);
    clearTimeout(this.settleTimer);
    this.observer?.disconnect();
    this.observer = null;
  }

  protected readonly onNet = (): void => {
    this.offline =
      typeof navigator !== 'undefined' && navigator.onLine === false;
    if (!this.offline) this.src.resume();
    this.requestUpdate();
  };

  protected readonly onWindowScroll = (): void => {
    const top = this.getBoundingClientRect();
    this.track(this.vertical ? -top.top : -top.left);
  };

  protected readonly onScroll = (event: Event): void => {
    const el = event.currentTarget as HTMLElement;
    if (this.layout === 'grid') this.scrollCross = this.fromRaw(el.scrollLeft);
    this.track(
      this.vertical || this.layout === 'grid'
        ? el.scrollTop
        : this.fromRaw(el.scrollLeft),
    );
  };

  /** Whether the list is at the end, within the stick threshold. */
  get atBottom(): boolean {
    return (
      this.getTotalSize() - this.viewportSize - this.scrollOffset <=
      this.stickThreshold
    );
  }

  protected edges(): void {
    this.checkReach();
    const bottom = this.atBottom;
    if (this.followOutput !== 'off') {
      if (bottom) this.attach();
      else if (!this.active) this.detach();
    }
    this.jumpEdges();
    this.trackSticky();
    if (bottom !== this.bottomState) {
      this.bottomState = bottom;
      this.send('bottomchange', { atBottom: bottom });
      this.send('stickchange', { pinned: bottom });
    }
    const atStart = this.scrollOffset <= this.stickThreshold;
    if (atStart && !this.startState && !this.loadingStart && this.totalItems)
      this.send('startreached', { firstItemIndex: this.firstItemIndex });
    if (
      atStart &&
      this.infinite &&
      this.hasMoreBefore &&
      !this.pendingStart &&
      this.totalItems
    ) {
      this.pendingStart = true;
      this.send('loadmorebefore', { firstItemIndex: this.firstItemIndex });
    }
    this.startState = atStart;
  }

  protected track(offset: number): void {
    this.perfEvents++;
    this.hydrated = true;
    if (!this.renderBatching) return this.trackNow(offset);
    this.queuedOffset = offset;
    if (this.frameCancel) return;
    const run = (): void => {
      this.frameCancel = null;
      this.perfFrames++;
      const started = performance.now();
      const latest = this.queuedOffset;
      this.queuedOffset = null;
      if (latest !== null) this.trackNow(latest);
      this.perfMaxFrame = Math.max(
        this.perfMaxFrame,
        performance.now() - started,
      );
    };
    const schedule =
      this.scheduler ??
      ((cb: () => void) => {
        if (typeof requestAnimationFrame === 'function') {
          const id = requestAnimationFrame(cb);
          return () => cancelAnimationFrame(id);
        }
        const id = setTimeout(cb, 16);
        return () => clearTimeout(id);
      });
    this.frameCancel = schedule(run);
  }

  protected trackNow(offset: number): void {
    if (offset !== this.lastScroll)
      this.scrollDir = offset > this.lastScroll ? 1 : -1;
    const now = this.clock ? this.clock() : Date.now();
    const elapsed = Math.max(1, now - this.lastTime);
    const speed = Math.abs(offset - this.lastScroll) / elapsed;
    this.lastSpeed = speed;
    this.lastScroll = offset;
    this.lastTime = now;
    this.scrollOffset = offset;
    if (this.deferCorrections) {
      this.scrolling = true;
      clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => {
        this.scrolling = false;
        if (this.deferred) {
          const delta = this.deferred;
          this.deferred = 0;
          this.setScroll(this.scrollOffset + delta);
          this.send('anchoradjust', { delta, cause: 'deferred' });
        }
      }, 60);
    }
    if (this.velocityOverscan && speed > this.fastScrollThreshold) {
      this.boost = Math.min(4, 1 + speed / this.fastScrollThreshold);
      this.scrolling = true;
      clearTimeout(this.settleTimer);
      this.settleTimer = setTimeout(() => {
        this.boost = 1;
        this.scrolling = false;
      }, 120);
    }
    this.send('scroll', { offset });
    this.markScrolling();
    this.positionSettle();
    this.edges();
    if (this.restoreKey) {
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(() => this.saveScroll(), 150);
    }
    this.requestUpdate();
  }

  protected readonly onInput = (): void => this.interrupt();

  protected readonly onWheel = (event: WheelEvent): void => {
    this.interrupt();
    if (
      !this.wheelToHorizontal ||
      this.vertical ||
      event.shiftKey ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY)
    )
      return;
    event.preventDefault();
    this.setScroll(this.scrollOffset + event.deltaY);
  };

  protected readonly onFocusIn = (event: FocusEvent): void => {
    const item = (event.target as HTMLElement).closest<HTMLElement>('.item');
    this.focusIndex = item ? Number(item.dataset.index) : -1;
    this.focusInside = true;
    if (item) {
      const at = Number(item.dataset.index);
      this.focusKey = this.keyOf(at);
      this.focusAt = at;
      this.activeIndex = at;
      this.requestUpdate();
    } else if (
      event.target === this.viewportEl &&
      this.focusModel === 'roving' &&
      this.focusKey !== undefined &&
      !this.parking &&
      this.getIndexForKey(this.focusKey) >= 0
    )
      void this.focusItem(this.focusKey);
  };

  protected readonly onFocusOut = (event: FocusEvent): void => {
    if (this.refocus >= 0) return;
    this.focusIndex = -1;
    const next = event.relatedTarget as Node | null;
    if (!next || !this.renderRoot.contains(next)) {
      if (next || !this.parking) this.focusInside = false;
    }
  };

  protected abstract envConnected(): void;
  protected abstract readonly onDirMutation: () => void;
  protected abstract readonly onBeforePrint: () => void;
  protected abstract readonly onAfterPrint: () => void;
  protected abstract readonly onMotion: () => void;
  protected abstract release(): void;
  protected abstract readonly onPointerMove: (event: PointerEvent) => void;
  protected abstract readonly onPointerUp: (event: PointerEvent) => void;
  protected abstract readonly onDragKey: (event: KeyboardEvent) => void;
  protected abstract saveView(): void;
  protected abstract checkReach(): void;
  protected abstract trackSticky(): void;
  protected abstract markScrolling(): void;
  protected abstract positionSettle(): void;
  abstract focusItem(key: unknown): Promise<void>;
}
