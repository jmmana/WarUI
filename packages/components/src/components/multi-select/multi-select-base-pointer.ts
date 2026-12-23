import { type MultiSelectPointerType } from './ms-pointer.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { pointerType } from './multi-select-pointer.js';
import { touchLifted, liftTag, dropLifted } from './multi-select-pointer.js';
import { rotate, isTap } from './multi-select-pointer.js';
import { handleDocPointerDown, handleDocPointerMove, endGesture } from './multi-select-pointer.js';
import { MultiSelectBasePersistence } from './multi-select-base-persistence.js';

export class MultiSelectBasePointer extends MultiSelectBasePersistence {
  /** Pointer type of the latest press: mouse, pen or touch (A13-F22). */
  get pointerType(): MultiSelectPointerType { return pointerType(getMultiSelectHost(this)); }

  /** Index of the tag currently lifted by a touch long-press, or -1 (A13-F13). */
  get touchLifted(): number { return touchLifted(getMultiSelectHost(this)); }

  /** Lifts a tag as the long-press would; also the entry for a Reorder mode button. */
  liftTag(index: number): boolean { return liftTag(getMultiSelectHost(this), index); }

  /** Drops the lifted tag at the chip nearest x, or restores the order. */
  dropLifted(x: number | undefined, commit = true): boolean { return dropLifted(getMultiSelectHost(this), x, commit); }

  /** Reports a rotation; selection and scroll stay unless preserveStateOnResize is off (A23-F17). */
  rotate(width: number, height: number): void { rotate(getMultiSelectHost(this), width, height); }

  /** Whether a touch movement still counts as a tap (A23-F18). */
  isTap(dx: number, dy: number): boolean { return isTap(getMultiSelectHost(this), dx, dy); }

  private readonly handleDocPointerDownEvent = (event: PointerEvent): void => handleDocPointerDown(getMultiSelectHost(this), event);

  private readonly handleDocPointerMoveEvent = (event: PointerEvent): void => handleDocPointerMove(getMultiSelectHost(this), event);

  private readonly handleDocPointerEndEvent = (): void => endGesture(getMultiSelectHost(this), false);

  private readonly handleDocPointerCancelEvent = (): void => endGesture(getMultiSelectHost(this), true);
}
