import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-A11-F14',
  title: 'Problems of the flow',
  description:
    'Missing ends, unreachable steps, open branches and required properties are listed as the flow changes.',
  expectedBehavior: 'Press a problem to select its step.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(),
  async render(target) {
    await renderWorkflowDesigner(target, {
      value: {
        steps: [
          { id: 's', type: 'start' },
          { id: 'check', type: 'decision', label: 'Approved?' },
          { id: 'mail', type: 'mail' },
        ],
        connections: [{ id: '1', from: 's', to: 'check' }],
      },
    });
  },
};

export default example;
