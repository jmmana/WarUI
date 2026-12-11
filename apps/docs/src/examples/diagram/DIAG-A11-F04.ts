import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F04',
  title: 'Layer lock',
  description:
    'A locked layer cannot be dragged, nudged or deleted, but can still be selected.',
  expectedBehavior:
    'With locked checked the notes nodes ignore drags and Nudge.',
  controls: [
    { name: 'locked', label: 'Notes locked', type: 'checkbox', default: true },
  ],
  init(el) {
    el.addLayer('notes');
    el.moveToLayer(['b', 'c'], 'notes');
    el.select(['b', 'd']);
  },
  apply: (el, v) => void el.setLayerLocked('notes', v.locked === true),
  actions: [{ label: 'Nudge selection', run: (el) => void el.nudge(20, 0) }],
  readout: (el) =>
    `layers: ${el.layers.map((l) => `${l.id}${l.visible ? '' : ' hidden'}${l.locked ? ' locked' : ''}${l.opacity < 1 ? ` ${l.opacity}` : ''}`).join(' | ')}`,
});
