/** Logical gesture model: pointer deltas and sides expressed in start/end terms. */
export type Dir = 'ltr' | 'rtl';

/** Pointer delta along the inline axis: positive grows toward inline-end. */
export const inlineDelta = (pointerDelta: number, dir: Dir): number =>
  pointerDelta * (dir === 'rtl' ? -1 : 1);

/** New column width after a drag: width + pointer delta x (rtl ? -1 : 1), floored at min. */
export const resizedWidth = (
  start: number,
  pointerDelta: number,
  dir: Dir,
  min = 0,
): number => Math.max(min, start + inlineDelta(pointerDelta, dir));

/** 'before' or 'after' in logical order from a pointer fraction across an item. */
export function dropPosition(fraction: number, dir: Dir): 'before' | 'after' {
  const logical = dir === 'rtl' ? 1 - fraction : fraction;
  return logical < 0.5 ? 'before' : 'after';
}

/** Physical side that holds a logical swipe action. */
export const swipeSide = (
  logical: 'start' | 'end',
  dir: Dir,
): 'left' | 'right' =>
  (logical === 'start') === (dir === 'ltr') ? 'left' : 'right';

/** Which logical action a horizontal swipe reveals: dragging toward inline-start reveals the end action. */
export const swipeReveals = (
  pointerDelta: number,
  dir: Dir,
): 'start' | 'end' => (inlineDelta(pointerDelta, dir) > 0 ? 'start' : 'end');

/** Keyboard resize: ArrowRight grows in LTR, ArrowLeft grows in RTL. */
export const keyResizeDelta = (key: string, step: number, dir: Dir): number =>
  key === 'ArrowRight'
    ? inlineDelta(step, dir)
    : key === 'ArrowLeft'
      ? inlineDelta(-step, dir)
      : 0;
