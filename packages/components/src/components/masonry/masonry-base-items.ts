import type { WarMasonryGeometry, WarMasonryItemData } from './masonry-types.js';
import { getMasonryHost } from './masonry-host.js';
import { MasonryBasePlay } from './masonry-base-play.js';

/** Item geometry, insertion, removal and update of the masonry. */
export abstract class MasonryBaseItems extends MasonryBasePlay {
  // ----------------------------------------------------------- geometry

  getItemGeometry(key: string | number): WarMasonryGeometry | undefined {
    const host = getMasonryHost(this);
    for (const value of host.geometry.values())
      if (value.key === String(key)) return value;
    return undefined;
  }


  getColumnHeights(): number[] {
    const host = getMasonryHost(this);
    return [...host.lengths];
  }


  get columnCount(): number {
    const host = getMasonryHost(this);
    return host.tracks;
  }


  /** Moves one item to a fixed column and lays out again. */
  placeItem(key: string | number, column: number): void {
    const host = getMasonryHost(this);
    const element = this.elementOf(key);
    if (!element) return;
    const data = host.payload.get(element);
    if (data)
      host.items = host.items.map((item) =>
        item === data ? { ...item, column } : item,
      );
    else element.dataset.column = String(column);
    this.layout();
  }


  private elementOf(key: string | number): HTMLElement | undefined {
    const host = getMasonryHost(this);
    return host.everyItem().find(
      (element) => host.keyOf(element) === String(key),
    );
  }


  // ----------------------------------------------------------- data items

  appendItems(more: WarMasonryItemData[]): void {
    const host = getMasonryHost(this);
    host.items = [...host.items, ...more];
  }


  prependItems(more: WarMasonryItemData[]): void {
    const host = getMasonryHost(this);
    host.items = [...more, ...host.items];
  }


  insertItemsBefore(anchor: string | number, more: WarMasonryItemData[]): void {
    const host = getMasonryHost(this);
    const at = host.items.findIndex(
      (item) => String(item[host.itemKey]) === String(anchor),
    );
    host.items =
      at < 0
        ? [...host.items, ...more]
        : [...host.items.slice(0, at), ...more, ...host.items.slice(at)];
  }


  insertItemsAfter(anchor: string | number, more: WarMasonryItemData[]): void {
    const host = getMasonryHost(this);
    const at = host.items.findIndex(
      (item) => String(item[host.itemKey]) === String(anchor),
    );
    host.items =
      at < 0
        ? [...host.items, ...more]
        : [
            ...host.items.slice(0, at + 1),
            ...more,
            ...host.items.slice(at + 1),
          ];
  }


  removeItem(key: string | number): void {
    const host = getMasonryHost(this);
    const element = this.elementOf(key);
    if (!element) return;
    if (
      host.removalStrategy !== 'instant' &&
      host.animated &&
      !host.reduced &&
      !this.dataSaving
    ) {
      if (
        !this.send(
          'item-remove',
          { key: String(key), strategy: host.removalStrategy },
          true,
        )
      )
        return;
      void this.animateRemoval(key).then(() => this.finishRemoval(key));
      return;
    }
    this.finishRemoval(key);
  }


  private finishRemoval(key: string | number): void {
    const host = getMasonryHost(this);
    const element = this.elementOf(key);
    if (!element) return;
    const keep = element.contains(this.ownerDocument.activeElement)
      ? host.sequence()[Math.max(0, host.sequence().indexOf(element) - 1)]
      : undefined;
    if (host.payload.has(element))
      host.items = host.items.filter(
        (item) => String(item[host.itemKey]) !== String(key),
      );
    else element.remove();
    if (keep && keep !== element)
      void this.updateComplete.then(() => keep.focus());
  }


  updateItem(key: string | number, patch: Partial<WarMasonryItemData>): void {
    const host = getMasonryHost(this);
    host.items = host.items.map((item) =>
      String(item[host.itemKey]) === String(key) ? { ...item, ...patch } : item,
    );
  }
}
