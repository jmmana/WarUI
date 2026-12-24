/** One rubber-band drag: from the press on empty space to the release or Escape. */
import type { DataViewHost } from './data-view-host.js';
import { commitSelection, isSelectable } from './selection.js';
import type { Key } from './selection-apply.js';
import {
  getLassoKeys,
  getLassoRect,
  isLassoHit,
  type LassoCombine,
} from './lasso-geometry.js';
import { getLassoScroller, getLassoScrollStep } from './lasso-scroll.js';
import { createLassoBox, type LassoBox } from './lasso-box.js';
import { getLassoOptions } from './lasso-options.js';
import { LassoSpace } from './lasso-space.js';
import { emitLassoCount } from './lasso-announce.js';

/** Follows a press on the empty space of the list until it ends. */
export class LassoDrag {
  private readonly base: Key[];
  private readonly options: ReturnType<typeof getLassoOptions>;
  private readonly space: LassoSpace;
  private readonly from: { x: number; y: number };
  private readonly combine: LassoCombine;
  private readonly scroller: HTMLElement | undefined;
  private readonly isControlled: boolean;
  private pointer: { x: number; y: number };
  private box: LassoBox | undefined;
  private isDirty = false;
  private keys: Key[];
  private frame = 0;
  private isDone = false;

  constructor(
    private readonly host: DataViewHost,
    items: HTMLElement,
    private readonly press: PointerEvent,
  ) {
    this.base = [...host.selectedKeys];
    this.options = getLassoOptions(host);
    this.keys = this.base;
    this.isControlled = !!host.selectionOptions?.controlled;
    this.scroller = getLassoScroller(items);
    this.space = new LassoSpace(host, items);
    this.pointer = { x: press.clientX, y: press.clientY };
    this.from = this.space.getPoint(this.pointer);
    const modified = press.ctrlKey || press.metaKey;
    const { behavior } = this.options;
    this.combine = !modified ? 'replace' : press.shiftKey ? 'toggle' : behavior;
    // Rows on screen at the press are kept even if a wheel scrolls them away.
    this.space.getRects(host.visibleKeys());
    this.toggleListeners('addEventListener');
  }

  /** Ends the drag and puts the selection back as it was. */
  readonly handleCancel = (): void => this.close(true);

  private toggleListeners(
    method: 'addEventListener' | 'removeEventListener',
  ): void {
    window[method]('pointermove', this.handleMove as EventListener);
    window[method]('pointerup', this.handleRelease as EventListener);
    window[method]('pointercancel', this.handleCancel);
    window[method]('keydown', this.handleKey as EventListener, true);
    window[method]('blur', this.handleCancel);
    window[method]('selectstart', handleSelectStart, true);
  }

  /** True when the app asked for a change per step, not one on release. */
  private get isLive(): boolean {
    return this.host.selectionOptions?.batchSelectionEvents === false;
  }

  private update(): void {
    this.isDirty = false;
    if (!this.box) return;
    const lasso = getLassoRect(this.from, this.space.getPoint(this.pointer));
    this.box.draw(lasso);
    const { mode } = this.options;
    const visible = this.host.visibleKeys();
    const rects = this.space.getRects(visible);
    const hits = visible.filter((key) => {
      const rect = rects.get(String(key));
      if (!rect || !isLassoHit(lasso, rect, mode)) return false;
      return isSelectable(this.host, key);
    });
    const keys = getLassoKeys(this.base, hits, this.combine);
    const isSame =
      keys.length === this.keys.length &&
      keys.every((key, index) => key === this.keys[index]);
    this.keys = keys;
    if (isSame) return;
    if (this.isLive) commitSelection(this.host, keys, 'pointer', 'lasso');
    else if (!this.isControlled) this.host.selectedKeys = keys;
  }

  /** One frame: scroll at the edges, then at most one update however often the pointer moved. */
  private readonly handleFrame = (): void => {
    const view = this.scroller?.getBoundingClientRect() ?? {
      top: 0,
      bottom: window.innerHeight,
    };
    const step = getLassoScrollStep(
      this.pointer.y,
      view,
      this.options.edge,
      this.options.speed,
    );
    if (step) {
      if (this.scroller) this.scroller.scrollTop += step;
      else window.scrollBy(0, step);
    }
    if (step || this.isDirty) this.update();
    this.frame = requestAnimationFrame(this.handleFrame);
  };

  private readonly handleMove = (event: PointerEvent): void => {
    if (event.pointerId !== this.press.pointerId) return;
    // The button came up where no pointerup could reach the page.
    if (event.buttons === 0) {
      this.handleRelease(event);
      return;
    }
    this.pointer = { x: event.clientX, y: event.clientY };
    const distance = Math.hypot(
      event.clientX - this.press.clientX,
      event.clientY - this.press.clientY,
    );
    if (!this.box && distance > this.options.threshold) {
      this.box = createLassoBox(this.space.items);
      this.host.onLassoStart?.({ keys: this.base });
      this.host.emit('lasso-start', { keys: this.base });
      this.frame = requestAnimationFrame(this.handleFrame);
    }
    this.isDirty = true;
  };

  private close(isCancelled: boolean): void {
    // A finished drag is cancelled again by the next press; it must not act twice.
    if (this.isDone) return;
    this.isDone = true;
    this.toggleListeners('removeEventListener');
    cancelAnimationFrame(this.frame);
    if (!isCancelled && this.isDirty) this.update();
    // Without batching every step is already committed, so it stays in place.
    if (!this.isControlled && !this.isLive) this.host.selectedKeys = this.base;
    if (!this.box) return;
    this.box.remove();
    this.box = undefined;
    const keys = isCancelled ? this.base : this.keys;
    if (!isCancelled || this.isLive) commitSelection(this.host, keys, 'pointer', 'lasso');
    if (!isCancelled) emitLassoCount(this.host, keys.length);
    const detail = { keys, cancelled: isCancelled };
    this.host.onLassoEnd?.(detail);
    this.host.emit('lasso-end', detail);
  }

  private readonly handleRelease = (event: PointerEvent): void => {
    if (event.pointerId !== this.press.pointerId) return;
    const isClick = !this.box;
    this.close(false);
    // A press that never became a drag is a click on empty space.
    const isRequired = this.host.selectionOptions?.selectionRequired;
    if (isClick && this.combine === 'replace' && !isRequired)
      commitSelection(this.host, [], 'pointer', 'lasso');
  };

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    this.close(true);
  };
}

/** Keeps a drag from marking the text of the tiles it crosses. */
function handleSelectStart(event: Event): void {
  event.preventDefault();
}
