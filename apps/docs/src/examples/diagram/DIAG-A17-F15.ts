import { createDiagramFeatureExample } from '../../lib/diagram-example.js';
import { applySearchDemo, type SearchDemoElement } from '../../lib/diagram-search-demo.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F15',
  title: 'Next/previous match navigation',
  description: 'A large canvas with TODO notes, query pre-filled. Use Enter, Shift+Enter or F3 in the find bar.',
  expectedBehavior: 'Each step pans to bring the active match into view and updates "k of N". At the last match, wrap-around goes to the first, or the next button is disabled when wrapping is off.',
  controls: [
    { name: 'wrap', label: 'Wrap around', type: 'checkbox', default: true },
    { name: 'autoFocus', label: 'Auto-focus match', type: 'checkbox', default: true },
  ],
  setup(element, values) {
    const el = element as SearchDemoElement;
    applySearchDemo(el, values, 'TODO');
    el.openFind();
  },
});
