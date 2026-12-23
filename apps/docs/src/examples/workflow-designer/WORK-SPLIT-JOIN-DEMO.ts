import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-SPLIT-JOIN-DEMO',
  title: 'Parallel split and join',
  description:
    'A split sends the flow down several paths at once and a join waits for them.',
  expectedBehavior: 'The two paths leave the split and meet again at the join.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(),
  async render(target) {
    await renderWorkflowDesigner(target, {
      value: {
        steps: [
          { id: 's', type: 'start' },
          { id: 'split', type: 'split' },
          { id: 'legal', type: 'action', label: 'Legal review' },
          { id: 'finance', type: 'action', label: 'Finance review' },
          { id: 'join', type: 'join' },
          { id: 'e', type: 'end' },
        ],
        connections: [
          { id: '1', from: 's', to: 'split' },
          { id: '2', from: 'split', to: 'legal' },
          { id: '3', from: 'split', to: 'finance' },
          { id: '4', from: 'legal', to: 'join' },
          { id: '5', from: 'finance', to: 'join' },
          { id: '6', from: 'join', to: 'e' },
        ],
      },
    });
  },
};

export default example;
