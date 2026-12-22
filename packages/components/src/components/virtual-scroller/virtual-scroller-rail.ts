import { html, nothing } from 'lit';
import { virtualScrollerStorageStore } from './virtual-scroller-scroll.js';
import { virtualScrollerGroupId } from './virtual-scroller-groups.js';
import { VirtualScrollerSticky } from './virtual-scroller-sticky.js';
import type { WarVirtualScrollerStore } from './virtual-scroller-scroll.js';
import type { WarVirtualScrollerRow } from './virtual-scroller-groups.js';
import type { WarVirtualScrollerTemplateResult, WarVirtualScrollerSnapshot } from './virtual-scroller-api-types.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

/** The index rail, view state and pinned headers. */
export abstract class VirtualScrollerRail extends VirtualScrollerSticky {
  /** Where a scroll lands so that the group `fraction` through the rail shows. */
  dragRail(fraction: number): void {
    this.syncRows();
    const f = Math.max(0, Math.min(1, fraction));
    this.railDrag = true;
    clearTimeout(this.railTimer);
    if (this.railMapping === 'group' && this.groupList.length) {
      const tops = this.groupList.filter((g) => g.path.length === 1);
      const g = tops[Math.min(tops.length - 1, Math.floor(f * tops.length))]!;
      this.railLabel = String(g.key);
      void this.scrollToIndex(g.start, { align: 'start' });
    } else {
      void this.scrollToOffset(
        f * Math.max(0, this.getTotalSize() - this.viewportSize),
      );
      const row = this.rows?.[this.findIndexAtOffset(this.scrollOffset)];
      this.railLabel = `${(row?.path[0] as string | number | undefined) ?? ''}`;
    }
    this.requestUpdate();
  }

  /** Ends a rail drag; the bubble hides after its delay. */
  endRailDrag(): void {
    this.railDrag = false;
    clearTimeout(this.railTimer);
    this.railTimer = setTimeout(
      () => {
        this.railLabel = '';
        this.requestUpdate();
      },
      Math.max(0, this.railAutoHide),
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

  protected indexLabelList(): { label: string; key: unknown; empty: boolean }[] {
    const have = new Map(
      this.groupList
        .filter((g) => g.path.length === 1)
        .map((g) => [String(g.key), g]),
    );
    const labels = this.indexLabels ?? [...have.keys()];
    return labels.map((label) => ({
      label,
      key: have.get(label)?.key ?? label,
      empty: !have.has(label),
    }));
  }

  protected railClick(entry: {
    label: string;
    key: unknown;
    empty: boolean;
  }): void {
    let target = entry;
    if (entry.empty && this.emptyIndexBehavior === 'snap-to-next') {
      const list = this.indexLabelList();
      const from = list.findIndex((e) => e.label === entry.label);
      target = list.slice(from).find((e) => !e.empty) ?? entry;
    }
    if (target.empty) return;
    this.send('indexselect', { label: target.label });
    void this.scrollToGroup(target.key);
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

  protected renderRail(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.indexRail || !this.groupList.length) return nothing;
    const active = `${(this.activePath[0] as string | number | undefined) ?? ''}`;
    return html`<div
        class="rail"
        part="rail"
        role="navigation"
        aria-label=${this.messages?.index ?? 'Index'}
        @pointerdown=${(e: PointerEvent) => this.railPointer(e)}
        @pointermove=${(e: PointerEvent) => this.railDrag && this.railPointer(e)}
        @pointerup=${() => this.endRailDrag()}
      >
        ${this.indexLabelList()
          .filter((e) => !(e.empty && this.emptyIndexBehavior === 'hide'))
          .map(
            (e) =>
              html`<button
                type="button"
                data-label=${e.label}
                ?data-empty=${e.empty}
                ?data-active=${e.label === active}
                @click=${() => this.railClick(e)}
              >
                ${e.label}
              </button>`,
          )}
      </div>
      ${
        this.railBubble && this.railLabel
          ? html`<div class="bubble" part="bubble" role="status">
              ${this.railLabel}
            </div>`
          : nothing
      }`;
  }

  protected railPointer(event: PointerEvent): void {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (box.height && event.type === 'pointermove')
      this.dragRail((event.clientY - box.top) / box.height);
    else if (box.height && event.target === event.currentTarget)
      this.dragRail((event.clientY - box.top) / box.height);
  }

  protected renderBottomPin(): WarVirtualScrollerTemplateResult | typeof nothing {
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

  protected abstract content(i: number, fast: boolean): WarVirtualScrollerTemplateResult | string;
}
