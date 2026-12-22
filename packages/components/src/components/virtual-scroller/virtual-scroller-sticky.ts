import { virtualScrollerGroupId } from './virtual-scroller-groups.js';
import { VirtualScrollerGroupToggle } from './virtual-scroller-group-toggle.js';
import type { WarVirtualScrollerResult, WarVirtualScrollerScrollOptions } from './virtual-scroller-scroll.js';
import type { WarVirtualScrollerGroup } from './virtual-scroller-groups.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

/** Sticky headers and scrolling to groups. */
export abstract class VirtualScrollerSticky extends VirtualScrollerGroupToggle {
  /** The height that sticky chrome takes at the top of the viewport. */
  getStickyInset(): number {
    if (!this.rows || !this.stickyVisible()) return this.stickyOffsetTop;
    let inset = this.stickyOffsetTop;
    for (let i = 0; i < this.pinnedItems && i < this.rows.length; i++)
      inset += this.sizeOf(i);
    if (this.stickyHeaders)
      inset += this.stackHeaders().reduce(
        (n, g) => n + this.sizeOf(g.start),
        0,
      );
    return inset;
  }

  /** The sticky chrome that will cover the top once a row is scrolled to. */
  protected insetFor(index: number): number {
    const row = this.rows?.[index];
    if (!row || this.tree) return this.stickyOffsetTop;
    const path = row.kind === 'header' ? row.path.slice(0, -1) : row.path;
    let inset = this.stickyOffsetTop;
    for (let i = 0; i < this.pinnedItems && i < this.rows!.length; i++)
      inset += this.sizeOf(i);
    if (this.stickyHeaders)
      inset += this.stackHeaders(path).reduce(
        (n, g) => n + this.sizeOf(g.start),
        0,
      );
    return inset;
  }

  protected stickyVisible(): boolean {
    return this.scrollOffset >= this.padStart;
  }

  protected stackHeaders(
    path: unknown[] = this.activePath,
  ): WarVirtualScrollerGroup[] {
    if (!path.length || this.tree) return [];
    const levels = Math.max(1, this.stickyLevels);
    const shown = Math.min(levels, path.length);
    const picks: WarVirtualScrollerGroup[] = [];
    const from = this.stackMode === 'replace-deepest-only' ? shown - 1 : 0;
    for (let l = from; l < shown; l++) {
      const g = this.groupList.find(
        (x) => x.key === virtualScrollerGroupId(path.slice(0, l + 1)),
      );
      if (g) picks.push(g);
    }
    return picks;
  }

  /** The group of the topmost visible row, and the push of the next header. */
  protected trackSticky(): void {
    if (!this.rows || this.tree) return;
    const top =
      this.rows[
        Math.min(
          this.rows.length - 1,
          this.rangeOf().visibleStart + this.pinnedItems,
        )
      ];
    const path = top?.path ?? [];
    if (path.join('\u0001') !== this.activePath.join('\u0001')) {
      this.activePath = path;
      this.send('activegroupchange', {
        key: path.length ? virtualScrollerGroupId(path) : undefined,
        path,
      });
      this.requestUpdate();
    }
    const stack = this.stackHeaders();
    const last = stack.at(-1);
    const inset = this.getStickyInset();
    if (inset !== this.lastInset) {
      this.lastInset = inset;
      this.send('stickystackchange', { height: inset });
    }
    const push = this.getStickyPush(last, inset);
    if (push !== this.pushPx) {
      this.pushPx = push;
      const height = last ? this.sizeOf(last.start) : 1;
      const progress = height ? push / height : 0;
      if (progress !== this.lastProgress) {
        this.lastProgress = progress;
        this.send('stickyprogress', { progress });
      }
      this.requestUpdate();
    }
  }

  /** How far the next header pushes the stuck one up. */
  protected getStickyPush(
    last: ReturnType<WarVirtualScroller['stackHeaders']>[number] | undefined,
    inset: number,
  ): number {
    if (!this.rows) return 0;
    let push = 0;
    if (this.stickyTransition === 'push' && last && !this.reduced()) {
      const height = this.sizeOf(last.start);
      const bottom = this.scrollOffset + inset;
      const range = this.rangeOf();
      for (
        let i = Math.max(last.start + 1, range.visibleStart);
        i < Math.min(this.rows.length, range.visibleEnd + 1);
        i++
      ) {
        const row = this.rows[i]!;
        if (row.kind === 'header' && row.level <= last.path.length - 1) {
          const overlap = bottom - this.offsetOf(i);
          if (overlap > 0) push = Math.min(height, overlap);
          break;
        }
      }
    }
    return push;
  }

  /** Scrolls to a group header, below sticky chrome. */
  scrollToGroup(
    key: unknown,
    options: WarVirtualScrollerScrollOptions = {},
  ): Promise<WarVirtualScrollerResult> {
    this.syncRows();
    const found = this.groupList.find((g) => g.key === key);
    if (!found) {
      this.send('keynotfound', { key });
      return this.settled('not-found');
    }
    return this.scrollToIndex(found.start, { align: 'start', ...options });
  }

  /** Scrolls to an item by key, opening its group first when asked. */
  async scrollToItem(
    key: unknown,
    options: WarVirtualScrollerScrollOptions & {
      expandIfCollapsed?: boolean;
    } = {},
  ): Promise<WarVirtualScrollerResult> {
    this.syncRows();
    if (options.expandIfCollapsed && this.items && this.groupBy) {
      const at = this.items.findIndex(
        (item, i) =>
          (this.trackBy ?? this.getItemKey ?? ((_, n) => n))(item, i) === key,
      );
      const levels = Array.isArray(this.groupBy)
        ? this.groupBy
        : [this.groupBy];
      if (at >= 0) {
        const path = levels.map((f) => f(this.items![at], at));
        const hidden = path
          .map((_, l) => virtualScrollerGroupId(path.slice(0, l + 1)))
          .filter((id) => this.collapsed.has(id));
        if (hidden.length)
          this.reflow(() => hidden.forEach((id) => this.collapsed.delete(id)));
      }
    }
    return this.scrollToKey(key, { align: 'start', ...options });
  }
}
