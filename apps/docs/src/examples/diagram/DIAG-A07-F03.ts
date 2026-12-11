import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F03',
  title: 'Modifier-key multi-selection',
  description: 'Shift-click adds or removes a node from the selection.',
  expectedBehavior:
    'Click a node, then Shift-click others: they join the selection; Shift-click again removes.',
  controls: [],
  init(el) {
    el.selectionMode = 'multiple';
  },
});
