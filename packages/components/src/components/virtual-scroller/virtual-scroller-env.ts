/**
 * Server rendering helper for the virtual scroller (A12).
 * Pure string work: it touches no window, document or ResizeObserver.
 */

export interface WarVirtualScrollerSsrOptions {
  count: number;
  itemSize: number;
  /** Rows to render, as a half-open range. */
  initialRange?: [number, number];
  initialScrollIndex?: number;
  ssrViewportHeight?: number;
  overscan?: number;
  renderItem?: (index: number) => string;
  label?: string;
}

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/gu, (c) => `&#${c.charCodeAt(0)};`);

/** The rows the server draws, from an explicit range or a scroll index. */
export function virtualScrollerSsrRange(
  options: WarVirtualScrollerSsrOptions,
): [number, number] {
  const { count, itemSize } = options;
  if (options.initialRange) {
    const start = Math.max(0, Math.min(count, options.initialRange[0]));
    return [start, Math.max(start, Math.min(count, options.initialRange[1]))];
  }
  const first = Math.max(
    0,
    Math.min(Math.max(0, count - 1), options.initialScrollIndex ?? 0),
  );
  const rows = Math.ceil(
    (options.ssrViewportHeight ?? 0) / Math.max(1, itemSize),
  );
  const extra = options.overscan ?? 0;
  return [Math.max(0, first - extra), Math.min(count, first + rows + extra)];
}

/**
 * Markup for the first paint. The spacers are `svg` elements sized by their
 * `height` attribute, so the output needs no inline style.
 */
export function renderVirtualScrollerSsr(
  options: WarVirtualScrollerSsrOptions,
): string {
  const { count, itemSize } = options;
  const [start, end] = virtualScrollerSsrRange(options);
  const spacer = (rows: number, where: string): string =>
    `<svg class="spacer" data-spacer="${where}" width="1" height="${rows * itemSize}" aria-hidden="true" focusable="false"></svg>`;
  let rows = '';
  for (let i = start; i < end; i++)
    rows += `<div class="item" role="listitem" data-index="${i}" aria-setsize="${count}" aria-posinset="${i + 1}">${options.renderItem ? options.renderItem(i) : `Item ${i + 1}`}</div>`;
  return `<div class="viewport" role="list" tabindex="0" aria-label="${escapeHtml(options.label ?? 'List')}" data-ssr data-initial-range="${start},${end}">${spacer(start, 'before')}${rows}${spacer(count - end, 'after')}</div>`;
}
