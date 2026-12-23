import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-RUN-DEMO',
  title: 'Run view',
  description:
    'The application gives the status of each step; the designer shows it and becomes read-only.',
  expectedBehavior:
    'Each step carries its status as a word and a coloured border.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(),
  async render(target) {
    await renderWorkflowDesigner(target, {
      runStatus: {
        start: 'done',
        ask: 'done',
        check: 'done',
        pay: 'running',
        reject: 'skipped',
        end: 'pending',
      },
    });
  },
};

export default example;
