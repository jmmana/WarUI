import type * as Swipe from './features/swipe.js';
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerRange, WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { renderGrid } from './virtual-scroller-grid-render.js';
import { handleRebuild } from './virtual-scroller-following.js';
import { handleDisabledAt, handleShownRange, renderSelectAll } from './virtual-scroller-selection.js';
import { handlePinned, handleSlotFor } from './virtual-scroller-masonry.js';
import { handleStickyVisible, renderSticky } from './virtual-scroller-sticky-headers.js';
import { handleBottomPinned, renderBottomPin } from './virtual-scroller-bottom-pin.js';
import { formatDescribedIds, handleAccessibleName, handleAriaTotal, handleBusy, handleEffectiveRole, handleRowRole } from './virtual-scroller-a11y-roles.js';
import { handleItemId } from './virtual-scroller-focus-state.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleContent, handleUnloaded } from './virtual-scroller-search.js';
import { renderDragLayer, renderMoveButtons } from './virtual-scroller-drag-reorder.js';
import { renderFallback, renderFound, renderRefresh, renderStates, renderStyleLink } from './virtual-scroller-render-states.js';
import { renderPrint } from './virtual-scroller-printing.js';
import { handlePositionText, renderRail } from './virtual-scroller-index-rail.js';
import { renderJump } from './virtual-scroller-jump-controls.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';

/** Executes render for WarVirtualScroller. */
export function render(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult {
  if (host.layout === 'grid') return renderGrid(host);
  host.phase = 'write';
  handleRebuild(host);
  const staticTotal = Math.min(host.totalItems, host.staticMaxItems);
  const range: WarVirtualScrollerRange =
    host.renderMode === 'static'
      ? {
          start: 0,
          end: staticTotal,
          visibleStart: 0,
          visibleEnd: staticTotal,
        }
      : handleShownRange(host);
  const indices: number[] = [];
  for (let i = range.start; i < range.end; i++) indices.push(i);
  for (const pin of handlePinned(host, range)) indices.push(pin);
  const skipTop = host.rows && handleStickyVisible(host) ? host.pinnedItems : 0;
  const skipLast = handleBottomPinned(host) ? host.totalItems - 1 : -1;
  for (let k = indices.length - 1; k >= 0; k--)
    if (indices[k]! < skipTop || indices[k] === skipLast)
      indices.splice(k, 1);
  const total = host.totalItems;
  if (!host.recycle) host.created = Math.max(host.created, indices.length);
  const grid = host.role === 'grid' && host.itemRole === 'row';
  if (host.pinFocusedItem === true && host.focusIndex >= 0)
    host.refocus = host.focusIndex;
  const tabRow =
    host.focusModel === 'roving'
      ? ([host.focusAt, host.activeIndex].find(
          (i) => i >= 0 && indices.includes(i),
        ) ??
        indices.find((i) => i >= range.visibleStart) ??
        -1)
      : -1;
  const stats = `${indices.length} mounted · ${range.visibleStart}-${range.visibleEnd} visible · ${total} total`;
  return html`<div
      class="viewport"
      part="viewport"
      tabindex=${tabRow >= 0 ? '-1' : '0'}
      role=${handleEffectiveRole(host)}
      aria-multiselectable=${host.selectionMode === 'multiple' ? 'true' : nothing}
      ?data-swipeable=${!!host.swipeActions}
      ?data-reorderable=${host.reorderable}
      aria-label=${handleAccessibleName(host) || nothing}
      aria-labelledby=${host.labelledBy || nothing}
      aria-describedby=${formatDescribedIds(host) || nothing}
      aria-busy=${handleBusy(host) ? 'true' : nothing}
      aria-rowcount=${host.role === 'grid' ? (handleAriaTotal(host) < 0 ? -1 : handleAriaTotal(host) + host.headerRowCount) : nothing}
      aria-activedescendant=${host.getActiveDescendantId() ?? nothing}
      @scroll=${host.renderMode === 'static' || host.targetKind !== 'element' ? nothing : host.passive('scroll', host.onScroll)}
      @scrollend=${host.renderMode === 'static' || host.targetKind !== 'element' ? nothing : host.onScrollEnd}
      @keydown=${host.onKey}
      @transitionrun=${host.onTransitionStart}
      @transitionend=${host.onTransitionEnd}
      @transitioncancel=${host.onTransitionEnd}
      @wheel=${host.renderMode === 'static' ? nothing : host.passive('wheel', host.onWheel, host.passiveListeners && !host.wheelToHorizontal)}
      @touchstart=${host.renderMode === 'static' ? nothing : host.passive('touchstart', host.onInput)}
      @touchmove=${host.renderMode === 'static' ? nothing : host.passive('touchmove', host.onInput)}
      @focusin=${host.onFocusIn}
      @focusout=${host.onFocusOut}
      @click=${host.onViewportClick}
      @contextmenu=${host.onContext}
      @pointerdown=${host.onPointerDown}
    >
      ${renderSticky(host)}
      ${host.debug ? html`<div class="debug" part="debug">${stats}</div>` : nothing}
      ${renderOverlay(host)}
      ${host.perfHud ? html`<div class="hud" part="hud" role="status" aria-hidden="true">${host.perfHudLine || 'measuring'}</div>` : nothing}
      <div class="sizer" part="sizer content" role="presentation">
        <div class="slot slot-header" part="header">
          <slot name="header"></slot>
        </div>
        <div class="slot slot-footer" part="footer">
          <slot name="footer"></slot>
        </div>
        ${repeat(
          indices,
          (i) =>
            host.pinFocusedItem === true && i === host.focusIndex
              ? 'pin:focus'
              : handleSlotFor(host, i, range),
          (i) => {
            const active =
              host.placeholders &&
              (host.scrolling || (host.useIsScrolling && host.flagScrolling));
            const fast =
              active && (host.downgradeRendered || !host.fullRows.has(i));
            if (!active) host.fullRows.add(i);
            return html`<div
              class="item"
              part="item"
              id=${handleItemId(host, i)}
              role=${handleRowRole(host, i)}
              aria-selected=${host.selectionMode !== 'none' && host.rows?.[i]?.kind !== 'header' && host.rows?.[i]?.kind !== 'footer' ? String(host.isSelected(handleKeyOf(host, i))) : nothing}
              aria-disabled=${handleDisabledAt(host, i) ? 'true' : nothing}
              ?data-selected=${host.selectionMode !== 'none' && host.isSelected(handleKeyOf(host, i))}
              ?data-focused=${host.focusAt === i && host.focusKey !== undefined}
              ?data-grabbed=${host.grabbed?.from === i}
              ?data-dragging=${!!host.drag?.started && host.drag.keys.includes(handleKeyOf(host, i))}
              ?data-swipe=${!!host.swipeActions && ((host.swipe?.locked === true && host.swipe.index === i) || host.swipeOpen === handleKeyOf(host, i))}
              dir=${host.itemDirResolver ? host.itemDirResolver(host.itemAt(i)) : host.itemDir === 'auto' ? 'auto' : nothing}
              ?data-isolate=${host.isolateItems}
              ?data-pinned=${i < host.pinStart || (host.pinEnd > 0 && i >= total - host.pinEnd)}
              data-index=${i}
              data-war-index=${host.testAttributes ? i : nothing}
              data-war-key=${host.testAttributes ? String(handleKeyOf(host, i)) : nothing}
              ?data-war-measured=${host.testAttributes && host.measured.has(handleKeyOf(host, i))}
              data-kind=${host.rows?.[i]?.kind ?? nothing}
              data-level=${host.tree ? (host.rows?.[i]?.level ?? nothing) : nothing}
              aria-level=${host.tree ? (host.rows?.[i]?.level ?? nothing) : nothing}
              aria-expanded=${host.tree && host.rows?.[i]?.hasChildren ? String(!!host.rows[i]?.expanded) : nothing}
              aria-busy=${host.loadingNodes.has(host.rows?.[i]?.key) || handleUnloaded(host, i) ? 'true' : nothing}
              aria-setsize=${grid ? nothing : handleAriaTotal(host)}
              aria-posinset=${grid ? nothing : i + host.indexBase}
              aria-rowindex=${grid ? i + host.indexBase + host.headerRowCount : nothing}
              aria-labelledby=${host.role === 'feed' ? (host.getArticleLabelId?.(i) ?? nothing) : nothing}
              aria-describedby=${host.role === 'feed' ? (host.getArticleDescriptionId?.(i) ?? nothing) : nothing}
              aria-label=${handleUnloaded(host, i) && !host.skeleton ? host.t('loadingItem', { index: i + host.indexBase }) : nothing}
              tabindex=${tabRow === i || (host.role === 'feed' && host.focusModel !== 'roving' && host.focusAt === i) ? '0' : '-1'}
              ?data-active=${i === host.activeIndex}
              ?data-placeholder=${fast || handleUnloaded(host, i)}
              ?data-overscan=${i < range.visibleStart || i >= range.visibleEnd}
              ?data-skeleton=${host.skeleton && handleUnloaded(host, i)}
              aria-hidden=${(host.skeleton && handleUnloaded(host, i) && host.focusAt !== i) || (fast && host.focusAt !== i) ? 'true' : nothing}
              ?data-error=${host.fetchRange && host.src.statusOf(i) === 'error'}
            >
              ${host.showCheckboxes && host.selectionMode !== 'none' && (host.rows?.[i]?.kind ?? 'item') === 'item' ? html`<span class="check" part="checkbox" aria-hidden="true" ?data-checked=${host.isSelected(handleKeyOf(host, i))}></span>` : nothing}
              ${grid ? html`<div role="gridcell" class="gridcell">${handleContent(host, i, fast)}</div>` : handleContent(host, i, fast)}${host.feature<typeof Swipe>('swipe')?.renderSwipe(host as unknown as WarVirtualScroller, i) ?? nothing}${renderMoveButtons(host, i)}
            </div>`;
          },
        )}
        ${renderFound(host, indices)}${renderDragLayer(host)}
        ${host.renderMode === 'static' && host.totalItems > staticTotal ? html`<p class="staticnote" part="static-note" role="note">${host.totalItems - staticTotal} more items</p>` : nothing}
      </div>
      ${renderBottomPin(host)}
    </div>
    ${renderStyleLink(host)}${renderFallback(host)}${renderTrack(host)}
    <div
      class="srlive"
      data-live="polite"
      aria-live="polite"
      aria-atomic="true"
    ></div>
    <div
      class="srlive"
      data-live="assertive"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    ></div>
    ${host.showKeyboardHint ? html`<div id="${host.uid}-hint" class=${host.keyboardHintVisible ? 'hint' : 'srlive'} part="hint">${host.t('keyboardHint')}</div>` : nothing}
    ${renderPrint(host)} ${renderSelectAll(host)} ${renderRefresh(host)}
    ${renderRail(host)} ${renderJump(host, 'top')}
    ${renderJump(host, 'bottom')} ${renderStates(host)}
    ${host.positionIndicator && total ? html`<div class="position" part="position"><bdi>${handlePositionText(host, range)}</bdi></div>` : nothing}
    ${
      host.followOutput !== 'off' && host.unread > 0
        ? html`<button
            type="button"
            class="jump unread"
            part="unread"
            @click=${() => void host.resumeFollow()}
          >
            ${host.unread} ${host.messages?.new ?? 'new'}
          </button>`
        : nothing
    }`;
}

/** Executes renderTrack for WarVirtualScroller. */
export function renderTrack(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  if (!host.customScrollbar) return nothing;
  return html`<div
    class="track"
    part="scrollbar track"
    aria-hidden="true"
    @pointerdown=${host.onTrack}
  >
    <div class="thumb" part="thumb"></div>
  </div>`;
}

/** Handles onTrack callback for WarVirtualScroller. */
export function handleTrackValue(host: VirtualScrollerHost, event: PointerEvent): void {
  const track = event.currentTarget as HTMLElement;
  const box = track.getBoundingClientRect();
  const move = (e: MouseEvent) => {
    const ratio = Math.max(
      0,
      Math.min(1, (e.clientY - box.top) / Math.max(1, box.height)),
    );
    setScroll(host, ratio * Math.max(0, host.getTotalSize() - host.viewportSize));
  };
  move(event);
  const stop = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
}

/** Executes renderOverlay for WarVirtualScroller. */
export function renderOverlay(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  if (!host.debugOverlay) return nothing;
  const range = handleRangeOf(host);
  return html`<div class="overlay" part="debug-overlay" aria-hidden="true">
    ${
      host.showRangeBands
        ? html`<span
              class="band"
              data-band="overscan"
              data-from=${range.start}
              data-to=${range.end}
            ></span
            ><span
              class="band"
              data-band="visible"
              data-from=${range.visibleStart}
              data-to=${range.visibleEnd}
            ></span>`
        : nothing
    }
    ${
      host.showHud
        ? html`<span class="overlay-hud" data-position=${host.hudPosition}
            >${range.start}-${range.end} ·
            ${range.visibleStart}-${range.visibleEnd}</span
          >`
        : nothing
    }
  </div>`;
}
