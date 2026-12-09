import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F12',
  title: 'Page boundaries and page format',
  description: 'Show a fixed page boundary around a working diagram.',
  expectedBehavior: 'The page outline follows the configured model-space width and height.',
  setup(element) { element.canvasMode = 'bounded'; },
});
