/** Stylus button mapping and double tap detection. */
/** What a stylus button or a double tap does. */
export type WarSignaturePadStylusAction =
  'erase' | 'undo' | 'redo' | 'clear' | 'none';

export interface WarSignaturePadStylusButtons {
  /** The side (barrel) button; button 2. */
  barrel: WarSignaturePadStylusAction;
  /** The eraser end of the pen; button 5. */
  eraser: WarSignaturePadStylusAction;
  /** Two quick taps of the pen in nearly the same place. */
  double: WarSignaturePadStylusAction;
}

export const defaultStylusButtons: WarSignaturePadStylusButtons = {
  barrel: 'erase',
  eraser: 'erase',
  double: 'none',
};

/** Which mapped slot a pointer button belongs to, if any. */
export function stylusSlot(button: number): 'barrel' | 'eraser' | null {
  return button === 2 ? 'barrel' : button === 5 ? 'eraser' : null;
}

/** Two taps count as a double tap when close in time and place. */
export function isDoubleTap(
  last: { x: number; y: number; at: number } | null,
  now: { x: number; y: number; at: number },
  windowMs = 350,
  distance = 24,
): boolean {
  return (
    last !== null &&
    now.at - last.at <= windowMs &&
    Math.hypot(now.x - last.x, now.y - last.y) <= distance
  );
}
