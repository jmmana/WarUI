export interface PositionInput {
  /** Trigger box in viewport coordinates. */
  anchor: { top: number; bottom: number; left: number; right: number };
  panel: { width: number; height: number };
  viewport: { width: number; height: number };
  side: 'top' | 'bottom';
  align: 'start' | 'end';
  offset: number;
  rtl: boolean;
}

export interface Position {
  side: 'top' | 'bottom';
  /** Height the panel may use on that side. */
  available: number;
  /** Horizontal correction in pixels that keeps the panel on screen. */
  shift: number;
}

const margin = 8;

/** Flips to the other side when the preferred one lacks room, then shifts. */
export function position(input: PositionInput): Position {
  const { anchor, panel, viewport, offset } = input;
  const room = {
    bottom: viewport.height - anchor.bottom - offset - margin,
    top: anchor.top - offset - margin,
  };
  const other = input.side === 'top' ? 'bottom' : 'top';
  const side =
    panel.height <= room[input.side] || room[input.side] >= room[other]
      ? input.side
      : other;
  const fromLeft = (input.align === 'start') !== input.rtl;
  const left = fromLeft ? anchor.left : anchor.right - panel.width;
  const clamped = Math.max(
    margin,
    Math.min(left, viewport.width - panel.width - margin),
  );
  return {
    side,
    available: Math.max(0, Math.floor(room[side])),
    shift: Math.round(clamped - left),
  };
}
