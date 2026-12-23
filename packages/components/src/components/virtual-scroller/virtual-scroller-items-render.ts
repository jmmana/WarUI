import type * as Swipe from './features/swipe.js';
import type * as Fallback from './features/fallback.js';
import type * as Rail from './features/rail.js';
import type * as Reorder from './features/reorder.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { VirtualScrollerStatesRender } from './virtual-scroller-states-render.js';
import type {
  WarVirtualScrollerTemplateResult,
  WarVirtualScrollerRange,
} from './virtual-scroller-api-types.js';

/** Renders the sizer, items and overlays. */
export abstract class VirtualScrollerItemsRender extends VirtualScrollerStatesRender {
  /** The sizer with the slots and mounted items. */
  protected renderSizer(
    range: WarVirtualScrollerRange,
    indices: number[],
    staticTotal: number,
    tabRow: number,
  ): WarVirtualScrollerTemplateResult {
    return html`<div class="sizer" part="sizer content" role="presentation">
      <div class="slot slot-header" part="header">
        <slot name="header"></slot>
      </div>
      <div class="slot slot-footer" part="footer">
        <slot name="footer"></slot>
      </div>
      ${repeat(
        indices,
        (i) =>
          this.pinFocusedItem === true && i === this.focusIndex
            ? 'pin:focus'
            : this.slotFor(i, range),
        (i) => this.renderItemNode(i, range, tabRow),
      )}
      ${this.feature<typeof Fallback>('fallback')?.renderFound(this as unknown as WarVirtualScroller, indices)}${this.feature<typeof Reorder>('reorder')?.renderDragLayer(this as unknown as WarVirtualScroller)}
      ${this.renderMode === 'static' && this.totalItems > staticTotal ? html`<p class="staticnote" part="static-note" role="note">${this.totalItems - staticTotal} more items</p>` : nothing}
    </div>`;
  }

  /** One mounted item. */
  protected renderItemNode(
    i: number,
    range: WarVirtualScrollerRange,
    tabRow: number,
  ): WarVirtualScrollerTemplateResult {
    const total = this.totalItems;
    const grid = this.role === 'grid' && this.itemRole === 'row';
    const fast = this.isFastItem(i);
    return html`<div
      class="item"
      part="item"
      id=${this.itemId(i)}
      role=${this.rowRole(i)}
      aria-selected=${this.selectionMode !== 'none' && this.rows?.[i]?.kind !== 'header' && this.rows?.[i]?.kind !== 'footer' ? String(this.isSelected(this.keyOf(i))) : nothing}
      aria-disabled=${this.disabledAt(i) ? 'true' : nothing}
      ?data-selected=${this.selectionMode !== 'none' && this.isSelected(this.keyOf(i))}
      ?data-focused=${this.focusAt === i && this.focusKey !== undefined}
      ?data-grabbed=${this.grabbed?.from === i}
      ?data-dragging=${!!this.drag?.started && this.drag.keys.includes(this.keyOf(i))}
      ?data-swipe=${!!this.swipeActions && ((this.swipe?.locked === true && this.swipe.index === i) || this.swipeOpen === this.keyOf(i))}
      dir=${this.itemDirResolver ? this.itemDirResolver(this.itemAt(i)) : this.itemDir === 'auto' ? 'auto' : nothing}
      ?data-isolate=${this.isolateItems}
      ?data-pinned=${i < this.pinStart || (this.pinEnd > 0 && i >= total - this.pinEnd)}
      data-index=${i}
      data-war-index=${this.testAttributes ? i : nothing}
      data-war-key=${this.testAttributes ? String(this.keyOf(i)) : nothing}
      ?data-war-measured=${this.testAttributes && this.measured.has(this.keyOf(i))}
      data-kind=${this.rows?.[i]?.kind ?? nothing}
      data-level=${this.tree ? (this.rows?.[i]?.level ?? nothing) : nothing}
      aria-level=${this.tree ? (this.rows?.[i]?.level ?? nothing) : nothing}
      aria-expanded=${this.tree && this.rows?.[i]?.hasChildren ? String(!!this.rows[i]?.expanded) : nothing}
      aria-busy=${this.loadingNodes.has(this.rows?.[i]?.key) || this.unloaded(i) ? 'true' : nothing}
      aria-setsize=${grid ? nothing : this.ariaTotal()}
      aria-posinset=${grid ? nothing : i + this.indexBase}
      aria-rowindex=${grid ? i + this.indexBase + this.headerRowCount : nothing}
      aria-labelledby=${this.role === 'feed' ? (this.getArticleLabelId?.(i) ?? nothing) : nothing}
      aria-describedby=${this.role === 'feed' ? (this.getArticleDescriptionId?.(i) ?? nothing) : nothing}
      aria-label=${this.unloaded(i) && !this.skeleton ? this.t('loadingItem', { index: i + this.indexBase }) : nothing}
      tabindex=${tabRow === i || (this.role === 'feed' && this.focusModel !== 'roving' && this.focusAt === i) ? '0' : '-1'}
      ?data-active=${i === this.activeIndex}
      ?data-placeholder=${fast || this.unloaded(i)}
      ?data-overscan=${i < range.visibleStart || i >= range.visibleEnd}
      ?data-skeleton=${this.skeleton && this.unloaded(i)}
      aria-hidden=${(this.skeleton && this.unloaded(i) && this.focusAt !== i) || (fast && this.focusAt !== i) ? 'true' : nothing}
      ?data-error=${this.fetchRange && this.src.statusOf(i) === 'error'}
    >
      ${this.showCheckboxes && this.selectionMode !== 'none' && (this.rows?.[i]?.kind ?? 'item') === 'item' ? html`<span class="check" part="checkbox" aria-hidden="true" ?data-checked=${this.isSelected(this.keyOf(i))}></span>` : nothing}
      ${grid ? html`<div role="gridcell" class="gridcell">${this.content(i, fast)}</div>` : this.content(i, fast)}${this.feature<typeof Swipe>('swipe')?.renderSwipe(this as unknown as WarVirtualScroller, i) ?? nothing}${this.feature<typeof Reorder>('reorder')?.renderMoveButtons(this as unknown as WarVirtualScroller, i)}
    </div>`;
  }

  /** True when the item renders as a placeholder while scrolling. */
  protected isFastItem(i: number): boolean {
    const active =
      this.placeholders &&
      (this.scrolling || (this.useIsScrolling && this.flagScrolling));
    const fast = active && (this.downgradeRendered || !this.fullRows.has(i));
    if (!active) this.fullRows.add(i);
    return fast;
  }

  /** Everything next to the viewport. */
  protected renderOutside(
    range: WarVirtualScrollerRange,
  ): WarVirtualScrollerTemplateResult {
    const total = this.totalItems;
    return html`${this.renderStyleLink()}${this.feature<typeof Fallback>('fallback')?.renderFallback(this as unknown as WarVirtualScroller)}${this.feature<typeof Fallback>('fallback')?.renderTrack(this as unknown as WarVirtualScroller)}
    ${this.renderLiveRegions()} ${this.renderPrint()} ${this.renderSelectAll()}
    ${this.renderRefresh()}
    ${this.feature<typeof Rail>('rail')?.renderRail(this as unknown as WarVirtualScroller)}
    ${this.renderJump('top')} ${this.renderJump('bottom')}
    ${this.renderStates()}
    ${this.positionIndicator && total ? html`<div class="position" part="position"><bdi>${this.positionText(range)}</bdi></div>` : nothing}
    ${
      this.followOutput !== 'off' && this.unread > 0
        ? html`<button
            type="button"
            class="jump unread"
            part="unread"
            @click=${() => void this.resumeFollow()}
          >
            ${this.unread} ${this.messages?.new ?? 'new'}
          </button>`
        : nothing
    }`;
  }
}
