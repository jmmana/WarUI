import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F06',
  title: 'Zoom to fit',
  description: 'Fit the complete node bounds into the visible diagram surface.',
  expectedBehavior: 'Choose Fit and the live graph is centred with space around its outer bounds.',
  setup(element) { element.fitToContent(); },
});
