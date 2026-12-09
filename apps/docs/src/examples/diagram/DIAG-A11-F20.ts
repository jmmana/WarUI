import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F20',
  title: 'Z-order within groups and containers',
  description: 'Nodes with the same data.parent only reorder among themselves.',
  expectedBehavior:
    'Bring a child to front: it passes its siblings but not the nodes outside the container.',
  controls: [],
  init(el) {
    for (const id of ['b', 'd', 'f'])
      el.model.updateNode(id, {
        data: { label: id.toUpperCase(), parent: 'box' },
      });
    el.select(['b']);
  },
  readout: (el) => `order ${el.model.nodes.map((n) => n.id).join(' ')}`,
  actions: [
    { label: 'Bring child to front', run: (el) => void el.arrange('front') },
  ],
});
