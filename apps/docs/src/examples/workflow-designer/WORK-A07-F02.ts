import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-A07-F02',
  title: 'Delete selected steps and connections',
  description:
    'Delete removes the whole selection as one undo step. Steps marked deletable: false stay, and the designer says why.',
  expectedBehavior:
    'One Undo brings every deleted step and connection back with the same ids.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'backspace',
      label: 'Backspace deletes too',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'startDeletable',
      label: 'Start step may be deleted',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: editingSources(
    "{ keyboardShortcuts: { delete: ['delete', 'backspace'] } }",
  ),
  async render(target, values) {
    const chain = createChain([
      'Start',
      'Take order',
      'Check stock',
      'Charge card',
      'Pick items',
      'Pack',
      'Ship',
      'End',
    ]);
    const [start, ...others] = chain.steps;
    await renderEditing(target, {
      value: {
        steps: [
          { ...start!, deletable: values['startDeletable'] === true },
          ...others,
        ],
        connections: chain.connections,
      },
      options: {
        keyboardShortcuts: {
          delete:
            values['backspace'] === false ? 'delete' : ['delete', 'backspace'],
        },
      },
      selected: ['n0', 'n3', 'n4'],
      events: ['elements-deleted'],
      actions: {
        'Delete selection': (designer) => designer.deleteSelection(),
        Undo: (designer) => designer.undo(),
      },
    });
  },
};

export default example;
