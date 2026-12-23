import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-A07-F07',
  title: 'Cut the selection',
  description:
    'Cut copies the selected steps and removes them as one undo step.',
  expectedBehavior:
    'After Undo the clipboard still holds the steps, so Paste adds them again.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'policy',
      label: 'Policy',
      type: 'select',
      default: 'bridge',
      options: [
        { value: 'cascade', label: 'cascade' },
        { value: 'bridge', label: 'bridge' },
        { value: 'block', label: 'block' },
        { value: 'detach', label: 'detach' },
      ],
    },
  ],
  sources: editingSources("{ danglingEdgePolicy: 'bridge' }"),
  async render(target, values) {
    await renderEditing(target, {
      value: createChain([
        'Incident',
        'Classify',
        'Escalate',
        'Page on call',
        'Open bridge',
        'Resolve',
        'Close',
      ]),
      options: { danglingEdgePolicy: String(values['policy']) as 'bridge' },
      selected: ['n2', 'n3', 'n4'],
      events: ['cut', 'elements-deleted'],
      actions: {
        Cut: (designer) => designer.cut(),
        Paste: (designer) => designer.paste(),
        Undo: (designer) => designer.undo(),
      },
    });
  },
};

export default example;
