import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F04',
  title: 'Wheel zoom anchored at pointer',
  description: 'Use the wheel over the live diagram to zoom at the pointer position.',
  expectedBehavior: 'The model point beneath the pointer remains at that screen position while zoom stays within the configured range.',
  controls: [
    { name: 'minZoom', label: 'Minimum zoom', type: 'number', default: 0.1, min: 0.05, max: 1 },
    { name: 'maxZoom', label: 'Maximum zoom', type: 'number', default: 4, min: 1, max: 10 },
  ],
});
