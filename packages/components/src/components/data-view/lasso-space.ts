/**
 * The coordinates of one drag: unscaled pixels from the start of the item list's
 * content, so a scaled container and a scrolled list give the same numbers.
 */
import type { DataViewHost } from './data-view-host.js';
import type { LassoRect } from './lasso-geometry.js';
import { getLassoRects } from './lasso-estimate.js';
import type { Key } from './selection-apply.js';

export class LassoSpace {
  private readonly rects = new Map<string, LassoRect>();
  private signature = '';

  constructor(
    private readonly host: DataViewHost,
    readonly items: HTMLElement,
  ) {}

  /** Returns a point of the viewport in content coordinates. */
  getPoint(point: { x: number; y: number }): { x: number; y: number } {
    const rect = this.items.getBoundingClientRect();
    const scale = getScale(this.items, rect);
    return {
      x: (point.x - rect.left) / scale.x + this.items.scrollLeft,
      y: (point.y - rect.top) / scale.y + this.items.scrollTop,
    };
  }

  /** Returns where every item of `keys` is, forgetting positions a new layout made stale. */
  getRects(keys: readonly Key[]): ReadonlyMap<string, LassoRect> {
    const signature = `${this.host.layout} ${this.items.clientWidth} ${keys.join('\u0000')}`;
    if (signature !== this.signature) {
      this.signature = signature;
      this.rects.clear();
    }
    this.measureRows();
    if (!this.host.virtual) return this.rects;
    return getLassoRects(keys, this.rects, (key) =>
      this.host.itemSizes?.get(key),
    );
  }

  /** Remembers every rendered row, so rows a virtual list drops stay selected. */
  private measureRows(): void {
    for (const row of this.items.querySelectorAll('[data-war-row][data-key]')) {
      const box = row.getBoundingClientRect();
      const from = this.getPoint({ x: box.left, y: box.top });
      const to = this.getPoint({ x: box.right, y: box.bottom });
      this.rects.set(row.getAttribute('data-key')!, {
        left: from.x,
        top: from.y,
        right: to.x,
        bottom: to.y,
      });
    }
  }
}

/** Returns how much a transform of an ancestor scales the element. */
export function getScale(
  element: HTMLElement,
  rect: DOMRect,
): { x: number; y: number } {
  return {
    x: element.offsetWidth ? rect.width / element.offsetWidth : 1,
    y: element.offsetHeight ? rect.height / element.offsetHeight : 1,
  };
}
