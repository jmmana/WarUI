import { backToTopDesignExample } from '../../lib/back-to-top-example.js';
import { choice } from '../../lib/element-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F09',
  title: 'Typography tokens',
  description: 'Preview font roles and tabular percentage figures.',
  expectedBehavior: 'The label and value typography change without overlap.',
  controls: [choice('font', 'Font family', 'inherit', ['inherit', 'system-ui, sans-serif', 'serif'])],
  attributes: [['show-percent', true], ['show-label', true]],
  source: [['show-percent', true], ['show-label', true]],
  configure(demo, values) {
    demo.button.style.setProperty('--war-back-to-top-font-family', String(values.font ?? 'inherit'));
  },
});
