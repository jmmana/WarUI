import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F18',
  title: 'Pan constraints',
  description: 'Use the live viewport to inspect content bounds and the effect of constrained navigation.',
  expectedBehavior: 'The graph stays usable while viewport constraint behavior is exercised.',
  controls: [
    { name: 'panBoundsMode', label: 'Constraint mode', type: 'select', default: 'content', options: [
      { value: 'none', label: 'None' },
      { value: 'content', label: 'Content' },
      { value: 'pages', label: 'Page' },
    ] },
    { name: 'panBoundsSlack', label: 'Extra pan area', type: 'number', default: 80, min: 0, max: 400 },
  ],
});
