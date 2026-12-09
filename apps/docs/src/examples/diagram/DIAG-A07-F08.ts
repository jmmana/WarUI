import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F08',
  title: 'Multi-element drag',
  description: 'Dragging a selected node moves the whole selection.',
  expectedBehavior:
    'Select two cards and drag one; both move by the same distance. Locked cards stay.',
  controls: [],
  init(el) {
    el.selectionMode = 'multiple';
    el.select(['a', 'c', 'e']);
    el.setNodeLocked(['e'], true);
  },
  readout: (el) =>
    `a ${el.model.getNode('a')?.x} c ${el.model.getNode('c')?.x} e ${el.model.getNode('e')?.x} (locked)`,
});
