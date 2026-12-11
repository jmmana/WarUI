import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F08',
  title: 'Layer panel with reorderable stack',
  description: 'The stack order of layers decides what draws on top.',
  expectedBehavior: 'Raise and Lower change which layer draws above the other.',
  controls: [],
  init(el) {
    el.addLayer('notes');
    el.addLayer('marks');
    el.moveToLayer(['b', 'e'], 'notes');
    el.moveToLayer(['c', 'f'], 'marks');
  },
  readout: (el) =>
    `layers: ${el.layers.map((l) => `${l.id}${l.visible ? '' : ' hidden'}${l.locked ? ' locked' : ''}${l.opacity < 1 ? ` ${l.opacity}` : ''}`).join(' | ')}`,
  actions: [
    {
      label: 'Raise notes',
      run: (el) =>
        void el.moveLayer(
          'notes',
          el.layers.findIndex((l) => l.id === 'notes') + 1,
        ),
    },
    {
      label: 'Lower notes',
      run: (el) =>
        void el.moveLayer(
          'notes',
          el.layers.findIndex((l) => l.id === 'notes') - 1,
        ),
    },
  ],
});
