import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F05',
  title: 'Layer opacity',
  description: 'A layer draws all of its nodes with one opacity.',
  expectedBehavior: 'The slider fades the nodes of the notes layer.',
  controls: [
    { name: 'opacity', label: 'Opacity', type: 'number', default: 0.4 },
  ],
  init(el) {
    el.addLayer('notes');
    el.moveToLayer(['b', 'c', 'd'], 'notes');
  },
  apply: (el, v) => void el.setLayerOpacity('notes', Number(v.opacity)),
  readout: (el) =>
    `layers: ${el.layers.map((l) => `${l.id}${l.visible ? '' : ' hidden'}${l.locked ? ' locked' : ''}${l.opacity < 1 ? ` ${l.opacity}` : ''}`).join(' | ')}`,
});
