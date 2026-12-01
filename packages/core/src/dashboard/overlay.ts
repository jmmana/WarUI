/**
 * Grid guide overlay for WarDashboardLayout (DASH-A01-F07, issue #263).
 *
 * Framework-free and DOM-free. `resolveGridOverlay` turns already resolved
 * column widths into a descriptor: a plain attribute/style record for one
 * absolutely positioned element that draws the column tracks, optional row
 * lines and the gutters with CSS gradients. No DOM node is created per column,
 * so 48+ columns cost the same as 12.
 *
 * The overlay never resolves a layout: it only consumes widths. Toggling it
 * therefore cannot trigger layout resolution.
 *
 * Accessibility: the element is `aria-hidden`, has `pointer-events: none` and
 * is hidden under `forced-colors` unless `showInForcedColors` is set.
 */

export interface GridOverlayConfig {
  /** Overlay colour. Default: a translucent blue. */
  color?: string;
  /** Draw a line at the top and the bottom of every row. Default: true. */
  showRowLines?: boolean;
  /** Keep the overlay visible under forced-colors. Default: false. */
  showInForcedColors?: boolean;
}

export interface GridOverlayOptions {
  /** The overlay is only produced when true. Default: false. */
  showGrid?: boolean;
  gridOverlay?: GridOverlayConfig;
  /** Resolved pixel width of every column track. */
  columnWidths: readonly number[];
  /** Gutter in pixels. Default: 0. */
  gap?: number;
  /** Container padding in pixels. Default: 0. */
  padding?: number;
  /** Row height in pixels. */
  rowHeight: number;
  /** Height of the rows area occupied by items, padding excluded. Default: 0. */
  contentHeight?: number;
}

export interface GridOverlay {
  attributes: { 'aria-hidden': 'true' };
  /** CSS property to value. Apply with `style.setProperty`. */
  style: Record<string, string>;
  width: number;
  /** Content height plus one empty row, plus padding. */
  height: number;
  /** Rows occupied by content (the extra empty row is not counted). */
  rows: number;
  /** Left and right edge of every column track, in container pixels. */
  trackEdges: { start: number; end: number }[];
  forcedColors: 'hidden' | 'visible';
}

export const DEFAULT_OVERLAY_COLOR = 'rgba(37, 99, 235, 0.18)';

const UNSAFE_COLOR = /[;{}<>]|url\(|expression\(/i;

function num(value: number): string {
  return String(Number(value.toFixed(3)));
}

function nonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite number >= 0.`);
  }
}

/** Returns the overlay descriptor, or null when `showGrid` is not true. */
export function resolveGridOverlay(
  options: GridOverlayOptions,
): GridOverlay | null {
  if (options.showGrid !== true) return null;

  const { columnWidths, rowHeight } = options;
  const gap = options.gap ?? 0;
  const padding = options.padding ?? 0;
  const contentHeight = options.contentHeight ?? 0;
  const config = options.gridOverlay ?? {};
  const color = config.color ?? DEFAULT_OVERLAY_COLOR;
  const showRowLines = config.showRowLines ?? true;

  if (columnWidths.length === 0) {
    throw new RangeError('columnWidths needs at least one column.');
  }
  columnWidths.forEach((w, i) => nonNegative(w, `columnWidths[${i}]`));
  if (!Number.isFinite(rowHeight) || rowHeight <= 0) {
    throw new RangeError('rowHeight must be a finite number > 0.');
  }
  nonNegative(gap, 'gap');
  nonNegative(padding, 'padding');
  nonNegative(contentHeight, 'contentHeight');
  if (UNSAFE_COLOR.test(color)) {
    throw new RangeError('gridOverlay.color is not a plain CSS colour.');
  }

  const trackEdges: { start: number; end: number }[] = [];
  let cursor = padding;
  for (const w of columnWidths) {
    trackEdges.push({ start: cursor, end: cursor + w });
    cursor += w + gap;
  }
  const width = cursor - gap + padding;

  const rows =
    contentHeight <= 0
      ? 0
      : Math.ceil((contentHeight + gap) / (rowHeight + gap) - 1e-6);
  const area = (rows + 1) * rowHeight + rows * gap;
  const height = area + 2 * padding;

  const stops = ['transparent 0px'];
  for (const edge of trackEdges) {
    stops.push(
      `transparent ${num(edge.start)}px`,
      `${color} ${num(edge.start)}px`,
      `${color} ${num(edge.end)}px`,
      `transparent ${num(edge.end)}px`,
    );
  }
  stops.push(`transparent ${num(width)}px`);
  const layers = [`linear-gradient(to right, ${stops.join(', ')})`];
  const sizes = ['100% 100%'];
  const positions = ['0px 0px'];

  if (showRowLines) {
    const line = Math.min(1, rowHeight / 2);
    const period = rowHeight + gap;
    layers.push(
      `repeating-linear-gradient(to bottom, ${color} 0px, ${color} ${num(line)}px, transparent ${num(line)}px, transparent ${num(rowHeight - line)}px, ${color} ${num(rowHeight - line)}px, ${color} ${num(rowHeight)}px, transparent ${num(rowHeight)}px, transparent ${num(period)}px)`,
    );
    sizes.push(`100% ${num(area)}px`);
    positions.push(`0px ${num(padding)}px`);
  }

  return {
    attributes: { 'aria-hidden': 'true' },
    style: {
      position: 'absolute',
      top: '0px',
      left: '0px',
      width: `${num(width)}px`,
      height: `${num(height)}px`,
      'pointer-events': 'none',
      'z-index': '0',
      'background-image': layers.join(', '),
      'background-repeat': layers.map(() => 'no-repeat').join(', '),
      'background-size': sizes.join(', '),
      'background-position': positions.join(', '),
    },
    width,
    height,
    rows,
    trackEdges,
    forcedColors: config.showInForcedColors === true ? 'visible' : 'hidden',
  };
}

/**
 * CSS that hides the overlay under forced-colors unless it was explicitly
 * enabled. Returns an empty string when the overlay stays visible.
 */
export function forcedColorsCss(
  selector: string,
  overlay: Pick<GridOverlay, 'forcedColors'>,
): string {
  if (overlay.forcedColors === 'visible') return '';
  return `@media (forced-colors: active) { ${selector} { display: none; } }`;
}