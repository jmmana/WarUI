import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A01-F08',
  title: 'Scroll bars',
  description: 'The graph remains navigable by pointer drag and viewport controls as its bounds exceed the visible surface.',
  expectedBehavior: 'Move the viewport and verify that the graph remains intact while the visible model rectangle changes.',
  controls: [{ name: 'showScrollbars', label: 'Show scroll bars', type: 'checkbox', default: true }],
});
