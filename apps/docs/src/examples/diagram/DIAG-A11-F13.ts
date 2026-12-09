import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F13',
  title: 'Per-element lock',
  description: 'A single node can be locked.',
  expectedBehavior:
    'Lock selected freezes the selection against Nudge; Unlock frees it.',
  controls: [],
  init(el) {
    el.select(['b', 'c']);
  },
  readout: (el) =>
    `locked: ${
      el.model.nodes
        .filter((n) => n.data?.locked === true)
        .map((n) => n.id)
        .join(' ') || 'none'
    }`,
  actions: [
    {
      label: 'Lock selected',
      run: (el) => el.setNodeLocked(el.getSelection(), true),
    },
    {
      label: 'Unlock selected',
      run: (el) => el.setNodeLocked(el.getSelection(), false),
    },
    { label: 'Nudge selection', run: (el) => void el.nudge(25, 0) },
  ],
});
