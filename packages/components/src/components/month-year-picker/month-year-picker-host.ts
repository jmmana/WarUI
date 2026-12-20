import type { WarElement } from '../../base/war-element.js';
import type { WarMonthYearPicker } from './war-month-year-picker.js';
import type { MonthYearPickerHostState } from './month-year-picker-host-state.js';
import type { MonthYearPickerHostMethods } from './month-year-picker-host-methods.js';

/** Private members of WarMonthYearPicker that the split files use. */
export interface MonthYearPickerInternals extends MonthYearPickerHostState, MonthYearPickerHostMethods {}

/** WarMonthYearPicker as the split files see it: its public members plus MonthYearPickerInternals. */
export type MonthYearPickerHost = Pick<WarMonthYearPicker, keyof WarMonthYearPicker> & MonthYearPickerInternals;

/** Gives the split files typed access to the element's private members. */
export function getMonthYearPickerHost(element: WarElement): MonthYearPickerHost {
  return element as unknown as MonthYearPickerHost;
}

/** Gives the split files the element as the full WarMonthYearPicker type. */
export function getMonthYearPickerElement(element: WarElement): WarMonthYearPicker {
  return element as unknown as WarMonthYearPicker;
}
