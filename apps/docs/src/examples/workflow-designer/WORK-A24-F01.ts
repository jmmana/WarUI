import type { Example } from '../../lib/examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from '../../lib/workflow-designer-example.js';

const example: Example = {
  featureId: 'WORK-A24-F01',
  title: 'Read-only designer',
  description: 'Shows a flow without the palette or any way to change it.',
  expectedBehavior: 'Steps can be selected to read their properties.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [],
  sources: workflowDesignerSources(' readonly'),
  async render(target) {
    await renderWorkflowDesigner(target, { readOnly: true });
  },
};

export default example;
