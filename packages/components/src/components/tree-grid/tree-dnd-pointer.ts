import type { TreeDnd } from './tree-dnd.js';
import { TreeDndDrag } from './tree-dnd-drag.js';

/** Auto scroll and pointer event handling for row drags. */
export abstract class TreeDndPointer extends TreeDndDrag {
  // --------------------------------------------------------- auto scroll

  scrollSpeedAt(distanceFromEdge: number): number {
    const edge = this.g.autoScrollEdgePx ?? 40;
    const max = this.g.autoScrollMaxSpeed ?? 20;
    if (distanceFromEdge >= edge || edge <= 0) return 0;
    return max * (1 - Math.max(0, distanceFromEdge) / edge);
  }

  protected scroller(): HTMLElement | undefined {
    return (
      this.grid.shadowRoot?.querySelector<HTMLElement>('.scroller') ?? undefined
    );
  }

  /** Starts or stops scrolling for a pointer position. Returns the signed speed. */
  autoScrollAt(clientY: number): number {
    const el = this.scroller();
    if (!el || this.g.autoScroll === false || !this.dragged.length) {
      this.stopScroll();
      return 0;
    }
    const rect = el.getBoundingClientRect();
    const top = clientY - rect.top;
    const bottom = rect.bottom - clientY;
    let speed = 0;
    if (top < (this.g.autoScrollEdgePx ?? 40)) speed = -this.scrollSpeedAt(top);
    else if (bottom < (this.g.autoScrollEdgePx ?? 40))
      speed = this.scrollSpeedAt(bottom);
    this.scrollSpeed = speed;
    if (speed === 0) this.stopScroll();
    else if (!this.scrollTimer)
      this.scrollTimer = setInterval(() => this.scrollFrame(), 16);
    return speed;
  }

  scrollFrame(): void {
    const el = this.scroller();
    if (!el || this.scrollSpeed === 0) return;
    el.scrollTop += this.scrollSpeed;
    this.refreshTarget();
  }

  protected refreshTarget(): void {
    const root = this.grid.shadowRoot;
    const hit = root
      ?.elementFromPoint?.(this.pointer.x, this.pointer.y)
      ?.closest<HTMLElement>('.row[data-key]');
    if (!hit) return;
    this.lastKey = '';
    const rect = hit.getBoundingClientRect();
    const f = rect.height ? (this.pointer.y - rect.top) / rect.height : 0.5;
    this.dragOver(hit.dataset['key']!, f);
  }

  stopScroll(): void {
    if (this.scrollTimer) clearInterval(this.scrollTimer);
    this.scrollTimer = undefined;
    this.scrollSpeed = 0;
  }

  get scrolling(): boolean {
    return this.scrollTimer !== undefined;
  }

  // -------------------------------------------------------- pointer input

  protected handleOk(event: PointerEvent): boolean {
    const t = event.target as HTMLElement;
    const mode = this.g.dragHandle ?? 'row';
    if (
      t.closest(
        'input,select,textarea,button,[data-toggle],[data-select],[data-custom-editor]',
      )
    )
      return false;
    if (mode === 'row') return true;
    if (mode === 'column') return !!t.closest('[data-drag-handle]');
    try {
      return !!t.closest(mode);
    } catch {
      return false;
    }
  }

  onPointerDown(event: PointerEvent): void {
    if (!this.g.rowDragEnabled || event.button > 0) return;
    const type = event.pointerType || 'mouse';
    if (!this.touchOk(type)) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (!row || !this.handleOk(event)) return;
    const id = row.dataset['key']!;
    if (!this.draggable(id)) return;
    const cand = {
      ids: this.startIds(id),
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
      type,
      armed: type !== 'touch',
    } as NonNullable<TreeDnd['candidate']>;
    if (type === 'touch')
      cand.timer = setTimeout(() => {
        cand.armed = true;
        if (this.g.dragHapticFeedback !== false) navigator.vibrate?.(10);
        this.bump();
      }, this.g.touchDragDelayMs ?? 400);
    this.candidate = cand;
    window.addEventListener('pointerup', this.winUp);
  }

  protected winUp = (event: PointerEvent): void => {
    window.removeEventListener('pointerup', this.winUp);
    if (event.composedPath().includes(this.grid)) return;
    if (this.dragged.length) this.cancelDrag('outside');
    else this.cleanup();
  };

  onPointerMove(event: PointerEvent): void {
    this.pointer = { x: event.clientX, y: event.clientY };
    const c = this.candidate;
    if (c && !this.dragged.length) {
      const dist = Math.hypot(event.clientX - c.x, event.clientY - c.y);
      if (!c.armed) {
        if (dist > 4) {
          if (c.timer) clearTimeout(c.timer);
          this.candidate = undefined;
        }
        return;
      }
      if (dist <= (this.g.dragThresholdPx ?? 4)) return;
      this.operation = this.copyKey(event) ? 'copy' : 'move';
      if (!this.startDrag(c.ids, 'pointer')) {
        this.candidate = undefined;
        return;
      }
    }
    if (!this.dragged.length) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    this.autoScrollAt(event.clientY);
    if (!row) return;
    const rect = row.getBoundingClientRect();
    const f = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
    this.dragOver(row.dataset['key']!, f, this.candidate?.type === 'touch');
  }

  protected copyKey(event: PointerEvent): boolean {
    const k = this.g.copyModifierKey ?? 'ctrl';
    return k === 'ctrl'
      ? event.ctrlKey
      : k === 'alt'
        ? event.altKey
        : k === 'shift'
          ? event.shiftKey
          : event.metaKey;
  }

  onPointerUp(event: PointerEvent): void {
    if (this.candidate?.timer) clearTimeout(this.candidate.timer);
    if (!this.dragged.length) {
      this.candidate = undefined;
      return;
    }
    const inside = (event.target as HTMLElement).closest?.('.grid');
    if (!inside || !this.over) {
      const other = this.crossGridTarget(event);
      if (other) {
        void this.transferTo(other.grid, other.id, other.position, event);
        this.cleanupDrag();
        return;
      }
      this.cancelDrag('outside');
      return;
    }
    void this.drop();
  }

  onPointerCancel(): void {
    this.cancelDrag('api');
  }

  onKeydownDrag(event: KeyboardEvent): boolean {
    if (this.dragged.length && event.key === 'Escape') {
      event.preventDefault();
      this.cancelDrag('escape');
      return true;
    }
    return false;
  }

  onBlur(): void {
    if (this.dragged.length) this.cancelDrag('blur');
  }
}
