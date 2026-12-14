import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F05',
  title: 'Port direction: in, out and bidirectional',
  description: 'Direction restricts which ports can start and receive connections.',
  expectedBehavior: 'Output to input connects; input to input and output to output are refused with a reason.',
  controls: [

  ],
  events: ['port-connect', 'port-connect-rejected'],
  options: (values) => (({ ports: { visibility: 'always', connect: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }, { id: 'in2', x: 0, y: 0, side: 'left', direction: 'input', label: 'In 2' }, { id: 'both', x: 0, y: 0, side: 'bottom', label: 'Both' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }, { id: 'out2', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out 2' }] },
    ]);
  },
});
