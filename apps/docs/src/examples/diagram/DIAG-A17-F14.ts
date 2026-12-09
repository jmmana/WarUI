import { createDiagramFeatureExample } from '../../lib/diagram-example.js';
import { applySearchDemo, type SearchDemoElement } from '../../lib/diagram-search-demo.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F14',
  title: 'Search result highlighting and dimming',
  description: 'A 250-node diagram with the query "service" pre-filled and dimming on.',
  expectedBehavior: 'Matches get a dashed outline, the active match a thicker solid one. Non-matches drop to the chosen opacity. Clearing restores the original look exactly.',
  controls: [
    { name: 'dim', label: 'Dim non-matches', type: 'checkbox', default: true },
    { name: 'dimOpacity', label: 'Dim opacity', type: 'number', default: 0.25, min: 0, max: 1 },
  ],
  setup(element, values) {
    applySearchDemo(element as SearchDemoElement, values, 'service');
  },
});
