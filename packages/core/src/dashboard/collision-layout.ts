import type { LayoutItem, CollisionConfig, CollisionEvents, LayoutResult } from './collision-types.js';
import { resolveOverlaps, moveLayoutItem, resizeLayoutItem } from './collision-change.js';
import { requireItem, raiseToFront, lowerToBack } from './collision-ordering.js';

/** Stateful wrapper that reports one `layoutChange` event per operation. */
export class CollisionLayout {
  private items: LayoutItem[];
  private cfg: CollisionConfig;
  private readonly listeners: {
    [K in keyof CollisionEvents]: Set<(event: CollisionEvents[K]) => void>;
  } = { layoutChange: new Set(), changeRejected: new Set() };

  constructor(items: readonly LayoutItem[], cfg: CollisionConfig) {
    this.items = items.map((item) => ({ ...item }));
    this.cfg = { ...cfg };
  }

  getItems(): LayoutItem[] {
    return this.items.map((item) => ({ ...item }));
  }

  getConfig(): CollisionConfig {
    return { ...this.cfg };
  }

  on<K extends keyof CollisionEvents>(
    event: K,
    listener: (event: CollisionEvents[K]) => void,
  ): () => void {
    const set = this.listeners[event];
    set.add(listener);
    return () => {
      set.delete(listener);
    };
  }

  configure(patch: Partial<CollisionConfig>): void {
    const was = this.cfg.allowOverlap === true;
    this.cfg = { ...this.cfg, ...patch };
    if (was && this.cfg.allowOverlap !== true)
      this.apply(resolveOverlaps(this.items, this.cfg));
  }

  moveItem(id: string, x: number, y: number): LayoutResult {
    return this.apply(moveLayoutItem(this.items, this.cfg, id, x, y));
  }

  resizeItem(id: string, w: number, h: number): LayoutResult {
    return this.apply(resizeLayoutItem(this.items, this.cfg, id, w, h));
  }

  setItemAllowOverlap(id: string, value: boolean): LayoutResult {
    requireItem(this.items, id);
    this.items = this.items.map((item) =>
      item.id === id ? { ...item, allowOverlap: value } : item,
    );
    return this.apply(
      value
        ? { items: this.items, moved: [], displaced: [] }
        : resolveOverlaps(this.items, this.cfg, id),
      true,
    );
  }

  bringToFront(id: string): LayoutResult {
    return this.apply(
      { items: raiseToFront(this.items, id), moved: [], displaced: [] },
      true,
    );
  }

  sendToBack(id: string): LayoutResult {
    return this.apply(
      { items: lowerToBack(this.items, id), moved: [], displaced: [] },
      true,
    );
  }

  private apply(result: LayoutResult, always = false): LayoutResult {
    if (result.rejected) {
      this.emit('changeRejected', result.rejected);
      return result;
    }
    this.items = result.items;
    if (always || result.moved.length > 0)
      this.emit('layoutChange', {
        items: this.getItems(),
        moved: result.moved,
        displaced: result.displaced,
      });
    return { ...result, items: this.getItems() };
  }

  private emit<K extends keyof CollisionEvents>(
    event: K,
    payload: CollisionEvents[K],
  ): void {
    for (const listener of [...this.listeners[event]]) listener(payload);
  }
}
