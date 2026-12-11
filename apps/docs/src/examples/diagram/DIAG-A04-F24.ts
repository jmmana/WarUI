import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F24',
  title: 'Reconnecting an edge end',
  description: 'Shift+drag a connected port to move that end to another port, or drop on empty canvas to detach it to floating attachment.',
  expectedBehavior: 'Connect Out to In A, then shift-drag In A onto In B: the wire moves.',
  controls: [],
  events: ['reconnect-start', 'reconnect', 'reconnect-cancel'],
  options: () => ({ ports: { visibility: 'always', connect: true, reconnect: { allowDetachToFloating: true } } }),
  apply(element) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }, { id: 'out2', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out 2' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In A' }, { id: 'in2', x: 0, y: 0, side: 'left', direction: 'input', label: 'In B' }] },
    ]);
  },
});
