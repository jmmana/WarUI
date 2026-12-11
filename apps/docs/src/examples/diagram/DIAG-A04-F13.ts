import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F13',
  title: 'Automatic port distribution along a side',
  description: 'Ports on one side without an offset are spread evenly.',
  expectedBehavior: 'Raise the count: the ports on the right side keep an even spacing.',
  controls: [
    { name: 'count', label: 'Ports', type: 'number', default: 3, min: 1, max: 8 }
  ],
  events: ['port-connect'],
  options: (values) => (({ ports: { visibility: 'always', connect: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: Array.from({ length: Number(values.count) }, (_, i) => ({ id: `o${i}`, x: 0, y: 0, side: 'right', direction: 'output', label: `O${i + 1}` })) },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
