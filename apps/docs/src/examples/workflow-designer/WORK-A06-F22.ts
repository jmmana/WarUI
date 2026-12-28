import type { Example } from '../../lib/examples.js';
import {
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

/** Three steps and a note, each over the one before. */
const overlapping = {
  steps: ['Intake', 'Review', 'Approval', 'Note: check the budget'].map(
    (label, index) => ({
      id: `z${index}`,
      type: 'action',
      label,
      position: { x: 20 + index * 90, y: 20 + index * 34 },
    }),
  ),
  connections: [],
};

const example: Example = {
  featureId: 'WORK-A06-F22',
  title: 'Stacking order',
  description:
    'Bring the selected steps forward or back among the ones they overlap, with the buttons or Control and the bracket keys.',
  expectedBehavior:
    'The step on top receives the click; the log gives the new z-index of each one.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'edges',
      label: 'Connections',
      type: 'select',
      default: 'below',
      options: [
        { value: 'below', label: 'below' },
        { value: 'above', label: 'above' },
      ],
    },
    {
      name: 'labels',
      label: 'Show z-index labels',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: editingSources("{ edgeLayer: 'below' }"),
  async render(target, values) {
    const designer = await renderEditing(target, {
      value: overlapping,
      selected: ['z0'],
      options: { edgeLayer: values['edges'] as 'below' | 'above' },
      events: ['z-order-change'],
      actions: {
        'To front': (designer) => designer.bringToFront(),
        Forward: (designer) => designer.bringForward(),
        Backward: (designer) => designer.sendBackward(),
        'To back': (designer) => designer.sendToBack(),
      },
    });
    if (values['labels'] !== true) return;
    const names = new Map(overlapping.steps.map((s) => [s.id, s.label]));
    const label = () => {
      const steps = designer.value.steps.map((step) => ({
        ...step,
        label: `${names.get(step.id)} (z ${step.zIndex ?? 0})`,
      }));
      designer.value = { ...designer.value, steps };
    };
    designer.addEventListener('war-z-order-change', () =>
      queueMicrotask(label),
    );
    label();
  },
};

export default example;
