import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F10',
  title: 'Background options',
  description: 'Compare the grid and plain drawing surfaces behind the live diagram.',
  expectedBehavior: 'Change the background option without changing graph data or viewport state.',
  controls: [{ name: 'background', label: 'Background', type: 'select', default: 'grid', options: [{ value: 'grid', label: 'Grid' }, { value: 'plain', label: 'Plain' }] }],
});
