import type { WarTooltip } from './war-tooltip.js';

/** Dispatches the boundary events used by individual and delegated triggers. */
function pointer(target: HTMLElement, entering: boolean): void {
  const ViewPointerEvent = target.ownerDocument.defaultView?.PointerEvent;
  if (!ViewPointerEvent) return;
  target.dispatchEvent(
    new ViewPointerEvent(entering ? 'pointerover' : 'pointerout', {
      pointerType: 'mouse',
      bubbles: true,
      composed: true,
    }),
  );
  target.dispatchEvent(
    new ViewPointerEvent(entering ? 'pointerenter' : 'pointerleave', {
      pointerType: 'mouse',
      composed: true,
    }),
  );
}

/** Interaction helpers that leave timings under the caller's control. */
export const tooltipTesting = {
  hover(target: HTMLElement): void {
    pointer(target, true);
  },
  leave(target: HTMLElement): void {
    pointer(target, false);
  },
  focus(target: HTMLElement): void {
    target.focus();
  },
  blur(target: HTMLElement): void {
    target.blur();
  },
  assertOpen(tooltip: WarTooltip, expected = true): void {
    if (tooltip.getState().open !== expected)
      throw new Error(`Expected tooltip to be ${expected ? 'open' : 'closed'}`);
  },
};
