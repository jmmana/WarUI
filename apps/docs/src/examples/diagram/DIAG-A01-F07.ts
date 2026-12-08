import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F07',
  title: 'Zoom to selection',
  description: 'Select one or more nodes and use Fit selection in the live toolbar.',
  expectedBehavior: 'Only the selected node bounds determine the fitted view.',
  setup(element) { element.selectedIds = ['review']; element.fitToSelection(); },
});
