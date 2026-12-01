import {
  isValidLength,
  parseLengthPx,
  type LengthEnv,
} from './length.js';

export const DEFAULT_MAX_HEIGHT = '60vh';

export interface HeightOptions {
  /** Numeric CSS length (px, rem, vh...). Invalid values use the default. */
  maxHeight?: string;
  /** Optional extra cap for the list region only. */
  listMaxHeight?: string;
  /** Measured height of one result row in pixels. */
  rowHeight: number;
  /** Measured height of header + input + footer + frame in pixels. */
  chromeHeight: number;
}

export interface ResolvedHeight {
  /** Maximum palette height in pixels. */
  paletteMaxHeight: number;
  /** Maximum list height in pixels. Never below one row. */
  listMaxHeight: number;
}

function px(value: string | undefined, env: LengthEnv): number | undefined {
  if (!isValidLength(value)) return undefined;
  const result = parseLengthPx(value, env);
  return result !== undefined && result >= 0 ? result : undefined;
}

function size(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/**
 * Splits the available height between the fixed regions and the list.
 * Pass the visual viewport in `env` so the result tracks the mobile keyboard.
 * If maxHeight cannot fit the fixed regions, the list keeps one row.
 */
export function resolveHeight(
  options: HeightOptions,
  env: LengthEnv,
): ResolvedHeight {
  const row = size(options.rowHeight);
  const chrome = size(options.chromeHeight);
  const requested =
    px(options.maxHeight, env) ??
    parseLengthPx(DEFAULT_MAX_HEIGHT, env) ??
    env.viewportHeight;
  const paletteMaxHeight = Math.min(requested, env.viewportHeight);
  let listMaxHeight = Math.max(row, paletteMaxHeight - chrome);
  const explicit = px(options.listMaxHeight, env);
  if (explicit !== undefined) {
    listMaxHeight = Math.max(row, Math.min(listMaxHeight, explicit));
  }
  return { paletteMaxHeight, listMaxHeight };
}

/**
 * Inline styles for the palette and its list. Header, input and footer are
 * not given any overflow, so only the list scrolls. There is no fixed height,
 * so a short list shrinks the palette to its content.
 */
export function heightStyles(
  resolved: ResolvedHeight,
  rowHeight: number,
): { palette: Record<string, string>; list: Record<string, string> } {
  return {
    palette: {
      display: 'flex',
      flexDirection: 'column',
      maxBlockSize: `${resolved.paletteMaxHeight}px`,
    },
    list: {
      flex: '0 1 auto',
      overflow: 'auto',
      overscrollBehavior: 'contain',
      scrollBehavior: 'auto',
      minBlockSize: `${size(rowHeight)}px`,
      maxBlockSize: `${resolved.listMaxHeight}px`,
    },
  };
}

interface Span {
  top: number;
  height: number;
}

/** Returns the scrollTop that makes `item` fully visible inside `view`. */
export function revealScrollTop(
  view: Span,
  item: Span,
  scrollTop: number,
): number {
  const above = view.top - item.top;
  if (above > 0) return scrollTop - above;
  const below = item.top + item.height - (view.top + view.height);
  if (below > 0) {
    return item.height > view.height
      ? scrollTop + (item.top - view.top)
      : scrollTop + below;
  }
  return scrollTop;
}

/**
 * Scrolls the list so the active item is fully visible. The jump is instant,
 * which also satisfies the reduced-motion preference.
 */
export function scrollItemIntoView(
  list: HTMLElement,
  item: HTMLElement,
  scrollActiveIntoView = true,
): void {
  if (!scrollActiveIntoView) return;
  list.scrollTop = Math.max(
    0,
    revealScrollTop(
      list.getBoundingClientRect(),
      item.getBoundingClientRect(),
      list.scrollTop,
    ),
  );
}