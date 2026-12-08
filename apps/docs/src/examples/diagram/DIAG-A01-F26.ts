import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F26',
  title: 'Crisp rendering at any zoom and pixel density',
  description: 'Inspect vector nodes and connectors at several zoom levels.',
  expectedBehavior: 'SVG geometry remains vector-rendered as the viewport scale changes.',
});
