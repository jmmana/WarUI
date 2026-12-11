import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F17',
  title: 'Magnetic snapping to nearby ports',
  description: 'A drag snaps to the closest port within the magnet radius.',
  expectedBehavior: 'Release the drag near a port rather than on it; the larger the radius, the farther it snaps.',
  controls: [
    { name: 'magnet', label: 'Magnet radius', type: 'number', default: 24, min: 0, max: 80 }
  ],
  events: ['port-connect'],
  options: (values) => (({ ports: { visibility: 'always', connect: true, magnetRadius: Number(values.magnet) } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
