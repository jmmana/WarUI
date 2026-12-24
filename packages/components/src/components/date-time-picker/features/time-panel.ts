/** Column keyboard, clock and stepper of the time panel. Loaded when a time surface is shown. */
import type { ReactiveController } from 'lit';
import { registerWarDateTimePickerTimePanel } from '../time-panel-plugin.js';

/** Registers the time panel for the pickers on the page. */
export function createController(): ReactiveController {
  registerWarDateTimePickerTimePanel();
  return { hostConnected(): void {} };
}
