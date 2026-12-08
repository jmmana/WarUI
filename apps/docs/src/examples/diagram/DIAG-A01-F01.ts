import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F01',
  title: 'Bounded drawing surface',
  description: 'Renders nodes inside a page with explicit model-space dimensions.',
  expectedBehavior: 'Change the page dimensions to update the visible page boundary around the live diagram.',
  controls: [
    { name: 'canvasWidth', label: 'Page width', type: 'number', default: 1200, min: 400, max: 3000 },
    { name: 'canvasHeight', label: 'Page height', type: 'number', default: 800, min: 300, max: 2000 },
    { name: 'clampNodesToCanvas', label: 'Keep dragged nodes inside', type: 'checkbox', default: false },
  ],
  setup(element) { element.canvasMode = 'bounded'; },
});
