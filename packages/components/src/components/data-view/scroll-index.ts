/** What the scroll helpers need from a data view: row positions and the current scroll offset. */
export interface ScrollRows {
  visibleKeys(): readonly unknown[];
  getItemOffset(index: number): number;
  scrollTop: number;
}

/** Index of the row containing the current scroll position. */
export function firstVisibleIndex(host: ScrollRows): number {
  let low = 0;
  let high = Math.max(0, host.visibleKeys().length - 1);
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (host.getItemOffset(mid) <= host.scrollTop) low = mid;
    else high = mid - 1;
  }
  return low;
}
