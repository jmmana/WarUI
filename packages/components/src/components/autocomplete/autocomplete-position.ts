/** Pure popup positioning: placement, flip, cross-axis shift and fit-to-space. */

export interface AutoCompleteRect {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export type AutoCompletePlacement =
  'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

export interface AutoCompletePositionInput {
  anchor: AutoCompleteRect;
  /** Natural size of the popup (height before any cap). */
  popup: { width: number; height: number };
  boundary: AutoCompleteRect;
  placement?: AutoCompletePlacement;
  flip?: boolean;
  /** Minimum room below/above that makes a side acceptable; default 0. */
  minSpace?: number;
  shift?: boolean;
  padding?: number;
  gap?: number;
  /** Cap on the popup height (the configured maximum). */
  maxHeight?: number;
  fitToAvailableSpace?: boolean;
  minHeight?: number;
  rtl?: boolean;
}

export interface AutoCompletePosition {
  placement: AutoCompletePlacement;
  flipped: boolean;
  shifted: boolean;
  /** Cross-axis correction in pixels (positive moves toward the end edge). */
  shiftX: number;
  /** Height the popup may use. */
  maxHeight: number;
}

/** Mirrors `-start` / `-end` for right-to-left contexts. */
export function autoCompleteMirror(
  placement: AutoCompletePlacement,
  rtl: boolean,
): AutoCompletePlacement {
  if (!rtl) return placement;
  return placement.endsWith('-start')
    ? (placement.replace('-start', '-end') as AutoCompletePlacement)
    : (placement.replace('-end', '-start') as AutoCompletePlacement);
}

/** Computes how far to shift the popup to stay inside the boundary. */
function getHorizontalShift(
  input: AutoCompletePositionInput,
  align: 'start' | 'end',
  pad: number,
): number {
  let shiftX = 0;
  const left =
    align === 'start'
      ? input.anchor.left
      : input.anchor.right - input.popup.width;
  const right = left + input.popup.width;
  if (left < input.boundary.left + pad)
    shiftX = input.boundary.left + pad - left;
  else if (right > input.boundary.right - pad)
    shiftX = input.boundary.right - pad - right;
  return shiftX;
}

/** Returns auto complete position for the autocomplete. */
export function getAutoCompletePosition(
  input: AutoCompletePositionInput,
): AutoCompletePosition {
  const pad = input.padding ?? 0;
  const gap = input.gap ?? 4;
  const cap = input.maxHeight ?? Number.POSITIVE_INFINITY;
  const preferred = autoCompleteMirror(
    input.placement ?? 'bottom-start',
    input.rtl ?? false,
  );
  const spaceBelow = input.boundary.bottom - pad - input.anchor.bottom - gap;
  const spaceAbove = input.anchor.top - input.boundary.top - pad - gap;
  const wantsTop = preferred.startsWith('top');
  const need = Math.min(input.popup.height, cap, Number.MAX_SAFE_INTEGER);
  const fits = (space: number): boolean =>
    space >= Math.max(need, input.minSpace ?? 0);
  let side: 'top' | 'bottom' = wantsTop ? 'top' : 'bottom';
  const spaceOf = (s: 'top' | 'bottom'): number =>
    s === 'top' ? spaceAbove : spaceBelow;
  if (input.flip !== false && !fits(spaceOf(side))) {
    const other = side === 'top' ? 'bottom' : 'top';
    if (spaceOf(other) > spaceOf(side)) side = other;
  }
  const flipped = side !== (wantsTop ? 'top' : 'bottom');
  const align = preferred.endsWith('-end') ? 'end' : 'start';
  const shiftX = input.shift !== false ? getHorizontalShift(input, align, pad) : 0;
  const shifted = shiftX !== 0;
  let maxHeight = cap;
  if (input.fitToAvailableSpace) {
    maxHeight = Math.max(input.minHeight ?? 0, Math.min(cap, spaceOf(side)));
  }
  return {
    placement: `${side}-${align}` as AutoCompletePlacement,
    flipped,
    shifted,
    shiftX,
    maxHeight,
  };
}

// Names published in 2.0.0.
export { getAutoCompletePosition as autoCompletePosition };
