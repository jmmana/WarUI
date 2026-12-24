/**
 * Everything that changes the flow (loaded unless the designer is read-only):
 * the toolbar, the palette, history, clipboard, keyboard and drag and drop.
 */
import { en } from '@warlockcode/warui-core/i18n/messages/workflow-designer-editing';
import { registerMessages } from '../../../base/messages.js';
import { getFeatureController } from '../../../base/features.js';
import { EditingController } from '../editing-controller.js';
import type { Translate } from '../texts.js';
import { renderTools } from '../tools-view.js';
import type { WarWorkflowDesigner } from '../war-workflow-designer.js';

export { toolStyles as styles } from '../tool-styles.js';
export { EditingController };

registerMessages('workflowDesigner', 'en', en);

/** Creates the behaviour of one designer. */
export function createController(host: WarWorkflowDesigner): EditingController {
  return new EditingController(host);
}

/** Renders the toolbar and the palette. */
export function render(host: WarWorkflowDesigner, t: Translate) {
  const controller = getFeatureController<EditingController>(host, 'editing');
  return controller && renderTools(host, controller, t);
}
