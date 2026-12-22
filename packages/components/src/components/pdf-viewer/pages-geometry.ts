/** Questions about where the pages are. */
import type { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import { getRotatedSize, type PageSize } from './pdf-viewer-zoom.js';

/** The size a fit uses: no page read so far overflows the viewport. */
export function getFitSize(
  sizes: Iterable<PageSize>,
  rotation: number,
): PageSize {
  let width = 0;
  let height = 0;
  for (const size of sizes) {
    const turned = getRotatedSize(size, rotation);
    width = Math.max(width, turned.width);
    height = Math.max(height, turned.height);
  }
  return { width, height };
}

/** How far into a page the reader is, from 0 to 1. */
export function getReadingOffset(
  axis: VirtualAxis,
  viewport: HTMLElement,
  page: number,
): number {
  const top = axis.offset(page - 1);
  const size = axis.offset(page) - top;
  const scrolled =
    axis.toLogical(viewport.scrollTop, viewport.clientHeight) - top;
  return size ? Math.min(1, Math.max(0, scrolled / size)) : 0;
}

/** The page crossing the upper third of the viewport. */
export function getPageAtScroll(
  axis: VirtualAxis,
  viewport: HTMLElement,
  count: number,
): number {
  const { scrollTop, clientHeight, scrollHeight } = viewport;
  if (scrollTop > 0 && scrollTop >= scrollHeight - clientHeight - 2)
    return count;
  const line = axis.toLogical(scrollTop, clientHeight) + clientHeight / 3;
  let low = 0;
  let high = count - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (axis.offset(middle) <= line) low = middle;
    else high = middle - 1;
  }
  return low + 1;
}
