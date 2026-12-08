import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F11',
  title: 'Adaptive grid across zoom levels',
  description: 'Zoom the live diagram to inspect the drawing grid at different scales.',
  expectedBehavior: 'Graph geometry remains aligned to its model coordinates as the viewport scale changes.',
  controls: [{ name: 'adaptiveGrid', label: 'Adaptive grid scale', type: 'checkbox', default: true }],
});
