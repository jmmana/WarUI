/**
 * Everything that changes the map (loaded unless it is read-only): history,
 * renaming, editing keys, drag and drop and their toolbar buttons.
 */
import { getFeatureController } from '../../../base/features.js';
import { EditingController } from '../editing-controller.js';
import { renderEditingTools } from '../editing-view.js';
import type { WarMindMap } from '../war-mind-map.js';

export { editingStyles as styles } from '../editing-styles.js';
export { EditingController };

/** Creates the behaviour of one map. */
export function createController(host: WarMindMap): EditingController {
  return new EditingController(host);
}

/** Renders the editing buttons of the toolbar. */
export function render(host: WarMindMap) {
  const controller = getFeatureController<EditingController>(host, 'editing');
  return controller && renderEditingTools(host, controller);
}
