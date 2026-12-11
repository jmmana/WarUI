import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F11',
  title: 'Port labels',
  description: 'Ports show an optional label next to them.',
  expectedBehavior: 'Toggle labels to show or hide port names.',
  controls: [
    { name: 'showLabels', label: 'Show labels', type: 'checkbox', default: true }
  ],
  events: ['port-connect'],
  options: (values) => (({ ports: { visibility: 'always', connect: true, showLabels: values.showLabels === true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
