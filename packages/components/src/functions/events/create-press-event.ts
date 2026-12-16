import type { WarButtonPressEvent } from '../../components/button/button-press.js';

/** Creates a cancelable press event for the press callbacks and events. */
export function createPressEvent(
  pointerType: WarButtonPressEvent['pointerType'],
  nativeEvent: Event | undefined,
): WarButtonPressEvent {
  let isPrevented = false;
  return {
    pointerType,
    nativeEvent,
    get defaultPrevented() {
      return isPrevented;
    },
    preventDefault() {
      isPrevented = true;
    },
  };
}
