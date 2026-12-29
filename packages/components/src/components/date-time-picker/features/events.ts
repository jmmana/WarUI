/**
 * The event catalogue of the date-time picker (`war-picker-*`) and its promise
 * methods. Loaded by its options, its events or one of its methods.
 */
import type { ReactiveController } from 'lit';
import { getDateTimePickerHost } from '../date-time-picker-host.js';
import { createEventController } from '../events/controller.js';
import * as module from './events.js';
import type { WarDateTimePicker } from '../war-date-time-picker.js';

export { openPopup, closePopup } from '../events/methods-popup.js';
export { applyClear, openDate, focusTarget } from '../events/methods.js';
export { resolveValidation } from '../events/validate.js';

/** Creates the event catalogue of one picker. */
export function createController(element: WarDateTimePicker): ReactiveController {
  const { ctx, controller } = createEventController(getDateTimePickerHost(element));
  element.catalogue = { events: module, ctx };
  return controller;
}
