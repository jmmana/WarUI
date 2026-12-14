import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F03',
  title: 'Layer visibility toggle',
  description:
    'Hiding a layer hides its nodes and the connectors attached to them.',
  expectedBehavior:
    'Unchecking visible removes the nodes of the notes layer; checking brings them back.',
  controls: [
    {
      name: 'visible',
      label: 'Notes visible',
      type: 'checkbox',
      default: true,
    },
  ],
  init(el) {
    el.addLayer('notes');
    el.moveToLayer(['b', 'c'], 'notes');
  },
  apply: (el, v) => void el.setLayerVisible('notes', v.visible === true),
  readout: (el) =>
    `layers: ${el.layers.map((l) => `${l.id}${l.visible ? '' : ' hidden'}${l.locked ? ' locked' : ''}${l.opacity < 1 ? ` ${l.opacity}` : ''}`).join(' | ')}`,
});
