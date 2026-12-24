/** Selecting several elements and doing it from code (loaded after the first paint). */
import { html } from 'lit';
import { en } from '@warlockcode/warui-core/i18n/messages/workflow-designer-editing';
import { getFeatureController } from '../../../base/features.js';
import { registerMessages } from '../../../base/messages.js';
import { SelectionController } from '../selection-controller.js';
import type { WarWorkflowDesigner } from '../war-workflow-designer.js';

export { SelectionController };

registerMessages('workflowDesigner', 'en', en);

/** Creates the behaviour of one designer. */
export function createController(
  host: WarWorkflowDesigner,
): SelectionController {
  return new SelectionController(host);
}

/** The live region that says what is selected. */
export function render(host: WarWorkflowDesigner) {
  const controller = getFeatureController<SelectionController>(
    host,
    'selection',
  );
  return html`<p class="sr-only selection-status" role="status">
    ${controller?.announcement}
  </p>`;
}
