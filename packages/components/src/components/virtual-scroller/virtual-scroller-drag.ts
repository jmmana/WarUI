import { VirtualScrollerRuntimeState } from './virtual-scroller-runtime-state.js';
import { VirtualScrollerPointer } from './virtual-scroller-pointer.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

/** Pointer drag and drop. */
export abstract class VirtualScrollerDrag extends VirtualScrollerPointer {
  // drag and drop
  protected beginDrag(
    index: number,
    event: PointerEvent,
    source: 'pointer' | 'keyboard',
  ): void {
    const key = this.keyOf(index);
    const selected =
      this.dragSelection && this.isSelected(key) && this.picked.size > 1;
    const keys = selected ? this.orderedSelection() : [key];
    this.drag = {
      keys,
      from: index,
      to: index,
      source,
      started: false,
      x: event.clientX,
      y: event.clientY,
      x0: event.clientX,
      y0: event.clientY,
      group: this.dragGroup,
      accepted: new Map(),
      target: null,
      handle: false,
    };
    window.addEventListener('keydown', this.onDragKey);
  }

  protected orderedSelection(): unknown[] {
    const keys = [...this.picked];
    if (this.orderPolicy === 'selection') return keys;
    return keys
      .map((k) => [this.getIndexForKey(k), k] as const)
      .filter(([i]) => i >= 0)
      .sort((a, b) => a[0] - b[0])
      .map(([, k]) => k);
  }

  protected readonly onDragKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.drag?.source === 'pointer')
      this.endDrag(true);
  };

  protected dropIndex(clientY: number, clientX = 0): number {
    const el = this.viewportEl;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const along = this.vertical ? clientY - rect.top : clientX - rect.left;
    const at = this.findIndexAtOffset(this.scrollOffset + along);
    return Math.max(0, Math.min(this.totalItems, at));
  }

  protected moveDrag(event: PointerEvent): void {
    const d = this.drag!;
    d.x = event.clientX;
    d.y = event.clientY;
    if (!d.started) {
      if (Math.hypot(d.x - d.x0, d.y - d.y0) <= this.dragThreshold) return;
      d.started = true;
      this.setAttribute('data-dragging', '');
      this.send('dragstart', { keys: d.keys });
      VirtualScrollerRuntimeState.dragging = {
        source: (this as unknown as WarVirtualScroller),
        group: d.group,
        keys: d.keys,
      };
    }
    const target = this.listUnder(event.clientX, event.clientY);
    d.target = target;
    if (target && target !== (this as unknown as WarVirtualScroller)) {
      const accepted = this.accepts(target, d);
      d.to = accepted ? target.dropIndex(event.clientY, event.clientX) : -1;
    } else if (target === (this as unknown as WarVirtualScroller))
      d.to = this.dropIndex(event.clientY, event.clientX);
    else d.to = -1;
    this.autoSpeed = this.autoScrollFor(event.clientY, event.clientX);
    if (this.autoSpeed && !this.autoFrame) this.autoLoop();
    this.requestUpdate();
  }

  protected accepts(
    target: WarVirtualScroller,
    d: NonNullable<WarVirtualScroller['drag']>,
  ): boolean {
    if (d.group !== target.dragGroup || !d.group) return false;
    if (!d.accepted.has(target))
      d.accepted.set(
        target,
        target.acceptDrop?.({
          keys: d.keys,
          items: d.keys.map((k) => this.itemAt(this.getIndexForKey(k))),
          source: this,
        }) ?? true,
      );
    return d.accepted.get(target)!;
  }

  protected listUnder(x: number, y: number): WarVirtualScroller | null {
    for (const list of [this, ...VirtualScrollerRuntimeState.lists]) {
      const r = list.getBoundingClientRect();
      if (
        x >= r.left &&
        x <= r.right &&
        y >= r.top &&
        y <= r.bottom &&
        (r.width || r.height)
      )
        return list as WarVirtualScroller | null;
    }
    return this.drag && this.drag.group === '' ? (this as unknown as WarVirtualScroller) : null;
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

  protected autoLoop(): void {
    let last = this.now();
    const step = () => {
      if (!this.drag || !this.autoSpeed) {
        this.autoFrame = 0;
        return;
      }
      const now = this.now();
      this.autoScrollTick(now - last);
      last = now;
      this.autoFrame = 1;
      this.frame(step);
    };
    this.autoFrame = 1;
    this.frame(step);
  }

  protected endDrag(cancel: boolean, event?: PointerEvent): void {
    const d = this.drag!;
    this.drag = null;
    this.autoSpeed = 0;
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('keydown', this.onDragKey);
    this.removeAttribute('data-dragging');
    VirtualScrollerRuntimeState.dragging = null;
    this.requestUpdate();
    if (!d.started) return;
    this.suppressClick = true;
    setTimeout(() => (this.suppressClick = false), 0);
    if (cancel)
      return void this.send('reordercancel', { keys: d.keys, from: d.from });
    if (d.to < 0 || !d.target) return;
    if (d.target !== (this as unknown as WarVirtualScroller)) {
      const items = d.keys.map((k) => this.itemAt(this.getIndexForKey(k)));
      if (
        d.target.send(
          'transfer',
          { keys: d.keys, items, index: d.to, source: this },
          true,
        )
      ) {
        this.send('transferred', { keys: d.keys, target: d.target });
        this.picked = new Set(
          [...this.picked].filter((k) => !d.keys.includes(k)),
        );
        if (d.keys.includes(this.focusKey)) this.focusKey = undefined;
      }
      return;
    }
    this.finishReorder(d.keys, d.from, d.to, 'pointer');
    void event;
  }

  protected finishReorder(
    keys: unknown[],
    from: number,
    to: number,
    source: string,
  ): void {
    const indices = keys
      .map((k) => this.getIndexForKey(k))
      .filter((i) => i >= 0);
    const below = indices.filter((i) => i < to).length;
    const target = Math.max(0, to - below);
    if (
      indices.length === 1 &&
      (target === from || target === indices[0]) &&
      to === from
    )
      return;
    const detail = { keys, indices, from, to: target, source };
    if (!this.send('beforereorder', detail, true)) return;
    this.send('reorder', detail);
    if (keys.length > 1 || this.picked.has(keys[0])) {
      /* the moved items stay selected */
    }
    this.focusKey = keys.includes(this.keyOf(from))
      ? this.keyOf(from)
      : this.focusKey;
  }
}
