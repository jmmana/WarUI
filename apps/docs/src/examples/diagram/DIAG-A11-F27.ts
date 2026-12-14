import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F27',
  title: 'Z-order normalization',
  description:
    'normalizeZOrder rewrites the node order to match the drawn order.',
  expectedBehavior:
    'After moving nodes between layers, Normalize makes the order of the list equal to the stack.',
  controls: [],
  init(el) {
    el.layers = [{ id: 'back' }, { id: 'default' }];
    el.moveToLayer(['e', 'f'], 'back');
  },
  readout: (el) => `order ${el.model.nodes.map((n) => n.id).join('')}`,
  actions: [{ label: 'Normalize', run: (el) => void el.normalizeZOrder() }],
});
