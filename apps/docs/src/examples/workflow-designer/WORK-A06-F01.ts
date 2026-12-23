import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-A06-F01',
  title: 'Select with a click',
  description:
    'A click on a step or a connection selects it alone; a click on the empty canvas clears the selection.',
  expectedBehavior:
    'The log lists what was added and removed; with selectable off nothing is selected.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'selectable',
      label: 'Selectable',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'clear',
      label: 'Clear on canvas click',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: editingSources('{ selectable: true, clearOnCanvasClick: true }'),
  async render(target, values) {
    await renderEditing(target, {
      value: createChain(['Start', 'Submit', 'Review', 'Approve', 'End']),
      options: {
        selectable: values['selectable'] === true,
        clearOnCanvasClick: values['clear'] === true,
      },
      events: ['selection-change'],
      actions: {},
    });
  },
};

export default example;
