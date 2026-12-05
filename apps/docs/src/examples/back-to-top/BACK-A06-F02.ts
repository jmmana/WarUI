import { backToTopDesignExample } from '../../lib/back-to-top-example.js';
import { choice } from '../../lib/element-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F02',
  title: 'Light, dark and automatic themes',
  description: 'Choose a theme or let the component follow system color preferences.',
  expectedBehavior: 'Colors switch through CSS theme tokens without a delayed script update.',
  controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
  attributes: (values) => [['theme', String(values.theme ?? 'auto')]],
  source: [['theme', 'dark']],
});
