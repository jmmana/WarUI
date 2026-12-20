import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { type MultiSelectGesture, type MultiSelectPointerType } from './ms-pointer.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { pointerType } from './multi-select-pointer.js';
import { touchLifted, liftTag, dropLifted, touchMove, touchEnd } from './multi-select-pointer.js';
import { rotate, isTap } from './multi-select-pointer.js';
import { onDocPointerDown, onDocPointerMove, autoScrollLoop, autoScrollStep, endGesture, pointerAllowed } from './multi-select-pointer.js';
import { onOptionPointerDown, onOptionPointerMove, onOptionClick } from './multi-select-pointer.js';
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

  private touchMove(e: PointerEvent): void { touchMove(getMultiSelectHost(this), e); }

  private touchEnd(commit: boolean): void { touchEnd(getMultiSelectHost(this), commit); }

  /** Reports a rotation; selection and scroll stay unless preserveStateOnResize is off (A23-F17). */
  rotate(width: number, height: number): void { rotate(getMultiSelectHost(this), width, height); }

  /** Whether a touch movement still counts as a tap (A23-F18). */
  isTap(dx: number, dy: number): boolean { return isTap(getMultiSelectHost(this), dx, dy); }

  private readonly onDocPointerDown = (event: PointerEvent): void => onDocPointerDown(getMultiSelectHost(this), event);

  private readonly onDocPointerMove = (event: PointerEvent): void => onDocPointerMove(getMultiSelectHost(this), event);

  private autoScrollLoop(): void { autoScrollLoop(getMultiSelectHost(this)); }

  /** One frame of the drag auto-scroll (A13-F07). */
  private autoScrollStep(): void { autoScrollStep(getMultiSelectHost(this)); }

  private readonly onDocPointerEnd = (): void => this.endGesture(false);

  private readonly onDocPointerCancel = (): void => this.endGesture(true);

  /** Ends every pointer gesture; a cancel restores the selection a drag started from (A13-F23). */
  private endGesture(cancelled: boolean): void { endGesture(getMultiSelectHost(this), cancelled); }

  private pointerAllowed(option: OptionItem<unknown>, gesture: MultiSelectGesture, selecting: boolean, range?: readonly number[],): boolean { return pointerAllowed(getMultiSelectHost(this), option, gesture, selecting, range); }

  private onOptionPointerDown(event: PointerEvent, option: OptionItem<unknown>,): void { onOptionPointerDown(getMultiSelectHost(this), event, option); }

  private onOptionPointerMove(event: PointerEvent, option: OptionItem<unknown>,): void { onOptionPointerMove(getMultiSelectHost(this), event, option); }

  private onOptionClick(event: MouseEvent, option: OptionItem<unknown>): void { onOptionClick(getMultiSelectHost(this), event, option); }
}
