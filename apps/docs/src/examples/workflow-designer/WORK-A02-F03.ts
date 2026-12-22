import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-A02-F03',
  title: 'Decision with named branches',
  description:
    'A decision has as many named branches as needed; each leads to its own step.',
  expectedBehavior:
    'Select the decision, add or rename a branch and choose its next step in the panel.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(),
  async render(target) {
    const designer = await renderWorkflowDesigner(target);
    designer.selectedIds = ['check'];
  },
};

export default example;
