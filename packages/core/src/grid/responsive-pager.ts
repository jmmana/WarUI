export type PagerDisplayMode = 'full' | 'compact' | 'adaptive';

export interface PagerBreakpoints {
  /** Container widths below which parts are dropped. */
  readonly hideSizeSelector?: number;
  readonly hideInfo?: number;
  readonly compact?: number;
}

export interface PagerOptions {
  readonly displayMode?: PagerDisplayMode;
  readonly showInfo?: boolean;
  readonly infoTemplate?: string;
  readonly breakpoints?: PagerBreakpoints;
  /** Texts for localization. */
  readonly labels?: { readonly unknownTotal?: string };
}

export interface PagerLayout {
  /** Page buttons to draw: numbers, 'ellipsis', plus the 'prev' and 'next' buttons. */
  readonly items: readonly (number | 'prev' | 'next' | 'ellipsis')[];
  readonly showInfo: boolean;
  readonly showSizeSelector: boolean;
  readonly info: string;
}

const DEFAULTS = { hideSizeSelector: 640, hideInfo: 480, compact: 360 };

export function formatPagerInfo(
  template: string,
  page: number,
  pageCount: number | null,
  items: number | null,
  unknown = '?',
): string {
  return template
    .replace(/\{page\}/gu, String(page))
    .replace(/\{pages\}/gu, pageCount === null ? unknown : String(pageCount))
    .replace(/\{items\}/gu, items === null ? unknown : String(items));
}

/** Page buttons for a width. `slots` is how many numbered buttons fit. */
export function pageWindow(
  page: number,
  pageCount: number,
  slots: number,
): (number | 'ellipsis')[] {
  if (pageCount <= slots)
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  if (slots < 5) return [page];
  const out: (number | 'ellipsis')[] = [];
  const middle = slots - 4;
  let start = Math.max(
    2,
    Math.min(page - Math.floor(middle / 2), pageCount - middle),
  );
  const end = Math.min(pageCount - 1, start + middle - 1);
  start = Math.max(2, Math.min(start, end));
  out.push(1);
  if (start > 2) out.push('ellipsis');
  for (let p = start; p <= end; p++) out.push(p);
  if (end < pageCount - 1) out.push('ellipsis');
  out.push(pageCount);
  return out;
}

export function layoutPager(
  width: number,
  page: number,
  pageCount: number | null,
  items: number | null,
  options: PagerOptions = {},
): PagerLayout {
  const bp = { ...DEFAULTS, ...options.breakpoints };
  const mode = options.displayMode ?? 'adaptive';
  const compact =
    mode === 'compact' || (mode === 'adaptive' && width < bp.compact);
  const wantInfo = options.showInfo ?? true;
  const showInfo =
    wantInfo &&
    (mode === 'full' || (mode === 'adaptive' && width >= bp.hideInfo)) &&
    !compact;
  const showSizeSelector =
    mode === 'full' || (mode === 'adaptive' && width >= bp.hideSizeSelector);
  const buttonWidth = 36;
  const reserved =
    2 * buttonWidth + (showInfo ? 180 : 0) + (showSizeSelector ? 120 : 0);
  const slots = compact
    ? 1
    : Math.max(1, Math.floor((width - reserved) / buttonWidth));
  const known = pageCount ?? page;
  const numbers = pageWindow(page, known, slots);
  return {
    items: ['prev', ...(compact ? [page] : numbers), 'next'],
    showInfo,
    showSizeSelector,
    info: formatPagerInfo(
      options.infoTemplate ?? 'Page {page} of {pages} ({items} items)',
      page,
      pageCount,
      items,
      options.labels?.unknownTotal,
    ),
  };
}

/** Rough pixel width of a layout, for overflow checks. */
export function layoutWidth(layout: PagerLayout): number {
  return (
    layout.items.length * 36 +
    (layout.showInfo ? 180 : 0) +
    (layout.showSizeSelector ? 120 : 0)
  );
}
