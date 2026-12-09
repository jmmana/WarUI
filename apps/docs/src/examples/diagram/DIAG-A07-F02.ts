import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F02',
  title: 'Programmatic selection API',
  description:
    'select, deselect, getSelection and clearSelection drive the selection.',
  expectedBehavior:
    'The buttons change the selection and the readout follows the war-selection-change events.',
  controls: [],
  actions: [
    { label: 'Select a, c', run: (el) => el.select(['a', 'c']) },
    { label: 'Select all', run: (el) => el.selectAll() },
    { label: 'Clear', run: (el) => el.clearSelection() },
  ],
});
