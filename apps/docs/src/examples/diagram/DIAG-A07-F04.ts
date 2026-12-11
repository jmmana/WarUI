import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F04',
  title: 'Select all, invert and clear shortcuts',
  description: 'Ctrl+A selects all, Ctrl+I inverts, Escape clears.',
  expectedBehavior: 'Focus the diagram and use the shortcuts, or the buttons.',
  controls: [],
  init(el) {
    el.select(['a']);
  },
  actions: [
    { label: 'Select all', run: (el) => el.selectAll() },
    { label: 'Invert', run: (el) => el.invertSelection() },
    { label: 'Clear', run: (el) => el.clearSelection() },
  ],
});
