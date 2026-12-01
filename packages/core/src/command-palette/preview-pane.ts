/**
 * Resizable and responsive preview pane rules (COMM-A02-F16, issue #253).
 *
 * Framework-free and DOM-free. Sizes are percentages (0-100) of the
 * container along the split axis and always describe the PREVIEW pane. The
 * list pane gets the remainder, so keeping the preview between `min` and
 * `100 - min` keeps both panes at or above `previewMinSize`.
 */

export type PreviewPosition = 'end' | 'bottom' | 'auto';
export type ResolvedPreviewPosition = 'end' | 'bottom';

/** Default `previewMinSize`, in percent of the container. */
export const DEFAULT_PREVIEW_MIN_SIZE = 20;
/** Default `previewCollapseBelow`, in pixels of container width. */
export const DEFAULT_PREVIEW_COLLAPSE_BELOW = 480;
/** With `previewPosition="auto"`, containers narrower than this (px) put the preview at the bottom. */
export const DEFAULT_PREVIEW_AUTO_BOTTOM_BELOW = 768;
/** Keyboard step, in percent. */
export const PREVIEW_KEY_STEP = 5;

export interface PreviewResizeOptions {
  /** Minimum size of each pane, in percent. A value above 50 is treated as 50. */
  minSize?: number;
  /** Where the preview sits. Default: 'end'. */
  position?: ResolvedPreviewPosition;
  /** The container direction is right-to-left. Only matters for position 'end'. */
  rtl?: boolean;
}

/** Allowed range of the preview size. */
export function previewBounds(minSize: number = DEFAULT_PREVIEW_MIN_SIZE): {
  min: number;
  max: number;
} {
  const min = Number.isFinite(minSize)
    ? Math.min(Math.max(minSize, 0), 50)
    : DEFAULT_PREVIEW_MIN_SIZE;
  return { min, max: 100 - min };
}

/** Clamps a preview size so neither pane goes below the minimum. A non-finite size becomes 50. */
export function clampPreviewSize(
  size: number,
  minSize: number = DEFAULT_PREVIEW_MIN_SIZE,
): number {
  const { min, max } = previewBounds(minSize);
  if (!Number.isFinite(size)) return 50;
  return Math.min(Math.max(size, min), max);
}

/**
 * Returns the new preview size for a key pressed on the splitter, or
 * undefined when the key is not a resize key (so the caller leaves it alone).
 * Arrow keys move the splitter visually by 5%; Home jumps to the minimum
 * preview size and End to the maximum.
 */
export function resizePreviewByKey(
  size: number,
  key: string,
  options: PreviewResizeOptions = {},
): number | undefined {
  const { minSize, position = 'end', rtl = false } = options;
  const { min, max } = previewBounds(minSize);
  const grow =
    position === 'bottom' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  const shrink =
    position === 'bottom' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const current = clampPreviewSize(size, minSize);
  switch (key) {
    case grow:
      return clampPreviewSize(current + PREVIEW_KEY_STEP, minSize);
    case shrink:
      return clampPreviewSize(current - PREVIEW_KEY_STEP, minSize);
    case 'Home':
      return min;
    case 'End':
      return max;
    default:
      return undefined;
  }
}

/**
 * Converts a pointer coordinate into a preview size. `start` and `length` are
 * the container's current start edge and length on the split axis, so a
 * container that is resized mid-drag is handled by calling this on every move.
 * Returns undefined when the container has no length.
 */
export function sizeFromPointer(
  pointer: number,
  start: number,
  length: number,
  options: PreviewResizeOptions = {},
): number | undefined {
  if (!(length > 0) || !Number.isFinite(pointer)) return undefined;
  const { minSize, position = 'end', rtl = false } = options;
  const ratio = (pointer - start) / length;
  const size = position === 'end' && rtl ? ratio * 100 : (1 - ratio) * 100;
  return clampPreviewSize(size, minSize);
}

/** Resolves 'auto' to 'bottom' in a narrow container and to 'end' otherwise. */
export function resolvePreviewPosition(
  position: PreviewPosition,
  containerWidth: number,
  autoBottomBelow: number = DEFAULT_PREVIEW_AUTO_BOTTOM_BELOW,
): ResolvedPreviewPosition {
  if (position !== 'auto') return position;
  return containerWidth < autoBottomBelow ? 'bottom' : 'end';
}

/** True when the container is narrower than `previewCollapseBelow`. A value of 0 or less disables auto-collapse. */
export function isPreviewCollapsedByWidth(
  containerWidth: number,
  collapseBelow: number = DEFAULT_PREVIEW_COLLAPSE_BELOW,
): boolean {
  return collapseBelow > 0 && containerWidth < collapseBelow;
}

/**
 * Collapsed state: the controlled `previewCollapsed` prop always wins, then
 * the user's toggle, then the automatic width rule. The caller clears the
 * user toggle when the container crosses the breakpoint.
 */
export function resolvePreviewCollapsed(
  controlled: boolean | undefined,
  userOverride: boolean | undefined,
  autoCollapsed: boolean,
): boolean {
  return controlled ?? userOverride ?? autoCollapsed;
}

/** Attributes for the splitter element (WAI-ARIA window splitter). */
export function previewSeparatorAttributes(
  size: number,
  options: PreviewResizeOptions & { label: string },
): Record<string, string> {
  const { min, max } = previewBounds(options.minSize);
  return {
    role: 'separator',
    tabindex: '0',
    'aria-orientation': options.position === 'bottom' ? 'horizontal' : 'vertical',
    'aria-valuenow': String(Math.round(clampPreviewSize(size, options.minSize))),
    'aria-valuemin': String(Math.round(min)),
    'aria-valuemax': String(Math.round(max)),
    'aria-label': options.label,
  };
}