import { VirtualScrollerPointer } from './virtual-scroller-pointer.js';
import type * as Reorder from './features/reorder.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

/** Where a drag drops and how fast it scrolls; the drag itself is `features/reorder`. */
export abstract class VirtualScrollerDrag extends VirtualScrollerPointer {
  protected readonly onDragKey = (event: KeyboardEvent): void => {
    const host = this as unknown as WarVirtualScroller;
    if (event.key === 'Escape' && this.drag?.source === 'pointer')
      this.feature<typeof Reorder>('reorder')?.handleDragEnd(host, true);
  };

  protected dropIndex(clientY: number, clientX = 0): number {
    const el = this.viewportEl;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const along = this.vertical ? clientY - rect.top : clientX - rect.left;
    const at = this.findIndexAtOffset(this.scrollOffset + along);
    return Math.max(0, Math.min(this.totalItems, at));
  }

  /** The speed, in pixels per second, near an edge: 0 inside, the maximum at the edge. */
  getAutoScrollSpeed(clientY: number, clientX = 0): number {
    return this.autoScrollFor(clientY, clientX);
  }

  protected autoScrollFor(clientY: number, clientX: number): number {
    const r = this.viewportEl?.getBoundingClientRect();
    if (!r || !this.autoScroll) return 0;
    const edge = Math.max(1, this.autoScrollEdge);
    const pos = this.vertical ? clientY - r.top : clientX - r.left;
    const size = this.vertical ? r.height : r.width;
    let speed = 0;
    if (pos < edge) speed = -Math.min(1, (edge - pos) / edge);
    else if (pos > size - edge)
      speed = Math.min(1, (pos - (size - edge)) / edge);
    const cap = this.reduced() ? 0.25 : 1;
    return speed * this.autoScrollSpeed * cap;
  }

  /** Moves the scroll by the auto-scroll speed over the given milliseconds. */
  autoScrollTick(ms: number): void {
    if (!this.autoSpeed) return;
    this.setScroll(this.scrollOffset + (this.autoSpeed * ms) / 1000);
  }
}
