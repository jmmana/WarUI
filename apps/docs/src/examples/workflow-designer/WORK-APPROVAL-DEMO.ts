import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-APPROVAL-DEMO',
  title: 'Approval flow',
  description:
    'Steps are placed automatically, from top to bottom or along the reading direction.',
  expectedBehavior:
    'Switch the orientation; in right-to-left pages horizontal flows run from the right.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'orientation',
      label: 'Orientation',
      type: 'select',
      default: 'horizontal',
      options: [
        { value: 'horizontal', label: 'Horizontal' },
        { value: 'vertical', label: 'Vertical' },
      ],
    },
  ],
  sources: workflowDesignerSources(),
  async render(target, values) {
    await renderWorkflowDesigner(target, {
      orientation:
        values.orientation === 'vertical' ? 'vertical' : 'horizontal',
    });
  },
};

export default example;
