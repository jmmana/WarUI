import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-A10-F01',
  title: 'Properties generated from the step type',
  description:
    'The panel builds its fields from the property schema of the selected step type.',
  expectedBehavior:
    'Select "Ask for approval" and edit the fields; clearing the approver marks the step.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(),
  async render(target) {
    const designer = await renderWorkflowDesigner(target);
    designer.selectedIds = ['ask'];
  },
};

export default example;
