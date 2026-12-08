import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F09',
  title: 'Keyboard viewport navigation',
  description: 'Focus the diagram and use arrow keys, plus, minus, and Home to navigate.',
  expectedBehavior: 'Arrow keys pan, plus and minus zoom, and Home fits graph content.',
});
