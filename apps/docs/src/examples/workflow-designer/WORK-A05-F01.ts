import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-A05-F01',
  title: 'Palette from the step types of the application',
  description:
    'Each application step type appears in a searchable palette, grouped by category, beside the built-in steps.',
  expectedBehavior:
    'Select a step, then click, drag or press Enter on a palette item to add a step after it.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(),
  async render(target) {
    await renderWorkflowDesigner(target);
  },
};

export default example;
