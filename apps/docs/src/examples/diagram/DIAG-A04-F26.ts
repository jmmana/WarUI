import { svg } from 'lit';
import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F26',
  title: 'Custom port rendering',
  description: 'A render callback draws ports with your own SVG.',
  expectedBehavior: 'Ports draw as a plus sign instead of the default circle.',
  controls: [

  ],
  events: ['port-connect'],
  options: (values) => (({ ports: { visibility: 'always', connect: true, render: () => svg`<path d="M-5 0H5M0 -5V5"></path>` } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
