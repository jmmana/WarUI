import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F01',
  title: 'Default layer and layer model basics',
  description:
    'Every diagram has a default layer; nodes without a layer live there.',
  expectedBehavior:
    'The layers list always starts with the default layer and cannot lose it.',
  controls: [],
  init(el) {
    el.layers = [{ id: 'notes' }];
  },
  readout: (el) =>
    `layers: ${el.layers.map((l) => `${l.id}${l.visible ? '' : ' hidden'}${l.locked ? ' locked' : ''}${l.opacity < 1 ? ` ${l.opacity}` : ''}`).join(' | ')} | node a on ${el.getNodeLayer('a')}`,
  actions: [
    {
      label: 'Try to delete default',
      run: (el) => void el.removeLayer('default'),
    },
  ],
});
