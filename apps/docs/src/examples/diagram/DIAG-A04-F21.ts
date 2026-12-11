import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F21',
  title: 'Ports on resized and rotated nodes',
  description: 'Ports follow a node that is resized or rotated.',
  expectedBehavior: 'Rotate or resize the Target node: its ports stay on its sides.',
  controls: [
    { name: 'rotation', label: 'Rotation', type: 'number', default: 20, min: 0, max: 359 }
  ],
  events: ['transform-rotate', 'transform-resize'],
  select: ['b'],
  options: (values) => (({ handles: true, rotate: true, ports: { visibility: 'always', connect: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }], extra: { rotation: Number(values.rotation) } },
    ]);
  },
});
