import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F02',
  title: 'Create, rename and delete named layers',
  description:
    'Layers are added, renamed and removed; deleted layers send their nodes home.',
  expectedBehavior:
    'Add creates a layer, Rename changes its name, Delete moves its nodes to the default layer.',
  controls: [],
  init(el) {
    el.addLayer('notes', 'Notes');
    el.moveToLayer(['b', 'd'], 'notes');
  },
  readout: (el) =>
    `layers: ${el.layers.map((l) => `${l.id}${l.visible ? '' : ' hidden'}${l.locked ? ' locked' : ''}${l.opacity < 1 ? ` ${l.opacity}` : ''}`).join(' | ')} | b on ${el.getNodeLayer('b')}`,
  actions: [
    {
      label: 'Add layer',
      run: (el) => void el.addLayer(`layer${el.layers.length}`),
    },
    {
      label: 'Rename notes',
      run: (el) => void el.renameLayer('notes', 'Renamed'),
    },
    { label: 'Delete notes', run: (el) => void el.removeLayer('notes') },
  ],
});
