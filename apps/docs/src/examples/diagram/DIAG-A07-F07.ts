import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F07',
  title: 'Drag to move elements',
  description:
    'Dragging a node moves it; a press that barely moves is a click.',
  expectedBehavior:
    'Drag a card: it follows the pointer and the readout shows its position.',
  controls: [],
  readout: (el) =>
    `a at ${el.model.getNode('a')?.x},${el.model.getNode('a')?.y}`,
});
