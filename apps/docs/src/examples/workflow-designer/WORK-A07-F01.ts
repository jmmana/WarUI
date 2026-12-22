import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-A07-F01',
  title: 'Undo and redo',
  description:
    'Every change can be taken back and made again, from the toolbar, the keyboard or code.',
  expectedBehavior: 'Delete a step, then press Undo or Ctrl+Z.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(),
  async render(target) {
    await renderWorkflowDesigner(target);
  },
};

export default example;
