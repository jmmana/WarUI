import type { WarElement } from '../../base/war-element.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import type { DateTimePickerHostState } from './date-time-picker-host-state.js';
import type { DateTimePickerHostGetters } from './date-time-picker-host-getters.js';
import type { DateTimePickerHostMethods } from './date-time-picker-host-methods.js';
import type { DateTimePickerHostActions } from './date-time-picker-host-actions.js';

/** Private members of WarDateTimePicker that the split files use. */
export interface DateTimePickerInternals extends DateTimePickerHostState, DateTimePickerHostGetters, DateTimePickerHostMethods, DateTimePickerHostActions {}

/** WarDateTimePicker as the split files see it: its public members plus DateTimePickerInternals. */
export type DateTimePickerHost = Pick<WarDateTimePicker, keyof WarDateTimePicker> & DateTimePickerInternals;

/** Gives the split files typed access to the element's private members. */
export function getDateTimePickerHost(element: WarElement): DateTimePickerHost {
  return element as unknown as DateTimePickerHost;
}
