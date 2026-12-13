import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F18',
  title: 'Locking and permission inheritance in containers',
  description: 'Children of a locked container are locked too.',
  expectedBehavior:
    'Card A is the container of B and C; locking A stops B and C from moving.',
  controls: [],
  init(el) {
    for (const id of ['b', 'c'])
      el.model.updateNode(id, {
        data: { label: id.toUpperCase(), parent: 'a' },
      });
    el.select(['a', 'b', 'c']);
  },
  readout: (el) =>
    `can move: a ${el.can('a', 'move')} b ${el.can('b', 'move')}`,
  actions: [
    { label: 'Lock A', run: (el) => el.setNodeLocked(['a'], true) },
    { label: 'Unlock A', run: (el) => el.setNodeLocked(['a'], false) },
    { label: 'Nudge selection', run: (el) => void el.nudge(30, 0) },
  ],
});
