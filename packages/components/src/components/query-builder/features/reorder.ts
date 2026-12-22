/** Reordering by drag and by keyboard: loaded when `reorderable` is set. */
import type { WarQueryBuilder } from '../war-query-builder.js';
import { ReorderController } from '../reorder-controller.js';

/** Creates the reorder behaviour of one builder. */
export function createController(host: WarQueryBuilder): ReorderController {
  return new ReorderController(host);
}
