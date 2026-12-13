import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F16',
  title: 'Valid-target highlighting during a connection drag',
  description: 'While dragging, compatible ports fill in and incompatible ones fade.',
  expectedBehavior: 'Start a drag: valid targets are filled, invalid ones fade.',
  controls: [
    { name: 'highlight', label: 'Highlight targets', type: 'checkbox', default: true }
  ],
  events: ['port-connect'],
  options: (values) => (({ ports: { visibility: 'always', connect: true, highlightTargets: values.highlight === true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }, { id: 'out2', x: 0, y: 0, side: 'bottom', direction: 'output', label: 'Out 2' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
