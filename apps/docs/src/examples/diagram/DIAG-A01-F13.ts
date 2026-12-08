import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F13',
  title: 'Auto-expanding multi-page layout',
  description: 'Expand a bounded drawing surface into pages as graph content grows.',
  expectedBehavior: 'Page outlines tile to cover existing content and the selected page size.',
  controls: [
    { name: 'autoExpandPages', label: 'Expand pages automatically', type: 'checkbox', default: true },
    { name: 'pageWidth', label: 'Page width', type: 'number', default: 600, min: 200, max: 1200 },
    { name: 'pageHeight', label: 'Page height', type: 'number', default: 400, min: 200, max: 1000 },
  ],
  setup(element) { element.canvasMode = 'bounded'; element.autoExpandPages = true; },
});
