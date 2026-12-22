import { html, nothing } from 'lit';
import { virtualScrollerStorageStore } from './virtual-scroller-scroll.js';
import { virtualScrollerGroupId } from './virtual-scroller-groups.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as Rail from './features/rail.js';
import { VirtualScrollerSticky } from './virtual-scroller-sticky.js';
import type { WarVirtualScrollerStore } from './virtual-scroller-scroll.js';
import type { WarVirtualScrollerRow } from './virtual-scroller-groups.js';
import type {
  WarVirtualScrollerTemplateResult,
  WarVirtualScrollerSnapshot,
} from './virtual-scroller-api-types.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

/** The index rail calls, view state and pinned headers. */
export abstract class VirtualScrollerRail extends VirtualScrollerSticky {
  /** Where a scroll lands so that the group `fraction` through the rail shows. */
  dragRail(fraction: number): void {
    const host = this as unknown as WarVirtualScroller;
    handleFeatureCall<typeof Rail>(host, 'rail', (rail) =>
      rail.handleRailDrag(host, fraction),
    );
  }

  /** Ends a rail drag; the bubble hides after its delay. */
  endRailDrag(): void {
    const host = this as unknown as WarVirtualScroller;
    handleFeatureCall<typeof Rail>(host, 'rail', (rail) =>
      rail.handleRailDragEnd(host),
    );
  }

  /** The label of the bubble while the rail is dragged. */
  get railBubbleLabel(): string {
    return this.railLabel;
  }

  protected viewStore(): WarVirtualScrollerStore | null {
    if (!this.persistKey || typeof sessionStorage === 'undefined') return null;
    return virtualScrollerStorageStore(sessionStorage);
  }

  /** What is needed to come back to this view: collapse state and position. */
  getViewState(): {
    version: 1;
    collapsed: unknown[];
    expanded: unknown[];
    scroll: WarVirtualScrollerSnapshot;
  } {
    return {
      version: 1,
      collapsed: [...this.collapsed],
      expanded: [...this.expanded],
      scroll: this.captureScroll(),
    };
  }

  /** Goes back to a saved view. */
  restoreViewState(
    state: ReturnType<WarVirtualScroller['getViewState']>,
  ): void {
    if (!state || state.version !== 1) return;
    this.collapsed = new Set(state.collapsed);
    this.expanded = new Set(state.expanded);
    this.rowsDirty = true;
    this.syncRows();
    this.axisKey = '';
    this.rebuild();
    this.restoreScroll(state.scroll);
    this.requestUpdate();
  }

  protected saveView(): void {
    this.viewStore()?.set(this.persistKey, this.getViewState());
  }

  protected renderSticky(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.rows || this.tree || !this.stickyVisible()) return nothing;
    const pins = Array.from(
      { length: Math.min(this.pinnedItems, this.rows.length) },
      (_, i) => i,
    );
    const stack = this.stickyHeaders ? this.stackHeaders() : [];
    if (!pins.length && !stack.length) return nothing;
    return html`<div class="sticky" part="sticky">
      ${pins.map(
        (i) =>
          html`<div class="pin" data-index=${i} data-pinned>
            ${this.content(i, false)}
          </div>`,
      )}
      ${stack.map(
        (g, n) =>
          html`<div
            class="stack"
            part="sticky-header"
            data-level=${g.path.length - 1}
            ?data-last=${n === stack.length - 1}
          >
            ${this.headerContent(this.rows![g.start]!, true)}
          </div>`,
      )}
    </div>`;
  }

  protected headerContent(
    row: WarVirtualScrollerRow,
    sticky: boolean,
  ): WarVirtualScrollerTemplateResult | string {
    const id = virtualScrollerGroupId(row.path);
    const info = {
      key: id,
      path: row.path,
      level: row.level,
      count: row.count ?? 0,
      expanded: row.expanded ?? true,
      sticky,
    };
    return (
      this.renderGroupHeader?.(info) ??
      html`${this.collapsible ? html`<span aria-hidden="true">${info.expanded ? '▾' : '▸'}</span> ` : nothing}${String(row.path.at(-1))}
        <small>${info.count}</small>`
    );
  }

  protected renderBottomPin():
    WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.rows || !this.pinLast || !this.rows.length) return nothing;
    const index = this.rows.length - 1;
    return this.bottomPinned()
      ? html`<div class="stickybottom" part="sticky-bottom">
          <div class="pin" data-index=${index} data-pinned>
            ${this.content(index, false)}
          </div>
        </div>`
      : nothing;
  }

  protected bottomPinned(): boolean {
    if (!this.rows || !this.pinLast || !this.rows.length) return false;
    if (this.pinLastMode === 'always') return true;
    const natural =
      this.offsetOf(this.rows.length - 1) + this.sizeOf(this.rows.length - 1);
    return (
      natural > this.scrollOffset + this.viewportSize - this.stickyOffsetBottom
    );
  }

  protected abstract content(
    i: number,
    fast: boolean,
  ): WarVirtualScrollerTemplateResult | string;
}
