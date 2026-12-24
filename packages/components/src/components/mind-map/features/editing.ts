/**
 * Everything that changes the map (loaded unless it is read-only): history,
 * renaming, editing keys and drag and drop.
 */
import { EditingController } from '../editing-controller.js';
import type { WarMindMap } from '../war-mind-map.js';

export { editingStyles as styles } from '../editing-styles.js';
export { EditingController };

/** Creates the behaviour of one map. */
export function createController(host: WarMindMap): EditingController {
  return new EditingController(host);
}
