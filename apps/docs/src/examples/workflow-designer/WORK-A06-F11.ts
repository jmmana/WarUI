import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

/** Four steps placed off the grid. */
function createLoose() {
  const value = createChain(['Start', 'Draft', 'Review', 'End']);
  const steps = value.steps.map((step, index) => ({
    ...step,
    position: { x: 13 + index * 57, y: 7 + index * 113 },
  }));
  return { ...value, steps };
}

const example: Example = {
  featureId: 'WORK-A06-F11',
  title: 'Snap to the grid',
  description:
    'Dragged steps land on the lines of a grid. Hold Alt to place one freely; a new grid size moves nothing until a step is moved again.',
  expectedBehavior:
    'The log reports places that are multiples of the grid size, unless Alt is held or snapping is off.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    { name: 'snap', label: 'Snap to grid', type: 'checkbox', default: true },
    {
      name: 'size',
      label: 'Grid size',
      type: 'number',
      default: 20,
      min: 5,
      max: 50,
    },
    { name: 'grid', label: 'Show the grid', type: 'checkbox', default: true },
    {
      name: 'anchor',
      label: 'Snap anchor',
      type: 'select',
      default: 'top-left',
      options: [
        { value: 'top-left', label: 'top-left' },
        { value: 'center', label: 'center' },
      ],
    },
    {
      name: 'bypass',
      label: 'Bypass key',
      type: 'select',
      default: 'alt',
      options: [
        { value: 'alt', label: 'alt' },
        { value: 'none', label: 'none' },
      ],
    },
  ],
  sources: editingSources(
    "{ snapToGrid: true, gridSize: 20, gridVisible: true, snapAnchor: 'top-left', snapBypassModifier: 'alt' }",
  ),
  async render(target, values) {
    await renderEditing(target, {
      value: createLoose(),
      options: {
        snapToGrid: values['snap'] === true,
        gridSize: Number(values['size']),
        gridVisible: values['grid'] === true,
        snapAnchor: values['anchor'] as 'top-left' | 'center',
        snapBypassModifier: values['bypass'] as 'alt' | 'none',
        nudgeUsesGrid: values['snap'] === true,
      },
      events: ['move-end'],
      actions: { Undo: (designer) => designer.undo() },
    });
  },
};

export default example;
