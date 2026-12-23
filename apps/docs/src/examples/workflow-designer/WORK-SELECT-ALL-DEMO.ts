import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-SELECT-ALL-DEMO',
  title: 'Select all, invert and clear',
  description:
    'Control+A or Command+A selects everything, Escape clears, and the toolbar buttons also invert.',
  expectedBehavior:
    'Select two steps and invert to get all the others; with nodes-only the connections stay out.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'scope',
      label: 'Scope of select all',
      type: 'select',
      options: [
        { value: 'diagram', label: 'diagram' },
        { value: 'nodes-only', label: 'nodes-only' },
      ],
      default: 'diagram',
    },
  ],
  sources: editingSources("{ selectAllScope: 'diagram' }"),
  async render(target, values) {
    await renderEditing(target, {
      value: createChain(['Start', 'Submit', 'Review', 'Approve', 'End']),
      options: {
        selectAllScope:
          values['scope'] === 'nodes-only' ? 'nodes-only' : 'diagram',
      },
      events: ['selection-change'],
      actions: {
        'Select all': (designer) => designer.selectAll(),
        Invert: (designer) => designer.invertSelection(),
        Clear: (designer) => designer.clearSelection(),
      },
    });
  },
};

export default example;
