import type { WarMasonryItemData, WarMasonrySnapshot } from './masonry-types.js';
import { getMasonryHost } from './masonry-host.js';
import { MasonryBaseItems } from './masonry-base-items.js';

/** Optimistic updates, reordering and snapshots of the masonry. */
export abstract class MasonryBaseReorder extends MasonryBaseItems {
  /** Adds an item that is shown but not confirmed yet. */
  optimisticAdd(item: WarMasonryItemData): void {
    this.appendItems([{ ...item, pending: true }]);
  }


  confirmItem(key: string | number): void {
    this.updateItem(key, { pending: false });
  }


  rollbackItem(key: string | number): void {
    this.removeItem(key);
  }


  // ----------------------------------------------------------- order

  /** Moves the item at `from` to `to`, counting visible and hidden items. */
  reorder(from: number, to: number, cause = 'api'): boolean {
    const host = getMasonryHost(this);
    const list = host.everyItem();
    const element = list[from];
    if (!element || to < 0 || to >= list.length || from === to) return false;
    const key = host.keyOf(element);
    const dataItems = list.filter((item) => host.payload.has(item));
    if (host.payload.has(element)) {
      const lead = list.length - dataItems.length;
      const next = [...host.items];
      const [moved] = next.splice(from - lead, 1);
      next.splice(Math.max(0, to - lead), 0, moved!);
      host.items = next;
    } else {
      const target = list[to]!;
      if (host.payload.has(target)) return false;
      if (from < to) target.after(element);
      else target.before(element);
    }
    this.send('reorder', { key, from, to, cause });
    this.speak(this.text('masonryMoved', { position: to + 1 }));
    this.layout();
    return true;
  }


  /** Sorts the items for good, using the given comparison. */
  sort(compare: (a: HTMLElement, b: HTMLElement) => number): void {
    const host = getMasonryHost(this);
    const list = [...host.slotted()].sort(compare);
    this.batch(() => {
      for (const element of list) this.appendChild(element);
    });
  }


  snapshot(): WarMasonrySnapshot {
    const host = getMasonryHost(this);
    return {
      order: host.everyItem().map((element) => host.keyOf(element)),
      filter: host.filter,
      sortBy: host.sortBy,
    };
  }


  restore(state: WarMasonrySnapshot): void {
    const host = getMasonryHost(this);
    this.batch(() => {
      host.filter = state.filter;
      host.sortBy = state.sortBy;
      const rank = new Map(state.order.map((key, index) => [key, index]));
      const byRank = (a: HTMLElement, b: HTMLElement) =>
        (rank.get(host.keyOf(a)) ?? 1e9) - (rank.get(host.keyOf(b)) ?? 1e9);
      for (const element of [...host.slotted()].sort(byRank))
        this.appendChild(element);
      host.items = [...host.items].sort(
        (a, b) =>
          (rank.get(String(a[host.itemKey])) ?? 1e9) -
          (rank.get(String(b[host.itemKey])) ?? 1e9),
      );
    });
  }
}
