import type * as Reorder from './features/reorder.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import type * as Swipe from './features/swipe.js';
import { VirtualScrollerSelectKeys } from './virtual-scroller-select-keys.js';

/** Click, context menu, swipe and pull gestures. */
export abstract class VirtualScrollerPointer extends VirtualScrollerSelectKeys {
  // click, checkbox, context menu
  protected select_(event: MouseEvent, index: number): void {
    const key = this.keyOf(index);
    this.setFocus(index);
    if (this.selectionMode === 'none' || !this.selectableAt(index)) return;
    const touch = this.modality === 'touch';
    const toggle = event.ctrlKey || event.metaKey;
    if (
      this.selectionMode === 'multiple' &&
      event.shiftKey &&
      this.anchorKey !== undefined
    )
      return this.selectRange(this.anchorKey, key, toggle);
    if (
      this.selectionMode === 'multiple' &&
      (toggle || touch || this.selectionBehavior === 'toggle')
    )
      return this.toggleSelection(key);
    if (
      this.allowDeselect &&
      this.selectionMode === 'single' &&
      this.isSelected(key)
    )
      return this.toggleSelection(key);
    this.select(key);
  }

  protected onItemClick(event: MouseEvent): boolean {
    const node = (event.target as HTMLElement).closest<HTMLElement>('.item');
    if (!node) return false;
    const index = Number(node.dataset.index);
    if ((event.target as HTMLElement).closest('.check')) {
      this.setFocus(index);
      this.toggleSelection(this.keyOf(index));
      return true;
    }
    if (this.rows?.[index]?.kind === 'header') return false;
    this.select_(event, index);
    return true;
  }

  protected contextPayload(
    index: number,
    trigger: string,
    x: number,
    y: number,
    rect?: DOMRect,
  ) {
    return {
      key: this.keyOf(index),
      index,
      trigger,
      x,
      y,
      rect: rect ?? { x, y, width: 0, height: 0 },
      selection: this.getSelection(),
    };
  }

  protected openMenu(
    index: number,
    trigger: string,
    x: number,
    y: number,
    native?: Event,
    rect?: DOMRect,
  ): void {
    const key = this.keyOf(index);
    if (this.contextMenuPolicy === 'select-target' && !this.isSelected(key))
      this.select(key);
    else if (this.contextMenuPolicy === 'add' && !this.isSelected(key))
      this.toggleSelection(key);
    const ok = this.send(
      'contextmenu',
      this.contextPayload(index, trigger, x, y, rect),
      true,
    );
    if (!ok) native?.preventDefault();
  }

  protected readonly onContext = (event: MouseEvent): void => {
    const node = (event.target as HTMLElement).closest<HTMLElement>('.item');
    if (!node) return;
    this.openMenu(
      Number(node.dataset.index),
      'mouse',
      event.clientX,
      event.clientY,
      event,
    );
  };

  protected readonly onPointerDown = (event: PointerEvent): void => {
    this.interrupt();
    this.modality = event.pointerType === 'touch' ? 'touch' : 'mouse';
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    const node = (event.target as HTMLElement).closest<HTMLElement>('.item');
    const at = this.viewportEl?.scrollTop ?? 0;
    if (
      this.pullToRefresh &&
      event.pointerType === 'touch' &&
      at === 0 &&
      !this.refreshing
    )
      this.pullState = { y: event.clientY, dy: 0 };
    if (!node) return;
    const index = Number(node.dataset.index);
    if (this.longPressDelay > 0 && event.pointerType !== 'mouse') {
      const press = {
        key: this.keyOf(index),
        x: event.clientX,
        y: event.clientY,
        pointer: event.pointerType,
        timer: undefined as ReturnType<typeof setTimeout> | undefined,
      };
      press.timer = setTimeout(() => {
        this.press = null;
        this.openMenu(index, 'long-press', press.x, press.y);
      }, this.longPressDelay);
      this.press = press;
    }
    if (this.swipeActions && (event.pointerType === 'touch' || this.swipeMouse))
      this.swipe = {
        index,
        x: event.clientX,
        y: event.clientY,
        dx: 0,
        locked: null,
      };
    if (this.reorderable) this.startRowDrag(index, event);
  };

  /** Starts a reorder drag when the press is on a row that may move. */
  protected startRowDrag(index: number, event: PointerEvent): void {
    const handle = this.dragHandleSelector;
    if (!this.selectableAt(index)) return;
    if (handle && !(event.target as HTMLElement).closest(handle)) return;
    this.feature<typeof Reorder>('reorder')?.createDrag(
      this as unknown as WarVirtualScroller,
      index,
      event,
      'pointer',
    );
  }

  protected readonly onPointerMove = (event: PointerEvent): void => {
    if (this.press) {
      const moved = Math.hypot(
        event.clientX - this.press.x,
        event.clientY - this.press.y,
      );
      if (moved > 10) {
        clearTimeout(this.press.timer);
        this.press = null;
      }
    }
    if (this.swipe)
      this.feature<typeof Swipe>('swipe')?.moveSwipe(
        this as unknown as WarVirtualScroller,
        event,
      );
    if (this.pullState) this.movePull(event);
    if (this.drag)
      this.feature<typeof Reorder>('reorder')?.handleDragMove(
        this as unknown as WarVirtualScroller,
        event,
      );
  };

  protected readonly onPointerUp = (): void => {
    if (this.press) clearTimeout(this.press.timer);
    this.press = null;
    if (this.swipe)
      this.feature<typeof Swipe>('swipe')?.endSwipe(
        this as unknown as WarVirtualScroller,
      );
    if (this.swipe === null && this.suppressClick)
      setTimeout(() => (this.suppressClick = false), 0);
    if (this.pullState) this.endPull();
    if (this.drag)
      this.feature<typeof Reorder>('reorder')?.handleDragEnd(
        this as unknown as WarVirtualScroller,
        false,
      );
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
  };

  // swipe
  /** Closes the open swipe row. */
  closeSwipe(): void {
    this.swipeOpen = undefined;
    this.requestUpdate();
  }

  /** Runs one swipe action of an open row. */
  runSwipeAction(id: string): void {
    if (this.swipeOpen === undefined) return;
    this.send('swipeaction', { action: id, key: this.swipeOpen });
    this.swipeOpen = undefined;
    this.requestUpdate();
  }

  // pull to refresh
  protected movePull(event: PointerEvent): void {
    const p = this.pullState!;
    p.dy = Math.max(0, event.clientY - p.y);
    if ((this.viewportEl?.scrollTop ?? 0) > 0) this.pullState = null;
    this.requestUpdate();
  }

  protected endPull(): void {
    const p = this.pullState!;
    this.pullState = null;
    if (p.dy >= this.pullThreshold) void this.refresh();
    this.requestUpdate();
  }

  /** Runs the refresh flow; a second call while refreshing does nothing. */
  async refresh(): Promise<void> {
    if (this.refreshing || !this.onRefresh) return;
    this.refreshing = true;
    this.send('refreshstart', {});
    this.requestUpdate();
    try {
      await this.onRefresh();
    } catch (error) {
      this.send('refresherror', { error });
    } finally {
      this.refreshing = false;
      this.send('refreshend', {});
      this.requestUpdate();
    }
  }

  /** Whether a refresh is running. */
  get isRefreshing(): boolean {
    return this.refreshing;
  }
}
