import type { Example } from '../../lib/examples.js';
import {
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

/** Twenty tasks in four columns, each column a chain. */
function createGrid() {
  const places = Array.from({ length: 20 }, (_, index) => index);
  return {
    steps: places.map((index) => ({
      id: `t${index}`,
      type: 'action',
      label: `Task ${index + 1}`,
      position: { x: (index % 4) * 240, y: Math.floor(index / 4) * 110 },
    })),
    connections: places.slice(4).map((index) => ({
      id: `c${index}`,
      from: `t${index - 4}`,
      to: `t${index}`,
    })),
  };
}

const example: Example = {
  featureId: 'WORK-A06-F04',
  title: 'Select with a rectangle',
  description:
    'Drag on the empty canvas to draw a rectangle; what it covers is selected, and Shift adds to the selection.',
  expectedBehavior:
    'Steps under the rectangle are outlined while dragging; contain takes only what is fully inside.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'marquee',
      label: 'Rectangle selection',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'intersect', label: 'intersect' },
        { value: 'contain', label: 'contain' },
      ],
      default: 'intersect',
    },
    {
      name: 'edges',
      label: 'Include connections',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'drag',
      label: 'Left drag',
      type: 'select',
      options: [
        { value: 'marquee', label: 'marquee' },
        { value: 'pan', label: 'pan' },
      ],
      default: 'marquee',
    },
  ],
  sources: editingSources('{ marquee: true }'),
  async render(target, values) {
    await renderEditing(target, {
      value: createGrid(),
      options: {
        marquee: values['marquee'] === true,
        marqueeMode: values['mode'] === 'contain' ? 'contain' : 'intersect',
        marqueeEdges: values['edges'] === true,
        panOnDrag: values['drag'] === 'pan',
      },
      events: ['marquee-start', 'marquee-end'],
      actions: {},
    });
  },
};

export default example;
