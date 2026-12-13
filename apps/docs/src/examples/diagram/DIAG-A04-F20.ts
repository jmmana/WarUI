import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F20',
  title: 'Dynamic ports on drop',
  description: 'With dynamicPorts, dropping a connection on a node boundary creates a port there.',
  expectedBehavior: 'Drag from Out and drop on the border of Target: a new port appears and stays connected.',
  controls: [],
  events: ['port-connect', 'port-add'],
  options: () => ({ ports: { visibility: 'always', connect: true, dynamicPorts: true } }),
  apply(element) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }, { id: 'out2', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out 2' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In A' }, { id: 'in2', x: 0, y: 0, side: 'left', direction: 'input', label: 'In B' }] },
    ]);
  },
});
