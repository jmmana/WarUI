/** Minimum hit size, in CSS pixels, when touch targets are enlarged. */
export const TOUCH_TARGET_PX = 44;

/** Reflects the option as the `touch-targets` attribute that component CSS reads. */
export function applyTouchTargets(
  host: Element,
  on: boolean | null | undefined,
): void {
  host.toggleAttribute('touch-targets', Boolean(on));
}

/** Whether a measured box is smaller than the touch target minimum. */
export const belowTouchTarget = (rect: { width: number; height: number }) =>
  rect.width < TOUCH_TARGET_PX || rect.height < TOUCH_TARGET_PX;
