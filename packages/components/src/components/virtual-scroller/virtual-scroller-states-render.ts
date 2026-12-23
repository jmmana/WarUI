import type * as Grid from './features/grid.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { html, nothing } from 'lit';
import { VirtualScrollerStyling } from './virtual-scroller-styling.js';
import type {
  WarVirtualScrollerTemplateResult,
  WarVirtualScrollerRange,
} from './virtual-scroller-api-types.js';

/** State rows and the render plan. */
export abstract class VirtualScrollerStatesRender extends VirtualScrollerStyling {
  protected renderStates(): WarVirtualScrollerTemplateResult | typeof nothing {
    const reason = this.emptyReason;
    // The loader did not arrive: its error and Retry show instead of a wait.
    if (this.fetchRange && this.src.isIdle) return nothing;
    if (this.error && !this.isLoading)
      return html`<div
        class="state"
        part="error"
        role="status"
        aria-live="polite"
        data-kind="listerror"
      >
        <slot name="error">${this.error}</slot>
        <button type="button" @click=${() => this.retryAfterError()}>
          ${this.t('retry')}
        </button>
      </div>`;
    if (reason)
      return html`<div
        class="state"
        part="empty"
        role="status"
        aria-live="polite"
        tabindex=${this.role === 'feed' ? '0' : nothing}
      >
        ${
          this.renderEmpty?.({ reason }) ??
          html`<slot name="empty"
            >${this.t(reason === 'filtered' ? 'noResults' : 'noData')}</slot
          >`
        }
      </div>`;
    if (
      this.fetchRange &&
      !this.src.done &&
      this.src.getCacheState().some((b) => b.status === 'error')
    )
      return html`<div class="state" part="error" role="alert">
        ${this.t('failed')}
        <button type="button" @click=${() => this.src.retryFailed()}>
          ${this.t('retry')}
        </button>
      </div>`;
    if (this.isLoading || (this.skeleton && this.fetchRange && !this.src.done))
      return this.renderLoaderState();
    if (!this.hasMore && this.renderEnd && this.totalItems)
      return html`<div class="state" part="end">${this.renderEnd()}</div>`;
    return nothing;
  }

  /** The loading row at either edge. */
  protected renderLoaderState(): WarVirtualScrollerTemplateResult {
    return html`<div
      class="state"
      part="loading loader"
      role="status"
      aria-live="polite"
      data-edge=${this.loaderPosition === 'start' || (this.hasMoreBefore && !this.hasMore) ? 'start' : 'end'}
    >
      ${this.renderLoading?.() ?? html`<slot name="loader">${this.t('loading')}</slot>`}
    </div>`;
  }

  protected override render(): WarVirtualScrollerTemplateResult {
    if (this.layout === 'grid') {
      const grid = this.feature<typeof Grid>('grid');
      return grid
        ? grid.renderGrid(this as unknown as WarVirtualScroller)
        : html`${this.renderFeatureFailure()}`;
    }
    this.phase = 'write';
    this.rebuild();
    const { range, indices, staticTotal, tabRow, stats } = this.getRenderPlan();
    return html`<div
        class="viewport"
        part="viewport"
        tabindex=${tabRow >= 0 ? '-1' : '0'}
        role=${this.effectiveRole()}
        aria-multiselectable=${this.selectionMode === 'multiple' ? 'true' : nothing}
        ?data-swipeable=${!!this.swipeActions}
        ?data-reorderable=${this.reorderable}
        aria-label=${this.accessibleName() || nothing}
        aria-labelledby=${this.labelledBy || nothing}
        aria-describedby=${this.describedIds() || nothing}
        aria-busy=${this.busy() ? 'true' : nothing}
        aria-rowcount=${this.role === 'grid' ? (this.ariaTotal() < 0 ? -1 : this.ariaTotal() + this.headerRowCount) : nothing}
        aria-activedescendant=${this.getActiveDescendantId() ?? nothing}
        @scroll=${this.renderMode === 'static' || this.targetKind !== 'element' ? nothing : this.passive('scroll', this.onScroll)}
        @scrollend=${this.renderMode === 'static' || this.targetKind !== 'element' ? nothing : this.onScrollEnd}
        @keydown=${this.onKey}
        @transitionrun=${this.onTransitionStart}
        @transitionend=${this.onTransitionEnd}
        @transitioncancel=${this.onTransitionEnd}
        @wheel=${this.renderMode === 'static' ? nothing : this.passive('wheel', this.onWheel, this.passiveListeners && !this.wheelToHorizontal)}
        @touchstart=${this.renderMode === 'static' ? nothing : this.passive('touchstart', this.onInput)}
        @touchmove=${this.renderMode === 'static' ? nothing : this.passive('touchmove', this.onInput)}
        @focusin=${this.onFocusIn}
        @focusout=${this.onFocusOut}
        @click=${this.onViewportClick}
        @contextmenu=${this.onContext}
        @pointerdown=${this.onPointerDown}
      >
        ${this.renderSticky()}
        ${this.debug ? html`<div class="debug" part="debug">${stats}</div>` : nothing}
        ${this.renderOverlay()}
        ${this.perfHud ? html`<div class="hud" part="hud" role="status" aria-hidden="true">${this.perfHudLine || 'measuring'}</div>` : nothing}
        ${this.renderSizer(range, indices, staticTotal, tabRow)}
        ${this.renderBottomPin()}
      </div>
      ${this.renderFeatureFailure()} ${this.renderOutside(range)}`;
  }

  /** The range, mounted indices and tab stop of this render. */
  protected getRenderPlan(): {
    range: WarVirtualScrollerRange;
    indices: number[];
    staticTotal: number;
    tabRow: number;
    stats: string;
  } {
    const staticTotal = Math.min(this.totalItems, this.staticMaxItems);
    const range: WarVirtualScrollerRange =
      this.renderMode === 'static'
        ? {
            start: 0,
            end: staticTotal,
            visibleStart: 0,
            visibleEnd: staticTotal,
          }
        : this.shownRange();
    const indices: number[] = [];
    for (let i = range.start; i < range.end; i++) indices.push(i);
    for (const pin of this.pinned(range)) indices.push(pin);
    const skipTop = this.rows && this.stickyVisible() ? this.pinnedItems : 0;
    const skipLast = this.bottomPinned() ? this.totalItems - 1 : -1;
    for (let k = indices.length - 1; k >= 0; k--)
      if (indices[k]! < skipTop || indices[k] === skipLast)
        indices.splice(k, 1);
    const total = this.totalItems;
    if (!this.recycle) this.created = Math.max(this.created, indices.length);
    if (this.pinFocusedItem === true && this.focusIndex >= 0)
      this.refocus = this.focusIndex;
    const tabRow =
      this.focusModel === 'roving'
        ? ([this.focusAt, this.activeIndex].find(
            (i) => i >= 0 && indices.includes(i),
          ) ??
          indices.find((i) => i >= range.visibleStart) ??
          -1)
        : -1;
    const stats = `${indices.length} mounted · ${range.visibleStart}-${range.visibleEnd} visible · ${total} total`;
    return { range, indices, staticTotal, tabRow, stats };
  }

  /** The error and retry shown when a feature the picture needs did not load. */
  protected renderFeatureFailure():
    WarVirtualScrollerTemplateResult | typeof nothing {
    return nothing;
  }

  protected abstract renderSizer(
    range: WarVirtualScrollerRange,
    indices: number[],
    staticTotal: number,
    tabRow: number,
  ): WarVirtualScrollerTemplateResult;
  protected abstract renderOutside(
    range: WarVirtualScrollerRange,
  ): WarVirtualScrollerTemplateResult;
}
