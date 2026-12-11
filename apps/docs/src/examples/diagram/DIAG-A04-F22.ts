import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F22',
  title: 'Keyboard port navigation and connecting',
  description: 'P on a selected node walks its ports, Enter starts and completes a connection.',
  expectedBehavior: 'Select a node, press P, use arrows to move between ports and Enter to pick the source. Select the target node, press P, then Enter.',
  controls: [

  ],
  events: ['port-connect', 'port-connect-rejected'],
  select: ['a'],
  options: (values) => (({ ports: { visibility: 'connecting', connect: true, keyboard: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
