import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F21',
  title: 'Undo and redo for layer, z-order and lock operations',
  description: 'Layer changes join the undo history.',
  expectedBehavior: 'Hide a layer or arrange a card, then Undo restores it.',
  controls: [],
  init(el) {
    el.addLayer('notes');
    el.moveToLayer(['b', 'c'], 'notes');
    el.select(['a']);
  },
  readout: (el) =>
    `layers: ${el.layers.map((l) => `${l.id}${l.visible ? '' : ' hidden'}${l.locked ? ' locked' : ''}${l.opacity < 1 ? ` ${l.opacity}` : ''}`).join(' | ')} | order ${el.model.nodes.map((n) => n.id).join('')}`,
  actions: [
    {
      label: 'Hide notes',
      run: (el) => void el.setLayerVisible('notes', false),
    },
    { label: 'Bring a to front', run: (el) => void el.arrange('front') },
    { label: 'Undo', run: (el) => void el.undo() },
    { label: 'Redo', run: (el) => void el.redo() },
  ],
});
