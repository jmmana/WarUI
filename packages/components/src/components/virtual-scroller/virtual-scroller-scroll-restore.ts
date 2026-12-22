import { html, nothing } from 'lit';
import { virtualScrollerMemoryStore } from './virtual-scroller-scroll.js';
import { VirtualScrollerScrollMethods } from './virtual-scroller-scroll-methods.js';
import type { WarVirtualScrollerStore } from './virtual-scroller-scroll.js';
import type { WarVirtualScrollerTemplateResult, WarVirtualScrollerState, WarVirtualScrollerSnapshot } from './virtual-scroller-api-types.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

const defaultStore = virtualScrollerMemoryStore(50);

/** Initial, jump and restored positions. */
export abstract class VirtualScrollerScrollRestore extends VirtualScrollerScrollMethods {
  protected applyInitial(): void {
    if (this.initialScrollIndex !== null && this.initialScrollOffset !== null)
      this.warn(
        'initial-both',
        'initialScrollIndex and initialScrollOffset are both set; the index wins',
      );
    this.rebuild();
    const stored = this.viewStore()?.get(this.persistKey);
    if (stored)
      this.restoreViewState(
        stored as ReturnType<WarVirtualScroller['getViewState']>,
      );
    const key = this.initialScrollKey;
    const wanted = key === undefined ? -1 : this.getIndexForKey(key);
    const saved = this.restoreKey
      ? (this.scrollStore ?? defaultStore).get(this.restoreKey)
      : undefined;
    if (wanted >= 0) this.jumpTo(wanted);
    else if (saved) {
      const result = this.restoreScroll(saved as WarVirtualScrollerSnapshot);
      if (result.strategy !== 'failed') return;
    }
    if (wanted >= 0) return;
    if (this.initialScrollPosition === 'end')
      this.setScroll(Number.MAX_SAFE_INTEGER);
    else if (this.initialScrollIndex !== null && this.totalItems)
      this.setScroll(
        this.toPhysicalOffset(
          this.indexTarget(this.initialScrollIndex, {
            align: this.initialAlign,
          }).offset,
        ),
      );
    else if (this.initialScrollOffset !== null)
      this.setScroll(this.toPhysicalOffset(this.initialScrollOffset));
  }

  protected jumpTo(index: number): void {
    this.setScroll(
      this.toPhysicalOffset(
        this.indexTarget(index, { align: this.initialAlign }).offset,
      ),
    );
  }

  protected jumpEdges(): void {
    const limit = Math.max(0, this.jumpThreshold) * this.viewportSize;
    const toEnd = this.getTotalSize() - this.viewportSize - this.scrollOffset;
    const show = (now: boolean, distance: number, wanted: boolean) =>
      wanted && distance > (now ? limit - 8 : limit);
    const next = {
      top: show(this.jump.top, this.scrollOffset, this.jumpTop),
      bottom: show(this.jump.bottom, toEnd, this.jumpBottom),
    };
    for (const direction of ['top', 'bottom'] as const)
      if (next[direction] !== this.jump[direction]) {
        this.jump[direction] = next[direction];
        this.send('jumpcontrolchange', { direction, visible: next[direction] });
        this.requestUpdate();
      }
  }

  protected activateJump(direction: 'top' | 'bottom'): void {
    const options = { behavior: this.jumpBehavior };
    if (direction === 'top') void this.scrollToStart(options);
    else void this.scrollToEnd(options);
  }

  protected renderJump(
    direction: 'top' | 'bottom',
  ): WarVirtualScrollerTemplateResult | typeof nothing {
    const visible = this.jump[direction];
    const activate = () => this.activateJump(direction);
    if (this.renderJumpControl)
      return (direction === 'top' ? this.jumpTop : this.jumpBottom)
        ? html`<div
            class="jump"
            part=${`jump-${direction}`}
            data-direction=${direction}
            ?hidden=${!visible}
          >
            ${this.renderJumpControl({ direction, visible, activate })}
          </div>`
        : nothing;
    return visible
      ? html`<button
          type="button"
          class="jump"
          part=${`jump-${direction}`}
          data-direction=${direction}
          aria-label=${
            this.messages?.[`jump-${direction}`] ??
            (direction === 'top' ? 'Jump to top' : 'Jump to bottom')
          }
          @click=${activate}
        >
          ${direction === 'top' ? '↑' : '↓'}
        </button>`
      : nothing;
  }

  /** A position that can be saved as JSON; keys must be plain values. */
  captureScroll(
    options: { includeMeasurements?: boolean } = {},
  ): WarVirtualScrollerSnapshot {
    const anchor = this.getAnchor();
    return {
      version: 1,
      anchorKey: anchor.key,
      anchorOffset: anchor.offset,
      offset: this.scrollOffset,
      ...(options.includeMeasurements ? { sizes: [...this.measured] } : {}),
    };
  }

  /** Goes back to a captured position; the anchor wins over the offset. */
  restoreScroll(snapshot: WarVirtualScrollerSnapshot): {
    strategy: 'anchor' | 'offset' | 'failed';
  } {
    let strategy: 'anchor' | 'offset' | 'failed' = 'failed';
    if (snapshot && snapshot.version === 1) {
      this.rebuild();
      if (Array.isArray(snapshot.sizes)) {
        for (const [key, size] of snapshot.sizes)
          if (this.getIndexForKey(key) >= 0) this.measured.set(key, size);
        this.axisKey = '';
        this.rebuild();
      }
      const at = this.getIndexForKey(snapshot.anchorKey);
      if (at >= 0) {
        this.setScroll(this.offsetOf(at) - snapshot.anchorOffset);
        strategy = 'anchor';
      } else if (typeof snapshot.offset === 'number' && this.totalItems) {
        this.setScroll(snapshot.offset);
        strategy = 'offset';
      }
    }
    this.send('restore', { strategy, restored: strategy !== 'failed' });
    return { strategy };
  }

  /** Saves the position under `restoreKey` now. */
  saveScroll(): void {
    if (!this.restoreKey || !this.totalItems) return;
    (this.scrollStore ?? defaultStore).set(
      this.restoreKey,
      this.captureScroll(),
    );
  }

  /** Forgets the saved position of this list. */
  clearSavedScroll(): void {
    if (this.restoreKey)
      (this.scrollStore ?? defaultStore).delete(this.restoreKey);
  }

  /** The current scroll offset in pixels. */
  get scrollPosition(): number {
    return this.scrollOffset;
  }

  /** A position that can be restored after a remount or data change. */
  getScrollState(): WarVirtualScrollerState {
    this.rebuild();
    const index = this.rangeOf().visibleStart;
    return {
      offset: this.scrollOffset,
      index,
      key: this.keyOf(index),
      within: this.scrollOffset - this.offsetOf(index),
    };
  }

  /** Goes back to a saved position, finding the item by key when it moved. */
  restoreScrollState(state: WarVirtualScrollerState): void {
    this.rebuild();
    let index = state.index;
    if (this.getItemKey && this.items) {
      const found = this.keysByIndex.indexOf(state.key);
      index = found >= 0 ? found : state.index;
    }
    this.setScroll(
      this.offsetOf(Math.min(index, Math.max(0, this.totalItems - 1))) +
        state.within,
    );
  }

  override asText(): string[] {
    return [`${this.label || 'List'}: ${this.totalItems} items`];
  }

  /** Remembers the state of a nested scroller; the oldest is dropped first. */
  rememberInner(key: unknown, state: WarVirtualScrollerState): void {
    this.inner.delete(key);
    this.inner.set(key, state);
    while (this.inner.size > Math.max(1, this.maxInnerStates)) {
      const oldest = this.inner.keys().next().value;
      this.inner.delete(oldest);
      this.send('innerevict', { key: oldest });
    }
  }

  /** The remembered state of a nested scroller. */
  recallInner(key: unknown): WarVirtualScrollerState | undefined {
    const state = this.inner.get(key);
    if (state) {
      this.inner.delete(key);
      this.inner.set(key, state);
    }
    return state;
  }

  /** Adds items at the end and trims the oldest beyond `maxItems`. */
  appendItems(added: unknown[]): void {
    let next = [...(this.items ?? []), ...added];
    if (this.maxItems > 0 && next.length > this.maxItems) {
      const cut = next.length - this.maxItems;
      next = next.slice(cut);
      this.firstItemIndex += cut;
    }
    this.items = next;
  }

  /** Adds items at the start; keys stay the same through `firstItemIndex`. */
  prependItems(added: unknown[]): void {
    this.firstItemIndex -= added.length;
    this.items = [...added, ...(this.items ?? [])];
  }

  /** Whether the list is scrolling fast enough to show placeholders. */
  get isScrolling(): boolean {
    return this.scrolling;
  }

  protected abstract viewStore(): WarVirtualScrollerStore | null;
  abstract restoreViewState(state: ReturnType<WarVirtualScroller['getViewState']>): void;
}
