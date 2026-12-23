/** Zoom steps, the scale list and fit to the project (loaded on first use). */
import { createZoomController } from '../gantt-zoom.js';

export { applyFit, applyPendingLevel, applyScale } from '../gantt-zoom.js';

/** Keeps the middle date in place after each new scale. */
export const createController = createZoomController;
