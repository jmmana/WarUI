/** Moving, resizing and choosing by pointer and keyboard (loaded when editable). */
import { SchedulerDragController } from '../drag-controller.js';
import type { WarScheduler } from '../war-scheduler.js';

export { applyNudge } from '../drag-nudge.js';

/** Creates the pointer handling of one scheduler. */
export function createController(host: WarScheduler): SchedulerDragController {
  return new SchedulerDragController(host);
}
