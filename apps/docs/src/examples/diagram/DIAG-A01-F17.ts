import { createDiagramFeatureExample, addDiagramPersistenceControls } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F17',
  title: 'Viewport state persistence',
  description: 'Save and restore the versioned diagram document in this browser demo.',
  expectedBehavior: 'Save a view, pan or zoom, then restore the saved model and viewport state.',
  setup(element, _values, target) { addDiagramPersistenceControls(target, element); },
});
