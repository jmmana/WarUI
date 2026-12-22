import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-A18-F12',
  title: 'Text outline of the flow',
  description:
    'The flow as an ordered list, for screen readers and narrow screens, with the same keyboard editing.',
  expectedBehavior:
    'Move with the arrow keys; Enter selects, Delete removes, C connects and A goes to the palette.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(),
  async render(target) {
    await renderWorkflowDesigner(target, { view: 'outline' });
  },
};

export default example;
