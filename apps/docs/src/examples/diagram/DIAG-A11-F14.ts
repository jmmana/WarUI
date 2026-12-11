import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F14',
  title: 'Granular lock flags',
  description: 'A node can lock only move, resize, delete, edit or connect.',
  expectedBehavior:
    'Card B cannot move but can still be deleted; Nudge skips it.',
  controls: [],
  init(el) {
    el.setNodeLockFlags(['b'], { move: true });
    el.select(['a', 'b']);
  },
  readout: (el) =>
    `b move ${el.can('b', 'move')} | b delete ${el.can('b', 'delete')}`,
  actions: [{ label: 'Nudge selection', run: (el) => void el.nudge(30, 0) }],
});
