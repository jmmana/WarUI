import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-A06-F08',
  title: 'Drag to move the selection',
  description:
    'Drag a selected step and the whole selection moves with it; drag any other step and only that one is selected and moved.',
  expectedBehavior:
    'The log reports the distance and the places; one Undo puts every step back.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    { name: 'draggable', label: 'Draggable', type: 'checkbox', default: true },
    {
      name: 'threshold',
      label: 'Drag threshold in pixels',
      type: 'number',
      default: 4,
      min: 0,
      max: 10,
    },
    {
      name: 'live',
      label: 'Reroute connections while dragging',
      type: 'checkbox',
      default: true,
    },
    { name: 'log', label: 'Log every move', type: 'checkbox', default: false },
  ],
  sources: editingSources('{ draggable: true, dragThreshold: 4 }'),
  async render(target, values) {
    const names = ['Start', 'Draft', 'Review', 'Approve', 'Publish', 'End'];
    await renderEditing(target, {
      value: createChain(names),
      selected: ['n1', 'n2', 'n3'],
      options: {
        draggable: values['draggable'] === true,
        dragThreshold: Number(values['threshold']),
        liveRerouting: values['live'] === true,
      },
      events: [
        'move-start',
        ...(values['log'] === true ? ['move'] : []),
        'move-end',
      ],
      actions: { Undo: (designer) => designer.undo() },
    });
  },
};

export default example;
