import { backToTopDesignExample } from '../../lib/back-to-top-example.js';
import { choice } from '../../lib/element-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F06',
  title: 'State attributes',
  description: 'Inspect the current visual state and style it without scripts.',
  expectedBehavior: 'The host reflects shown, hidden, disabled, loading and empty states.',
  controls: [choice('state', 'State', 'shown', ['shown', 'hidden', 'disabled', 'loading', 'empty'])],
  attributes: [],
  source: [],
  configure(demo, values) {
    const state = String(values.state ?? 'shown');
    demo.button.setAttribute('visible', state === 'hidden' ? 'false' : 'true');
    demo.button.toggleAttribute('disabled', state === 'disabled');
    demo.button.toggleAttribute('loading', state === 'loading');
    if (state === 'empty') demo.button.setAttribute('sections', '.missing-section');
  },
});
