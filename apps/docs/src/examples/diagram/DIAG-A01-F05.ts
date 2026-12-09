import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F05',
  title: 'Zoom toolbar with presets',
  description:
    'Use the live diagram toolbar to zoom in, zoom out, fit all nodes, or fit the current selection.',
  expectedBehavior:
    'Toolbar actions update the viewport while the graph remains unchanged.',
  controls: [
    {
      name: 'minZoom',
      label: 'Minimum zoom',
      type: 'number',
      default: 0.1,
      min: 0.05,
      max: 1,
    },
    {
      name: 'maxZoom',
      label: 'Maximum zoom',
      type: 'number',
      default: 4,
      min: 1,
      max: 10,
    },
  ],
});
