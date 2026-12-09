import { createDiagramFeatureExample } from '../../lib/diagram-example.js';
import { applySearchDemo, type SearchDemoElement } from '../../lib/diagram-search-demo.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F13',
  title: 'Find bar: text search on labels',
  description: 'A 250-node diagram with search enabled. Press Ctrl/Cmd+F while the diagram has focus.',
  expectedBehavior: 'Typing filters as you type (debounced 150 ms) and shows "N of M". Escape closes the bar and returns focus to the diagram.',
  controls: [
    { name: 'caseSensitive', label: 'Case sensitive', type: 'checkbox', default: false },
    { name: 'wholeWord', label: 'Whole word', type: 'checkbox', default: false },
    { name: 'includeEdges', label: 'Include edges', type: 'checkbox', default: false },
  ],
  setup(element, values) {
    const el = element as SearchDemoElement;
    applySearchDemo(el, values, '');
    el.openFind();
  },
});
