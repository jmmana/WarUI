import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-A10-F20',
  title: 'Application editor in a slot',
  description:
    'An element slotted as editor-{type} replaces the generated fields of that type.',
  expectedBehavior:
    'Select the approval step and press the button of the application editor.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(),
  async render(target) {
    const designer = await renderWorkflowDesigner(target);
    const editor = target.ownerDocument.createElement('button');
    editor.type = 'button';
    editor.slot = 'editor-request';
    editor.textContent = 'Assign to the finance team';
    editor.addEventListener(
      'click',
      () => void designer.setProperty('ask', 'approver', 'Finance team'),
    );
    designer.append(editor);
    designer.selectedIds = ['ask'];
  },
};

export default example;
