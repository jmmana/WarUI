import type { Example } from '../../lib/examples.js';
import {
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

/** A task, and a sub-process with a step inside it. */
const flow = {
  steps: [
    { id: 'task', type: 'action', label: 'Review', position: { x: 0, y: 0 } },
    {
      id: 'box',
      type: 'action',
      label: 'Sub-process',
      position: { x: 280, y: 0 },
      size: { width: 320, height: 200 },
    },
    {
      id: 'inside',
      type: 'action',
      label: 'Check',
      parent: 'box',
      position: { x: 336, y: 100 },
    },
  ],
  connections: [],
};

const example: Example = {
  featureId: 'WORK-A06-F16',
  title: 'Resize steps',
  description:
    'Drag a handle of the selected step, or press r and use the arrows. Shift keeps the proportions and Alt grows both ways from the middle.',
  expectedBehavior:
    'The size stays within its limits; contents are not moved, and the ones left outside are outlined.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    { name: 'resizable', label: 'Resizable', type: 'checkbox', default: true },
    {
      name: 'min',
      label: 'Smallest width',
      type: 'number',
      default: 120,
      min: 40,
      max: 200,
    },
    {
      name: 'max',
      label: 'Largest width',
      type: 'number',
      default: 480,
      min: 240,
      max: 800,
    },
    {
      name: 'ratio',
      label: 'Keep the proportions',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'handles',
      label: 'Handles',
      type: 'select',
      default: 'all',
      options: [
        { value: 'all', label: 'all' },
        { value: 'corners', label: 'corners' },
        { value: 'edges', label: 'edges' },
      ],
    },
  ],
  sources: editingSources(
    '{ resizable: true, minSize: { width: 120, height: 48 } }',
  ),
  async render(target, values) {
    await renderEditing(target, {
      value: flow,
      selected: ['box'],
      options: {
        resizable: values['resizable'] === true,
        minSize: { width: Number(values['min']), height: 48 },
        maxSize: { width: Number(values['max']), height: 360 },
        keepAspectRatio: values['ratio'] === true,
        resizeHandles: values['handles'] as 'all' | 'corners' | 'edges',
      },
      events: ['resize-end'],
      actions: { Undo: (designer) => designer.undo() },
    });
  },
};

export default example;
