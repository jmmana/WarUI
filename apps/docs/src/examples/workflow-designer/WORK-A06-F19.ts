import type { Example } from '../../lib/examples.js';
import {
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

/** A rejection that goes back past the step in the middle. */
const flow = {
  steps: [
    { id: 'ask', type: 'action', label: 'Request', position: { x: 0, y: 0 } },
    { id: 'check', type: 'action', label: 'Check', position: { x: 0, y: 160 } },
    { id: 'sign', type: 'action', label: 'Sign', position: { x: 0, y: 320 } },
    {
      id: 'file',
      type: 'action',
      label: 'Archive',
      position: { x: 360, y: 320 },
    },
  ],
  connections: [{ id: 'back', from: 'ask', to: 'sign' }],
};

const example: Example = {
  featureId: 'WORK-A06-F19',
  title: 'Reshape and reconnect connections',
  description:
    'Select the connection, then drag a middle to bend it, double click a bend point to remove it, or drag an end to another step. The handles also take the keyboard.',
  expectedBehavior:
    'The log gives the new ends and bend points; an end dropped where it is not allowed stays.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'editable',
      label: 'Edit bend points',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'snap',
      label: 'Snap bend points to the grid',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'reconnectable',
      label: 'Reconnectable',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'simplify',
      label: 'Drop bend points on a straight line',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: editingSources('{ edgeEditable: true, reconnectable: true }'),
  async render(target, values) {
    await renderEditing(target, {
      value: flow,
      selected: [],
      options: {
        edgeEditable: values['editable'] === true,
        snapToGrid: values['snap'] === true,
        reconnectable: values['reconnectable'] === true,
        simplifyWaypoints: values['simplify'] === true,
      },
      events: ['edge-route-change'],
      actions: {
        'Select the connection': (designer) => designer.select('back'),
        Undo: (designer) => designer.undo(),
      },
    });
  },
};

export default example;
