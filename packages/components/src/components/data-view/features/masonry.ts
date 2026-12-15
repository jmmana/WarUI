/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument */
// Masonry layout packing. Moved verbatim from the core; `this` is the data view.
type H = any;

export function packMasonry(this: H): void {
  const host = this.stripEl();
  if (!host || this.layout !== 'masonry') return;
  const rows: HTMLElement[] = [
    ...host.querySelectorAll(':scope > [role="row"]'),
  ];
  const count = Math.max(1, Math.trunc(Number(this.gridColumns)) || 1);
  const toPx = (length: string): number => {
    const match = /^([\d.]+)(px|rem|em)?/.exec(length);
    const amount = Number(match?.[1] ?? 0);
    return match?.[2] === 'rem' || match?.[2] === 'em' ? amount * 16 : amount;
  };
  const gap = toPx(this.resolveGap(this.rowGap ?? this.gap));
  const columnGap = toPx(this.resolveGap(this.columnGap ?? this.gap));
  const width = host.clientWidth;
  const columnWidth = (width - columnGap * (count - 1)) / count;
  const heights = new Array<number>(count).fill(0);
  this.masonryObserver ??=
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => this.scheduleMasonry());
  this.masonryObserver?.disconnect();
  rows.forEach((row, index) => {
    row.style.setProperty('width', `${columnWidth}px`);
    const column =
      this.masonryOrder === 'sequential'
        ? index % count
        : heights.indexOf(Math.min(...heights));
    row.style.setProperty(
      'transform',
      `translate(${(this.isRtl() ? -1 : 1) * column * (columnWidth + columnGap)}px, ${heights[column]}px)`,
    );
    heights[column] = heights[column]! + row.offsetHeight + gap;
    this.masonryObserver?.observe(row);
  });
  host.style.setProperty('height', `${Math.max(0, ...heights) - gap}px`);
  this.onLayoutComplete?.({ columns: count, heights });
}
