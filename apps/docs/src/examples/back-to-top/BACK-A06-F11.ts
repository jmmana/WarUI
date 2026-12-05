import { backToTopDesignExample } from '../../lib/back-to-top-example.js';
import { choice } from '../../lib/element-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F11',
  title: 'Scoped themes and inheritance',
  description: 'Apply theme tokens to a local region and let the component inherit them.',
  expectedBehavior: 'The nested button follows its nearest scope and does not change page-wide tokens.',
  controls: [choice('scope', 'Scope', 'primary', ['primary', 'info', 'warning'])],
  attributes: [],
  source: [],
  configure(demo, values) {
    demo.root.style.setProperty('--war-color-primary', `var(--war-color-${String(values.scope ?? 'primary')})`);
    demo.root.style.padding = '1rem';
    demo.root.style.border = '1px solid currentColor';
  },
});
