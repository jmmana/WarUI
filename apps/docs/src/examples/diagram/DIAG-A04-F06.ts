import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F06',
  title: 'Connection limits per port',
  description: 'maxConnections caps how many connectors a port accepts; full ports draw dashed.',
  expectedBehavior: 'The input accepts a single connection; a second attempt is refused.',
  controls: [
    { name: 'limit', label: 'Max connections', type: 'number', default: 1, min: 1, max: 5 }
  ],
  events: ['port-connect', 'port-connect-rejected'],
  options: (values) => (({ ports: { visibility: 'always', connect: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }, { id: 'out2', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out 2' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In', maxConnections: Number(values.limit) }] },
    ]);
  },
});
