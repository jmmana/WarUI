import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F27',
  title: 'Undoable transform transactions',
  description: 'Every nudge or drag is one undo step.',
  expectedBehavior: 'Nudge twice, undo once: only the last move goes back.',
  controls: [],
  init(el) {
    el.select(['b']);
  },
  readout: (el) => `b at ${el.model.getNode('b')?.x}`,
  actions: [
    { label: 'Nudge right', run: (el) => void el.nudge(30, 0) },
    { label: 'Undo', run: (el) => void el.undo() },
    { label: 'Redo', run: (el) => void el.redo() },
  ],
});
