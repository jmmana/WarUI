import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F17',
  title: 'Per-element interaction permissions',
  description:
    'data.permissions switches move, delete, select, resize and edit off per node.',
  expectedBehavior: 'Card B cannot be moved or deleted; others can.',
  controls: [],
  init(el) {
    el.model.updateNode('b', {
      data: { label: 'B (fixed)', permissions: { move: false, delete: false } },
    });
    el.select(['a', 'b']);
  },
  readout: (el) =>
    `can move: ${el.model.nodes.map((n) => `${n.id}=${(el as unknown as { can(id: string, a: string): boolean }).can(n.id, 'move')}`).join(' ')}`,
  actions: [{ label: 'Nudge selection', run: (el) => void el.nudge(30, 0) }],
});
