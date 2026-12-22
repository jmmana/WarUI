import { VirtualScrollerRenderCycle } from './virtual-scroller-render-cycle.js';
import type { VirtualScrollerAxis } from './virtual-scroller-model.js';
import type { WarVirtualScrollerRange } from './virtual-scroller-api-types.js';

/** The CSS properties for main start/other and cross start/other. */
function getVirtualScrollerSides(
  logical: boolean,
  vertical: boolean,
  rtl: boolean,
): [string, string, string, string] {
  const mainStart = logical
    ? vertical
      ? 'inset-block-start'
      : 'inset-inline-start'
    : vertical
      ? 'top'
      : rtl
        ? 'right'
        : 'left';
  const mainOther = logical
    ? vertical
      ? 'inset-block-end'
      : 'inset-inline-end'
    : vertical
      ? 'bottom'
      : rtl
        ? 'left'
        : 'right';
  const crossStart = logical
    ? vertical
      ? 'inset-inline-start'
      : 'inset-block-start'
    : vertical
      ? rtl
        ? 'right'
        : 'left'
      : 'top';
  const crossOther = logical
    ? vertical
      ? 'inset-inline-end'
      : 'inset-block-end'
    : vertical
      ? rtl
        ? 'left'
        : 'right'
      : 'bottom';
  return [mainStart, mainOther, crossStart, crossOther];
}

/** Positions the mounted items. */
export abstract class VirtualScrollerItemPlace extends VirtualScrollerRenderCycle {
  /** Writes positions into the items without inline style attributes. */
  protected place(el: HTMLElement): void {
    const axis = this.axis;
    if (!axis) return;
    if (this.renderMode === 'static') {
      el.style.setProperty('height', `${this.height}px`);
      return;
    }
    const viewport = this.viewportSize;
    const scroll = Math.max(0, this.scrollOffset - this.padStart);
    const shift = scroll - axis.toLogical(scroll, viewport);
    this.style.setProperty('--war-vs-intrinsic', `${this.estimate()}px`);
    const total = this.getTotalSize();
    const vertical = this.vertical;
    const rtl = this.rtl;
    const lift = this.inverted && total < viewport ? viewport - total : 0;
    this.applyFrameStyles(el, total, viewport);
    const logical = this.logicalPositioning;
    const [mainStart, mainOther, crossStart, crossOther] =
      getVirtualScrollerSides(logical, vertical, rtl);
    const count = this.totalItems;
    for (const node of el.querySelectorAll<HTMLElement>('.item')) {
      const index = Number(node.dataset.index);
      let start = this.padStart + shift + lift + axis.offset(index);
      start = this.getPinnedStart(axis, index, start, scroll);
      if (this.pixelSnapping) {
        const ratio = this.view.devicePixelRatio || 1;
        start = Math.round(start * ratio) / ratio;
      }
      if (this.positioning === 'transform') {
        node.style.setProperty(mainStart, '0px');
        node.style.setProperty(
          'transform',
          vertical
            ? `translateY(${start}px)`
            : `translateX(${rtl && !logical ? -start : start}px)`,
        );
      } else {
        node.style.setProperty(mainStart, `${start}px`);
        node.style.removeProperty('transform');
      }
      node.style.setProperty(mainOther, 'auto');
      this.applyItemBox(node, index, [crossStart, crossOther]);
    }
  }

  /** Sizes the viewport, sizer and sticky parts. */
  protected applyFrameStyles(
    el: HTMLElement,
    total: number,
    viewport: number,
  ): void {
    const vertical = this.vertical;
    const sizer = el.querySelector<HTMLElement>('.sizer');
    if (vertical) {
      el.style.setProperty(
        'height',
        this.targetKind === 'element' ? `${this.height}px` : 'auto',
      );
      if (this.width) el.style.setProperty('width', `${this.width}px`);
    } else {
      el.style.setProperty('width', `${viewport}px`);
      el.style.setProperty('height', `${this.height}px`);
    }
    sizer?.style.setProperty(vertical ? 'height' : 'width', `${total}px`);
    const sticky = el.querySelector<HTMLElement>('.sticky');
    sticky?.style.setProperty('--war-vs-pad', `${this.padStart}px`);
    sticky?.style.setProperty('--war-vs-top', `${this.stickyOffsetTop}px`);
    el.querySelector<HTMLElement>('.stack[data-last]')?.style.setProperty(
      'transform',
      this.pushPx ? `translateY(${-this.pushPx}px)` : 'none',
    );
    el.querySelector<HTMLElement>('.stickybottom')?.style.setProperty(
      '--war-vs-bottom',
      `${this.stickyOffsetBottom}px`,
    );
    el.querySelector<HTMLElement>('.slot-header')?.style.setProperty(
      'block-size',
      `${this.headerSize}px`,
    );
    el.querySelector<HTMLElement>('.slot-footer')?.style.setProperty(
      'block-size',
      `${this.footerSize}px`,
    );
  }

  /** Keeps pinned items inside the viewport. */
  protected getPinnedStart(
    axis: VirtualScrollerAxis,
    index: number,
    start: number,
    scroll: number,
  ): number {
    const viewport = this.viewportSize;
    const count = this.totalItems;
      if (index < this.pinStart)
        start = Math.max(
          start,
          this.padStart + scroll + axis.offset(index) - axis.offset(0),
        );
      else if (this.pinEnd && index >= count - this.pinEnd)
        start = Math.min(
          start,
          this.padStart +
            scroll +
            viewport -
            (axis.offset(count) - axis.offset(index)),
        );
    return start;
  }

  /** Indent, main size and cross box of one mounted item. */
  protected applyItemBox(
    node: HTMLElement,
    index: number,
    cross: [string, string],
  ): void {
    const vertical = this.vertical;
    const lanes = this.laneCount;
    const laneSize = (this.crossExtent() - this.gap * (lanes - 1)) / lanes;
    const axis = this.axis!;
    const [crossStart, crossOther] = cross;
      if (this.tree)
        node.style.setProperty(
          'padding-inline-start',
          `${Math.max(0, Number(node.dataset.level ?? 1) - 1) * this.indentSize}px`,
        );
      if (!this.measureItems)
        node.style.setProperty(
          vertical ? 'height' : 'width',
          `${this.sizeOf(index)}px`,
        );
      const box = axis.crossOf
        ? axis.crossOf(index)
        : lanes > 1
          ? {
              start:
                (axis.lane?.(index) ?? index % lanes) * (laneSize + this.gap),
              size: laneSize,
            }
          : null;
      if (box) {
        node.style.setProperty(crossStart, `${box.start}px`);
        node.style.setProperty(crossOther, 'auto');
        node.style.setProperty(vertical ? 'width' : 'height', `${box.size}px`);
      }
  }

  protected slotFor(index: number, range: WarVirtualScrollerRange): unknown {
    if (!this.recycle) return this.keyOf(index);
    const pool = range.end - range.start + 1;
    const slot = index % pool;
    const previous = this.slots.get(slot);
    if (previous === undefined) this.created++;
    else if (previous !== index) {
      this.recycled++;
      this.send('itemrecycled', { index, from: previous });
    }
    this.slots.set(slot, index);
    if (this.recyclePoolSize > 0)
      for (const key of [...this.slots.keys()])
        if (typeof key === 'number' && key >= pool - 1 + this.recyclePoolSize)
          this.slots.delete(key);
    return slot;
  }

  protected defaultText(index: number): string {
    const item = this.itemAt(index);
    if (item === undefined || item === null) return `Item ${index + 1}`;
    return typeof item === 'object'
      ? JSON.stringify(item)
      : `${item as string}`;
  }
}
