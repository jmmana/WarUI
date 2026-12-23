/** One rubber-band drag: from the press on empty space to the release or Escape. */
import type { DataViewHost } from './data-view-host.js';
import { commitSelection, isSelectable } from './selection.js';
import type { Key } from './selection-apply.js';
import {
  getLassoKeys,
  getLassoRect,
  isLassoHit,
  type LassoCombine,
  type LassoRect,
} from './lasso-geometry.js';
import { getLassoScroller, getLassoScrollStep } from './lasso-scroll.js';
import { createLassoBox, applyLassoBox } from './lasso-box.js';
import { getLassoOptions } from './lasso-options.js';

/** Follows a press on the empty space of the list until it ends. */
export class LassoDrag {
  private readonly base: Key[];
  private readonly options: ReturnType<typeof getLassoOptions>;
  private readonly rects = new Map<string, LassoRect>();
  private readonly from: { x: number; y: number };
  private readonly combine: LassoCombine;
  private readonly scroller: HTMLElement | undefined;
  private readonly isControlled: boolean;
  private pointer: { x: number; y: number };
  private box: HTMLElement | undefined;
  private keys: Key[];
  private frame = 0;
  private isDone = false;

  constructor(
    private readonly host: DataViewHost,
    private readonly items: HTMLElement,
    private readonly press: PointerEvent,
  ) {
    this.base = [...host.selectedKeys];
    this.options = getLassoOptions(host);
    this.keys = this.base;
    this.isControlled = !!host.selectionOptions?.controlled;
    this.scroller = getLassoScroller(items, host);
    this.pointer = { x: press.clientX, y: press.clientY };
    this.from = this.getContentPoint(this.pointer);
    const modified = press.ctrlKey || press.metaKey;
    const { behavior } = this.options;
    this.combine = !modified ? 'replace' : press.shiftKey ? 'toggle' : behavior;
    this.measureRows();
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
  }

  private getOrigin(): { x: number; y: number } {
    const rect = this.items.getBoundingClientRect();
    return {
      x: rect.left - this.items.scrollLeft,
      y: rect.top - this.items.scrollTop,
    };
  }

  private getContentPoint(point: { x: number; y: number }) {
    const origin = this.getOrigin();
    return { x: point.x - origin.x, y: point.y - origin.y };
  }

  /** Remembers every rendered row, so rows a virtual list drops stay selected. */
  private measureRows(): void {
    const origin = this.getOrigin();
    for (const row of this.items.querySelectorAll('[data-war-row][data-key]')) {
      const r = row.getBoundingClientRect();
      this.rects.set(row.getAttribute('data-key')!, {
        left: r.left - origin.x,
        top: r.top - origin.y,
        right: r.right - origin.x,
        bottom: r.bottom - origin.y,
      });
    }
  }

  private update(): void {
    if (!this.box) return;
    this.measureRows();
    const lasso = getLassoRect(this.from, this.getContentPoint(this.pointer));
    applyLassoBox(this.box, lasso, this.getOrigin());
    const { mode } = this.options;
    const hits = this.host.visibleKeys().filter((key) => {
      const rect = this.rects.get(String(key));
      if (!rect || !isLassoHit(lasso, rect, mode)) return false;
      return isSelectable(this.host, key);
    });
    this.keys = getLassoKeys(this.base, hits, this.combine);
    if (!this.isControlled) this.host.selectedKeys = this.keys;
  }

  private readonly handleScroll = (): void => {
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
      this.update();
    }
    this.frame = requestAnimationFrame(this.handleScroll);
  };

  private readonly handleMove = (event: PointerEvent): void => {
    if (event.pointerId !== this.press.pointerId) return;
    this.pointer = { x: event.clientX, y: event.clientY };
    const distance = Math.hypot(
      event.clientX - this.press.clientX,
      event.clientY - this.press.clientY,
    );
    if (!this.box && distance > this.options.threshold) {
      this.box = createLassoBox(this.host.renderRoot);
      this.host.onLassoStart?.({ keys: this.base });
      this.host.emit('lasso-start', { keys: this.base });
      this.frame = requestAnimationFrame(this.handleScroll);
    }
    this.update();
  };

  private close(isCancelled: boolean): void {
    // A finished drag is cancelled again by the next press; it must not act twice.
    if (this.isDone) return;
    this.isDone = true;
    this.toggleListeners('removeEventListener');
    cancelAnimationFrame(this.frame);
    if (!this.isControlled) this.host.selectedKeys = this.base;
    if (!this.box) return;
    this.box.remove();
    this.box = undefined;
    const keys = isCancelled ? this.base : this.keys;
    if (!isCancelled) {
      commitSelection(this.host, keys, 'pointer', 'lasso');
      this.host.announcement = `${keys.length} ${keys.length === 1 ? 'item' : 'items'} selected`;
    }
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
