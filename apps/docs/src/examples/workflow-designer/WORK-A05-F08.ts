import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-A05-F08',
  title: 'Insert a step on a connection',
  description:
    'Every connection has a button that selects it; the next step chosen in the palette goes between its two ends.',
  expectedBehavior:
    'Press + on a connection and choose a step, or drag a step from the palette onto the connection.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(),
  async render(target) {
    await renderWorkflowDesigner(target);
  },
};

export default example;
