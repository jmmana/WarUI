import type { WarDateTimePicker } from '../war-date-time-picker.js';

/**
 * The methods and state every framework reaches: a React ref, an Angular
 * `ViewChild`, a Vue template ref or the element itself.
 */
export type WarDateTimePickerHandle = Pick<
  WarDateTimePicker,
  | 'show' | 'hide' | 'close' | 'openPopup' | 'closePopup' | 'focusTarget' | 'focusPart' | 'clear'
  | 'applyClear' | 'setView' | 'navigateTo' | 'openDate' | 'validate' | 'resolveValidation'
  | 'getValue' | 'setValue' | 'isOpen' | 'getView'
>;

export interface WarDateTimePickerInstance {
  element: WarDateTimePicker;
  /** Closes the popup (`close`, reason `unmount`) and removes the element and its listeners. */
  destroy(): void;
}

/** Creates a picker in `target` for pages with no framework; import the element module first. */
export function createDateTimePicker(target: Element, options: Partial<WarDateTimePicker> = {}): WarDateTimePickerInstance {
  const element = target.ownerDocument.createElement('war-date-time-picker') as WarDateTimePicker;
  Object.assign(element, options);
  target.append(element);
  return { element, destroy: () => element.remove() };
}
