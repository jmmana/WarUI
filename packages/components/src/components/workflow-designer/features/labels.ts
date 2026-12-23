/** Editing a step's label where it is drawn (loaded when label editing is used). */
import { en } from '@warlockcode/warui-core/i18n/messages/workflow-designer-editing';
import { registerMessages } from '../../../base/messages.js';
import type { WorkflowStep } from '@warlockcode/warui-core/workflow-designer/types';
import { getFeatureController } from '../../../base/features.js';
import type { EditingController } from '../editing-controller.js';
import { renderLabelEditor } from '../label-editor.js';
import type { Translate } from '../texts.js';
import type { WarWorkflowDesigner } from '../war-workflow-designer.js';

registerMessages('workflowDesigner', 'en', en);

/** Renders the editor of one step. */
export function render(
  host: WarWorkflowDesigner,
  step: WorkflowStep,
  t: Translate,
) {
  const editing = getFeatureController<EditingController>(host, 'editing');
  return renderLabelEditor(host, editing, step, t);
}
