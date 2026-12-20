import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerRange } from './virtual-scroller-public-types.js';
import { handleEstimate, handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { getVertical, getView, handleCrossExtent } from './virtual-scroller-viewport-metrics.js';

type PlaceAxis = NonNullable<VirtualScrollerHost['axis']>;
type PlaceEdges = { mainStart: string; mainOther: string; crossStart: string; crossOther: string };
type PlaceContext = {
  vertical: boolean;
  rtl: boolean;
  logical: boolean;
  edges: PlaceEdges;
  lanes: number;
  laneSize: number;
  scroll: number;
  shift: number;
  lift: number;
  viewport: number;
};

/** Sets the container height and width for the current orientation. */
function applyContainerSize(host: VirtualScrollerHost, el: HTMLElement, vertical: boolean, viewport: number): void {
  if (vertical) {
    el.style.setProperty(
      'height',
      host.targetKind === 'element' ? `${host.height}px` : 'auto',
    );
    if (host.width) el.style.setProperty('width', `${host.width}px`);
  } else {
    el.style.setProperty('width', `${viewport}px`);
    el.style.setProperty('height', `${host.height}px`);
  }
}

/** Sets the sticky, stack, header and footer custom properties. */
function applyChromeOffsets(host: VirtualScrollerHost, el: HTMLElement): void {
  const sticky = el.querySelector<HTMLElement>('.sticky');
  sticky?.style.setProperty('--war-vs-pad', `${host.padStart}px`);
  sticky?.style.setProperty('--war-vs-top', `${host.stickyOffsetTop}px`);
  el.querySelector<HTMLElement>('.stack[data-last]')?.style.setProperty(
    'transform',
    host.pushPx ? `translateY(${-host.pushPx}px)` : 'none',
  );
  el.querySelector<HTMLElement>('.stickybottom')?.style.setProperty(
    '--war-vs-bottom',
    `${host.stickyOffsetBottom}px`,
  );
  el.querySelector<HTMLElement>('.slot-header')?.style.setProperty(
    'block-size',
    `${host.headerSize}px`,
  );
  el.querySelector<HTMLElement>('.slot-footer')?.style.setProperty(
    'block-size',
    `${host.footerSize}px`,
  );
}

/** Resolves the CSS edge names for the main and cross axes. */
function resolvePlaceEdges(logical: boolean, vertical: boolean, rtl: boolean): PlaceEdges {
  const side = (physical: string, logicalName: string): string =>
    logical ? logicalName : physical;
  const inlineStart = rtl ? 'right' : 'left';
  const inlineEnd = rtl ? 'left' : 'right';
  return vertical
    ? {
        mainStart: side('top', 'inset-block-start'),
        mainOther: side('bottom', 'inset-block-end'),
        crossStart: side(inlineStart, 'inset-inline-start'),
        crossOther: side(inlineEnd, 'inset-inline-end'),
      }
    : {
        mainStart: side(inlineStart, 'inset-inline-start'),
        mainOther: side(inlineEnd, 'inset-inline-end'),
        crossStart: side('top', 'inset-block-start'),
        crossOther: side('bottom', 'inset-block-end'),
      };
}

/** Computes the main-axis start of one item, honoring pins and snapping. */
function computeItemStart(host: VirtualScrollerHost, axis: PlaceAxis, index: number, ctx: PlaceContext): number {
  const count = host.totalItems;
  const { scroll, viewport } = ctx;
  let start = host.padStart + ctx.shift + ctx.lift + axis.offset(index);
  if (index < host.pinStart)
    start = Math.max(
      start,
      host.padStart + scroll + axis.offset(index) - axis.offset(0),
    );
  else if (host.pinEnd && index >= count - host.pinEnd)
    start = Math.min(
      start,
      host.padStart +
        scroll +
        viewport -
        (axis.offset(count) - axis.offset(index)),
    );
  if (host.pixelSnapping) {
    const ratio = getView(host).devicePixelRatio || 1;
    start = Math.round(start * ratio) / ratio;
  }
  return start;
}

/** Positions and sizes one rendered item node. */
function placeItemNode(host: VirtualScrollerHost, axis: PlaceAxis, node: HTMLElement, ctx: PlaceContext): void {
  const index = Number(node.dataset.index);
  const { vertical, rtl, logical, edges, lanes, laneSize } = ctx;
  const start = computeItemStart(host, axis, index, ctx);
  if (host.positioning === 'transform') {
    node.style.setProperty(edges.mainStart, '0px');
    node.style.setProperty(
      'transform',
      vertical
        ? `translateY(${start}px)`
        : `translateX(${rtl && !logical ? -start : start}px)`,
    );
  } else {
    node.style.setProperty(edges.mainStart, `${start}px`);
    node.style.removeProperty('transform');
  }
  if (host.tree)
    node.style.setProperty(
      'padding-inline-start',
      `${Math.max(0, Number(node.dataset.level ?? 1) - 1) * host.indentSize}px`,
    );
  node.style.setProperty(edges.mainOther, 'auto');
  if (!host.measureItems)
    node.style.setProperty(
      vertical ? 'height' : 'width',
      `${host.sizeOf(index)}px`,
    );
  const box = axis.crossOf
    ? axis.crossOf(index)
    : lanes > 1
      ? {
          start: (axis.lane?.(index) ?? index % lanes) * (laneSize + host.gap),
          size: laneSize,
        }
      : null;
  if (box) {
    node.style.setProperty(edges.crossStart, `${box.start}px`);
    node.style.setProperty(edges.crossOther, 'auto');
    node.style.setProperty(vertical ? 'width' : 'height', `${box.size}px`);
  }
}

/** Executes place for WarVirtualScroller. */
export function handlePlace(host: VirtualScrollerHost, el: HTMLElement): void {
  const axis = host.axis;
  if (!axis) return;
  if (host.renderMode === 'static') {
    el.style.setProperty('height', `${host.height}px`);
    return;
  }
  const viewport = host.viewportSize;
  const scroll = Math.max(0, host.scrollOffset - host.padStart);
  const sizer = el.querySelector<HTMLElement>('.sizer');
  host.style.setProperty('--war-vs-intrinsic', `${handleEstimate(host)}px`);
  const total = host.getTotalSize();
  const vertical = getVertical(host);
  applyContainerSize(host, el, vertical, viewport);
  sizer?.style.setProperty(vertical ? 'height' : 'width', `${total}px`);
  applyChromeOffsets(host, el);
  const lanes = host.laneCount;
  const logical = host.logicalPositioning;
  const ctx: PlaceContext = {
    vertical,
    rtl: host.rtl,
    logical,
    edges: resolvePlaceEdges(logical, vertical, host.rtl),
    lanes,
    laneSize: (handleCrossExtent(host) - host.gap * (lanes - 1)) / lanes,
    scroll,
    shift: scroll - axis.toLogical(scroll, viewport),
    lift: host.inverted && total < viewport ? viewport - total : 0,
    viewport,
  };
  for (const node of el.querySelectorAll<HTMLElement>('.item'))
    placeItemNode(host, axis, node, ctx);
}

/** Executes slotFor for WarVirtualScroller. */
export function handleSlotFor(host: VirtualScrollerHost, index: number, range: WarVirtualScrollerRange): unknown {
  if (!host.recycle) return handleKeyOf(host, index);
  const pool = range.end - range.start + 1;
  const slot = index % pool;
  const previous = host.slots.get(slot);
  if (previous === undefined) host.created++;
  else if (previous !== index) {
    host.recycled++;
    host.send('itemrecycled', { index, from: previous });
  }
  host.slots.set(slot, index);
  if (host.recyclePoolSize > 0)
    for (const key of [...host.slots.keys()])
      if (typeof key === 'number' && key >= pool - 1 + host.recyclePoolSize)
        host.slots.delete(key);
  return slot;
}

/** Executes defaultText for WarVirtualScroller. */
export function handleDefaultText(host: VirtualScrollerHost, index: number): string {
  const item = host.itemAt(index);
  if (item === undefined || item === null) return `Item ${index + 1}`;
  return typeof item === 'object'
    ? JSON.stringify(item)
    : `${item as string}`;
}

/** Executes pinned for WarVirtualScroller. */
export function handlePinned(host: VirtualScrollerHost, range: WarVirtualScrollerRange): number[] {
  const result: number[] = [];
  const outside = (i: number) =>
    i >= 0 && i < host.totalItems && (i < range.start || i >= range.end);
  if (
    host.pinFocusedItem !== false &&
    (host.focusModel === 'pinned' ||
      (host.focusModel === 'roving' && host.pinFocusedItem === true)) &&
    outside(host.focusIndex)
  )
    result.push(host.focusIndex);
  if (
    host.focusModel === 'activedescendant' &&
    host.keepActiveMounted &&
    outside(host.activeIndex)
  )
    result.push(host.activeIndex);
  for (let i = 0; i < host.pinStart; i++) if (outside(i)) result.push(i);
  if (host.pinEnd)
    for (
      let i = Math.max(0, host.totalItems - host.pinEnd);
      i < host.totalItems;
      i++
    )
      if (outside(i)) result.push(i);
  if (host.keepMounted)
    for (let i = 0; i < host.totalItems && result.length < 50; i++)
      if (outside(i) && !result.includes(i) && host.keepMounted(i))
        result.push(i);
  return result;
}

/** Executes columnSize for WarVirtualScroller. */
export function handleColumnSize(host: VirtualScrollerHost, column: number): number {
  const w = host.columnWidth;
  return Math.max(1, typeof w === 'function' ? w(column) : w);
}
