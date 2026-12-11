import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F03',
  title: 'Port shapes and sizes',
  description: 'Ports can be circles, squares, diamonds or triangles of any size.',
  expectedBehavior: 'Pick a shape and size; the output port redraws.',
  controls: [
    { name: 'shape', label: 'Shape', type: 'select', default: 'diamond', options: [{ value: 'circle', label: 'circle' }, { value: 'square', label: 'square' }, { value: 'diamond', label: 'diamond' }, { value: 'triangle', label: 'triangle' }] },
    { name: 'size', label: 'Size', type: 'number', default: 12, min: 4, max: 28 }
  ],
  events: ['port-connect'],
  options: (values) => (({ ports: { visibility: 'always', connect: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', shape: String(values.shape), size: Number(values.size), label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
